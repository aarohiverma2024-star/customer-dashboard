import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import {
  DEFAULT_LOW_BATTERY_THRESHOLD_PCT,
  FEATURE_FLAGS,
  OFFLINE_TIMEOUT_MINS,
} from './config/features';
import { DemoScenarioId, getDemoScenarioBattery } from './data/demoScenarios';
import { supabase } from './lib/supabase';
import {
  fetchAssignedCustomerBattery,
  fetchCustomerThresholds,
} from './services/batteryService';
import { CustomerBattery, CustomerTab } from './types/customer';
import {
  buildCustomerAlerts,
  deriveEffectiveStatus,
  formatDateTimeIST,
} from './utils/formatters';
import { AccountView } from './components/AccountView';
import { AlertSection } from './components/AlertSection';
import { AuthScreen } from './components/AuthScreen';
import { BatteryInstrument } from './components/BatteryInstrument';
import { DesktopTabBar, MobileBottomNav } from './components/BottomNav';
import { EmptyAssignedState } from './components/EmptyAssignedState';
import { HeaderBar } from './components/HeaderBar';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { PackLocationMap } from './components/PackLocationMap';
import { TripBreakdown } from './components/TripBreakdown';

const LazyChargeSessionPanel = lazy(() =>
  import('./components/ChargeSessionPanel').then((m) => ({
    default: m.ChargeSessionPanel,
  }))
);

