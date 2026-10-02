import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

import { DOWNLOADS_DIRNAME, downloadsDir, getJarFiles } from "./jar";
import type { DownloadLogEntry, JarFile, Release } from "./types";

export type StorageBackend = "supabase" | "local" | "build";

const MAX_RECENT = 12;
const SIGNED_URL_TTL_SECONDS = 120;

/* -------------------------------------------------------------------------- */
/* configuration                                                              */
/* -------------------------------------------------------------------------- */

/** Supabase is opt-in; without credentials every local behaviour is unchanged. */
type SupabaseConfig = { url: string; key: string; bucket: string };

function supabaseConfig(): SupabaseConfig | null {
  const url = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!url || !key || !/^https?:\/\//i.test(url)) return null;
  return {
    url,
    key,
    bucket: (process.env.SUPABASE_JARS_BUCKET ?? "").trim() || "jars",
  };
}

let localWritable: boolean | null = null;

async function isLocalWritable(): Promise<boolean> {
  if (localWritable !== null) return localWritable;
  try {
    await fs.mkdir(downloadsDir(), { recursive: true });
    const probe = path.join(downloadsDir(), ".write-probe");
    await fs.writeFile(probe, "ok");
    await fs.unlink(probe);
    localWritable = true;
  } catch {
    localWritable = false;
  }
  return localWritable;
}

export function storageStatus(): {
  backend: StorageBackend;
  label: string;
  detail: string;
  healthy: boolean;
  uploadsEnabled: boolean;
} {
  const config = supabaseConfig();
  if (config) {
    return {
      backend: "supabase",
      label: "Supabase",
      detail: `Bucket "${config.bucket}" on ${config.url.replace(/^https?:\/\//, "")}`,
      healthy: true,
      uploadsEnabled: true,
    };
  }
  return {
    backend: localWritable === false ? "build" : "local",
    label: localWritable === false ? "Build only" : "Local disk",
    detail:
      localWritable === false
        ? "Read-only host with no Supabase credentials: uploads are disabled and the counter resets on redeploy"
        : "public/downloads on this machine: uploads work, but the counter is not shared with production",
    healthy: localWritable !== false,
    uploadsEnabled: localWritable !== false,
  };
}

/* -------------------------------------------------------------------------- */
/* jar listing                                                                */
/* -------------------------------------------------------------------------- */

function objectPath(bucket: string, key: string): string {
  const encodedKey = key
    .split("/")
    .map(encodeURIComponent)
    .join("/");
  return `/storage/v1/object/${encodeURIComponent(bucket)}/${encodedKey}`;
}

function supabaseFetch(config: SupabaseConfig, route: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${config.url}${route}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      ...(init.headers ?? {}),
    },
  });
}

async function supabaseError(res: Response): Promise<string> {
  return res.text().catch(() => res.statusText);
}

async function listRemoteJars(config: SupabaseConfig): Promise<JarFile[] | null> {
  const res = await supabaseFetch(
    config,
    `/storage/v1/object/list/${encodeURIComponent(config.bucket)}?prefix=&limit=500`
  );
  if (!res.ok) {
    console.warn(`[storage] Supabase list failed (${res.status}): ${await supabaseError(res)}`);
    return null;
  }
  const body = (await res.json().catch(() => null)) as
    | Array<{ name?: string; updated_at?: string; metadata?: { size?: number } }>
    | null;
  if (!Array.isArray(body)) return null;

  return body
    .filter((row) => typeof row.name === "string" && row.name.toLowerCase().endsWith(".jar"))
    .map((row) => ({
      name: row.name as string,
      size: typeof row.metadata?.size === "number" ? row.metadata.size : null,
      sha256: null,
      modifiedAt: typeof row.updated_at === "string" ? row.updated_at : null,
    }));
}

export type JarListing = { files: JarFile[]; backend: StorageBackend; live: boolean };

/**
 * Every JAR the site can serve. Supabase wins when configured, then the local
 * folder, then the manifest generated at build time. Newest first.
 */
export async function listJars(): Promise<JarListing> {
  const config = supabaseConfig();
  if (config) {
    const remote = await listRemoteJars(config);
    if (remote) {
      remote.sort((a, b) => (b.modifiedAt ?? "").localeCompare(a.modifiedAt ?? ""));
      return { files: remote, backend: "supabase", live: true };
    }
  }
  const local = await getJarFiles();
  return { files: local.files, backend: "local", live: local.live };
}

/** Prefer the exact file a release points at, otherwise the newest one. */
export function pickJar(files: JarFile[], preferredName?: string | null): JarFile | null {
  if (files.length === 0) return null;
  if (preferredName) {
    const match = files.find((f) => f.name.toLowerCase() === preferredName.toLowerCase());
    if (match) return match;
  }
  return [...files].sort((a, b) => (b.modifiedAt ?? "").localeCompare(a.modifiedAt ?? ""))[0];
}

/* -------------------------------------------------------------------------- */
/* uploads                                                                    */
/* -------------------------------------------------------------------------- */

export const MAX_JAR_BYTES = 128 * 1024 * 1024;

