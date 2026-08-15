"use client";

import { useState, type SubmitEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Reveal from "@/components/Reveal";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/services/http";

const inputClasses =
  "mt-1 w-full rounded-lg border border-paper bg-cream px-4 py-2 text-charcoal placeholder:text-brown/40 outline-none transition-colors focus:border-secondary";

export default function SignupPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({ name, email, password });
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
        <div className="relative hidden min-h-[460px] lg:block">
          <Image
            src="/authCard.png"
            alt="Rare Pair — thrifted kicks, authenticated"
            fill
            sizes="(min-width: 1024px) 50vw, 0px"
            className="object-cover"
            priority
          />
        </div>

        <div className="relative flex flex-col justify-center overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -top-20 right-[-15%] h-64 w-64 rounded-full bg-secondary/10 blur-3xl" />

          <span className="relative w-fit rounded-full bg-secondary/15 px-3 py-1 text-[10px] uppercase tracking-widest text-secondary">
            Join us
          </span>
          <h1 className="relative mt-3 font-display text-2xl uppercase tracking-tight text-forest">
            Create Account
          </h1>
          <p className="relative mt-1 text-sm text-brown">
            Sign up to track orders and save your favorite pairs.
          </p>

          <form className="relative mt-5 space-y-3" onSubmit={handleSubmit}>
            {error ? (
              <p className="rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">{error}</p>
            ) : null}

            <div>
              <label htmlFor="name" className="text-xs uppercase tracking-wide text-brown">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Jane Doe"
                className={inputClasses}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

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
              <label htmlFor="password" className="text-xs uppercase tracking-wide text-brown">
                Password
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
              className="w-full rounded-full bg-secondary px-6 py-2.5 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {submitting ? "Creating Account…" : "Create Account"}
            </button>
          </form>

          <p className="relative mt-4 text-center text-xs text-brown/60">
            Already have an account?{" "}
            <Link href="/login" className="text-secondary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </Reveal>
  );
}
