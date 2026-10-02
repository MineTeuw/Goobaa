import { promises as fs } from "node:fs";
import path from "node:path";

import seed from "@/data/settings.json";
import { DEFAULT_JAR_NAME, DEFAULT_RELEASES, DEFAULT_SETTINGS } from "./defaults";
import { readRemoteReleases, writeRemoteReleases } from "./storage";
import type { DownloadLogEntry, Release, SiteSettings, StoreData } from "./types";
import { clean, cleanMultiline, isIsoDate, isJarName, isVersion, safeUrl, toInt } from "./validate";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "settings.json");
const MAX_RECENT = 12;

/* -------------------------------------------------------------------------- */
/* normalisation                                                               */
/* -------------------------------------------------------------------------- */

function normalizeSettings(input: unknown): SiteSettings {
  const raw = (input ?? {}) as Partial<SiteSettings>;
  const announcement = raw.announcement ?? DEFAULT_SETTINGS.announcement;
  const platforms = Array.isArray(raw.platforms)
    ? raw.platforms.map((p) => clean(p, 32)).filter(Boolean).slice(0, 8)
    : DEFAULT_SETTINGS.platforms;
  const socials = Array.isArray(raw.socials)
    ? raw.socials
        .map((s) => ({ label: clean(s?.label, 32), url: safeUrl(String(s?.url ?? "")) }))
        .filter((s) => s.label && s.url)
        .slice(0, 8)
    : DEFAULT_SETTINGS.socials;

  return {
    clientName: clean(raw.clientName, 48) || DEFAULT_SETTINGS.clientName,
    tagline: clean(raw.tagline, 120) || DEFAULT_SETTINGS.tagline,
    version: isVersion(clean(raw.version, 32)) ? clean(raw.version, 32) : DEFAULT_SETTINGS.version,
    minecraftVersion: clean(raw.minecraftVersion, 32) || DEFAULT_SETTINGS.minecraftVersion,
    loader: clean(raw.loader, 32) || DEFAULT_SETTINGS.loader,
    javaVersion: clean(raw.javaVersion, 32) || DEFAULT_SETTINGS.javaVersion,
    platforms: platforms.length ? platforms : DEFAULT_SETTINGS.platforms,
    statusMessage: clean(raw.statusMessage, 80) || DEFAULT_SETTINGS.statusMessage,
    downloadEnabled: raw.downloadEnabled !== false,
    downloadDescription:
      cleanMultiline(raw.downloadDescription, 600) || DEFAULT_SETTINGS.downloadDescription,
    releaseNotes: cleanMultiline(raw.releaseNotes, 2000) || DEFAULT_SETTINGS.releaseNotes,
    discordUrl: safeUrl(String(raw.discordUrl ?? "")) || DEFAULT_SETTINGS.discordUrl,
    announcement: {
      enabled: announcement?.enabled === true,
      text: clean(announcement?.text, 160),
      link: safeUrl(String(announcement?.link ?? "")),
    },
    socials,
    supportContact: clean(raw.supportContact, 120) || DEFAULT_SETTINGS.supportContact,
  };
}

function normalizeRelease(input: unknown, index: number): Release {
  const raw = (input ?? {}) as Partial<Release>;
  const fileName = clean(raw.fileName, 96);
  return {
    id: clean(raw.id, 40) || `r-${Date.now().toString(36)}-${index}`,
    version: isVersion(clean(raw.version, 32)) ? clean(raw.version, 32) : DEFAULT_SETTINGS.version,
    minecraftVersion: clean(raw.minecraftVersion, 32) || DEFAULT_SETTINGS.minecraftVersion,
    loader: clean(raw.loader, 32) || DEFAULT_SETTINGS.loader,
    fileName: isJarName(fileName) ? fileName : DEFAULT_JAR_NAME,
    fileSize: toInt(raw.fileSize),
    releaseDate: isIsoDate(clean(raw.releaseDate, 10)) ? clean(raw.releaseDate, 10) : new Date().toISOString().slice(0, 10),
    notes: cleanMultiline(raw.notes, 2000),
    published: raw.published === true,
    featured: raw.featured === true,
  };
}

function normalizeStore(input: unknown): StoreData {
  const raw = (input ?? {}) as Partial<StoreData>;
  const releasesRaw = Array.isArray(raw.releases) ? raw.releases : DEFAULT_RELEASES;
  const releases = releasesRaw.slice(0, 50).map(normalizeRelease);
  const withOnePublished = releases.some((r) => r.published)
    ? releases.map((r) => ({ ...r, published: false })).map((r, i) => {
        const first = releases.findIndex((x) => x.published);
        return i === first ? { ...r, published: true } : r;
      })
    : releases.length
      ? releases.map((r, i) => ({ ...r, published: i === 0 }))
      : DEFAULT_RELEASES;

  const downloadsRaw = raw.downloads;
  const recent: DownloadLogEntry[] = Array.isArray(downloadsRaw?.recent)
    ? downloadsRaw!.recent
        .map((e) => ({
          at: clean(e?.at, 40),
          releaseId: clean(e?.releaseId, 40),
          version: clean(e?.version, 32),
          fileName: clean(e?.fileName, 96),
        }))
        .filter((e) => e.at)
        .slice(0, MAX_RECENT)
    : [];

  return {
    settings: normalizeSettings(raw.settings),
    releases: withOnePublished,
    downloads: {
      total: Math.max(toInt(downloadsRaw?.total) ?? 0, recent.length),
      persistent: downloadsRaw?.persistent !== false,
      recent,
    },
  };
}

