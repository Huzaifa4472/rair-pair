"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function AdminTopbarUser() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const initial = user?.name?.[0]?.toUpperCase() ?? "A";

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <div className="flex items-center gap-2 rounded-full border border-paper bg-beige py-1 pl-1 pr-1.5">
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-forest font-display text-xs text-cream">
        {initial}
      </div>
      <span className="text-sm font-medium text-charcoal">{user?.name ?? "Admin"}</span>
      <button
        type="button"
        onClick={handleLogout}
        className="rounded-full px-2 py-1 text-xs text-brown/60 transition-colors hover:text-secondary"
      >
        Logout
      </button>
    </div>
  );
}
