import { ChartIcon, DownloadIcon } from "@/components/icons";
import { formatDateTime, formatNumber } from "@/lib/format";
import { getAdminData } from "@/lib/site";
import { isStoreWritable } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminDownloadsPage() {
  const [data, writable] = await Promise.all([getAdminData(), isStoreWritable()]);
  const { store, release } = data;
  const recent = store.downloads.recent;
  const byDay = new Map<string, number>();
  for (const entry of recent) {
    const day = entry.at.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }
  const days = [...byDay.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7);
  const peak = days.reduce((max, [, count]) => Math.max(max, count), 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-mist-50">Downloads</h1>
          <p className="mt-1 text-[13px] text-mist-400">
            Every hit on <code className="font-mono">/api/download</code> is counted.
          </p>
        </div>
        <a href="/api/download" download className="btn btn-ghost !px-3.5 !py-2 !text-xs">
          <DownloadIcon className="size-3.5" />
          Test the download
        </a>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="admin-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Total</p>
          <p className="mt-2 font-display text-2xl font-semibold text-mist-50">
            {formatNumber(store.downloads.total)}
          </p>
        </div>
        <div className="admin-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">
            Current build
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-mist-50">v{release.version}</p>
          <p className="mt-1 truncate font-mono text-[11.5px] text-mist-500">{release.fileName}</p>
        </div>
        <div className="admin-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Storage</p>
          <p className="mt-2 font-display text-2xl font-semibold text-mist-50">
            {store.downloads.persistent ? "Persistent" : "In memory"}
          </p>
          <p className="mt-1 text-[11.5px] text-mist-500">
            {store.downloads.persistent
              ? "Saved in data/settings.json"
              : "Read-only host: counter resets on redeploy"}
          </p>
        </div>
      </div>

      {days.length > 0 ? (
        <section className="admin-card p-5">
          <h2 className="font-display text-sm font-semibold text-mist-50">Last {days.length} days</h2>
          <ul className="mt-4 flex h-32 items-end gap-2.5">
            {days.map(([day, count]) => (
              <li key={day} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[11px] text-mist-400">{count}</span>
                <span
                  className="w-full rounded-t-lg bg-gradient-to-t from-gooba-700/60 to-gooba-400"
                  style={{ height: `${Math.max(6, Math.round((count / Math.max(peak, 1)) * 96))}px` }}
                  title={`${day}: ${count}`}
                />
                <span className="font-mono text-[10px] text-mist-500">{day.slice(5)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="admin-card overflow-hidden">
        <header className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
          <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-mist-50">
            <ChartIcon className="size-4 text-gooba-300" />
            Recent downloads
          </h2>
          <span className="text-[12px] text-mist-500">{recent.length} logged</span>
        </header>
        {recent.length === 0 ? (
          <p className="px-5 py-6 text-[13px] text-mist-400">No downloads recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table w-full min-w-[520px]">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Release</th>
                  <th>File</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((entry, index) => (
                  <tr key={`${entry.at}-${index}`}>
                    <td className="whitespace-nowrap text-mist-300">{formatDateTime(entry.at)}</td>
                    <td className="font-mono text-[12.5px] text-mist-100">v{entry.version}</td>
                    <td className="truncate font-mono text-[12px] text-mist-400">{entry.fileName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {!writable && store.downloads.persistent ? null : (
        <p className="text-[12px] text-mist-500">
          On a serverless host the counter is kept in memory, so it resets whenever a new deployment starts.
          A durable counter would need an external service, which this project intentionally avoids.
        </p>
      )}
    </div>
  );
}