const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function clean(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(CONTROL_CHARS, "").trim().slice(0, maxLength);
}

export function cleanMultiline(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n/g, "\n")
    .replace(CONTROL_CHARS, "")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLength);
}

export function toInt(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number.parseInt(String(value ?? "").trim(), 10);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.trunc(n);
}

const JAR_NAME = /^[A-Za-z0-9._-]{1,96}\.jar$/;

export function isJarName(value: string): boolean {
  return JAR_NAME.test(value) && !value.includes("..") && !value.startsWith(".");
}

const URL_ALLOWED = /^(https:\/\/|mailto:|\/)[^\s]*$/i;

export function safeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (!URL_ALLOWED.test(trimmed)) return "";
  return trimmed.slice(0, 300);
}

/* Semantic-ish versions only: 1.0.0, 1.21.11, 1.0.0-beta.1 - never "nope". */
const VERSION = /^\d{1,3}(?:\.\d{1,4}){1,3}(?:-[0-9A-Za-z]+(?:\.[0-9A-Za-z]+)*)?$/;

export function isVersion(value: string): boolean {
  return VERSION.test(value);
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  return DATE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}