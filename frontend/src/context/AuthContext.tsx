"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  authService,
  type AuthUser,
  type LoginPayload,
  type RegisterPayload,
  type UpdateProfilePayload,
} from "@/services/auth.service";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  verifyOnMount = true,
}: {
  children: React.ReactNode;
  /** Skip the initial /auth/me check — for route groups (e.g. login/signup/forgot-password) that never read session state. */
  verifyOnMount?: boolean;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>(verifyOnMount ? "loading" : "unauthenticated");

  useEffect(() => {
    if (!verifyOnMount) return;

    let cancelled = false;

    authService
      .me()
      .then(({ user }) => {
        if (!cancelled) {
          setUser(user);
          setStatus("authenticated");
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("unauthenticated");
      });

    return () => {
      cancelled = true;
    };
  }, [verifyOnMount]);

  const login = useCallback(async (payload: LoginPayload) => {
    const { user } = await authService.login(payload);
    setUser(user);
    setStatus("authenticated");
    return user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const { user } = await authService.register(payload);
    setUser(user);
    setStatus("authenticated");
    return user;
  }, []);

  const updateProfile = useCallback(async (payload: UpdateProfilePayload) => {
    const { user } = await authService.updateProfile(payload);
    setUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout().catch(() => {});
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo(
    () => ({ user, status, login, register, updateProfile, logout }),
    [user, status, login, register, updateProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
