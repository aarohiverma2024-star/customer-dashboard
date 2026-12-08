import { FormEvent, useState } from 'react';
import { ArrowRight } from 'lucide-react';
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
      `Verification code and sign-in link sent to ${email.trim().toLowerCase()}.`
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
    <div className="min-h-screen bg-white text-[#111827] flex flex-col justify-between">
      {/* Minimal Architectural Header */}
      <header className="border-b border-[#E6EAF0] pt-safe">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-[52px] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-[17px] h-[17px]" />
            <span className="text-[12.5px] font-semibold tracking-[0.04em] uppercase text-[#0B1220]">
              NMC Fleet
            </span>
          </div>
          <span className="font-mono text-[10.5px] tracking-[0.06em] uppercase text-[#64748B]">
            60V · 16S Companion
          </span>
        </div>
      </header>

      {/* Main Open Editorial Layout */}
      <main className="flex-1 flex items-center">
        <div className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Editorial Context (Desktop) / Compact Intro (Mobile) */}
            <div className="lg:col-span-6 space-y-5 max-w-md">
              <div className="nmc-kicker">Customer Telemetry Portal</div>
              <h1 className="text-[28px] sm:text-[34px] font-medium text-[#0B1220] leading-[1.15] tracking-[-0.032em]">
                {step === 'email'
                  ? 'Your assigned battery pack, in clear view.'
                  : 'Confirm your verification code.'}
              </h1>
              <p className="text-[14px] text-[#64748B] leading-[1.65]">
                {step === 'email'
                  ? 'Sign in with the email address linked to your NMC 60V pack by your fleet administrator. Access is passwordless and verified per session.'
                  : `Enter the 6-digit code sent to ${email
                      .trim()
                      .toLowerCase()}, or open the sign-in link in your inbox.`}
              </p>

              <div className="hidden lg:grid grid-cols-2 gap-6 pt-6 border-t border-[#E6EAF0]">
                <div>
                  <div className="font-mono text-[11px] text-[#0B1220] font-medium">
                    Daly BMS + GNSS
                  </div>
                  <p className="text-[12px] text-[#64748B] mt-1 leading-relaxed">
                    State of charge, terminal voltage, pack current, and 1-minute wake
                    location fixes.
                  </p>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-[#0B1220] font-medium">
                    Isolated Access
                  </div>
                  <p className="text-[12px] text-[#64748B] mt-1 leading-relaxed">
                    Row-level authorization restricts every query strictly to your
                    assigned pack.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Precision Form */}
            <div className="lg:col-span-5 lg:col-start-8 w-full max-w-sm space-y-7">
              {sessionExpiredMessage && (
                <div className="border-l-2 border-[#F59E0B] pl-3.5 py-0.5 text-[12.5px] text-[#92400E]">
                  {sessionExpiredMessage}
                </div>
              )}

              {step === 'email' ? (
                <form onSubmit={handleSendCode} className="space-y-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="customer-email"
                      className="block nmc-kicker text-[#475569]"
                    >
                      Registered Email
                    </label>
                    <input
                      id="customer-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.in"
                      className="w-full h-11 px-3.5 rounded-md border border-[#CBD5E1] bg-white text-[14px] text-[#0B1220] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0B1220] transition-colors"
                    />
                  </div>

                  {error && (
                    <div className="border-l-2 border-[#EF4444] pl-3.5 py-0.5 text-[12.5px] text-[#B91C1C]">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !isConfigured}
                    className="w-full h-11 px-4 rounded-md bg-[#0B1220] hover:bg-[#182338] disabled:bg-[#F1F5F9] disabled:text-[#94A3B8] text-white text-[13.5px] font-medium flex items-center justify-between transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>
                      {submitting
                        ? 'Dispatching verification code…'
                        : 'Send verification code'}
                    </span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  {info && (
                    <div className="border-l-2 border-[#10B981] pl-3.5 py-0.5 text-[12.5px] text-[#065F46]">
                      {info}
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="customer-otp"
                        className="block nmc-kicker text-[#475569]"
                      >
                        6-Digit Verification Code
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setStep('email');
                          setOtp('');
                          setError(null);
                          setInfo(null);
                        }}
                        className="text-[11.5px] text-[#64748B] hover:text-[#0B1220] underline underline-offset-2 cursor-pointer"
                      >
                        Change email
                      </button>
                    </div>
                    <input
                      id="customer-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      maxLength={8}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="000000"
                      className="w-full h-11 px-3.5 rounded-md border border-[#CBD5E1] bg-white font-mono text-[17px] tracking-[0.28em] text-[#0B1220] placeholder:text-[#CBD5E1] focus:outline-none focus:border-[#0B1220] transition-colors"
                    />
                  </div>

                  {error && (
                    <div className="border-l-2 border-[#EF4444] pl-3.5 py-0.5 text-[12.5px] text-[#B91C1C]">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-11 px-4 rounded-md bg-[#0B1220] hover:bg-[#182338] disabled:opacity-50 text-white text-[13.5px] font-medium flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span>{submitting ? 'Verifying…' : 'Verify and open pack'}</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>

                  <div className="pt-1">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSendCode}
                      className="text-[12px] text-[#64748B] hover:text-[#0B1220] underline underline-offset-4 cursor-pointer"
                    >
                      Resend verification code
                    </button>
                  </div>
                </form>
              )}

              {!isConfigured && (
                <div className="pt-6 border-t border-[#E6EAF0] space-y-3.5">
                  <div className="space-y-1">
                    <div className="nmc-kicker">Environment Notice</div>
                    <p className="text-[12px] text-[#64748B] leading-relaxed">
                      Live email OTP requires{' '}
                      <code className="font-mono text-[11px] text-[#0B1220]">
                        VITE_SUPABASE_URL
                      </code>{' '}
                      and{' '}
                      <code className="font-mono text-[11px] text-[#0B1220]">
                        VITE_SUPABASE_ANON_KEY
                      </code>{' '}
                      in <code className="font-mono text-[11px] text-[#0B1220]">.env</code>.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      enterDemoSession(email.trim() || 'aarav.mehta@voltmove.in')
                    }
                    className="w-full h-10 px-3.5 rounded-md border border-[#0B1220] bg-white hover:bg-[#F8FAFC] text-[#0B1220] text-[13px] font-medium flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span>Open Illustrative Demo Data</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Architectural Footer */}
      <footer className="border-t border-[#E6EAF0] pb-safe">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11.5px] text-[#94A3B8]">
          <span>NMC Fleet Customer Companion</span>
          <span>Server-enforced battery assignment per verified email</span>
        </div>
      </footer>
    </div>
  );
}
