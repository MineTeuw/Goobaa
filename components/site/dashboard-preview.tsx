"use client";

import Image from "next/image";
import { useState } from "react";

import {
  ChartIcon,
  CheckIcon,
  DownloadIcon,
  HomeIcon,
  LayersIcon,
  SettingsIcon,
  TerminalIcon,
  WrenchIcon,
} from "@/components/icons";
import { FEATURE_CATEGORIES, DASHBOARD_TILES } from "@/lib/content";
import { cn, formatBytes, formatDate } from "@/lib/format";
import type { PublicRelease, SiteSettings } from "@/lib/types";

const MODULE_ROWS: Record<string, { name: string; key: string; note: string }[]> = {
  combat: [
    { name: "Combat utilities", key: "Right Shift", note: "client-side, toggleable" },
    { name: "Control options", key: "Unbound", note: "per-module keybind" },
    { name: "Timing values", key: "Default", note: "configurable range" },
  ],
  movement: [
    { name: "Movement utilities", key: "Left Alt", note: "toggle while held" },
    { name: "Keybind handling", key: "Unbound", note: "set in Minecraft controls" },
    { name: "Timing values", key: "Default", note: "adjustable in config" },
  ],
  visuals: [
    { name: "HUD elements", key: "Right Ctrl", note: "anchors configurable" },
    { name: "Interface theme", key: "Gooba", note: "in-client settings" },
    { name: "Overlay anchors", key: "Default", note: "per-element control" },
  ],
  utility: [
    { name: "Base / Find", key: "B", note: "search + result list" },
    { name: "Module categories", key: "Unbound", note: "grouped in config" },
    { name: "Quick toggles", key: "Middle Mouse", note: "one-tap access" },
  ],
};

const RAIL = [
  { icon: HomeIcon, label: "Overview", active: true },
  { icon: LayersIcon, label: "Modules", active: false },
  { icon: SettingsIcon, label: "Config", active: false },
  { icon: ChartIcon, label: "Stats", active: false },
  { icon: TerminalIcon, label: "Logs", active: false },
];

type DashboardPreviewProps = {
  settings: SiteSettings;
  release: PublicRelease;
};

