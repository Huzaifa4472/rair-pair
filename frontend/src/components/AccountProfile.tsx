"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/auth.service";
import { ApiError } from "@/services/http";

const inputClasses =
  "mt-1.5 w-full rounded-lg border border-paper bg-cream px-4 py-2.5 text-charcoal placeholder:text-brown/40 outline-none transition-colors focus:border-secondary disabled:cursor-not-allowed disabled:bg-beige/60 disabled:text-brown/60";
const labelClasses = "text-xs uppercase tracking-wide text-brown";
const cardClasses = "rounded-3xl bg-beige p-6 sm:p-8";
const buttonClasses =
  "rounded-full bg-secondary px-6 py-2.5 font-display text-xs uppercase tracking-wide text-cream shadow-sm transition-all hover:scale-[1.02] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100";

function message(err: unknown, fallback: string) {
  return err instanceof ApiError ? err.message : fallback;
}

export default function AccountProfile() {
  const { user, updateProfile, logout } = useAuth();
  const router = useRouter();

  // AccountGuard only mounts this once the session resolved, so `user` is
  // already populated and the fields can seed straight from it.
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileDone, setProfileDone] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordDone, setPasswordDone] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  async function handleProfileSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileError(null);
    setProfileDone(false);
    setSavingProfile(true);

    try {
      await updateProfile({ name, phone });
      setProfileDone(true);
    } catch (err) {
      setProfileError(message(err, "Couldn't save your details. Please try again."));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError(null);
    setPasswordDone(false);

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords don't match");
      return;
    }

    setSavingPassword(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setPasswordDone(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(message(err, "Couldn't update your password. Please try again."));
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  if (!user) return null;

  const dirty = name !== user.name || phone !== (user.phone ?? "");

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <form className={cardClasses} onSubmit={handleProfileSubmit}>
          <h2 className="font-display text-lg uppercase tracking-tight text-forest">
            Profile Details
          </h2>
          <p className="mt-1 text-sm text-brown/70">
            This is the name and number we use for your deliveries.
          </p>

          <div className="mt-6 space-y-5">
            {profileError ? (
              <p className="rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">
                {profileError}
              </p>
            ) : null}
            {profileDone ? (
              <p className="rounded-lg bg-forest/10 px-3 py-2 text-sm text-forest">
                Details saved.
              </p>
            ) : null}

            <div>
              <label htmlFor="name" className={labelClasses}>
                Full Name
              </label>
              <input
                id="name"
                name="name"
                required
                autoComplete="name"
                className={inputClasses}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="email" className={labelClasses}>
                Email
              </label>
              <input id="email" name="email" disabled className={inputClasses} value={user.email} />
              <p className="mt-1.5 text-[11px] text-brown/50">
                Your email is your login and links your order history — contact us to change it.
              </p>
            </div>

            <div>
              <label htmlFor="phone" className={labelClasses}>
                Phone
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="03xx xxxxxxx"
                className={inputClasses}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <button type="submit" disabled={savingProfile || !dirty} className={buttonClasses}>
              {savingProfile ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>

        <form className={cardClasses} onSubmit={handlePasswordSubmit}>
          <h2 className="font-display text-lg uppercase tracking-tight text-forest">
            Change Password
          </h2>
          <p className="mt-1 text-sm text-brown/70">Use at least 6 characters.</p>

          <div className="mt-6 space-y-5">
            {passwordError ? (
              <p className="rounded-lg bg-secondary/10 px-3 py-2 text-sm text-secondary">
                {passwordError}
              </p>
            ) : null}
            {passwordDone ? (
              <p className="rounded-lg bg-forest/10 px-3 py-2 text-sm text-forest">
                Password updated.
              </p>
            ) : null}

            <div>
              <label htmlFor="currentPassword" className={labelClasses}>
                Current Password
              </label>
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className={inputClasses}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="newPassword" className={labelClasses}>
                  New Password
                </label>
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className={inputClasses}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="confirmPassword" className={labelClasses}>
                  Confirm New Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className={inputClasses}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" disabled={savingPassword} className={buttonClasses}>
              {savingPassword ? "Updating…" : "Update Password"}
            </button>
          </div>
        </form>
      </div>

      <aside className={`${cardClasses} h-fit`}>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-forest font-display text-base text-cream">
            {user.name[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-sm uppercase text-forest">{user.name}</p>
            <p className="truncate text-xs text-brown/60">{user.email}</p>
          </div>
        </div>

        <dl className="mt-6 space-y-3 border-t border-paper pt-5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-brown/60">Phone</dt>
            <dd className="truncate text-charcoal">{user.phone || "—"}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-brown/60">Account type</dt>
            <dd className="capitalize text-charcoal">{user.role}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 w-full rounded-full border border-paper px-5 py-2.5 font-display text-xs uppercase tracking-wide text-brown transition-colors hover:border-secondary hover:text-secondary"
        >
          Logout
        </button>
      </aside>
    </div>
  );
}
