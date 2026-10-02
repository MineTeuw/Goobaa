"use client";

import { useId, useState } from "react";

import { CheckIcon, ExternalIcon, WarningIcon } from "@/components/icons";
import { LAUNCHER_GUIDES, type LauncherGuide } from "@/lib/content";
import { cn } from "@/lib/format";
import type { PublicRelease } from "@/lib/types";

type InstallGuideProps = {
  release: PublicRelease;
};

export default function InstallGuide({ release }: InstallGuideProps) {
  const [activeId, setActiveId] = useState<string>(LAUNCHER_GUIDES[0]?.id ?? "");
  const guide = LAUNCHER_GUIDES.find((g) => g.id === activeId) ?? LAUNCHER_GUIDES[0];
  const tabBase = useId();

  if (!guide) return null;

  return (
    <div className="mt-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold tracking-tight text-mist-50">
            Pick your launcher
          </h3>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-mist-400">
            The steps differ slightly per launcher. Choose yours and follow the list — the JAR and the
            Fabric requirement are the same either way.
          </p>
        </div>
        <a href="/api/download" download className="btn btn-primary shrink-0">
          Download Gooba
          <span className="text-white/70">v{release.version}</span>
        </a>
      </div>

      <div
        role="tablist"
        aria-label="Minecraft launcher"
        className="mt-6 flex flex-wrap gap-2"
      >
        {LAUNCHER_GUIDES.map((item) => {
          const selected = item.id === guide.id;
          return (
            <button
              key={item.id}
              id={`${tabBase}-tab-${item.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${tabBase}-panel-${item.id}`}
              onClick={() => setActiveId(item.id)}
              className={cn(
                "group flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-left transition-all duration-200",
                selected
                  ? "border-gooba-400/45 bg-gooba-600/20 shadow-[inset_0_0_0_1px_rgba(180,92,247,0.25)]"
                  : "border-white/[0.08] bg-white/[0.02] hover:border-gooba-400/30 hover:bg-white/[0.04]"
              )}
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-lg font-mono text-[10px] font-bold transition-colors",
                  selected
                    ? "bg-gooba-500/35 text-white"
                    : "bg-white/[0.06] text-mist-400 group-hover:text-mist-200"
                )}
              >
                {item.label.charAt(0)}
              </span>
              <span className="min-w-0">
                <span
                  className={cn(
                    "block text-[13px] font-semibold",
                    selected ? "text-white" : "text-mist-200"
                  )}
                >
                  {item.label}
                </span>
                <span className="mt-0.5 block text-[10.5px] uppercase tracking-[0.12em] text-mist-500">
                  {item.handlesFabric ? "installs Fabric" : "manual Fabric"}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        key={guide.id}
        role="tabpanel"
        id={`${tabBase}-panel-${guide.id}`}
        aria-labelledby={`${tabBase}-tab-${guide.id}`}
        className="panel mt-5 overflow-hidden"
      >
        <div className="border-b border-white/[0.06] p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <h4 className="font-display text-base font-semibold text-mist-50">{guide.label}</h4>
            {guide.handlesFabric ? (
              <span className="chip !border-ok/30 !bg-ok/10 !text-ok">installs Fabric for you</span>
            ) : (
              <span className="chip !border-warn/30 !bg-warn/10 !text-warn">needs the Fabric installer</span>
            )}
          </div>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-mist-300">{guide.blurb}</p>
        </div>

        <div className="grid gap-0 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <ol className="divide-y divide-white/[0.05] p-6 sm:p-7">
            {guide.steps.map((step, index) => (
              <li key={step.title} className="flex gap-4 py-5 first:pt-0 last:pb-0">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-gooba-500/25 bg-gooba-600/15 font-mono text-xs font-semibold text-gooba-200">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h5 className="font-display text-[15px] font-semibold text-mist-50">{step.title}</h5>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-mist-300">{step.body}</p>
                  {step.code ? (
                    <p className="mt-3 inline-block rounded-xl border border-white/[0.07] bg-ink-950/70 px-3.5 py-2 font-mono text-[12px] text-gooba-200">
                      {step.code}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}

            {guide.warning ? (
              <li className="flex gap-4 pt-5">
                <WarningIcon className="mt-0.5 size-4 shrink-0 text-warn" />
                <p className="text-[12.5px] leading-relaxed text-warn/90">{guide.warning}</p>
              </li>
            ) : null}
          </ol>

          <aside className="border-t border-white/[0.06] bg-ink-950/40 p-6 sm:p-7 lg:border-l lg:border-t-0">
            <h5 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">
              Where the mods folder is
            </h5>
            <dl className="mt-4 space-y-4">
              {guide.modsPath.map((entry) => (
                <div key={entry.path}>
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-gooba-300/80">{entry.os}</dt>
                  <dd className="mt-1.5 break-all rounded-xl border border-white/[0.07] bg-ink-950/70 px-3.5 py-2.5 font-mono text-[11.5px] leading-relaxed text-mist-200">
                    {entry.path}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <h5 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                Requirements
              </h5>
              <ul className="mt-3 space-y-2 text-[12.5px] text-mist-300">
                {[
                  `Minecraft Java Edition ${release.minecraftVersion}`,
                  `${release.loader} loader`,
                  `${release.javaVersion} runtime`,
                  "Fabric API is bundled in the JAR",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-gooba-300" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <a
              href="https://fabricmc.net/use/installer/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost mt-5 w-full !text-[13px]"
            >
              Need Fabric? Get the installer
              <ExternalIcon className="size-4" />
            </a>
          </aside>
        </div>
      </div>
    </div>
  );
}

export type { LauncherGuide };
