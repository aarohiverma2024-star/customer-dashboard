import { FormEvent, useRef, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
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
  const [otpFocused, setOtpFocused] = useState(false);
  const [showEnvDetails, setShowEnvDetails] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const otpInputRef = useRef<HTMLInputElement>(null);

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
    setInfo(`Code sent to ${email.trim().toLowerCase()}`);
    window.setTimeout(() => otpInputRef.current?.focus(), 60);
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
    <div className="min-h-screen nmc-warm-canvas text-[#090909] flex flex-col justify-between px-4 sm:px-8 py-4 pt-safe pb-safe">
      {/* Top Floating Pill Header */}
      <header className="w-full max-w-md mx-auto flex items-center justify-between gap-2">
        <div className="h-[40px] px-3.5 rounded-full bg-white/85 shadow-[0_2px_10px_rgba(9,9,9,0.03)] inline-flex items-center gap-2">
          <BrandMark className="w-[18px] h-[18px]" />
          <span className="font-display text-[13.5px] font-medium text-[#090909]">
            NMC Fleet
          </span>
        </div>

        <span className="h-[36px] px-3.5 rounded-full bg-white/75 text-[12px] text-[#5C6472] inline-flex items-center">
          60V · 16S Companion
        </span>
      </header>

      {/* Main Centered Mobile-First Verification Vessel */}
      <main className="w-full max-w-md mx-auto my-auto py-8 space-y-4">
        <div className="px-1 space-y-1.5">
          <h1 className="font-display text-[34px] sm:text-[40px] font-light text-[#090909] tracking-[-0.03em] leading-[1.08]">
            {step === 'email' ? 'Battery Companion' : 'Verify email'}
          </h1>
          <p className="text-[13.5px] text-[#5C6472] leading-relaxed">
            {step === 'email'
              ? 'Sign in with the email address linked to your NMC battery pack by your fleet administrator.'
              : `Enter the 6-digit code sent to ${email.trim().toLowerCase()}, or open the magic link in your email.`}
          </p>
        </div>

        <div className="nmc-vessel-light rounded-[30px] p-6 sm:p-7 space-y-5">
          {sessionExpiredMessage && (
            <div className="rounded-[18px] bg-[#F7E3B5] px-4 py-3 text-[12.5px] text-[#78450A]">
              {sessionExpiredMessage}
            </div>
          )}

          {step === 'email' ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="customer-email"
                  className="block text-[12.5px] font-medium text-[#2B2A26] pl-1"
                >
                  Sign in with your email
                </label>
                <input
                  id="customer-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.in"
                  className="w-full h-12 px-4 rounded-full bg-[#EFECE0] border border-transparent text-[14px] text-[#090909] placeholder:text-[#8A887C] focus:bg-white focus:border-[#1E1F22] focus:outline-none transition"
                />
              </div>

              {error && (
                <div className="rounded-[18px] bg-[#FADAD8] px-4 py-2.5 text-[12.5px] text-[#991B1B]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !isConfigured}
                className="w-full h-12 px-5 rounded-full bg-[#1E1F22] hover:bg-[#090909] active:scale-[0.99] disabled:bg-[#E5E3D7] disabled:text-[#8A887C] text-[#F6F5EE] text-[13.5px] font-medium flex items-center justify-between transition cursor-pointer disabled:cursor-not-allowed"
              >
                <span>
                  {submitting ? 'Sending verification code…' : 'Send verification code'}
                </span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              {info && (
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="text-[#166534] font-medium">{info}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('email');
                      setOtp('');
                      setError(null);
                      setInfo(null);
                    }}
                    className="text-[#5C6472] hover:text-[#090909] underline underline-offset-2 cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <label
                  htmlFor="customer-otp"
                  className="block text-[12.5px] font-medium text-[#2B2A26] pl-1"
                >
                  6-digit verification code
                </label>

                <div className="relative">
                  <div className="grid grid-cols-6 gap-2" aria-hidden="true">
                    {Array.from({ length: 6 }).map((_, idx) => {
                      const char = otp[idx] ?? '';
                      const isActiveSlot =
                        otpFocused &&
                        (idx === otp.length || (otp.length >= 6 && idx === 5));
                      return (
                        <div
                          key={idx}
                          className={`h-12 rounded-[16px] flex items-center justify-center font-mono text-[18px] font-medium transition-all ${
                            isActiveSlot
                              ? 'bg-white border-[1.5px] border-[#1E1F22] text-[#090909]'
                              : char
                              ? 'bg-white border border-[#D8D0AA] text-[#090909]'
                              : 'bg-[#EFECE0] border border-transparent text-[#8A887C]'
                          }`}
                        >
                          {char}
                        </div>
                      );
                    })}
                  </div>

                  <input
                    ref={otpInputRef}
                    id="customer-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={6}
                    value={otp}
                    onFocus={() => setOtpFocused(true)}
                    onBlur={() => setOtpFocused(false)}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))
                    }
                    className="absolute inset-0 w-full h-full opacity-0 cursor-text"
                    aria-label="Enter 6-digit verification code"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-[18px] bg-[#FADAD8] px-4 py-2.5 text-[12.5px] text-[#991B1B]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || otp.length < 6}
                className="w-full h-12 px-5 rounded-full bg-[#1E1F22] hover:bg-[#090909] active:scale-[0.99] disabled:bg-[#E5E3D7] disabled:text-[#8A887C] text-[#F6F5EE] text-[13.5px] font-medium flex items-center justify-between transition cursor-pointer disabled:cursor-not-allowed"
              >
                <span>{submitting ? 'Verifying…' : 'Verify and continue'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleSendCode}
                className="text-[12.5px] text-[#5C6472] hover:text-[#090909] underline underline-offset-4 cursor-pointer"
              >
                Resend verification code
              </button>
            </form>
          )}

          {!isConfigured && (
            <div className="pt-4 border-t border-[#E6E3D6] space-y-3">
              <button
                type="button"
                onClick={() =>
                  enterDemoSession(email.trim() || 'aarav.mehta@voltmove.in')
                }
                className="w-full h-11 px-5 rounded-full bg-[#EFECE0] hover:bg-[#E5E1CE] active:scale-[0.99] border border-[#1E1F22]/20 text-[#090909] text-[13px] font-medium flex items-center justify-between transition cursor-pointer"
              >
                <span>Explore with Illustrative Demo Data</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>

              <div>
                <button
                  type="button"
                  onClick={() => setShowEnvDetails((v) => !v)}
                  aria-expanded={showEnvDetails}
                  className="inline-flex items-center gap-1 text-[11.5px] text-[#5C6472] hover:text-[#090909] cursor-pointer"
                >
                  <span>Live Supabase OTP not configured in this environment</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showEnvDetails ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showEnvDetails && (
                  <p className="mt-1.5 text-[11.5px] text-[#5C6472] leading-relaxed">
                    Add <code className="font-mono text-[#090909]">VITE_SUPABASE_URL</code>{' '}
                    and{' '}
                    <code className="font-mono text-[#090909]">
                      VITE_SUPABASE_ANON_KEY
                    </code>{' '}
                    to <code className="font-mono text-[#090909]">.env</code> to enable
                    live email OTP login.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="w-full max-w-md mx-auto text-center text-[11.5px] text-[#7A786E]">
        Your account only accesses the battery pack assigned to your verified email.
      </footer>
    </div>
  );
}
