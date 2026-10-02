import { ChartIcon, CheckIcon, CloudIcon, DownloadIcon, WarningIcon } from "@/components/icons";
import { resetCounterAction } from "@/app/adminpanel/actions";
import { formatDateTime, formatNumber } from "@/lib/format";
import { getAdminData } from "@/lib/site";
import { isStoreWritable } from "@/lib/store";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function AdminDownloadsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [data, writable] = await Promise.all([getAdminData(), isStoreWritable()]);
  const { release, stats, storage } = data;

  const error = first(params.error);
  const wasReset = first(params.reset) === "1";

  const recent = stats.recent;
  const byDay = new Map<string, number>();
  for (const entry of recent) {
    const day = entry.at.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }
  const days = [...byDay.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7);
  const peak = days.reduce((max, [, count]) => Math.max(max, count), 0);

  const byVersion = new Map<string, number>();
  for (const entry of recent) {
    const key = entry.version || "unknown";
    byVersion.set(key, (byVersion.get(key) ?? 0) + 1);
  }

  const notices: Array<{ tone: "ok" | "warn"; text: string }> = [];
  if (wasReset) notices.push({ tone: "ok", text: "The counter was reset to zero." });
  if (error) notices.push({ tone: "warn", text: error });

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-mist-50">Downloads</h1>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-mist-400">
            Every real hit on <code className="font-mono">/api/download</code> is counted. Asset prefetches are
            ignored so the number reflects actual people.
          </p>
        </div>
        <a href="/api/download" download className="btn btn-ghost !px-3.5 !py-2 !text-xs">
          <DownloadIcon className="size-3.5" />
          Test the download
        </a>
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

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="admin-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Total</p>
          <p className="mt-2 font-display text-2xl font-semibold text-mist-50">
            {formatNumber(stats.total)}
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-mist-500">
            {stats.persistent
              ? "Durable count from Supabase, survives redeploys and restarts"
              : "In memory on this host, resets whenever a new deployment starts"}
          </p>
        </div>
        <div className="admin-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Current build</p>
          <p className="mt-2 font-display text-2xl font-semibold text-mist-50">v{release.version}</p>
          <p className="mt-1 truncate font-mono text-[11.5px] text-mist-500">{release.fileName}</p>
        </div>
        <div className="admin-card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Storage</p>
          <p className="mt-2 flex items-center gap-2 font-display text-2xl font-semibold text-mist-50">
            <CloudIcon className={`size-5 ${stats.persistent ? "text-gooba-300" : "text-warn"}`} />
            {stats.persistent ? "Durable" : "In memory"}
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-mist-500">
            {stats.persistent
              ? "download_log table in Supabase"
              : storage.backend === "supabase"
                ? "Supabase is configured but the counter table did not respond — run supabase/schema.sql"
                : "Read-only host with no Supabase: add the credentials to make this durable"}
          </p>
        </div>
      </div>

      {days.length > 0 ? (
        <section className="admin-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-sm font-semibold text-mist-50">Last {days.length} days</h2>
            <span className="text-[12px] text-mist-500">from the {recent.length} most recent</span>
          </div>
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

      {byVersion.size > 0 ? (
        <section className="admin-card p-5">
          <h2 className="font-display text-sm font-semibold text-mist-50">By version</h2>
          <ul className="mt-4 space-y-2.5">
            {[...byVersion.entries()]
              .sort((a, b) => b[1] - a[1])
              .map(([version, count]) => (
                <li key={version} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 truncate font-mono text-[12px] text-mist-200">
                    v{version}
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                    <span
                      className="block h-full rounded-full bg-gradient-to-r from-gooba-600 to-gooba-400"
                      style={{
                        width: `${Math.max(4, Math.round((count / Math.max(recent.length, 1)) * 100))}%`,
                      }}
                    />
                  </span>
                  <span className="w-8 shrink-0 text-right text-[12px] text-mist-400">{count}</span>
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
          <p className="px-5 py-6 text-[13px] text-mist-400">
            No downloads recorded yet. Hit the test button above to confirm counting works.
          </p>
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

      <section className="admin-card p-5">
        <h2 className="font-display text-sm font-semibold text-mist-50">Reset the counter</h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-mist-400">
          Clears the total and the recent log. This cannot be undone.
          {stats.backend === "supabase" ? " It affects the shared production number." : " It only affects this host."}
        </p>
        <form action={resetCounterAction} className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2.5 text-[12.5px] text-mist-300">
            <input type="checkbox" name="confirm" className="size-4 accent-gooba-400" />
            Yes, delete every logged download
          </label>
          <button
            type="submit"
            disabled={!stats.persistent && !writable}
            className="btn btn-ghost !px-3.5 !py-2 !text-xs disabled:cursor-not-allowed disabled:opacity-45"
          >
            Reset counter
          </button>
        </form>
        {!stats.persistent && !writable ? (
          <p className="mt-3 text-[12px] text-warn">
            Nothing to reset here: this host has neither a writable data folder nor Supabase.
          </p>
        ) : null}
      </section>
    </div>
  );
}
