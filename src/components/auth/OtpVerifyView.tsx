"use client";

import { useRef, useState, useTransition, KeyboardEvent, ClipboardEvent } from "react";
import { motion, Variants } from "framer-motion";
import { Sparkles, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { verifyOtp, sendOtp } from "@/lib/auth/actions";
import toast from "react-hot-toast";

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

interface OtpVerifyViewProps {
  email: string;
}

export default function OtpVerifyView({ email }: OtpVerifyViewProps) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [isPending, startTransition] = useTransition();
  const [isResending, startResendTransition] = useTransition();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  function focusNext(index: number) {
    inputs.current[index + 1]?.focus();
  }
  function focusPrev(index: number) {
    inputs.current[index - 1]?.focus();
  }

  function handleChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    if (digit) focusNext(index);
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index]) focusPrev(index);
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = Array(6).fill("");
    pasted.split("").forEach((d, i) => { next[i] = d; });
    setDigits(next);
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  }

  function handleVerify() {
    const code = digits.join("");
    if (code.length < 6) {
      toast.error("Please enter all 6 digits.");
      return;
    }

    startTransition(async () => {
      const result = await verifyOtp(email, code);
      if (result?.error) {
        toast.error(result.error);
        setDigits(Array(6).fill(""));
        inputs.current[0]?.focus();
      }
    });
  }

  function handleResend() {
    startResendTransition(async () => {
      const result = await sendOtp(email);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("New code sent! Check your inbox.");
        setDigits(Array(6).fill(""));
        inputs.current[0]?.focus();
      }
    });
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-white px-4">
      {/* Background orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-1/4 left-1/4 size-[500px] rounded-full bg-indigo-500/5 blur-[120px]"
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-0 right-1/4 size-[400px] rounded-full bg-purple-500/5 blur-[100px]"
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </div>

      <motion.div
        className="relative w-full max-w-md"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } } }}
      >
        {/* Logo */}
        <motion.div variants={itemVariants} className="mb-10 flex flex-col items-center gap-4">
          <Link href="/" className="group flex items-center gap-2.5 transition-transform hover:scale-105">
            <div className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-xl shadow-indigo-500/20">
              <Sparkles className="size-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-black">LinkAethr</span>
          </Link>
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-black">Check your email</h1>
            <p className="mt-2 text-sm text-gray-500">
              We sent a 6-digit code to{" "}
              <span className="font-semibold text-indigo-600">{email}</span>
            </p>
          </div>
        </motion.div>

        {/* Card */}
        <motion.div
          variants={itemVariants}
          className="relative overflow-hidden rounded-3xl border border-gray-100 bg-white/40 p-1 shadow-[0_20px_50px_rgba(0,0,0,0.05)] backdrop-blur-3xl"
        >
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-transparent" />
          <div className="rounded-[22px] bg-white/80 p-8 space-y-6">

            {/* OTP inputs */}
            <div className="flex justify-center gap-3">
              {digits.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { inputs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  onPaste={handlePaste}
                  disabled={isPending}
                  className="size-12 rounded-xl border border-gray-200 bg-gray-50 text-center text-xl font-bold text-black
                    transition-all focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2
                    focus:ring-indigo-500/20 disabled:opacity-50"
                />
              ))}
            </div>

            {/* Verify button */}
            <button
              onClick={handleVerify}
              disabled={isPending || digits.join("").length < 6}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500
                to-purple-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-500/20
                transition-all hover:shadow-indigo-500/30 hover:scale-[1.01] active:scale-[0.98]
                disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Verifying…
                </>
              ) : (
                "Verify code"
              )}
            </button>

            {/* Resend */}
            <p className="text-center text-sm text-gray-500">
              Didn&apos;t receive it?{" "}
              <button
                onClick={handleResend}
                disabled={isResending || isPending}
                className="font-semibold text-indigo-600 hover:underline underline-offset-4 disabled:opacity-50"
              >
                {isResending ? "Sending…" : "Resend code"}
              </button>
            </p>
          </div>
        </motion.div>

        {/* Back link */}
        <motion.div variants={itemVariants} className="mt-8 flex justify-center">
          <Link
            href="/login"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Back to sign in
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
