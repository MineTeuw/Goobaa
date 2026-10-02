import Link from "next/link";

import CopyButton from "@/components/ui/copy-button";
import UploadForm from "@/components/admin/upload-form";
import {
  ChartIcon,
  CheckIcon,
  CloudIcon,
  DownloadIcon,
  FileIcon,
  WarningIcon,
} from "@/components/icons";
import { deleteJarAction } from "@/app/adminpanel/actions";
import { formatBytes, formatDateTime } from "@/lib/format";
import { getAdminData } from "@/lib/site";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function AdminFilesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const data = await getAdminData();
  const { release, jarFiles, stats, storage, siteUrl } = data;
  const error = first(params.error);
  const deleted = first(params.deleted) === "1";
  const totalBytes = jarFiles.reduce((sum, file) => sum + (file.size ?? 0), 0);

  const notices: Array<{ tone: "ok" | "warn"; text: string }> = [];
  if (deleted) notices.push({ tone: "ok", text: "The file was deleted from storage." });
  if (error) notices.push({ tone: "warn", text: error });

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-mist-50">Files</h1>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-mist-400">
            Upload a build, publish it, and it becomes the download every button on the site points at.
            Old builds stay in storage as version history.
          </p>
        </div>
      </header>

      {notices.length > 0 ? (
        <div className="space-y-2">
          {notices.map((notice) => (
            <p
              key={notice.text}
              className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[12.5px] leading-relaxed ${
                notice.tone === "ok" ? "border-ok/25 bg-ok/10 text-ok" : "border-warn/30 bg-warn/10 text-warn"
              }`}
            >
              {notice.tone === "ok" ? (
                <CheckIcon className="mt-0.5 size-4 shrink-0" />
              ) : (
                <WarningIcon className="mt-0.5 size-4 shrink-0" />
              )}
              {notice.text}
            </p>
          ))}
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="admin-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Storage backend</p>
          <p className="mt-2 flex items-center gap-2 font-display text-lg font-semibold text-mist-50">
            <CloudIcon className={`size-4 ${storage.healthy ? "text-gooba-300" : "text-warn"}`} />
            {storage.label}
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-mist-500">{storage.detail}</p>
        </div>
        <div className="admin-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Stored builds</p>
          <p className="mt-2 font-display text-lg font-semibold text-mist-50">
            {jarFiles.length} {jarFiles.length === 1 ? "build" : "builds"}
          </p>
          <p className="mt-1 text-[11.5px] text-mist-500">{formatBytes(totalBytes)} total</p>
        </div>
        <div className="admin-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Live download</p>
          <p className="mt-2 truncate font-display text-lg font-semibold text-mist-50">v{release.version}</p>
          <p className="mt-1 truncate font-mono text-[11.5px] text-mist-500">{release.fileName}</p>
        </div>
      </section>

      {!storage.uploadsEnabled ? (
        <p className="flex items-start gap-3 rounded-2xl border border-warn/25 bg-warn/[0.08] px-5 py-4 text-[12.5px] leading-relaxed text-warn">
          <WarningIcon className="mt-0.5 size-4 shrink-0" />
          <span>
            This deployment cannot store uploads: it has a read-only filesystem and no Supabase
            credentials. Add <code className="font-mono">SUPABASE_URL</code> and{" "}
            <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> on Vercel, run{" "}
            <code className="font-mono">supabase/schema.sql</code>, then redeploy. Until then the site
            still serves the JAR bundled in the build.
          </span>
        </p>
      ) : null}

      <section className="admin-card p-5 sm:p-6">
        <h2 className="font-display text-sm font-semibold text-mist-50">Upload a build</h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-mist-400">
          Same file name replaces the existing build, which keeps version history tidy.
        </p>
        <div className="mt-5">
          <UploadForm
            release={release}
            uploadsEnabled={storage.uploadsEnabled}
            storageLabel={storage.label}
          />
        </div>
      </section>

      <section className="admin-card overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
          <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-mist-50">
            <FileIcon className="size-4 text-gooba-300" />
            Version history
          </h2>
          <span className="text-[12px] text-mist-500">
            {jarFiles.length} {jarFiles.length === 1 ? "build" : "builds"} · {formatBytes(totalBytes)}
          </span>
        </header>

        {jarFiles.length === 0 ? (
          <div className="flex items-start gap-3 px-5 py-6 text-[13px] leading-relaxed text-mist-300">
            <WarningIcon className="mt-0.5 size-4 shrink-0 text-warn" />
            <p>
              No JARs found in {storage.backend === "supabase" ? "the Supabase bucket" : "public/downloads/"}.
              Upload one above, or the published release stays unavailable and the public download button
              stays disabled.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.05]">
            {jarFiles.map((file) => {
              const isCurrent = file.name === release.fileName;
              return (
                <li key={file.name} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gooba-500/15 text-gooba-300">
                      <FileIcon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[13px] text-mist-100">{file.name}</p>
                      <p className="mt-0.5 text-[11.5px] text-mist-500">
                        {formatBytes(file.size)} · modified {formatDateTime(file.modifiedAt)}
                      </p>
                      {file.sha256 ? (
                        <p className="mt-1 truncate font-mono text-[10.5px] text-mist-600">
                          sha256 {file.sha256.slice(0, 16)}…
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isCurrent ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-ok/15 px-2.5 py-1 text-[11px] font-medium text-ok">
                        <CheckIcon className="size-3" />
                        Live download
                      </span>
                    ) : (
                      <Link
                        href={`/adminpanel/release?file=${encodeURIComponent(file.name)}`}
                        className="btn btn-ghost !px-3 !py-1.5 !text-[11px]"
                      >
                        Publish this
                      </Link>
                    )}
                    <a
                      href="/api/download"
                      download
                      className="btn btn-ghost !px-3 !py-1.5 !text-[11px]"
                    >
                      <DownloadIcon className="size-3.5" />
                      Test
                    </a>
                    {isCurrent ? null : (
                      <form action={deleteJarAction}>
                        <input type="hidden" name="name" value={file.name} />
                        <button
                          type="submit"
                          className="btn btn-ghost !px-3 !py-1.5 !text-[11px] !text-warn/90 hover:!border-warn/40"
                        >
                          Delete
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="admin-card overflow-hidden">
        <header className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-4">
          <ChartIcon className="size-4 text-gooba-300" />
          <h2 className="font-display text-sm font-semibold text-mist-50">Downloads</h2>
        </header>
        <div className="grid gap-px bg-white/[0.05] sm:grid-cols-2">
          <div className="bg-ink-900 px-5 py-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Total</p>
            <p className="mt-1.5 font-display text-xl font-semibold text-mist-50">
              {stats.total.toLocaleString("en-US")}
            </p>
            <p className="mt-1 text-[11.5px] text-mist-500">
              {stats.persistent
                ? "Stored in Supabase, survives every redeploy"
                : "In memory on this host only, resets on redeploy"}
            </p>
          </div>
          <div className="bg-ink-900 px-5 py-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Last 12</p>
            {stats.recent.length === 0 ? (
              <p className="mt-1.5 text-[12.5px] text-mist-500">Nothing recorded yet.</p>
            ) : (
              <ul className="mt-1.5 space-y-1">
                {stats.recent.slice(0, 4).map((entry, index) => (
                  <li key={`${entry.at}-${index}`} className="truncate text-[11.5px] text-mist-400">
                    v{entry.version} · {formatDateTime(entry.at)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <p className="px-5 py-3.5 text-[12px] text-mist-500">
          Full history, charts and the counter reset live on the{" "}
          <Link href="/adminpanel/downloads" className="text-gooba-300">
            downloads page
          </Link>
          .
        </p>
      </section>

      <section className="admin-card p-5">
        <h2 className="font-display text-sm font-semibold text-mist-50">Paths</h2>
        <ul className="mt-3 space-y-2.5">
          {[
            { label: "Public URL", value: `${siteUrl}/api/download` },
            { label: "Storage backend", value: storage.detail },
            { label: "Bundled fallback", value: "public/downloads/Gooba-Client.jar" },
          ].map((row) => (
            <li key={row.label} className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11.5px] text-mist-500">{row.label}</p>
                <p className="truncate font-mono text-[12.5px] text-mist-100">{row.value}</p>
              </div>
              <CopyButton value={row.value} label="Copy" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
