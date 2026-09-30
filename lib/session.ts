import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  getAuthConfig,
  verifySessionToken,
  type SessionPayload,
} from "./auth";

export async function getSession(): Promise<SessionPayload | null> {
  const config = getAuthConfig();
  if (!config.ready) return null;
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token, config.secret);
}

export async function isAuthenticated(): Promise<boolean> {
  return (await getSession()) !== null;
}

export async function setSessionCookie(user: string): Promise<void> {
  const config = getAuthConfig();
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(user, config.secret), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

/** Guard for admin layouts, pages and server actions. */
export async function requireSession(returnTo = "/adminpanel"): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect(`/adminpanel/login?next=${encodeURIComponent(returnTo)}`);
  return session;
}