/** Flat, collision-free key so a crafted name can never escape the bucket. */
function normalizeKey(fileName: string): string {
  const base = fileName.replace(/\\/g, "/").split("/").pop() ?? fileName;
  const safe = base
    .replace(/[^A-Za-z0-9._-]/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^[.-]+/, "")
    .slice(0, 96);
  return safe.toLowerCase().endsWith(".jar") ? safe : `${safe || "upload"}.jar`;
}

export type UploadResult =
  | { ok: true; file: JarFile; backend: StorageBackend }
  | { ok: false; reason: "invalid" | "too-large" | "no-backend" | "failed"; message: string };

export async function putJar(fileName: string, data: Uint8Array): Promise<UploadResult> {
  if (!/\.jar$/i.test(fileName)) {
    return { ok: false, reason: "invalid", message: "Only .jar files can be uploaded." };
  }
  if (data.byteLength === 0) {
    return { ok: false, reason: "invalid", message: "That file is empty." };
  }
  if (data.byteLength > MAX_JAR_BYTES) {
    return {
      ok: false,
      reason: "too-large",
      message: `That JAR is ${(data.byteLength / 1024 / 1024).toFixed(1)} MB. The limit is 128 MB.`,
    };
  }

  const key = normalizeKey(fileName);
  const sha256 = createHash("sha256").update(data).digest("hex");
  const config = supabaseConfig();

  if (config) {
    const res = await supabaseFetch(config, objectPath(config.bucket, key), {
      method: "POST",
      headers: {
        "content-type": "application/java-archive",
        "x-upsert": "true",
      },
      body: data as unknown as BodyInit,
    });
    if (!res.ok) {
      console.warn(`[storage] Supabase upload failed (${res.status}): ${await supabaseError(res)}`);
      return {
        ok: false,
        reason: "failed",
        message: `Supabase rejected the upload (${res.status}). Check that the "${config.bucket}" bucket exists and is private, and that the key is valid.`,
      };
    }
    return {
      ok: true,
      backend: "supabase",
      file: { name: key, size: data.byteLength, sha256, modifiedAt: new Date().toISOString() },
    };
  }

  if (!(await isLocalWritable())) {
    return {
      ok: false,
      reason: "no-backend",
      message:
        "This deployment has a read-only filesystem and no Supabase credentials, so uploads cannot be stored. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on Vercel and redeploy.",
    };
  }

  try {
    const target = path.join(downloadsDir(), key);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, data);
    const stat = await fs.stat(target);
    return {
      ok: true,
      backend: "local",
      file: { name: key, size: stat.size, sha256, modifiedAt: stat.mtime.toISOString() },
    };
  } catch (error) {
    return {
      ok: false,
      reason: "failed",
      message: `Could not write the file: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

export async function deleteJar(fileName: string): Promise<{ ok: boolean; message?: string }> {
  const key = normalizeKey(fileName);
  const config = supabaseConfig();
  if (config) {
    const res = await supabaseFetch(config, objectPath(config.bucket, key), { method: "DELETE" });
    if (!res.ok && res.status !== 404) {
      return { ok: false, message: `Supabase refused to delete it (${res.status}).` };
    }
    return { ok: true };
  }
  if (!(await isLocalWritable())) {
    return { ok: false, message: "No writable storage on this deployment." };
  }
  try {
    await fs.unlink(path.join(downloadsDir(), key));
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: `Could not delete it: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/* -------------------------------------------------------------------------- */
/* serving                                                                     */
/* -------------------------------------------------------------------------- */

export type JarAccess =
  | { kind: "signed"; url: string; fileName: string }
  | { kind: "stream"; filePath: string; size: number; fileName: string }
  | { kind: "static"; fileName: string }
  | null;

/**
 * How /api/download should deliver a file: a short-lived signed URL for Supabase
 * (bandwidth is served by their CDN), a disk stream locally, or the bundled
 * static asset on read-only hosts with no Supabase configured.
 */
export async function jarAccess(fileName: string): Promise<JarAccess> {
  const key = normalizeKey(fileName);
  const config = supabaseConfig();

  if (config) {
    const res = await supabaseFetch(
      config,
      `/storage/v1/object/sign/${encodeURIComponent(config.bucket)}/${encodeURIComponent(key)}?expiresIn=${SIGNED_URL_TTL_SECONDS}`
    );
    if (res.ok) {
      const body = (await res.json().catch(() => null)) as { signedURL?: string } | null;
      if (body && typeof body.signedURL === "string") {
        return { kind: "signed", url: `${config.url}${body.signedURL}`, fileName: key };
      }
    }
    return null;
  }

  const filePath = path.join(downloadsDir(), key);
  try {
    const stat = await fs.stat(filePath);
    if (stat.isFile()) return { kind: "stream", filePath, size: stat.size, fileName: key };
  } catch {
    /* fall through to the bundled asset */
  }
  return { kind: "static", fileName: key };
}

export function staticDownloadPath(fileName: string): string {
  return `/${DOWNLOADS_DIRNAME}/${encodeURIComponent(fileName)}`;
}

/* -------------------------------------------------------------------------- */
/* durable download counter                                                    */
/* -------------------------------------------------------------------------- */

export type DownloadStats = {
  total: number;
  recent: DownloadLogEntry[];
  persistent: boolean;
  backend: StorageBackend;
};

function normalizeRows(rows: unknown): DownloadLogEntry[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) => {
      const r = row as { at?: string; release_id?: string; version?: string; file_name?: string };
      return {
        at: typeof r.at === "string" ? r.at : "",
        releaseId: typeof r.release_id === "string" ? r.release_id : "",
        version: typeof r.version === "string" ? r.version : "",
        fileName: typeof r.file_name === "string" ? r.file_name : "",
      };
    })
    .filter((entry) => entry.at.length > 0)
    .slice(0, MAX_RECENT);
}

