# NMC Fleet — Customer Companion

Mobile-first customer-facing application for monitoring an assigned NMC 60V (16S, 40Ah / 45Ah, Daly BMS) battery pack.

## Features

- **Passwordless Email Verification (OTP & Magic Link)**: Powered by Supabase Auth with strict PostgreSQL Row Level Security (`supabase/schema.sql`) so customers only access the battery assigned to their authenticated email.
- **Signature 16S Pack SOC Instrument**: Displays State of Charge (coulomb-counted via Daly BMS), charging/discharging/idle/low/fault/offline status semantics, Terminal Voltage (`V`), and Current (`+` charging, `−` discharging).
- **Interactive GPS Location (`leaflet`)**: Shows last known location, OpenStreetMap street cartography, GPS accuracy circle in meters, last GNSS fix timestamp (`DD-MM-YYYY, HH:mm IST`), fullscreen expansion, and unavailable-location state.
- **Last Trip & Distance Split**: Shows last trip distance (`km`) and GPS-derived vs energy-estimated distance split (`%` and `km`).
- **Offline & Plain-Language Alerts**: Automatically marks packs offline after 10 minutes without telemetry, greys out stale readings, and surfaces clear alerts for Low Battery, Fault, and Offline states.
- **Visibility & Privacy Compliance**: Excludes SIM management, admin event logs, and admin assignment controls. Feature flags (`VITE_ENABLE_CHARGE_GRAPH`, `VITE_ENABLE_LAST_CHARGE_TIME`, `VITE_ENABLE_LIFETIME_ODOMETER`) remain disabled by default until client confirmation.

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not configured in `.env`, the application clearly indicates this and provides an **Illustrative Demo Mode** labeled `Illustrative Demo Data` to inspect every battery state.

## Verification

```bash
npm run lint
npm run build
```
