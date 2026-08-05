import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";

const inputClasses =
  "mt-1.5 w-full rounded-lg border border-paper bg-cream px-4 py-2.5 text-charcoal placeholder:text-brown/40 outline-none transition-colors focus:border-secondary";

export default function ForgotPasswordPage() {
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
          <h1 className="relative mt-4 font-display text-2xl uppercase tracking-tight text-forest">
            Forgot Password
          </h1>
          <p className="relative mt-2 text-sm text-brown">
            Enter your email and we&rsquo;ll send you a link to reset your
            password.
          </p>

          <form className="relative mt-7 space-y-5">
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
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-secondary px-6 py-3 font-display text-sm uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg"
            >
              Send Reset Link
            </button>
          </form>

          <p className="relative mt-6 text-center text-xs text-brown/60">
            Remembered your password?{" "}
            <Link href="/login" className="text-secondary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </Reveal>
  );
}