/** Read the counter from Supabase. Returns null when it is not configured/available. */
export async function readRemoteStats(): Promise<DownloadStats | null> {
  const config = supabaseConfig();
  if (!config) return null;

  const [countRes, recentRes] = await Promise.all([
    supabaseFetch(config, "/rest/v1/download_log?select=at", {
      headers: { Prefer: "count=exact", Range: "0-0" },
    }),
    supabaseFetch(config, "/rest/v1/download_log?select=at,release_id,version,file_name&order=at.desc&limit=" + MAX_RECENT),
  ]);

  if (!countRes.ok || !recentRes.ok) {
    console.warn(
      `[storage] Supabase counter unavailable (${countRes.status}/${recentRes.status}). Run supabase/schema.sql in the Supabase SQL editor.`
    );
    return null;
  }

  const counted = Number(countRes.headers.get("content-range")?.split("/")[1] ?? "0");
  const recent = normalizeRows(await recentRes.json().catch(() => []));

  return {
    total: Number.isFinite(counted) ? counted : recent.length,
    recent,
    persistent: true,
    backend: "supabase",
  };
}

/** Append one download. Returns true when it landed in the durable table. */
export async function recordRemoteDownload(entry: DownloadLogEntry): Promise<boolean> {
  const config = supabaseConfig();
  if (!config) return false;
  const res = await supabaseFetch(config, "/rest/v1/download_log", {
    method: "POST",
    headers: { "content-type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({
      at: entry.at,
      release_id: entry.releaseId,
      version: entry.version,
      file_name: entry.fileName,
    }),
  });
  if (!res.ok) {
    console.warn(`[storage] Supabase counter insert failed (${res.status}): ${await supabaseError(res)}`);
    return false;
  }
  return true;
}

/* -------------------------------------------------------------------------- */
/* release records                                                            */
/* -------------------------------------------------------------------------- */
/*
 * data/settings.json is read-only on Vercel, so the release list lives in
 * Supabase too. That is what makes publish/unpublish and the version history
 * work from the admin panel in production.
 */

export async function readRemoteReleases(): Promise<Release[] | null> {
  const config = supabaseConfig();
  if (!config) return null;

  const res = await supabaseFetch(
    config,
    "/rest/v1/release_log?select=body&order=sort_order.asc,updated_at.desc"
  );
  if (!res.ok) {
    console.warn(`[storage] Supabase releases unavailable (${res.status}): ${await supabaseError(res)}`);
    return null;
  }

  const rows = (await res.json().catch(() => null)) as Array<{ body?: unknown }> | null;
  if (!Array.isArray(rows) || rows.length === 0) return null;

  const releases = rows
    .map((row) => row.body)
    .filter((body): body is Release => Boolean(body) && typeof body === "object");

  return releases.length > 0 ? releases : null;
}

/**
 * Replace the stored release list. Returns false when Supabase is not
 * configured or the write failed, so callers can fall back to the local store.
 */
export async function writeRemoteReleases(releases: Release[]): Promise<boolean> {
  const config = supabaseConfig();
  if (!config) return false;

  // delete + insert keeps exactly one published release without an upsert dance.
  const del = await supabaseFetch(config, "/rest/v1/release_log?id=neq.__none__", {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  });
  if (!del.ok) {
    console.warn(`[storage] Supabase release clear failed (${del.status}): ${await supabaseError(del)}`);
    return false;
  }
  if (releases.length === 0) return true;

  const payload = releases.map((release, index) => ({
    id: release.id,
    published: release.published === true,
    sort_order: index,
    body: release,
  }));

  const post = await supabaseFetch(config, "/rest/v1/release_log", {
    method: "POST",
    headers: { "content-type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(payload),
  });
  if (!post.ok) {
    console.warn(`[storage] Supabase release write failed (${post.status}): ${await supabaseError(post)}`);
    return false;
  }
  return true;
}

export async function clearRemoteStats(): Promise<boolean> {
  const config = supabaseConfig();
  if (!config) return false;
  const res = await supabaseFetch(config, "/rest/v1/download_log?at=lt.2999-01-01", {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  });
  if (!res.ok) {
    console.warn(`[storage] Supabase counter reset failed (${res.status}): ${await supabaseError(res)}`);
  }
  return res.ok;
}
