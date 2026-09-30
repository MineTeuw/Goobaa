/**
 * Builds data/jar-manifest.json from everything sitting in public/downloads.
 *
 * The manifest is generated at build time (see the `prebuild`/`predev` npm
 * scripts) and imported by the app, so file name / size / checksum stay
 * available on read-only hosts such as Vercel without touching the runtime
 * filesystem. Nothing here ever writes to public/downloads.
 *
 * Run manually with: npm run jar:manifest
 */
import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

const root = process.cwd();
const downloadsDir = path.join(root, "public", "downloads");
const outFile = path.join(root, "data", "jar-manifest.json");

async function statFile(file) {
  const [stat, bytes] = await Promise.all([
    fs.stat(file),
    fs.readFile(file).catch(() => null),
  ]);
  return {
    name: path.basename(file),
    size: stat.size,
    sha256: bytes ? createHash("sha256").update(bytes).digest("hex") : null,
    modifiedAt: stat.mtime.toISOString(),
  };
}

async function main() {
  const files = [];
  try {
    const entries = await fs.readdir(downloadsDir);
    for (const entry of entries.sort()) {
      if (!entry.toLowerCase().endsWith(".jar")) continue;
      const full = path.join(downloadsDir, entry);
      const stat = await fs.stat(full);
      if (!stat.isFile()) continue;
      files.push(await statFile(full));
    }
  } catch {
    // No downloads directory yet - emit an empty manifest.
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    downloadPath: "/downloads",
    files,
  };

  await fs.mkdir(path.dirname(outFile), { recursive: true });
  await fs.writeFile(outFile, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  if (files.length === 0) {
    console.log("[jar-manifest] no .jar files in public/downloads");
  } else {
    for (const f of files) {
      console.log(`[jar-manifest] ${f.name} — ${(f.size / 1024 / 1024).toFixed(2)} MB — sha256 ${f.sha256?.slice(0, 16)}…`);
    }
  }
  console.log(`[jar-manifest] wrote ${path.relative(root, outFile)}`);
}

main().catch((error) => {
  console.error("[jar-manifest] failed:", error?.message ?? error);
  process.exitCode = 1;
});