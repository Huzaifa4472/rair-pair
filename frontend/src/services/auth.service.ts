import { apiRequest } from "./http";

export type UserRole = "customer" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
}

export const authService = {
  register(payload: RegisterPayload) {
    return apiRequest<{ user: AuthUser }>("/auth/register", { method: "POST", body: payload });
  },

  login(payload: LoginPayload) {
    return apiRequest<{ user: AuthUser }>("/auth/login", { method: "POST", body: payload });
  },

  me() {
    return apiRequest<{ user: AuthUser }>("/auth/me");
  },

  updateProfile(payload: UpdateProfilePayload) {
    return apiRequest<{ user: AuthUser }>("/auth/me", { method: "PATCH", body: payload });
  },

  changePassword(currentPassword: string, password: string) {
    return apiRequest<{ user: AuthUser }>("/auth/password", {
      method: "PATCH",
      body: { currentPassword, password },
    });
  },

  logout() {
    return apiRequest<null>("/auth/logout", { method: "POST" });
  },

  forgotPassword(email: string) {
    return apiRequest<null>("/auth/forgot-password", {
      method: "POST",
      body: { email },
    });
  },

  verifyOtp(email: string, otp: string) {
    return apiRequest<{ resetToken: string }>("/auth/verify-otp", {
      method: "POST",
      body: { email, otp },
    });
  },

  resetPassword(email: string, resetToken: string, password: string) {
    return apiRequest<{ user: AuthUser }>("/auth/reset-password", {
      method: "POST",
      body: { email, resetToken, password },
    });
  },
};