function CustomerPortal() {
  const {
    isConfigured,
    loading: authLoading,
    isDemoAuthenticated,
    session,
    email,
    signOut,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<CustomerTab>('home');
  const [battery, setBattery] = useState<CustomerBattery | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lowThresholdPct, setLowThresholdPct] = useState(
    DEFAULT_LOW_BATTERY_THRESHOLD_PCT
  );
  const [offlineTimeoutMins, setOfflineTimeoutMins] = useState(
    OFFLINE_TIMEOUT_MINS
  );
  const [demoScenario, setDemoScenario] = useState<DemoScenarioId>('charging');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const isAuthenticated = Boolean(session || isDemoAuthenticated);
  const isDemoMode = !isConfigured && isDemoAuthenticated;

  // Keep clock fresh so the 10-minute offline threshold evaluates accurately
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const loadBatteryData = useCallback(
    async (silent = false) => {
      if (!isAuthenticated || !email) return;

      if (isDemoMode) {
        setBattery(getDemoScenarioBattery(demoScenario, email));
        setFetchError(null);
        setDataLoading(false);
        setRefreshing(false);
        return;
      }

      if (!silent) setDataLoading(true);
      else setRefreshing(true);

      const [thresholds, result] = await Promise.all([
        fetchCustomerThresholds(),
        fetchAssignedCustomerBattery(email),
      ]);

      setLowThresholdPct(thresholds.lowBatteryThresholdPct);
      setOfflineTimeoutMins(thresholds.offlineTimeoutMins);
      setBattery(result.battery);
      setFetchError(result.error);
      setDataLoading(false);
      setRefreshing(false);
      setNowMs(Date.now());
    },
    [isAuthenticated, email, isDemoMode, demoScenario]
  );

  useEffect(() => {
    loadBatteryData(false);
  }, [loadBatteryData]);

  // Real-time subscription: immediately reflects telemetry updates AND admin reassignments
  useEffect(() => {
    if (!isConfigured || !session || !supabase) return;

    const channel = supabase
      .channel(`customer-battery-${session.user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'batteries' },
        () => {
          loadBatteryData(true);
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'gps_fixes' },
        () => {
          loadBatteryData(true);
        }
      )
      .subscribe();

    const pollTimer = window.setInterval(() => loadBatteryData(true), 60_000);

    return () => {
      supabase?.removeChannel(channel);
      window.clearInterval(pollTimer);
    };
  }, [isConfigured, session, loadBatteryData]);

  const effectiveStatus = useMemo(() => {
    if (!battery) return null;
    return deriveEffectiveStatus(
      battery,
      lowThresholdPct,
      nowMs,
      offlineTimeoutMins
    );
  }, [battery, lowThresholdPct, nowMs, offlineTimeoutMins]);

  const alerts = useMemo(() => {
    if (!battery || !effectiveStatus) return [];
    return buildCustomerAlerts(battery, effectiveStatus, lowThresholdPct);
  }, [battery, effectiveStatus, lowThresholdPct]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-4">
        <div className="text-[13px] font-medium text-[#64748B]">
          Verifying session…
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col">
      <HeaderBar
        battery={battery}
        effectiveStatus={effectiveStatus}
        isDemoMode={isDemoMode}
        refreshing={refreshing}
        onRefresh={() => loadBatteryData(true)}
        onNavigate={setActiveTab}
      />

      <DesktopTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        hasAlert={alerts.length > 0}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-24 md:pb-10">
        {fetchError && (
          <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-[12.5px] text-red-800 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>Unable to load battery telemetry: {fetchError}</span>
          </div>
        )}

        {dataLoading ? (
          <LoadingSkeleton />
        ) : activeTab === 'account' ? (
          <AccountView
            email={email}
            battery={battery}
            isDemoMode={isDemoMode}
            demoScenario={demoScenario}
            onSelectDemoScenario={(id) => {
              setDemoScenario(id);
              setActiveTab('home');
            }}
            onSignOut={signOut}
          />
        ) : !battery || !effectiveStatus ? (
          <EmptyAssignedState
            email={email}
            onRefresh={() => loadBatteryData(true)}
            refreshing={refreshing}
            onSignOut={signOut}
          />
        ) : (
          <div className="space-y-4 animate-view-enter">
            {activeTab === 'home' && (
              <>
                <AlertSection alerts={alerts} />

                <BatteryInstrument
                  battery={battery}
                  effectiveStatus={effectiveStatus}
                  lowThresholdPct={lowThresholdPct}
                  referenceNowMs={nowMs}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                  <PackLocationMap
                    battery={battery}
                    effectiveStatus={effectiveStatus}
                    referenceNowMs={nowMs}
                    heightClass="h-[220px]"
                    compactHeader
                    onOpenFullLocation={() => setActiveTab('location')}
                  />

                  <TripBreakdown
                    battery={battery}
                    compact
                    onOpenFullTrips={() => setActiveTab('trips')}
                  />
                </div>
              </>
            )}

            {activeTab === 'location' && (
              <>
                <PackLocationMap
                  battery={battery}
                  effectiveStatus={effectiveStatus}
                  referenceNowMs={nowMs}
                  heightClass="h-[380px] sm:h-[460px]"
                />

                <section className="nmc-surface rounded-2xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E4E9F0]">
                    <h3 className="text-[14px] font-semibold text-[#111827]">
                      GNSS fix details
                    </h3>
                  </div>
                  <div className="divide-y divide-[#F1F5F9] text-[13px] tabular-nums">
                    <div className="px-5 py-3 flex items-center justify-between gap-3">
                      <span className="text-[#64748B]">Reporting cadence</span>
                      <span className="font-medium text-[#111827]">
                        Every 1 min while awake
                      </span>
                    </div>
                    <div className="px-5 py-3 flex items-center justify-between gap-3">
                      <span className="text-[#64748B]">Last GNSS fix</span>
                      <span className="font-medium text-[#111827]">
                        {battery.location.lastGnssFixIso
                          ? formatDateTimeIST(battery.location.lastGnssFixIso)
                          : 'Unavailable'}
                      </span>
                    </div>
                    <div className="px-5 py-3 flex items-center justify-between gap-3">
                      <span className="text-[#64748B]">Coordinates</span>
                      <span className="font-mono text-[12px] font-medium text-[#111827]">
                        {battery.location.lat != null && battery.location.lng != null
                          ? `${battery.location.lat.toFixed(5)}, ${battery.location.lng.toFixed(5)}`
                          : 'Unavailable'}
                      </span>
                    </div>
                    <div className="px-5 py-3 flex items-center justify-between gap-3">
                      <span className="text-[#64748B]">Accuracy radius</span>
                      <span className="font-medium text-[#111827]">
                        {battery.location.accuracyMeters != null
                          ? `±${Math.round(battery.location.accuracyMeters)} m`
                          : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                </section>
              </>
            )}

            {activeTab === 'trips' && (
              <>
                <TripBreakdown battery={battery} />
                {(FEATURE_FLAGS.showChargeGraph || FEATURE_FLAGS.showLastChargeTime) && (
                  <Suspense fallback={null}>
                    <LazyChargeSessionPanel battery={battery} />
                  </Suspense>
                )}
              </>
            )}
          </div>
        )}
      </main>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        hasAlert={alerts.length > 0}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CustomerPortal />
    </AuthProvider>
  );
}
