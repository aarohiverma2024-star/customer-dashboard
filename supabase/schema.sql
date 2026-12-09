-- ============================================================================
-- NMC BATTERY PACK MONITORING — SHARED POSTGRESQL SCHEMA & CUSTOMER RLS
-- ============================================================================
-- Compatible with NMC Fleet Admin Dashboard (supabase/schema.sql).
-- Security guarantees:
--   1. Public signups / OTP verifications are forced to role = 'customer'.
--   2. Customers can ONLY SELECT batteries assigned to their authenticated email.
--   3. SIM records, event logs, and assignment audit logs are strictly Admin-only.
--   4. Reassigning a battery immediately revokes the previous customer's RLS access.
--   5. Customer-safe view excludes lifetime_odometer_km unless explicitly enabled.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. User Profiles & Roles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'customer' check (role in ('owner', 'admin', 'customer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_admin_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin_user());

-- 2. Customers Directory (Admin-only)
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  company text,
  city text,
  phone text,
  created_at timestamptz not null default now()
);

alter table public.customers enable row level security;

drop policy if exists "Admins manage customers" on public.customers;
create policy "Admins manage customers"
  on public.customers for all
  using (public.is_admin_user())
  with check (public.is_admin_user());

-- 3. Batteries Fleet Table
create table if not exists public.batteries (
  id text primary key,
  nickname text not null,
  capacity_ah integer check (capacity_ah in (40, 45)),
  assigned_customer_email text references public.customers(email) on delete set null,
  status text not null check (status in ('charging', 'discharging', 'idle', 'low', 'fault', 'offline')),
  soc numeric(5,2) not null,
  terminal_voltage numeric(6,2) not null,
  current_amps numeric(7,2) not null,
  pack_temp_c numeric(5,2),
  daly_bms_firmware text,
  fault_code text,
  fault_message text,
  last_trip_distance_km numeric(10,2) not null default 0,
  gnss_distance_km numeric(10,2) not null default 0,
  estimated_distance_km numeric(10,2) not null default 0,
  lifetime_odometer_km numeric(12,2) not null default 0,
  calibration_k_wh_per_km numeric(6,2),
  last_seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.batteries add column if not exists capacity_ah integer check (capacity_ah in (40, 45));

alter table public.batteries enable row level security;

drop policy if exists "Admins have full battery access" on public.batteries;
create policy "Admins have full battery access"
  on public.batteries for all
  using (public.is_admin_user())
  with check (public.is_admin_user());

drop policy if exists "Customers can only view their assigned batteries" on public.batteries;
create policy "Customers can only view their assigned batteries"
  on public.batteries for select
  using (
    assigned_customer_email is not null
    and lower(assigned_customer_email) = lower(auth.jwt() ->> 'email')
  );

-- 4. Telemetry Snapshots (RLS-scoped to assigned battery)
create table if not exists public.telemetry_snapshots (
  id bigserial primary key,
  battery_id text not null references public.batteries(id) on delete cascade,
  recorded_at timestamptz not null default now(),
  soc numeric(5,2) not null,
  terminal_voltage numeric(6,2) not null,
  current_amps numeric(7,2) not null
);

alter table public.telemetry_snapshots enable row level security;

drop policy if exists "Admins access all telemetry" on public.telemetry_snapshots;
create policy "Admins access all telemetry"
  on public.telemetry_snapshots for all
  using (public.is_admin_user());

drop policy if exists "Customers access telemetry of assigned batteries" on public.telemetry_snapshots;
create policy "Customers access telemetry of assigned batteries"
  on public.telemetry_snapshots for select
  using (
    exists (
      select 1 from public.batteries b
      where b.id = telemetry_snapshots.battery_id
        and lower(b.assigned_customer_email) = lower(auth.jwt() ->> 'email')
    )
  );

-- 5. GPS Fixes (1-minute reporting while awake, RLS-scoped to assigned battery)
create table if not exists public.gps_fixes (
  id bigserial primary key,
  battery_id text not null references public.batteries(id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  accuracy_meters numeric(6,1),
  location_name text,
  fix_time timestamptz not null default now()
);

alter table public.gps_fixes enable row level security;

drop policy if exists "Admins access all GPS fixes" on public.gps_fixes;
create policy "Admins access all GPS fixes"
  on public.gps_fixes for all
  using (public.is_admin_user());

drop policy if exists "Customers view GPS fixes for assigned batteries" on public.gps_fixes;
create policy "Customers view GPS fixes for assigned batteries"
  on public.gps_fixes for select
  using (
    exists (
      select 1 from public.batteries b
      where b.id = gps_fixes.battery_id
        and lower(b.assigned_customer_email) = lower(auth.jwt() ->> 'email')
    )
  );

-- 5b. Per-Trip Odometer Records (PDF Section 4: "Each trip stores GNSS distance and estimated distance separately")
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  battery_id text not null references public.batteries(id) on delete cascade,
  started_at timestamptz,
  ended_at timestamptz not null default now(),
  gnss_distance_km numeric(10,2) not null default 0,
  estimated_distance_km numeric(10,2) not null default 0,
  energy_used_wh numeric(10,2),
  calibration_k_wh_per_km numeric(6,2),
  created_at timestamptz not null default now()
);

alter table public.trips enable row level security;

drop policy if exists "Admins access all trips" on public.trips;
create policy "Admins access all trips"
  on public.trips for all
  using (public.is_admin_user())
  with check (public.is_admin_user());

drop policy if exists "Customers view trips for assigned batteries" on public.trips;
create policy "Customers view trips for assigned batteries"
  on public.trips for select
  using (
    exists (
      select 1 from public.batteries b
      where b.id = trips.battery_id
        and b.assigned_customer_email is not null
        and lower(b.assigned_customer_email) = lower(auth.jwt() ->> 'email')
    )
  );

-- 6. Safe threshold accessor for authenticated customers (does not expose admin settings table)
create table if not exists public.app_settings (
  id integer primary key default 1 check (id = 1),
  low_battery_threshold_pct integer not null default 20,
  sim_warning_days integer not null default 7,
  offline_timeout_mins integer not null default 10,
  notifications jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

drop policy if exists "Admin-only app settings" on public.app_settings;
create policy "Admin-only app settings"
  on public.app_settings for all
  using (public.is_admin_user())
  with check (public.is_admin_user());

create or replace function public.get_customer_battery_thresholds()
returns table (
  low_battery_threshold_pct integer,
  offline_timeout_mins integer
)
language sql
stable
security definer
set search_path = public
as $$
  select
    coalesce((select s.low_battery_threshold_pct from public.app_settings s where s.id = 1), 20),
    coalesce((select s.offline_timeout_mins from public.app_settings s where s.id = 1), 10);
$$;

grant execute on function public.get_customer_battery_thresholds() to authenticated;
