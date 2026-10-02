import { createReadStream } from "node:fs";
import { Readable } from "node:stream";

import { getPublishedRelease, readStore, recordDownload } from "@/lib/store";
import { jarAccess, listJars, pickJar, recordRemoteDownload, staticDownloadPath } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "cache-control": "no-store" };

function problem(status: number, code: string, message: string) {
  return Response.json({ ok: false, error: code, message }, { status, headers: NO_STORE });
}

/**
 * GET /api/download
 *
 * Resolves the published build and delivers it, counting the hit:
 *  - Supabase  : 302 to a short-lived signed URL (their CDN serves the bytes)
 *  - writable  : streams the JAR straight off disk
 *  - read-only : 302 to the bundled static asset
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

  const { files } = await listJars();
  const jar = pickJar(files, release.fileName);
  if (!jar) {
    return problem(
      404,
      "no_file",
      "The published build is missing from storage. The site owner needs to upload the JAR again."
    );
  }

  // Count real navigations only, not asset prefetches.
  const purpose = request.headers.get("sec-purpose") ?? request.headers.get("purpose");
  if (purpose !== "prefetch") {
    const entry = {
      at: new Date().toISOString(),
      releaseId: release.id,
      version: release.version,
      fileName: jar.name,
    };
    // Try the durable store first, then fall back to the bundled JSON/memory
    // counter so a Supabase hiccup never loses the number silently.
    const durable = await recordRemoteDownload(entry).catch(() => false);
    if (!durable) {
      await recordDownload(store, release).catch(() => undefined);
    }
  }

  const access = await jarAccess(jar.name);
  const encodeName = encodeURIComponent(jar.name);

  if (access?.kind === "signed") {
    return new Response(null, {
      status: 302,
      headers: { location: access.url, "cache-control": "private, no-store" },
    });
  }

  if (access?.kind === "stream") {
    const stream = createReadStream(access.filePath);
    return new Response(Readable.toWeb(stream) as ReadableStream, {
      status: 200,
      headers: {
        "content-type": "application/java-archive",
        "content-length": String(access.size),
        "content-disposition": `attachment; filename="${access.fileName}"; filename*=UTF-8''${encodeName}`,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  }

  if (access?.kind === "static") {
    return new Response(null, {
      status: 302,
      headers: { location: staticDownloadPath(jar.name), "cache-control": "no-store" },
    });
  }

  return problem(
    404,
    "storage_unavailable",
    "Storage did not return the file. The site owner needs to check the Supabase bucket."
  );
}
