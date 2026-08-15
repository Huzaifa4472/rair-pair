"use client";

import { useState, type SubmitEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Reveal from "@/components/Reveal";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/services/http";

const inputClasses =
  "mt-1.5 w-full rounded-lg border border-paper bg-cream px-4 py-2.5 text-charcoal placeholder:text-brown/40 outline-none transition-colors focus:border-secondary";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const user = await login({ email, password });
      router.push(user.role === "admin" ? "/admin" : "/");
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
            Welcome back
          </span>
          <h1 className="relative mt-4 font-display text-2xl uppercase tracking-tight text-forest">
            Sign In
          </h1>
          <p className="relative mt-2 text-sm text-brown">
            Enter your details to access your account.
          </p>

          <form className="relative mt-7 space-y-5" onSubmit={handleSubmit}>
            {error ? (
              <p className="rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">{error}</p>
            ) : null}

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

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs uppercase tracking-wide text-brown">
                  Password
                </label>
                <Link href="/forgot-password" className="text-[11px] text-brown/50 hover:text-secondary">
                  Forgot?
                </Link>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className={inputClasses}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {submitting ? "Signing In…" : "Sign In"}
            </button>
          </form>

          <p className="relative mt-6 text-center text-xs text-brown/60">
            New to Rare Pair?{" "}
            <Link href="/signup" className="text-secondary hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </Reveal>
  );
}
