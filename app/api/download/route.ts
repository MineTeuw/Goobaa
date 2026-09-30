import { createReadStream, promises as fs } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";

import { getJarFiles, resolveJar, downloadsDir } from "@/lib/jar";
import { getPublishedRelease, readStore, recordDownload } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

function problem(status: number, code: string, message: string) {
  return Response.json({ ok: false, error: code, message }, { status, headers: JSON_HEADERS });
}

/**
 * GET /api/download
 *
 * Resolves the currently published build and serves it as a download.
 *  - local / self-hosted node server: streams the file straight from disk
 *  - read-only hosts (Vercel): 302 to the static asset that ships with the build
 */
export async function GET(request: Request) {
  const store = await readStore();

  if (!store.settings.downloadEnabled) {
    return problem(503, "downloads_disabled", "Downloads are currently paused. Please try again later.");
  }

  const release = getPublishedRelease(store);
  if (!release) {
    return problem(404, "no_release", "No Gooba Client release has been published yet.");
  }

  const { files } = await getJarFiles();
  const jar = resolveJar(files, release.fileName);

  if (!jar) {
    return problem(
      404,
      "no_file",
      "The published build is missing from the downloads folder. The site owner needs to add the JAR and deploy again."
    );
  }

  // Count the download only for real navigations, not for asset prefetches.
  const purpose = request.headers.get("sec-purpose") ?? request.headers.get("purpose");
  if (purpose !== "prefetch") {
    await recordDownload(store, release).catch(() => undefined);
  }

  const absolute = path.join(downloadsDir(), jar.name);
  const encodeName = encodeURIComponent(jar.name);

  try {
    const stat = await fs.stat(absolute);
    if (!stat.isFile()) throw new Error("not a file");

    const stream = createReadStream(absolute);
    return new Response(Readable.toWeb(stream) as ReadableStream, {
      status: 200,
      headers: {
        "content-type": "application/java-archive",
        "content-length": String(stat.size),
        "content-disposition": `attachment; filename="${jar.name}"; filename*=UTF-8''${encodeName}`,
        "cache-control": "public, max-age=0, must-revalidate",
        "x-content-type-options": "nosniff",
      },
    });
  } catch {
    // Read-only deployment (Vercel): hand the file over to the CDN.
    return new Response(null, {
      status: 302,
      headers: {
        location: `/downloads/${encodeName}`,
        "cache-control": "no-store",
      },
    });
  }
}