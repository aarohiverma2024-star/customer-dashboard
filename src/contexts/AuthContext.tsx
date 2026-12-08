import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthContextValue {
  isConfigured: boolean;
  loading: boolean;
  isDemoAuthenticated: boolean;
  session: Session | null;
  user: User | null;
  email: string;
  sessionExpiredMessage: string | null;
  sendVerificationOtp: (email: string) => Promise<{ error: string | null }>;
  verifyEmailOtp: (email: string, code: string) => Promise<{ error: string | null }>;
  enterDemoSession: (email: string) => void;
  signOut: () => Promise<void>;
  clearSessionExpiredMessage: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_AUTH_STORAGE_KEY = 'nmc_customer_demo_email';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [demoEmail, setDemoEmail] = useState<string | null>(() => {
    if (isSupabaseConfigured) return null;
    try {
      return localStorage.getItem(DEMO_AUTH_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(
    null
  );

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      return;
    }

    let mounted = true;

    client.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) {
        setSessionExpiredMessage(
          'Your previous session could not be verified. Please sign in again.'
        );
      }
      setSession(data.session ?? null);
      setLoading(false);
    });

    const { data: sub } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT' && session !== null) {
        setSessionExpiredMessage('Your session ended. Sign in again with your email.');
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        setSessionExpiredMessage(null);
      }
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const sendVerificationOtp = async (rawEmail: string) => {
    const cleanEmail = rawEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { error: 'Enter a valid email address.' };
    }

    if (!supabase) {
      return {
        error:
          'Supabase authentication is not configured in this environment. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env to send live verification codes.',
      };
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      return { error: error.message };
    }
    return { error: null };
  };

  const verifyEmailOtp = async (rawEmail: string, code: string) => {
    const cleanEmail = rawEmail.trim().toLowerCase();
    const cleanCode = code.trim();
    if (!cleanCode || cleanCode.length < 6) {
      return { error: 'Enter the 6-digit verification code sent to your email.' };
    }

    if (!supabase) {
      return { error: 'Supabase authentication is not configured.' };
    }

    const { error } = await supabase.auth.verifyOtp({
      email: cleanEmail,
      token: cleanCode,
      type: 'email',
    });

    if (error) {
      return { error: error.message };
    }
    setSessionExpiredMessage(null);
    return { error: null };
  };

  const enterDemoSession = (rawEmail: string) => {
    const cleanEmail = rawEmail.trim().toLowerCase() || 'aarav.mehta@voltmove.in';
    setDemoEmail(cleanEmail);
    setSessionExpiredMessage(null);
    try {
      localStorage.setItem(DEMO_AUTH_STORAGE_KEY, cleanEmail);
    } catch {
      // ignore storage quota errors
    }
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setDemoEmail(null);
    try {
      localStorage.removeItem(DEMO_AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const user = session?.user ?? null;
  const isDemoAuthenticated = !isSupabaseConfigured && Boolean(demoEmail);
  const email = user?.email ?? demoEmail ?? '';

  return (
    <AuthContext.Provider
      value={{
        isConfigured: isSupabaseConfigured,
        loading,
        isDemoAuthenticated,
        session,
        user,
        email,
        sessionExpiredMessage,
        sendVerificationOtp,
        verifyEmailOtp,
        enterDemoSession,
        signOut,
        clearSessionExpiredMessage: () => setSessionExpiredMessage(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
