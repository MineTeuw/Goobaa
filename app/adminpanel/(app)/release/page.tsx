import Link from "next/link";

import ReleaseEditor, { ReadOnlyBanner } from "@/components/admin/release-editor";
import { deleteReleaseAction, publishReleaseAction } from "@/app/adminpanel/actions";
import ConfirmActionButton from "@/components/admin/confirm-action-button";
import { DownloadIcon } from "@/components/icons";
import { formatBytes, formatDate } from "@/lib/format";
import { getAdminData } from "@/lib/site";
import { isStoreWritable } from "@/lib/store";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
};

export default async function AdminReleasePage({ searchParams }: PageProps) {
  const [data, writable, params] = await Promise.all([getAdminData(), isStoreWritable(), searchParams]);
  const { store, release } = data;
  const published = store.releases.find((item) => item.published) ?? null;
  const jarNames = data.jarFiles.map((file) => file.name);
  const minecraftVersions = Array.from(
    new Set([release.minecraftVersion, "1.21.11", "1.21.10", "1.21.8"])
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-mist-50">Release</h1>
          <p className="mt-1 text-[13px] text-mist-400">
            One release is published at a time. The public download button always serves the published
            build.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/adminpanel/files" className="btn btn-ghost !px-3.5 !py-2 !text-xs">
            File management
          </Link>
          {release.available ? (
            <a href="/api/download" download className="btn btn-primary !px-3.5 !py-2 !text-xs">
              <DownloadIcon className="size-3.5" />
              Download current
            </a>
          ) : null}
        </div>
      </header>

      {params.error ? (
        <p role="alert" className="rounded-2xl border border-danger/30 bg-danger/[0.07] px-4 py-3 text-[12.5px] text-danger">
          {params.error}
        </p>
      ) : null}
      {params.saved ? (
        <p className="rounded-2xl border border-ok/30 bg-ok/[0.07] px-4 py-3 text-[12.5px] text-ok">
          Release updated.
        </p>
      ) : null}
      {params.deleted ? (
        <p className="rounded-2xl border border-ok/30 bg-ok/[0.07] px-4 py-3 text-[12.5px] text-ok">
          Release removed.
        </p>
      ) : null}

      {!writable ? <ReadOnlyBanner /> : null}

      <section className="admin-card overflow-hidden">
        <header className="border-b border-white/[0.06] px-5 py-4">
          <h2 className="font-display text-sm font-semibold text-mist-50">All releases</h2>
        </header>

        {store.releases.length === 0 ? (
          <p className="px-5 py-6 text-[13px] text-mist-400">
            No releases yet. Create the first one with the form below.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table w-full min-w-[860px]">
              <thead>
                <tr>
                  <th>Version</th>
                  <th>Minecraft</th>
                  <th>File</th>
                  <th>Size</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {store.releases.map((item) => {
                  const file = data.jarFiles.find((f) => f.name === item.fileName);
                  return (
                    <tr key={item.id}>
                      <td className="font-mono text-[12.5px] font-medium text-mist-100">v{item.version}</td>
                      <td className="text-mist-300">{item.minecraftVersion}</td>
                      <td className="max-w-[220px] truncate font-mono text-[12px] text-mist-400" title={item.fileName}>
                        {item.fileName || "—"}
                        {file ? null : (
                          <span className="ml-2 rounded-full bg-warn/15 px-1.5 py-0.5 text-[10px] text-warn">
                            file missing
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap text-mist-400">
                        {formatBytes(file?.size ?? item.fileSize)}
                      </td>
                      <td className="whitespace-nowrap text-mist-400">{formatDate(item.releaseDate)}</td>
                      <td>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            item.published ? "bg-ok/15 text-ok" : "bg-white/5 text-mist-400"
                          }`}
                        >
                          <span className={`size-1.5 rounded-full ${item.published ? "bg-ok" : "bg-white/25"}`} />
                          {item.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1.5">
                          {writable ? (
                            <>
                              <ConfirmActionButton
                                action={publishReleaseAction}
                                fields={{ id: item.id, publish: item.published ? "off" : "on" }}
                                label={item.published ? "Unpublish" : "Publish"}
                                tone="neutral"
                                title={item.published ? `Unpublish v${item.version}?` : `Publish v${item.version}?`}
                                body={
                                  item.published
                                    ? "The public download button will stop serving this build until you publish another one."
                                    : "This build becomes the file served by the public Download Gooba button. The previous published build becomes a draft."
                                }
                                confirmLabel={item.published ? "Unpublish" : "Publish"}
                              />
                              <ConfirmActionButton
                                action={deleteReleaseAction}
                                fields={{ id: item.id }}
                                label="Delete"
                                title={`Delete release v${item.version}?`}
                                body="The release entry is removed from data/settings.json. The JAR file itself is not touched — delete it from public/downloads if you no longer need it."
                                confirmLabel="Delete release"
                              />
                            </>
                          ) : (
                            <span className="text-[11px] text-mist-500">read-only</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ReleaseEditor
        releases={store.releases}
        publishedId={published?.id ?? null}
        minecraftVersions={minecraftVersions}
        jarNames={jarNames}
        writable={writable}
      />

      {store.releases.length > 1 ? (
        <details className="admin-card p-5">
          <summary className="cursor-pointer text-[13px] font-medium text-mist-200">
            Drafts and older releases
          </summary>
          <div className="mt-4 space-y-3">
            {store.releases
              .filter((item) => !item.published)
              .map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.05] pb-3 last:border-0">
                  <div className="min-w-0">
                    <p className="font-mono text-[12.5px] text-mist-100">v{item.version}</p>
                    <p className="truncate font-mono text-[11.5px] text-mist-500">
                      {item.fileName || "no file"} · {formatDate(item.releaseDate)}
                    </p>
                  </div>
                  {writable ? (
                    <ConfirmActionButton
                      action={publishReleaseAction}
                      fields={{ id: item.id, publish: "on" }}
                      label="Publish this one"
                      tone="neutral"
                      title={`Publish v${item.version}?`}
                      body="The public Download Gooba button switches to this build and the current one becomes a draft."
                      confirmLabel="Publish"
                    />
                  ) : null}
                </div>
              ))}
          </div>
        </details>
      ) : null}
    </div>
  );
}