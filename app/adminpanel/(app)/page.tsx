import Link from "next/link";

import {
  ChartIcon,
  CheckIcon,
  DownloadIcon,
  FileIcon,
  LayersIcon,
  SettingsIcon,
  WarningIcon,
} from "@/components/icons";
import { formatBytes, formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { getAdminData } from "@/lib/site";
import { isStoreWritable } from "@/lib/store";
import type { PublicRelease, StoreData } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [data, writable] = await Promise.all([getAdminData(), isStoreWritable()]);
  const { store, release } = data;
  const settings = store.settings;
  const jar = data.jarFiles.find((f) => f.name === release.fileName) ?? null;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-mist-50">Overview</h1>
          <p className="mt-1 text-[13px] text-mist-400">
            Current state of {settings.clientName} as served to visitors.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/" className="btn btn-ghost !px-3.5 !py-2 !text-xs">
            View site
          </Link>
          <Link href="/adminpanel/release" className="btn btn-primary !px-3.5 !py-2 !text-xs">
            <LayersIcon className="size-3.5" />
            Manage release
          </Link>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Client version" value={`v${release.version}`} detail={`Minecraft ${release.minecraftVersion}`} />
        <StatCard
          label="Current JAR"
          value={jar ? jar.name : release.fileName}
          detail={release.available ? "Present in public/downloads" : "Missing from the downloads folder"}
          tone={release.available ? "ok" : "warn"}
          mono
        />
        <StatCard
          label="File size"
          value={formatBytes(jar?.size ?? release.fileSize)}
          detail={jar?.modifiedAt ? `Updated ${formatDate(jar.modifiedAt)}` : "Release date " + formatDate(release.releaseDate)}
        />
        <StatCard
          label="Total downloads"
          value={formatNumber(store.downloads.total)}
          detail={store.downloads.persistent ? "Persisted" : "In-memory (read-only host)"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="admin-card overflow-hidden">
          <header className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
            <h2 className="font-display text-sm font-semibold text-mist-50">Release status</h2>
            <Link href="/adminpanel/release" className="text-[12px] text-gooba-300 hover:text-gooba-200">
              Edit
            </Link>
          </header>
          <dl className="divide-y divide-white/[0.05]">
            <Row label="Published release" value={`v${release.version}`} />
            <Row label="Minecraft" value={`Java Edition ${release.minecraftVersion}`} />
            <Row label="Loader" value={release.loader} />
            <Row label="Runtime" value={release.javaVersion} />
            <Row label="File name" value={release.fileName} mono />
            <Row label="File size" value={formatBytes(release.fileSize)} />
            <Row label="Release date" value={formatDate(release.releaseDate)} />
            <Row label="Client status" value={settings.statusMessage} />
          </dl>
        </section>

        <div className="space-y-4">
          <section className="admin-card p-5">
            <h2 className="font-display text-sm font-semibold text-mist-50">Downloads</h2>
            <p className="mt-3 font-display text-3xl font-semibold text-mist-50">
              {formatNumber(store.downloads.total)}
            </p>
            <p className="mt-1 text-[12px] text-mist-500">
              {store.downloads.persistent
                ? "Stored in data/settings.json"
                : "Read-only host: counter lives in memory only"}
            </p>
            {store.downloads.recent.length > 0 ? (
              <ul className="mt-4 space-y-2 border-t border-white/[0.06] pt-4 text-[12px]">
                {store.downloads.recent.slice(0, 5).map((entry, index) => (
                  <li key={`${entry.at}-${index}`} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-mist-300">
                      <CheckIcon className="size-3.5 text-gooba-300" />v{entry.version}
                    </span>
                    <span className="text-mist-500">{formatDateTime(entry.at)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 border-t border-white/[0.06] pt-4 text-[12px] text-mist-500">
                No downloads recorded yet.
              </p>
            )}
            <Link href="/adminpanel/downloads" className="mt-4 inline-block text-[12px] text-gooba-300 hover:text-gooba-200">
              Full download log
            </Link>
          </section>

          <section className="admin-card p-5">
            <h2 className="font-display text-sm font-semibold text-mist-50">Quick actions</h2>
            <ul className="mt-3 space-y-2">
              {[
                { href: "/adminpanel/release", icon: LayersIcon, label: "Publish a new release" },
                { href: "/adminpanel/files", icon: FileIcon, label: "Check the JAR file" },
                { href: "/adminpanel/settings", icon: SettingsIcon, label: "Edit site settings" },
                { href: "/adminpanel/downloads", icon: ChartIcon, label: "Review download log" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="admin-nav-link">
                    <item.icon className="size-4 shrink-0" />
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href="/api/download" download className="admin-nav-link">
                  <DownloadIcon className="size-4 shrink-0" />
                  Download the current build
                </a>
              </li>
            </ul>
          </section>
        </div>
      </div>

      {!writable ? (
        <section className="admin-card flex flex-col gap-3 border-l-2 !border-l-warn p-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-warn">
              <WarningIcon className="size-4" />
              Read-only filesystem
            </h2>
            <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-mist-300">
              This deployment (Vercel serverless) cannot write files at runtime, which is intentional: the
              JAR ships inside the build. To change release data, edit{" "}
              <code className="font-mono text-gooba-300">data/settings.json</code> and deploy again.
            </p>
          </div>
          <Link href="/adminpanel/files" className="btn btn-ghost shrink-0 !px-3.5 !py-2 !text-xs">
            Update guide
          </Link>
        </section>
      ) : null}

      <RecentReleases store={store} />
    </div>
  );
}

function StatCard({
  label,
  value,
  detail,
  tone = "default",
  mono,
}: {
  label: string;
  value: string;
  detail: string;
  tone?: "default" | "ok" | "warn";
  mono?: boolean;
}) {
  const toneClass =
    tone === "ok" ? "text-ok" : tone === "warn" ? "text-warn" : "text-mist-50";
  return (
    <div className="admin-card p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">{label}</p>
      <p
        className={`mt-2 truncate font-display text-lg font-semibold ${toneClass} ${mono ? "font-mono text-[15px]" : ""}`}
        title={value}
      >
        {value}
      </p>
      <p className="mt-1 text-[11.5px] leading-snug text-mist-500">{detail}</p>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-5 py-3">
      <dt className="shrink-0 text-[12.5px] text-mist-500">{label}</dt>
      <dd className={`truncate text-[13px] font-medium text-mist-100 ${mono ? "font-mono text-[12px]" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

function RecentReleases({ store }: { store: StoreData; release?: PublicRelease }) {
  if (store.releases.length === 0) {
    return (
      <section className="admin-card p-5 text-[13px] text-mist-400">
        No releases defined yet. Add one on the{" "}
        <Link href="/adminpanel/release" className="text-gooba-300">
          release page
        </Link>
        .
      </section>
    );
  }

  return (
    <section className="admin-card overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <h2 className="font-display text-sm font-semibold text-mist-50">Releases</h2>
        <Link href="/adminpanel/release" className="text-[12px] text-gooba-300 hover:text-gooba-200">
          Manage all
        </Link>
      </header>
      <div className="overflow-x-auto">
        <table className="admin-table w-full min-w-[620px]">
          <thead>
            <tr>
              <th>Version</th>
              <th>Minecraft</th>
              <th>File</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {store.releases.slice(0, 6).map((item) => (
              <tr key={item.id}>
                <td className="font-mono text-[12.5px] text-mist-100">v{item.version}</td>
                <td className="text-mist-300">{item.minecraftVersion}</td>
                <td className="truncate font-mono text-[12px] text-mist-400">{item.fileName || "—"}</td>
                <td className="text-mist-400">{formatDate(item.releaseDate)}</td>
                <td>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      item.published
                        ? "bg-ok/15 text-ok"
                        : "bg-white/5 text-mist-400"
                    }`}
                  >
                    <span className={`size-1.5 rounded-full ${item.published ? "bg-ok" : "bg-white/25"}`} />
                    {item.published ? "Published" : "Draft"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}