export default function DashboardPreview({ settings, release }: DashboardPreviewProps) {
  const [tab, setTab] = useState(FEATURE_CATEGORIES[0].id);
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    "Combat utilities": true,
    "Base / Find": true,
    "HUD elements": false,
  });
  const rows = MODULE_ROWS[tab] ?? [];

  return (
    <div className="panel relative overflow-hidden p-0">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-[radial-gradient(ellipse_at_center,rgba(156,31,240,0.22),transparent_70%)]"
      />

      <div className="relative flex flex-col lg:flex-row">
        {/* rail */}
        <aside className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3 lg:w-[210px] lg:shrink-0 lg:flex-col lg:items-stretch lg:gap-1 lg:border-b-0 lg:border-r lg:px-3 lg:py-5">
          <div className="flex items-center gap-2.5 px-1 pb-2 lg:pb-4">
            <Image src="/assets/mark.png" alt="" width={30} height={30} className="h-auto w-auto" />
            <span className="font-display text-sm font-semibold tracking-tight text-mist-50">
              Gooba <span className="text-gooba-300">Client</span>
            </span>
          </div>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {RAIL.map((item) => (
              <span
                key={item.label}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors",
                  item.active
                    ? "bg-gooba-600/15 text-white shadow-[inset_0_0_0_1px_rgba(180,92,247,0.22)]"
                    : "text-mist-400"
                )}
              >
                <item.icon className="size-4" />
                {item.label}
              </span>
            ))}
          </nav>
          <div className="mt-auto hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 lg:block">
            <p className="text-[11px] text-mist-500">Release channel</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-mist-100">
              <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_2px_rgba(52,211,153,0.5)]" />
              Stable
            </p>
          </div>
        </aside>

        {/* main */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-5 border-b border-white/[0.06] px-5 py-5 sm:px-7 sm:py-6 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-semibold tracking-tight text-mist-50 sm:text-2xl">
                  {settings.clientName}
                </h3>
                <span className="chip !py-1">v{release.version}</span>
                <span className="chip !py-1">Minecraft {release.minecraftVersion}</span>
                <span className="chip !py-1">{release.loader}</span>
              </div>
              <p className="mt-2 truncate font-mono text-[11px] text-mist-500 sm:text-xs">
                {release.fileName} · {formatBytes(release.fileSize)} · released {formatDate(release.releaseDate)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <a href="#installation" className="btn btn-ghost !px-4 !py-2.5 !text-[13px]">
                Setup guide
              </a>
              {release.downloadsEnabled && release.available ? (
                <a href="/api/download" download className="btn btn-primary !px-4 !py-2.5 !text-[13px]">
                  <DownloadIcon className="size-4" />
                  Download
                </a>
              ) : (
                <span className="btn btn-ghost cursor-not-allowed !px-4 !py-2.5 !text-[13px]">Unavailable</span>
              )}
            </div>
          </div>

          <div className="grid gap-5 px-5 py-6 sm:px-7 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            {/* modules */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                {FEATURE_CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setTab(category.id)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200",
                      tab === category.id
                        ? "bg-gooba-600/25 text-white shadow-[inset_0_0_0_1px_rgba(180,92,247,0.3)]"
                        : "text-mist-400 hover:bg-white/5 hover:text-mist-100"
                    )}
                  >
                    {category.title}
                  </button>
                ))}
              </div>

              <ul className="mt-4 divide-y divide-white/[0.05] overflow-hidden rounded-2xl border border-white/[0.07]">
                {rows.map((row) => {
                  const on = enabled[row.name] ?? false;
                  return (
                    <li key={row.name} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.02]">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-mist-100">{row.name}</p>
                        <p className="truncate text-[11px] text-mist-500">{row.note}</p>
                      </div>
                      <kbd className="hidden shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-mist-400 sm:block">
                        {row.key}
                      </kbd>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={on}
                        aria-label={`Toggle ${row.name}`}
                        onClick={() => setEnabled((prev) => ({ ...prev, [row.name]: !on }))}
                        className={cn(
                          "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
                          on ? "bg-gooba-500" : "bg-white/10"
                        )}
                      >
                        <span
                          className={cn(
                            "absolute top-0.5 size-4 rounded-full bg-white transition-transform duration-200",
                            on ? "translate-x-4.5" : "translate-x-0.5"
                          )}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {DASHBOARD_TILES.map((tile) => (
                  <div key={tile.label} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-mist-500">{tile.label}</p>
                    <p className="mt-1.5 font-display text-base font-semibold text-mist-50">{tile.value}</p>
                    <p className="mt-0.5 truncate text-[10px] text-mist-500">{tile.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* side column */}
            <div className="flex flex-col gap-4">
              <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
                <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-mist-500">Client preview</p>
                  <span className="chip !px-2 !py-0.5 !text-[10px]">live</span>
                </div>
                <Image
                  src="/assets/combat-modules.webp"
                  alt="Gooba Client combat module list preview"
                  width={752}
                  height={444}
                  className="h-auto w-full"
                />
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-mist-500">Status</p>
                <ul className="mt-3 space-y-2.5 text-[12px]">
                  <StatusRow label="Release" value={release.available ? "Published" : "Pending"} ok={release.available} />
                  <StatusRow label="Loader" value={release.loader} ok />
                  <StatusRow label="Runtime" value={release.javaVersion} ok />
                  <StatusRow
                    label="Platforms"
                    value={settings.platforms.join(" · ")}
                    ok={settings.platforms.length > 0}
                  />
                </ul>
                <p className="mt-4 flex items-center gap-1.5 border-t border-white/[0.06] pt-3 text-[11px] text-mist-400">
                  <CheckIcon className="size-3.5 text-gooba-300" />
                  {settings.statusMessage}
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-mist-500">Recent update</p>
                <p className="mt-2 text-[13px] leading-relaxed text-mist-200">
                  {release.notes.split("\n")[0]?.replace(/^[•\-*]\s*/, "") || "No release notes yet."}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["Fabric 1.21.11", "In-game config", "Module framework"].map((tag) => (
                    <span key={tag} className="chip !px-2 !py-0.5 !text-[10px]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="relative flex items-center gap-2 border-t border-white/[0.06] bg-white/[0.015] px-5 py-3 text-[11px] text-mist-500 sm:px-7">
        <WrenchIcon className="size-3.5" />
        Interface preview only — this dashboard does not control the running Minecraft client.
      </p>
    </div>
  );
}

function StatusRow({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return (
    <li className="flex items-center justify-between gap-3">
      <span className="text-mist-400">{label}</span>
      <span className="flex items-center gap-1.5 truncate font-medium text-mist-100">
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            ok ? "bg-emerald-400" : "bg-amber-400"
          )}
        />
        <span className="truncate">{value}</span>
      </span>
    </li>
  );
}

