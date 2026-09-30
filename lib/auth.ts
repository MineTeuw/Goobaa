import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "gooba_admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12h

export type SessionPayload = {
  user: string;
  exp: number;
  iat: number;
  nonce: string;
};

function env(name: string): string {
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
}

export type AuthConfig = {
  ready: boolean;
  username: string;
  password: string;
  secret: string;
  problems: string[];
};

/**
 * Admin credentials come from the environment only - never from client code,
 * never from the repository. Missing or weak config fails closed.
 */
export function getAuthConfig(): AuthConfig {
  const username = env("ADMIN_USERNAME");
  const password = env("ADMIN_PASSWORD");
  const secret = env("SESSION_SECRET");
  const problems: string[] = [];

  if (!username) problems.push("ADMIN_USERNAME is not set");
  if (!password) problems.push("ADMIN_PASSWORD is not set");
  if (password && password.length < 8) problems.push("ADMIN_PASSWORD must be at least 8 characters");
  if (!secret) problems.push("SESSION_SECRET is not set");
  if (secret && secret.length < 32) problems.push("SESSION_SECRET must be at least 32 characters");

  return {
    ready: problems.length === 0,
    username,
    password,
    secret,
    problems,
  };
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    // Still burn a comparison so the timing does not leak the length.
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function createSessionToken(user: string, secret: string, maxAge = SESSION_MAX_AGE_SECONDS): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    user,
    iat: now,
    exp: now + maxAge,
    nonce: randomBytes(9).toString("base64url"),
  };
  const body = b64url(JSON.stringify(payload));
  return `${body}.${sign(body, secret)}`;
}

export function verifySessionToken(token: string | undefined | null, secret: string): SessionPayload | null {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, signature] = parts;
  if (!safeEqual(signature, sign(body, secret))) return null;

  let payload: SessionPayload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
  } catch {
    return null;
  }
  if (!payload || typeof payload.exp !== "number" || typeof payload.user !== "string") return null;
  if (payload.exp * 1000 <= Date.now()) return null;
  return payload;
}

export function verifyCredentials(username: string, password: string): boolean {
  const config = getAuthConfig();
  if (!config.ready) return false;
  const userOk = safeEqual(username, config.username);
  const passOk = safeEqual(password, config.password);
  return userOk && passOk;
}

/* -------------------------------------------------------------------------- */
/* brute-force protection (best effort, per instance)                          */
/* -------------------------------------------------------------------------- */

type Attempt = { count: number; first: number };
const attempts = new Map<string, Attempt>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry) return false;
  if (now - entry.first > WINDOW_MS) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

export function registerFailedAttempt(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.first > WINDOW_MS) {
    attempts.set(key, { count: 1, first: now });
    return;
  }
  entry.count += 1;
}

export function clearAttempts(key: string): void {
  attempts.delete(key);
}