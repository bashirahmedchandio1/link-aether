"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { signIn, signUp, signInWithGoogle, sendOtp } from "@/lib/auth/actions";
import toast from "react-hot-toast";

// ─── Google Icon ─────────────────────────────────────────────────────────────
function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

// ─── Animations ───────────────────────────────────────────────────────────────
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};
const tabContentVariants: Variants = {
  hidden: { opacity: 0, x: 10 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: "easeOut" } },
  exit: { opacity: 0, x: -10, transition: { duration: 0.2 } },
};

type Tab = "signin" | "signup" | "otp";

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  disabled?: boolean;
}

function PasswordInput({ id, value, onChange, placeholder, disabled }: PasswordInputProps) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 pr-11 text-sm text-black
          placeholder:text-gray-400 transition-all focus:border-indigo-400 focus:bg-white
          focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function LoginView({ error }: { error?: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("signin");

  // Sign-in state
  const [siEmail, setSiEmail] = useState("");
  const [siPassword, setSiPassword] = useState("");
  const [siPending, startSiTransition] = useTransition();

  // Sign-up state
  const [suEmail, setSuEmail] = useState("");
  const [suPassword, setSuPassword] = useState("");
  const [suConfirm, setSuConfirm] = useState("");
  const [suPending, startSuTransition] = useTransition();
  const [suSuccess, setSuSuccess] = useState(false);

  // OTP state
  const [otpEmail, setOtpEmail] = useState("");
  const [otpPending, startOtpTransition] = useTransition();

  // Google state
  const [googlePending, startGoogleTransition] = useTransition();

  function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    if (!siEmail || !siPassword) { toast.error("Please fill in all fields."); return; }
    startSiTransition(async () => {
      const result = await signIn({ email: siEmail, password: siPassword });
      if (result?.error) toast.error(result.error);
    });
  }

  function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (!suEmail || !suPassword || !suConfirm) { toast.error("Please fill in all fields."); return; }
    if (suPassword !== suConfirm) { toast.error("Passwords don't match."); return; }
    if (suPassword.length < 6) { toast.error("Password must be at least 6 characters."); return; }
    startSuTransition(async () => {
      const result = await signUp({ email: suEmail, password: suPassword });
      if (result?.error) {
        toast.error(result.error);
      } else {
        setSuSuccess(true);
        toast.success("Account created! Check your email to confirm.");
      }
    });
  }

  function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!otpEmail) { toast.error("Please enter your email."); return; }
    startOtpTransition(async () => {
      const result = await sendOtp(otpEmail);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Code sent! Check your inbox.");
        router.push(`/verify-otp?email=${encodeURIComponent(otpEmail)}`);
      }
    });
  }

  function handleGoogle() {
    startGoogleTransition(async () => {
      const result = await signInWithGoogle();
      if (result?.error) toast.error(result.error);
    });
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "signin", label: "Sign In" },
    { key: "signup", label: "Sign Up" },
    { key: "otp", label: "Magic Link" },
  ];

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-white px-4 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Background orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-1/4 left-1/4 size-[500px] rounded-full bg-indigo-500/5 blur-[120px]"
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-1/2 right-1/4 size-[400px] rounded-full bg-purple-500/5 blur-[100px]"
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
        <motion.div
          className="absolute -bottom-1/4 left-1/3 size-[600px] rounded-full bg-pink-500/5 blur-[140px]"
          animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
      </div>

      <motion.div
        className="relative w-full max-w-md"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Logo */}
        <motion.div variants={itemVariants} className="mb-10 flex flex-col items-center gap-4">
          <Link href="/" className="group flex items-center gap-2.5 transition-transform hover:scale-105">
            <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl shadow-indigo-500/20 group-hover:shadow-indigo-500/30 transition-all">
              <Sparkles className="size-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-black">LinkAethr</span>
          </Link>
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-black sm:text-4xl">
              {tab === "signin" ? "Welcome back" : tab === "signup" ? "Get started" : "Sign in with email"}
            </h1>
            <p className="mt-2 text-base text-gray-500">Transform your social presence with AI</p>
          </div>
        </motion.div>

        {/* Auth Card */}
        <motion.div
          variants={itemVariants}
          className="relative overflow-hidden rounded-3xl border border-gray-100 bg-white/40 p-1 shadow-[0_20px_50px_rgba(0,0,0,0.05)] backdrop-blur-3xl"
        >
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-transparent" />

          <div className="rounded-[22px] bg-white/80 p-8 space-y-6">
            {/* Error from URL */}
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="rounded-xl border border-red-100 bg-red-50/50 px-4 py-3 text-sm font-medium text-red-600"
              >
                Authentication failed. Please try again.
              </motion.div>
            )}

            {/* Tabs */}
            <div className="flex rounded-xl bg-gray-100 p-1 gap-1">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
                    tab === t.key
                      ? "bg-white text-black shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {tab === "signin" && (
                <motion.form
                  key="signin"
                  variants={tabContentVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onSubmit={handleSignIn}
                  className="space-y-4"
                >
                  <div className="space-y-3">
                    <input
                      type="email"
                      value={siEmail}
                      onChange={(e) => setSiEmail(e.target.value)}
                      placeholder="Email address"
                      disabled={siPending}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-black
                        placeholder:text-gray-400 transition-all focus:border-indigo-400 focus:bg-white
                        focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
                    />
                    <PasswordInput
                      id="si-password"
                      value={siPassword}
                      onChange={setSiPassword}
                      placeholder="Password"
                      disabled={siPending}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={siPending}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500
                      to-purple-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/20
                      transition-all hover:shadow-indigo-500/30 hover:scale-[1.01] active:scale-[0.98]
                      disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {siPending ? <><Loader2 className="size-4 animate-spin" /> Signing in…</> : "Sign In"}
                  </button>

                  <Divider />

                  <GoogleButton onClick={handleGoogle} loading={googlePending} />
                </motion.form>
              )}

              {tab === "signup" && (
                <motion.div
                  key="signup"
                  variants={tabContentVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  {suSuccess ? (
                    <div className="rounded-xl border border-green-100 bg-green-50/60 px-5 py-6 text-center space-y-2">
                      <div className="text-2xl">📬</div>
                      <p className="font-semibold text-green-800">Check your email</p>
                      <p className="text-sm text-green-700">
                        We sent a confirmation link to <span className="font-bold">{suEmail}</span>.
                        Click it to activate your account.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSignUp} className="space-y-4">
                      <div className="space-y-3">
                        <input
                          type="email"
                          value={suEmail}
                          onChange={(e) => setSuEmail(e.target.value)}
                          placeholder="Email address"
                          disabled={suPending}
                          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-black
                            placeholder:text-gray-400 transition-all focus:border-indigo-400 focus:bg-white
                            focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
                        />
                        <PasswordInput
                          id="su-password"
                          value={suPassword}
                          onChange={setSuPassword}
                          placeholder="Password (min 6 characters)"
                          disabled={suPending}
                        />
                        <PasswordInput
                          id="su-confirm"
                          value={suConfirm}
                          onChange={setSuConfirm}
                          placeholder="Confirm password"
                          disabled={suPending}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={suPending}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500
                          to-purple-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/20
                          transition-all hover:shadow-indigo-500/30 hover:scale-[1.01] active:scale-[0.98]
                          disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {suPending ? <><Loader2 className="size-4 animate-spin" /> Creating account…</> : "Create Account"}
                      </button>

                      <Divider />

                      <GoogleButton onClick={handleGoogle} loading={googlePending} />
                    </form>
                  )}
                </motion.div>
              )}

              {tab === "otp" && (
                <motion.form
                  key="otp"
                  variants={tabContentVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onSubmit={handleSendOtp}
                  className="space-y-4"
                >
                  <p className="text-sm text-gray-500">
                    Enter your email and we&apos;ll send you a 6-digit code — no password needed.
                  </p>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                    <input
                      type="email"
                      value={otpEmail}
                      onChange={(e) => setOtpEmail(e.target.value)}
                      placeholder="Email address"
                      disabled={otpPending}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 py-3 text-sm text-black
                        placeholder:text-gray-400 transition-all focus:border-indigo-400 focus:bg-white
                        focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={otpPending}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500
                      to-purple-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/20
                      transition-all hover:shadow-indigo-500/30 hover:scale-[1.01] active:scale-[0.98]
                      disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {otpPending ? <><Loader2 className="size-4 animate-spin" /> Sending code…</> : "Send me a code"}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Terms */}
            <p className="text-center text-xs text-gray-400">
              By continuing, you agree to our{" "}
              <Link href="/terms" className="text-indigo-500 hover:underline underline-offset-4">Terms</Link>
              {" "}and{" "}
              <Link href="/privacy" className="text-indigo-500 hover:underline underline-offset-4">Privacy Policy</Link>
            </p>
          </div>
        </motion.div>

        {/* Footer branding */}
        <motion.div
          variants={itemVariants}
          className="mt-8 text-center text-xs font-semibold uppercase tracking-widest text-gray-300"
        >
          Enterprise Grade AI Automation
        </motion.div>
      </motion.div>
    </div>
  );
}

// ─── Shared sub-components ────────────────────────────────────────────────────
function Divider() {
  return (
    <div className="flex items-center gap-3">
      <div className="h-px flex-1 bg-gray-100" />
      <span className="text-xs font-medium text-gray-400">or</span>
      <div className="h-px flex-1 bg-gray-100" />
    </div>
  );
}

function GoogleButton({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl border
        border-gray-200 bg-white px-6 py-4 text-sm font-bold text-black transition-all
        hover:border-indigo-500/30 hover:bg-gray-50 hover:shadow-lg hover:shadow-indigo-500/5
        active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {loading ? <Loader2 className="size-5 animate-spin" /> : <GoogleIcon />}
      Continue with Google
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-transparent via-indigo-50/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
    </button>
  );
}
