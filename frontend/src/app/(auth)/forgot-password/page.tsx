"use client";

import { useState, type SubmitEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { authService } from "@/services/auth.service";
import { ApiError } from "@/services/http";

const inputClasses =
  "mt-1.5 w-full rounded-lg border border-paper bg-cream px-4 py-2.5 text-charcoal placeholder:text-brown/40 outline-none transition-colors focus:border-secondary";

type Step = "email" | "otp" | "password" | "done";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSendCode(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await authService.forgotPassword(email);
      setStep("otp");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { resetToken } = await authService.verifyOtp(email, otp);
      setResetToken(resetToken);
      setStep("password");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await authService.resetPassword(email, resetToken, password);
      setStep("done");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendCode() {
    setError(null);
    setSubmitting(true);
    try {
      await authService.forgotPassword(email);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Reveal>
      <div className="relative grid overflow-hidden rounded-3xl bg-beige shadow-[0_30px_80px_-20px_rgba(20,30,25,0.6)] lg:grid-cols-2">
        <div className="relative hidden min-h-[520px] lg:block">
          <Image
            src="/authCard.png"
            alt="Rare Pair — thrifted kicks, authenticated"
            fill
            sizes="(min-width: 1024px) 50vw, 0px"
            className="object-cover"
            priority
          />
        </div>

        <div className="relative flex flex-col justify-center overflow-hidden p-8 sm:p-10">
          <div className="pointer-events-none absolute -top-20 right-[-15%] h-64 w-64 rounded-full bg-secondary/10 blur-3xl" />

          <span className="relative w-fit rounded-full bg-secondary/15 px-3 py-1 text-[10px] uppercase tracking-widest text-secondary">
            Reset password
          </span>

          {error ? (
            <p className="relative mt-4 rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">
              {error}
            </p>
          ) : null}

          {step === "email" ? (
            <>
              <h1 className="relative mt-4 font-display text-2xl uppercase tracking-tight text-forest">
                Forgot Password
              </h1>
              <p className="relative mt-2 text-sm text-brown">
                Enter your email and we&rsquo;ll send you a code to reset your password.
              </p>

              <form className="relative mt-7 space-y-5" onSubmit={handleSendCode}>
                <div>
                  <label htmlFor="email" className="text-xs uppercase tracking-wide text-brown">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    className={inputClasses}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
                >
                  {submitting ? "Sending…" : "Send Code"}
                </button>
              </form>
            </>
          ) : null}

          {step === "otp" ? (
            <>
              <h1 className="relative mt-4 font-display text-2xl uppercase tracking-tight text-forest">
                Enter Code
              </h1>
              <p className="relative mt-2 text-sm text-brown">
                We sent a 6-digit code to <span className="text-charcoal">{email}</span>.
              </p>

              <form className="relative mt-7 space-y-5" onSubmit={handleVerifyOtp}>
                <div>
                  <label htmlFor="otp" className="text-xs uppercase tracking-wide text-brown">
                    Verification Code
                  </label>
                  <input
                    id="otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={6}
                    placeholder="123456"
                    className={`${inputClasses} tracking-[0.5em]`}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
                >
                  {submitting ? "Verifying…" : "Verify Code"}
                </button>

                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={submitting}
                  className="w-full text-center text-xs text-brown/60 hover:text-secondary disabled:cursor-not-allowed"
                >
                  Resend code
                </button>
              </form>
            </>
          ) : null}

          {step === "password" ? (
            <>
              <h1 className="relative mt-4 font-display text-2xl uppercase tracking-tight text-forest">
                New Password
              </h1>
              <p className="relative mt-2 text-sm text-brown">
                Choose a new password for your account.
              </p>

              <form className="relative mt-7 space-y-5" onSubmit={handleResetPassword}>
                <div>
                  <label htmlFor="password" className="text-xs uppercase tracking-wide text-brown">
                    New Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    className={inputClasses}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="text-xs uppercase tracking-wide text-brown">
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    className={inputClasses}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
                >
                  {submitting ? "Updating…" : "Update Password"}
                </button>
              </form>
            </>
          ) : null}

          {step === "done" ? (
            <>
              <h1 className="relative mt-4 font-display text-2xl uppercase tracking-tight text-forest">
                Password Updated
              </h1>
              <p className="relative mt-2 text-sm text-brown">
                Your password has been reset. You can now sign in with your new password.
              </p>

              <Link
                href="/login"
                className="relative mt-7 block w-full rounded-full bg-secondary px-6 py-3 text-center font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
              >
                Go to Sign In
              </Link>
            </>
          ) : null}

          {step !== "done" ? (
            <p className="relative mt-6 text-center text-xs text-brown/60">
              Remembered your password?{" "}
              <Link href="/login" className="text-secondary hover:underline">
                Sign in
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </Reveal>
  );
}
