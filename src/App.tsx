import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import {
  FEATURE_FLAGS,
  OFFLINE_TIMEOUT_MINS,
} from './config/features';
import { DEMO_SCENARIOS, DemoScenarioId, getDemoScenarioBattery } from './data/demoScenarios';
import { supabase } from './lib/supabase';
import {
  fetchAssignedCustomerBattery,
  fetchCustomerThresholds,
} from './services/batteryService';
import { CustomerBattery, CustomerTab } from './types/customer';
import {
  buildCustomerAlerts,
  deriveEffectiveStatus,
} from './utils/formatters';
import { AccountView } from './components/AccountView';
import { AlertSection } from './components/AlertSection';
import { AuthScreen } from './components/AuthScreen';
import { BatteryInstrument } from './components/BatteryInstrument';
import { MobileBottomNav } from './components/BottomNav';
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
  const [lowThresholdPct, setLowThresholdPct] = useState<number | null>(null);
  const [offlineTimeoutMins, setOfflineTimeoutMins] = useState(
    OFFLINE_TIMEOUT_MINS
  );
  const [demoScenario, setDemoScenario] = useState<DemoScenarioId>(() => {
    const param = new URLSearchParams(window.location.search).get('preview');
    const match = DEMO_SCENARIOS.find((s) => s.id === param);
    return match ? match.id : 'charging';
  });
  const [nowMs, setNowMs] = useState(() => Date.now());

  const isAuthenticated = Boolean(session || isDemoAuthenticated);
  const isDemoMode = !isConfigured && isDemoAuthenticated;

  // Sync URL ?preview=<scenario> in unconfigured demo mode without exposing dev UI controls
  useEffect(() => {
    if (isConfigured) return;
    const syncFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get('preview');
      const match = DEMO_SCENARIOS.find((s) => s.id === param);
      if (match) setDemoScenario(match.id);
    };
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [isConfigured]);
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

    const pollTimer = window.setInterval(() => loadBatteryData(true), 30_000);
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        loadBatteryData(true);
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      supabase?.removeChannel(channel);
      window.clearInterval(pollTimer);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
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
      <div className="min-h-screen nmc-warm-canvas flex items-center justify-center p-4">
        <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5C6472]">
          Verifying session
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen nmc-warm-canvas flex flex-col">
      <HeaderBar
        activeTab={activeTab}
        alertStatus={alerts.length > 0 ? effectiveStatus : null}
        battery={battery}
        effectiveStatus={effectiveStatus}
        isDemoMode={isDemoMode}
        refreshing={refreshing}
        onRefresh={() => loadBatteryData(true)}
        onNavigate={setActiveTab}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 pt-2 pb-28 md:pb-12">
        {fetchError && (
          <div
            role="alert"
            className="mb-4 rounded-[22px] bg-[#FADAD8] px-5 py-3.5 text-[12.5px] text-[#991B1B]"
          >
            Unable to load battery telemetry: {fetchError}
          </div>
        )}

        {dataLoading ? (
          <LoadingSkeleton />
        ) : activeTab === 'account' ? (
          <AccountView
            email={email}
            battery={battery}
            effectiveStatus={effectiveStatus}
            isDemoMode={isDemoMode}
            onSignOut={signOut}
          />
        ) : !battery || !effectiveStatus ? (
          <EmptyAssignedState
            email={email}
            onRefresh={() => loadBatteryData(true)}
            refreshing={refreshing}
            onSignOut={signOut}
          />
        ) : activeTab === 'location' ? (
          <PackLocationMap
            battery={battery}
            effectiveStatus={effectiveStatus}
            referenceNowMs={nowMs}
            variant="stage"
          />
        ) : (
          <div className="space-y-4 sm:space-y-5 animate-view-enter">
            {activeTab === 'home' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-6 space-y-4">
                  <AlertSection alerts={alerts} />

                  <BatteryInstrument
                    battery={battery}
                    effectiveStatus={effectiveStatus}
                    lowThresholdPct={lowThresholdPct}
                    referenceNowMs={nowMs}
                    onOpenLocation={() => setActiveTab('location')}
                    onOpenTrips={() => setActiveTab('trips')}
                  />
                </div>

                <div className="lg:col-span-6 space-y-4 lg:pt-[76px]">
                  <PackLocationMap
                    battery={battery}
                    effectiveStatus={effectiveStatus}
                    referenceNowMs={nowMs}
                    variant="preview"
                    onOpenFullLocation={() => setActiveTab('location')}
                  />

                  <TripBreakdown
                    battery={battery}
                    effectiveStatus={effectiveStatus}
                    compact
                    onOpenFullTrips={() => setActiveTab('trips')}
                  />
                </div>
              </div>
            )}

            {activeTab === 'trips' && (
              <>
                <TripBreakdown battery={battery} effectiveStatus={effectiveStatus} />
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
        alertStatus={alerts.length > 0 ? effectiveStatus : null}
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
