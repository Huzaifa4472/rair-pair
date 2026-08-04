export default function LoginPage() {
  return (
    <div className="rounded-2xl border border-charcoal/10 bg-white p-8 shadow-sm">
      <h1 className="text-xl font-semibold">Sign in</h1>
      <p className="mt-1 text-sm text-charcoal/60">Welcome back to Rare Pair.</p>

      <form className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            className="rounded-md border border-charcoal/20 px-3 py-2 text-sm outline-none focus:border-charcoal"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            className="rounded-md border border-charcoal/20 px-3 py-2 text-sm outline-none focus:border-charcoal"
          />
        </label>

        <button
          type="submit"
          className="mt-2 rounded-md bg-charcoal px-4 py-2 text-sm font-medium text-cream transition-opacity hover:opacity-90"
        >
          Sign in
        </button>
      </form>
    </div>
  );
}