/* -------------------------------------------------------------------------- */
/* read / write                                                                */
/* -------------------------------------------------------------------------- */

function cloneSeed(): StoreData {
  return JSON.parse(JSON.stringify(seed)) as StoreData;
}

export async function readStore(): Promise<StoreData> {
  let base: StoreData;
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    base = normalizeStore(JSON.parse(raw));
  } catch {
    // No local data file (fresh checkout) or unreadable JSON:
    // fall back to the bundled seed that ships with the deployment.
    base = normalizeStore(cloneSeed());
  }

  // Supabase holds the live release list so the admin panel works on a
  // read-only host. Falls back silently to the bundled releases.
  const remote = await readRemoteReleases();
  if (remote && remote.length > 0) {
    base = normalizeStore({ ...base, releases: remote });
  }

  return withMemoryOverlay(base);
}

let writableCache: boolean | null = null;

export async function isStoreWritable(): Promise<boolean> {
  if (writableCache !== null) return writableCache;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const probe = path.join(DATA_DIR, ".write-probe");
    await fs.writeFile(probe, "ok");
    await fs.unlink(probe);
    writableCache = true;
  } catch (error) {
    // Read-only deployment (e.g. Vercel serverless filesystem).
    console.warn(`[store] data/ is not writable: ${describeError(error)}`);
    writableCache = false;
  }
  return writableCache;
}

export type SaveResult = { ok: true } | { ok: false; reason: "read-only" | "error" };

function describeError(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

export async function writeStore(next: StoreData): Promise<SaveResult> {
  if (!(await isStoreWritable())) {
    console.warn("[store] write skipped, data/ is not writable on this host");
    return { ok: false, reason: "read-only" };
  }
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = `${DATA_FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(next, null, 2)}\n`, "utf8");
    await fs.rename(tmp, DATA_FILE);
    return { ok: true };
  } catch (error) {
    console.warn(`[store] write failed: ${describeError(error)}`);
    return { ok: false, reason: "error" };
  }
}

/**
 * Apply a change. The local JSON file is written when possible; the Supabase
 * release table is always kept in sync so release changes also work on a
 * read-only deployment. Either one being writable is enough.
 */
export async function updateStore(
  mutate: (current: StoreData) => StoreData | Promise<StoreData>,
): Promise<SaveResult> {
  const current = await readStore();
  const next = normalizeStore(await mutate(current));

  const local = await writeStore(next);
  const remote = await writeRemoteReleases(next.releases);

  if (local.ok || remote) return { ok: true };
  return { ok: false, reason: local.reason === "error" ? "error" : "read-only" };
}

/* -------------------------------------------------------------------------- */
/* release helpers                                                             */
/* -------------------------------------------------------------------------- */

export function getPublishedRelease(store: StoreData): Release | null {
  return store.releases.find((r) => r.published) ?? null;
}

export function getRelease(store: StoreData, id: string): Release | null {
  return store.releases.find((release) => release.id === id) ?? null;
}

/** Publish exactly one release; every other release becomes a draft. */
export function setPublishedRelease(store: StoreData, id: string, publish: boolean): StoreData {
  return {
    ...store,
    releases: store.releases.map((release) => ({
      ...release,
      published: publish ? release.id === id : false,
    })),
  };
}

/** Remove a release entry. The JAR file itself is never touched. */
export function removeRelease(store: StoreData, id: string): StoreData {
  return { ...store, releases: store.releases.filter((release) => release.id !== id) };
}

/**
 * Download counter.
 * On a writable host (local dev, self-hosted node server) it is persisted in
 * data/settings.json. On a read-only host (Vercel serverless) the counter is
 * kept in memory for the lifetime of the instance and clearly flagged as
 * non-persistent in the admin dashboard.
 */
const memoryDownloads = { total: 0, recent: [] as DownloadLogEntry[] };

function withMemoryOverlay(store: StoreData): StoreData {
  if (memoryDownloads.total === 0) return store;
  return {
    ...store,
    downloads: {
      total: store.downloads.total + memoryDownloads.total,
      persistent: false,
      recent: [...memoryDownloads.recent, ...store.downloads.recent].slice(0, MAX_RECENT),
    },
  };
}

export async function recordDownload(store: StoreData, release: Release): Promise<void> {
  const entry: DownloadLogEntry = {
    at: new Date().toISOString(),
    releaseId: release.id,
    version: release.version,
    fileName: release.fileName,
  };
  const next: StoreData = {
    ...store,
    downloads: {
      total: store.downloads.total + 1,
      persistent: true,
      recent: [entry, ...store.downloads.recent].slice(0, MAX_RECENT),
    },
  };

  const result = await writeStore(next);
  if (!result.ok) {
    memoryDownloads.total += 1;
    memoryDownloads.recent = [entry, ...memoryDownloads.recent].slice(0, MAX_RECENT);
  }
}