import { apiFetchClient } from "./api";
import type { User, UserRole } from "./types";

const TOKEN_KEY = "eduaz_token";
const REFRESH_KEY = "eduaz_refresh";
const USER_KEY = "eduaz_user";

const ADMIN_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN", "EDITOR"];

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setSession(token: string, user: User, refreshToken?: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

type AuthPayload = {
  user: User;
  accessToken: string;
  refreshToken?: string;
};

export async function login(email: string, password: string) {
  const data = await apiFetchClient<AuthPayload>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (data?.accessToken && data.user) {
    setSession(data.accessToken, data.user, data.refreshToken);
    return data.user;
  }
  throw new Error("Giriş uğursuz oldu");
}

export async function register(name: string, email: string, password: string) {
  const data = await apiFetchClient<AuthPayload>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
  if (data?.accessToken && data.user) {
    setSession(data.accessToken, data.user, data.refreshToken);
    return data.user;
  }
  throw new Error("Qeydiyyat uğursuz oldu");
}

export async function fetchMe(): Promise<User | null> {
  return apiFetchClient<User>("/auth/me");
}

export function isAdmin(user: User | null): boolean {
  if (!user) return false;
  return ADMIN_ROLES.includes(user.role);
}

export function isStaff(user: User | null): boolean {
  if (!user) return false;
  return ["SUPER_ADMIN", "ADMIN", "EDITOR", "TEACHER", "AUTHOR"].includes(user.role);
}
