import { promises as fs } from "node:fs";
import path from "node:path";

import manifestSeed from "@/data/jar-manifest.json";
import type { JarFile } from "./types";

export const DOWNLOADS_DIRNAME = "downloads";

/** Absolute path of the static download folder (may not exist on serverless hosts). */
export function downloadsDir(): string {
  return path.join(process.cwd(), "public", DOWNLOADS_DIRNAME);
}

export function downloadPath(fileName: string): string {
  return `/${DOWNLOADS_DIRNAME}/${encodeURIComponent(fileName)}`;
}

function fromManifest(): JarFile[] {
  const files = Array.isArray(manifestSeed?.files) ? manifestSeed.files : [];
  return files.map((f) => ({
    name: String(f?.name ?? ""),
    size: typeof f?.size === "number" ? f.size : null,
    sha256: typeof f?.sha256 === "string" ? f.sha256 : null,
    modifiedAt: typeof f?.modifiedAt === "string" ? f.modifiedAt : null,
  }));
}

async function fromFilesystem(): Promise<JarFile[]> {
  const dir = downloadsDir();
  const entries = await fs.readdir(dir);
  const jars = entries.filter((e) => e.toLowerCase().endsWith(".jar"));
  const stats = await Promise.all(
    jars.map(async (name): Promise<JarFile | null> => {
      try {
        const stat = await fs.stat(path.join(dir, name));
        return {
          name,
          size: stat.size,
          sha256: null,
          modifiedAt: stat.mtime.toISOString(),
        };
      } catch {
        return null;
      }
    })
  );
  return stats.filter((f): f is JarFile => f !== null);
}

/**
 * Live filesystem when available (local dev, `next start`), otherwise the
 * manifest generated at build time. Sorted newest first.
 */
export async function getJarFiles(): Promise<{ files: JarFile[]; live: boolean }> {
  let files: JarFile[] = [];
  let live = false;
  try {
    files = await fromFilesystem();
    live = true;
  } catch {
    files = fromManifest();
  }
  files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  return { files, live };
}

export function resolveJar(files: JarFile[], preferredName: string | null | undefined): JarFile | null {
  if (files.length === 0) return null;
  if (preferredName) {
    const match = files.find((f) => f.name.toLowerCase() === preferredName.toLowerCase());
    if (match) return match;
  }
  if (files.length === 1) return files[0];
  // Newest wins when nothing is explicitly configured.
  return [...files].sort((a, b) => (b.modifiedAt ?? "").localeCompare(a.modifiedAt ?? ""))[0];
}

export async function jarExists(fileName: string): Promise<boolean> {
  try {
    const stat = await fs.stat(path.join(downloadsDir(), fileName));
    return stat.isFile();
  } catch {
    const { files } = await getJarFiles();
    return files.some((f) => f.name.toLowerCase() === fileName.toLowerCase());
  }
}