import { FormEvent, useRef, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { BrandMark } from './BrandMark';

function PackCadSchematic() {
  return (
    <svg
      viewBox="0 0 320 108"
      fill="none"
      className="w-full max-w-[300px] h-auto select-none"
      aria-hidden="true"
    >
      {/* Outer anodized pack enclosure */}
      <rect
        x="8"
        y="18"
        width="276"
        height="74"
        rx="4"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1"
      />
      {/* High-current terminal lugs */}
      <rect
        x="284"
        y="33"
        width="10"
        height="14"
        rx="1.5"
        stroke="#3B82F6"
        strokeWidth="1.2"
      />
      <rect
        x="284"
        y="63"
        width="10"
        height="14"
        rx="1.5"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="1.2"
      />
      {/* 16S internal cell array schematic */}
      {Array.from({ length: 16 }).map((_, idx) => {
        const x = 18 + idx * 16;
        const active = idx < 12;
        return (
          <rect
            key={idx}
            x={x}
            y="28"
            width="11"
            height="54"
            rx="1.5"
            fill={active ? 'rgba(59,130,246,0.16)' : 'rgba(255,255,255,0.03)'}
            stroke={active ? 'rgba(96,165,250,0.55)' : 'rgba(255,255,255,0.12)'}
            strokeWidth="0.9"
          />
        );
      })}
      {/* Daly BMS sense bus line */}
      <path
        d="M18 11H274"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="0.8"
        strokeDasharray="2 3"
      />
      <circle cx="18" cy="11" r="1.8" fill="#3B82F6" />
      <circle cx="274" cy="11" r="1.8" fill="rgba(255,255,255,0.4)" />
      <text
        x="18"
        y="104"
        fill="rgba(255,255,255,0.38)"
        fontSize="8.5"
        fontFamily="var(--font-mono)"
        letterSpacing="0.08em"
      >
        NMC 60V · 16S 21700 · DALY BMS + GNSS
      </text>
    </svg>
  );
}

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
    <div className="min-h-screen bg-white text-[#111827] flex flex-col lg:grid lg:grid-cols-12">
      {/* Hardware Identity Monolith (Top stage on mobile, Left 5-col stage on desktop) */}
      <aside className="bg-[#0B1220] text-white lg:col-span-5 flex flex-col justify-between px-6 sm:px-10 pt-safe">
        <div className="pt-5 pb-6 lg:pt-8 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-5 h-5" inverted />
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-white">
              NMC Fleet
            </span>
          </div>
          <span className="font-mono text-[10.5px] text-white/45">
            Customer Companion
          </span>
        </div>

        <div className="py-4 lg:py-12 space-y-6">
          <PackCadSchematic />
          <div className="space-y-2 max-w-sm">
            <h1 className="font-display text-[25px] sm:text-[31px] font-medium tracking-[-0.03em] leading-[1.16] text-white">
              Monitor your assigned NMC battery pack.
            </h1>
            <p className="text-[13px] text-slate-400 leading-relaxed hidden sm:block">
              State of charge, terminal voltage, pack current, trip distance split, and
              last known GNSS location.
            </p>
          </div>
        </div>

        <div className="pb-5 pt-2 lg:pb-8 text-[11.5px] text-white/40 hidden lg:block">
          Your account only accesses the battery pack assigned to your verified email.
        </div>
      </aside>

      {/* Verification Stage */}
      <main className="flex-1 lg:col-span-7 flex flex-col justify-between px-6 sm:px-12 lg:px-20 py-8 sm:py-12 pb-safe">
        <div className="w-full max-w-[380px] mx-auto my-auto space-y-7">
          <div className="space-y-2">
            <h2 className="font-display text-[21px] sm:text-[23px] font-semibold text-[#101B2D] tracking-[-0.025em]">
              {step === 'email' ? 'Sign in with your email' : 'Enter verification code'}
            </h2>
            <p className="text-[13.5px] text-[#64748B] leading-relaxed">
              {step === 'email'
                ? 'Use the email address linked to your battery by your fleet administrator. No password is required.'
                : `Enter the 6-digit code sent to ${email
                    .trim()
                    .toLowerCase()}, or open the magic link in your email.`}
            </p>
          </div>

          {sessionExpiredMessage && (
            <div className="border-l-2 border-[#F59E0B] pl-3.5 py-0.5 text-[12.5px] text-[#92400E]">
              {sessionExpiredMessage}
            </div>
          )}

          {step === 'email' ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="customer-email"
                  className="block text-[12.5px] font-medium text-[#334155]"
                >
                  Registered email
                </label>
                <input
                  id="customer-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.in"
                  className="w-full h-12 px-3.5 rounded-lg bg-[#F5F7FA] border border-transparent text-[14.5px] text-[#0B1220] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#0B1220] focus:outline-none transition-all"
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
                className="w-full h-12 px-4 rounded-lg bg-[#0B1220] hover:bg-[#172236] active:scale-[0.99] disabled:bg-[#F1F5F9] disabled:text-[#94A3B8] text-white text-[13.5px] font-medium flex items-center justify-between transition-all cursor-pointer disabled:cursor-not-allowed"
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
                  <span className="text-[#059669] font-medium">{info}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('email');
                      setOtp('');
                      setError(null);
                      setInfo(null);
                    }}
                    className="text-[#64748B] hover:text-[#0B1220] underline underline-offset-2 cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              )}

              {/* Tactile 6-Slot OTP Field */}
              <div className="space-y-2">
                <label
                  htmlFor="customer-otp"
                  className="block text-[12.5px] font-medium text-[#334155]"
                >
                  6-digit code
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
                          className={`h-12 rounded-lg flex items-center justify-center font-mono text-[18px] font-medium transition-all ${
                            isActiveSlot
                              ? 'bg-white border-[1.5px] border-[#0B1220] text-[#0B1220]'
                              : char
                              ? 'bg-white border border-[#CBD5E1] text-[#0B1220]'
                              : 'bg-[#F5F7FA] border border-transparent text-[#94A3B8]'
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
                <div className="border-l-2 border-[#EF4444] pl-3.5 py-0.5 text-[12.5px] text-[#B91C1C]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || otp.length < 6}
                className="w-full h-12 px-4 rounded-lg bg-[#0B1220] hover:bg-[#172236] active:scale-[0.99] disabled:bg-[#F1F5F9] disabled:text-[#94A3B8] text-white text-[13.5px] font-medium flex items-center justify-between transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                <span>{submitting ? 'Verifying…' : 'Verify and continue'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleSendCode}
                className="text-[12.5px] text-[#64748B] hover:text-[#0B1220] underline underline-offset-4 cursor-pointer"
              >
                Resend verification code
              </button>
            </form>
          )}

          {/* Progressive Disclosure for Illustrative Demo Mode when Supabase .env is absent */}
          {!isConfigured && (
            <div className="pt-6 border-t border-[#ECEFF4] space-y-3">
              <button
                type="button"
                onClick={() =>
                  enterDemoSession(email.trim() || 'aarav.mehta@voltmove.in')
                }
                className="w-full h-11 px-4 rounded-lg border border-[#0B1220] bg-white hover:bg-[#F5F7FA] active:scale-[0.99] text-[#0B1220] text-[13.5px] font-medium flex items-center justify-between transition-all cursor-pointer"
              >
                <span>Explore with Illustrative Demo Data</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>

              <div>
                <button
                  type="button"
                  onClick={() => setShowEnvDetails((v) => !v)}
                  aria-expanded={showEnvDetails}
                  className="inline-flex items-center gap-1 text-[11.5px] text-[#64748B] hover:text-[#0B1220] cursor-pointer"
                >
                  <span>Live Supabase OTP not configured in this environment</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showEnvDetails ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showEnvDetails && (
                  <p className="mt-1.5 text-[11.5px] text-[#64748B] leading-relaxed">
                    Add <code className="font-mono text-[#0B1220]">VITE_SUPABASE_URL</code>{' '}
                    and{' '}
                    <code className="font-mono text-[#0B1220]">
                      VITE_SUPABASE_ANON_KEY
                    </code>{' '}
                    to <code className="font-mono text-[#0B1220]">.env</code> and apply{' '}
                    <code className="font-mono text-[#0B1220]">supabase/schema.sql</code> to
                    enable live email verification.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-full max-w-[380px] mx-auto pt-8 text-[11.5px] text-[#94A3B8] lg:hidden">
          Access restricted to packs assigned to your verified email.
        </div>
      </main>
    </div>
  );
}
