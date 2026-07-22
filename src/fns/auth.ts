// SPA Authentication functions
// Dual strategy: httpOnly cookie (production) + Authorization header (dev/Vite proxy)
// localStorage stores user info + token for Authorization header fallback

import { adminLogin, adminGetMe } from "@/lib/api";
import {
  signIn,
  signOut,
  getCurrentUser,
  getCurrentUserSync,
  SESSION_KEY,
} from "./auth-middleware";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
  token: string;
}

// Get current session user (async version - reads from localStorage)
export async function getSessionUser(): Promise<SessionUser | null> {
  const local = await getCurrentUser();
  if (local) return local;
  return null;
}

// Login function
export async function login(
  email: string,
  password: string,
): Promise<{ ok: true; user: SessionUser }> {
  const response = await adminLogin(email, password);

  const user = await signIn(
    response.user.email,
    response.user.name,
    response.token,
    response.user.role || "ADMIN",
  );

  return { ok: true, user };
}

// Logout function
export async function logout(): Promise<{ ok: true }> {
  try {
    const sessionData = localStorage.getItem(SESSION_KEY);
    const token = sessionData ? JSON.parse(sessionData).token : null;
    await fetch(`${API_BASE_URL}/admin/logout`, {
      method: "POST",
      credentials: "include",
      ...(token && { headers: { Authorization: `Bearer ${token}` } }),
    });
  } catch {
    // Even if API call fails, clear local state
  }
  await signOut();
  return { ok: true };
}

// Check if user is authenticated (sync version for immediate checks)
export function isAuthenticated(): boolean {
  return getCurrentUserSync() !== null;
}

export { getCurrentUserSync as getCurrentUser };
export { SESSION_KEY as SESSION_COOKIE };
