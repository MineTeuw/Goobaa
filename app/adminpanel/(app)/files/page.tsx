import Link from "next/link";

import CopyButton from "@/components/ui/copy-button";
import { CheckIcon, DownloadIcon, FileIcon, WarningIcon } from "@/components/icons";
import { formatBytes, formatDateTime } from "@/lib/format";
import { getAdminData } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function AdminFilesPage() {
  const data = await getAdminData();
  const { release, jarFiles } = data;
  const totalBytes = jarFiles.reduce((sum, file) => sum + (file.size ?? 0), 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-mist-50">Files</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-mist-400">
          The client JAR ships inside the website build, so it is never uploaded through the browser. Replace
          the file in the repository and deploy; the panel below always reflects the deployed build.
        </p>
      </header>

      <section className="admin-card overflow-hidden">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
          <h2 className="font-display text-sm font-semibold text-mist-50">
            <code className="font-mono text-[13px]">public/downloads/</code>
          </h2>
          <span className="text-[12px] text-mist-500">
            {jarFiles.length} {jarFiles.length === 1 ? "file" : "files"} · {formatBytes(totalBytes)}
          </span>
        </header>

        {jarFiles.length === 0 ? (
          <div className="flex items-start gap-3 px-5 py-6 text-[13px] text-mist-300">
            <WarningIcon className="mt-0.5 size-4 shrink-0 text-warn" />
            <p>
              No files found in the downloads folder. The published release is marked unavailable and the
              public download button is disabled.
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
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isCurrent ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-ok/15 px-2.5 py-1 text-[11px] font-medium text-ok">
                        <CheckIcon className="size-3" />
                        Live download
                      </span>
                    ) : null}
                    {isCurrent ? (
                      <a href="/api/download" download className="btn btn-ghost !px-3 !py-1.5 !text-[11px]">
                        <DownloadIcon className="size-3.5" />
                        Download
                      </a>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="admin-card p-5">
        <h2 className="font-display text-sm font-semibold text-mist-50">Update or remove the JAR</h2>
        <ol className="mt-4 space-y-4 text-[13px] leading-relaxed text-mist-300">
          {[
            {
              title: "Put the new build in the folder",
              body: (
                <>
                  Drop the new file into{" "}
                  <code className="font-mono text-gooba-300">public/downloads/</code>. The manifest used for
                  the size shown on the site is generated automatically by{" "}
                  <code className="font-mono">npm run build</code>.
                </>
              ),
            },
            {
              title: "Remove the old file",
              body: (
                <>
                  Delete the previous JAR so only the file you want to serve remains. This page will show the
                  new size and name as soon as the build has run.
                </>
              ),
            },
            {
              title: "Point the release at the file",
              body: (
                <>
                  On the{" "}
                  <Link href="/adminpanel/release" className="text-gooba-300">
                    release page
                  </Link>
                  , set the file name to the new build, bump the version, and mark it as published.
                </>
              ),
            },
            {
              title: "Deploy",
              body: (
                <>
                  Commit and push, or run <code className="font-mono">vercel --prod</code>. Never delete the
                  currently published file without publishing a replacement first, otherwise the public
                  download button stays disabled.
                </>
              ),
            },
          ].map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-white/[0.06] font-mono text-[11px] text-mist-200">
                {index + 1}
              </span>
              <div>
                <p className="font-medium text-mist-100">{step.title}</p>
                <p className="mt-0.5">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="admin-card p-5">
        <h2 className="font-display text-sm font-semibold text-mist-50">Paths</h2>
        <ul className="mt-3 space-y-2.5">
          {[
            { label: "Downloads folder", value: "public/downloads/" },
            { label: "Public URL", value: `${data.siteUrl}/api/download` },
            { label: "Settings file", value: "data/settings.json" },
          ].map((row) => (
            <li key={row.label} className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11.5px] text-mist-500">{row.label}</p>
                <p className="truncate font-mono text-[12.5px] text-mist-100">{row.value}</p>
              </div>
              <CopyButton value={row.value} label="Copy path" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}