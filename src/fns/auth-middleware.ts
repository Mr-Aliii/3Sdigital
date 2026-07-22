// SPA Authentication utilities - localStorage for session management
// Token stored here for Authorization header (dev/Vite proxy compatibility)
// httpOnly cookie used in production (server-side)
export const SESSION_KEY = "admin_session";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
  token: string;
  loginAt: number;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const sessionData = localStorage.getItem(SESSION_KEY);
    if (!sessionData) return null;

    const session = JSON.parse(sessionData) as SessionUser;

    // Client-side expiry check (convenience, not security)
    if (session.loginAt && Date.now() - session.loginAt > 7 * 24 * 60 * 60 * 1000) {
      await signOut();
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export async function signIn(
  email: string,
  name: string,
  token: string,
  role: string = "ADMIN",
): Promise<SessionUser> {
  const user: SessionUser = {
    id: crypto.randomUUID(),
    email,
    name,
    role,
    token,
    loginAt: Date.now(),
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function signOut(): Promise<void> {
  localStorage.removeItem(SESSION_KEY);
}

export function requireUser(): SessionUser | null {
  const user = getCurrentUserSync();
  if (!user) {
    if (typeof window !== "undefined") {
      window.location.href = "/admin/login";
    }
    return null;
  }
  return user;
}

export function getCurrentUserSync(): SessionUser | null {
  try {
    const sessionData = localStorage.getItem(SESSION_KEY);
    if (!sessionData) return null;
    return JSON.parse(sessionData) as SessionUser;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getCurrentUserSync() !== null;
}
