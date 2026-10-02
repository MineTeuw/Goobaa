import { DOWNLOADS_DIRNAME } from "./jar";
import { getPublishedRelease, readStore } from "./store";
import { listJars, pickJar, readRemoteStats, storageStatus, type DownloadStats } from "./storage";
import type { JarFile, PublicRelease, StoreData } from "./types";

/** Absolute origin used for metadata, sitemap entries and admin links. */
export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/+$/, "")}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL.replace(/\/+$/, "")}`;
  return "https://gooba-client.vercel.app";
}

export function downloadHref(): string {
  return "/api/download";
}

export function staticDownloadHref(fileName: string): string {
  return `/${DOWNLOADS_DIRNAME}/${encodeURIComponent(fileName)}`;
}

/**
 * Single place that resolves "what is the current build?" for the whole site.
 * Server-only: reads the settings store, the JAR manifest and the published
 * release so no component ever hardcodes a file name or version.
 */
export async function getPublicRelease(): Promise<PublicRelease> {
  const store = await readStore();
  const settings = store.settings;
  const release = getPublishedRelease(store);
  const { files } = await listJars();
  const jar = pickJar(files, release?.fileName);

  return {
    version: release?.version ?? settings.version,
    minecraftVersion: release?.minecraftVersion ?? settings.minecraftVersion,
    loader: release?.loader ?? settings.loader,
    javaVersion: settings.javaVersion,
    fileName: jar?.name ?? release?.fileName ?? "Gooba-Client.jar",
    fileSize: jar?.size ?? release?.fileSize ?? null,
    releaseDate: release?.releaseDate ?? new Date().toISOString().slice(0, 10),
    notes: release?.notes ?? settings.releaseNotes,
    available: Boolean(jar),
    downloadsEnabled: settings.downloadEnabled,
  };
}

export type SiteData = {
  store: StoreData;
  release: PublicRelease;
};

export async function getSiteData(): Promise<SiteData> {
  const [store, release] = await Promise.all([readStore(), getPublicRelease()]);
  return { store, release };
}

export type AdminData = {
  store: StoreData;
  release: PublicRelease;
  jarFiles: JarFile[];
  live: boolean;
  siteUrl: string;
  storage: ReturnType<typeof storageStatus>;
  stats: DownloadStats;
};

export async function getAdminData(): Promise<AdminData> {
  const [store, release, jars] = await Promise.all([readStore(), getPublicRelease(), listJars()]);
  const remote = await readRemoteStats();

  // The durable Supabase counter wins over the bundled JSON numbers so the
  // total reflects every real download, including hits on older deployments.
  const stats: DownloadStats = remote
    ? {
        ...remote,
        // Keep the local recent log as a fallback tail when Supabase is fresh.
        recent:
          remote.recent.length > 0
            ? remote.recent
            : store.downloads.recent.slice(0, remote.recent.length),
      }
    : {
        total: store.downloads.total,
        recent: store.downloads.recent,
        persistent: store.downloads.persistent,
        backend: jars.backend,
      };

  return {
    store,
    release,
    jarFiles: jars.files,
    live: jars.live,
    siteUrl: getSiteUrl(),
    storage: storageStatus(),
    stats,
  };
}