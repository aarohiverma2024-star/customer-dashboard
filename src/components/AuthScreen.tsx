import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { BrandMark } from './BrandMark';

export function AuthScreen() {
  const {
    isConfigured,
    sessionExpiredMessage,
    sendVerificationOtp,
    verifyEmailOtp,
    enterDemoSession,
    clearSessionExpiredMessage,
  } = useAuth();

  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSendCode = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    clearSessionExpiredMessage();
    setSubmitting(true);

    const res = await sendVerificationOtp(email);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setStep('otp');
    setInfo(
      `We sent a one-time verification code and login link to ${email.trim().toLowerCase()}.`
    );
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await verifyEmailOtp(email, otp);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-between px-4 py-6 sm:px-6">
      <header className="w-full max-w-md mx-auto flex items-center justify-between pt-safe">
        <div className="flex items-center gap-2.5">
          <BrandMark className="w-8 h-8" />
          <div>
            <div className="text-[14px] font-semibold text-[#111827] leading-tight">
              NMC Fleet
            </div>
            <div className="text-[11px] text-[#64748B]">Customer Companion</div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#3B82F6]" />
          Email Verified
        </span>
      </header>

      <main className="w-full max-w-md mx-auto my-auto py-8">
        <div className="nmc-surface rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="space-y-2">
            <h1 className="text-[22px] font-semibold text-[#111827] leading-snug">
              {step === 'email'
                ? 'Monitor your assigned battery pack'
                : 'Verify your email address'}
            </h1>
            <p className="text-[13.5px] text-[#64748B] leading-relaxed">
              {step === 'email'
                ? 'Sign in with the email address linked to your NMC 60V battery by your fleet administrator. No password is required.'
                : 'Enter the 6-digit verification code from your inbox, or open the magic sign-in link sent to your email.'}
            </p>
          </div>

          {sessionExpiredMessage && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[12.5px] text-amber-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{sessionExpiredMessage}</span>
            </div>
          )}

          {!isConfigured && (
            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="text-[12px] font-semibold text-[#111827]">
                Backend configuration required for live OTP sign-in
              </div>
              <p className="text-[12px] text-[#64748B] leading-relaxed">
                Set <code className="font-mono text-[#0B1220]">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono text-[#0B1220]">VITE_SUPABASE_ANON_KEY</code> in{' '}
                <code className="font-mono text-[#0B1220]">.env</code> to enable live email
                verification and database RLS.
              </p>
            </div>
          )}

          {step === 'email' ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="customer-email"
                  className="block text-[12.5px] font-medium text-[#111827]"
                >
                  Registered email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="customer-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.in"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#DCE3EC] bg-white text-[14px] text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/15 transition"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !isConfigured}
                className="w-full h-11 rounded-xl bg-[#0B1220] hover:bg-[#172236] disabled:bg-slate-200 disabled:text-slate-500 text-white text-[13.5px] font-medium flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed"
              >
                <span>
                  {submitting ? 'Sending verification code…' : 'Send verification code'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {info && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[12.5px] text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{info}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="customer-otp"
                  className="block text-[12.5px] font-medium text-[#111827]"
                >
                  6-digit verification code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="customer-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={8}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#DCE3EC] bg-white font-mono text-[15px] tracking-[0.2em] text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/15 transition"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-[12.5px] text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-xl bg-[#0B1220] hover:bg-[#172236] disabled:opacity-50 text-white text-[13.5px] font-medium flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>{submitting ? 'Verifying…' : 'Verify and continue'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between text-[12px] pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setOtp('');
                    setError(null);
                    setInfo(null);
                  }}
                  className="text-[#64748B] hover:text-[#111827] font-medium cursor-pointer"
                >
                  Change email
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSendCode}
                  className="text-[#3B82F6] hover:text-[#2563EB] font-medium cursor-pointer"
                >
                  Resend code
                </button>
              </div>
            </form>
          )}

          {!isConfigured && (
            <div className="pt-4 border-t border-[#E4E9F0] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64748B]">
                  Illustrative Demo Mode
                </span>
                <span className="text-[11px] text-[#64748B]">Sample data only</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  enterDemoSession(email.trim() || 'aarav.mehta@voltmove.in')
                }
                className="w-full h-11 rounded-xl border border-[#0B1220] bg-white hover:bg-[#F8FAFC] text-[#0B1220] text-[13.5px] font-medium flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>Preview with Illustrative Demo Data</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="w-full max-w-md mx-auto text-center text-[11.5px] text-[#64748B] pb-safe">
        Access is strictly restricted to batteries assigned to your verified email.
      </footer>
    </div>
  );
}
