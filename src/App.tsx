import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import {
  DEFAULT_LOW_BATTERY_THRESHOLD_PCT,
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
  const [lowThresholdPct, setLowThresholdPct] = useState(
    DEFAULT_LOW_BATTERY_THRESHOLD_PCT
  );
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
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#64748B]">
          Verifying session
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col">
      <HeaderBar
        activeTab={activeTab}
        hasAlert={alerts.length > 0}
        battery={battery}
        effectiveStatus={effectiveStatus}
        isDemoMode={isDemoMode}
        refreshing={refreshing}
        onRefresh={() => loadBatteryData(true)}
        onNavigate={setActiveTab}
      />

      <main
        className={
          activeTab === 'location' && battery && effectiveStatus && !dataLoading
            ? 'flex-1 w-full flex flex-col pb-[58px] md:pb-0'
            : 'flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 pt-5 pb-24 md:pb-12'
        }
      >
        {fetchError && (
          <div
            role="alert"
            className="mb-6 border-y border-r border-[#E6EAF0] bg-[#FAFBFD] pl-4 pr-4 py-3 text-[12.5px] text-[#B91C1C]"
            style={{ borderLeft: '3px solid #EF4444' }}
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
        ) : activeTab === 'location' ? (
          <PackLocationMap
            battery={battery}
            effectiveStatus={effectiveStatus}
            referenceNowMs={nowMs}
            variant="stage"
          />
        ) : (
          <div className="space-y-8 animate-view-enter">
            {activeTab === 'home' && (
              <>
                <AlertSection alerts={alerts} />

                <BatteryInstrument
                  battery={battery}
                  effectiveStatus={effectiveStatus}
                  lowThresholdPct={lowThresholdPct}
                  referenceNowMs={nowMs}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
                  <div className="lg:col-span-7">
                    <PackLocationMap
                      battery={battery}
                      effectiveStatus={effectiveStatus}
                      referenceNowMs={nowMs}
                      variant="preview"
                      onOpenFullLocation={() => setActiveTab('location')}
                    />
                  </div>

                  <div className="lg:col-span-5">
                    <TripBreakdown
                      battery={battery}
                      compact
                      onOpenFullTrips={() => setActiveTab('trips')}
                    />
                  </div>
                </div>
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
