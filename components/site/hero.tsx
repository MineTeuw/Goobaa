import Image from "next/image";

import { ArrowRightIcon, CheckIcon, DownloadIcon, FabricIcon, JavaIcon } from "@/components/icons";
import Logo from "@/components/ui/logo";
import { cn, formatBytes, formatDate, noteLines } from "@/lib/format";
import type { PublicRelease, SiteSettings } from "@/lib/types";

type HeroProps = {
  settings: SiteSettings;
  release: PublicRelease;
};

export default function Hero({ settings, release }: HeroProps) {
  const notes = noteLines(release.notes).slice(0, 3);

  return (
    <section id="home" className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-44">
      {/* ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0" />
        <div className="dot-bg absolute inset-x-0 top-24 h-[420px] opacity-60 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,#000,transparent)]" />
        <div className="animate-glow-pulse absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(156,31,240,0.35),transparent_65%)] blur-[10px]" />
        <div className="absolute top-40 -left-32 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(180,92,247,0.18),transparent_65%)] blur-2xl" />
        <div className="absolute right-0 bottom-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(106,12,176,0.22),transparent_65%)] blur-2xl" />
      </div>

      <div className="container-page">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
          {/* ---------------------------------------------------------- copy */}
          <div className="flex flex-col items-start">
            <div
              className="animate-[fade-in_0.6s_ease-out_both]"
              style={{ animationDelay: "60ms" }}
            >
              <span className="chip">
                <span className="size-1.5 rounded-full bg-gooba-400 shadow-[0_0_10px_2px_rgba(180,92,247,0.8)]" />
                Minecraft {release.minecraftVersion}
                <span className="text-mist-500">/</span>
                {release.loader}
                <span className="text-mist-500">/</span>
                Java Edition
              </span>
            </div>

            <div
              className="mt-8 flex animate-[rise_0.75s_cubic-bezier(0.22,1,0.36,1)_both] justify-center sm:justify-start"
              style={{ animationDelay: "140ms" }}
            >
              <Logo
                label={settings.clientName}
                priority
                className="text-[clamp(2.75rem,11vw,5.5rem)]"
              />
            </div>

            <p
              className="mt-7 max-w-xl text-base leading-relaxed text-mist-300 animate-[rise_0.75s_cubic-bezier(0.22,1,0.36,1)_both] sm:text-lg"
              style={{ animationDelay: "220ms" }}
            >
              {settings.tagline} Its headline feature is{" "}
              <span className="text-mist-100">Base &amp; Find</span> — the module that scans loaded
              chunks and hands you every player base it can find, alongside combat, player, render and
              misc modules in a single <span className="text-mist-100">.jar</span> for Fabric{" "}
              {release.minecraftVersion}.
            </p>

            <p
              className="mt-5 max-w-xl rounded-2xl border border-warn/25 bg-warn/[0.06] px-4 py-3 text-[12.5px] leading-relaxed text-mist-300 animate-[rise_0.75s_cubic-bezier(0.22,1,0.36,1)_both]"
              style={{ animationDelay: "260ms" }}
            >
              <strong className="font-semibold text-warn">
                This is a cheat client — 99% undetected, but you can still get banned.
              </strong>{" "}
              It is built for DonutSMP, where the base finder has already uncovered hundreds of
              stashes, and it stays quiet on the servers it was written for. Detection is never
              impossible though: if the server you play on forbids it, expect a kick or a ban.
            </p>

            <div
              className="mt-9 flex flex-col gap-3 animate-[rise_0.75s_cubic-bezier(0.22,1,0.36,1)_both] sm:flex-row sm:items-center"
              style={{ animationDelay: "300ms" }}
            >
              {release.downloadsEnabled && release.available ? (
                <a href="/api/download" download className="btn btn-primary w-full sm:w-auto">
                  <DownloadIcon className="size-[18px]" />
                  Download Gooba
                  <span className="text-white/70">v{release.version}</span>
                </a>
              ) : (
                <span className="btn btn-ghost w-full cursor-not-allowed sm:w-auto">
                  <DownloadIcon className="size-[18px]" />
                  Download unavailable
                </span>
              )}
              <a href="#features" className="btn btn-ghost w-full sm:w-auto">
                Explore features
                <ArrowRightIcon className="size-[18px]" />
              </a>
            </div>

            <dl
              className="mt-10 grid w-full max-w-lg grid-cols-2 gap-x-6 gap-y-5 border-t border-white/[0.07] pt-6 animate-[fade-in_0.9s_ease-out_both] sm:grid-cols-4"
              style={{ animationDelay: "420ms" }}
            >
              <Stat label="Version" value={`v${release.version}`} />
              <Stat label="File size" value={formatBytes(release.fileSize)} />
              <Stat label="Updated" value={formatDate(release.releaseDate)} />
              <Stat label="Price" value="Free" />
            </dl>
          </div>

          {/* ------------------------------------------------------ artwork */}
          <div
            className="relative animate-[rise_0.9s_cubic-bezier(0.22,1,0.36,1)_both]"
            style={{ animationDelay: "260ms" }}
          >
            <div className="glow-brand relative rounded-[1.75rem] p-2 sm:p-2.5">
              <div className="relative overflow-hidden rounded-[1.4rem] border border-white/[0.08] bg-ink-900">
                {/* window chrome */}
                <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-4 py-3">
                  <span className="flex gap-1.5">
                    <span className="size-2.5 rounded-full bg-white/15" />
                    <span className="size-2.5 rounded-full bg-white/15" />
                    <span className="size-2.5 rounded-full bg-gooba-500/60" />
                  </span>
                  <span className="ml-2 truncate font-mono text-[11px] text-mist-400">
                    minecraft · fabric · gooba-client
                  </span>
                  <span className="ml-auto chip !px-2 !py-0.5 !text-[10px]">v{release.version}</span>
                </div>

                <div className="relative">
                  <Image
                    src="/assets/combat-modules.webp"
                    alt="Gooba Client combat module list running inside Minecraft"
                    width={752}
                    height={444}
                    priority
                    className="h-auto w-full"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(6,1,13,0.55)_100%)]" />
                </div>

                {/* floating module chips */}
                <FloatChip className="left-4 top-8 sm:left-8" delay="0ms">
                  <FabricIcon className="size-3.5" />
                  Fabric {release.minecraftVersion}
                </FloatChip>
                <FloatChip className="right-4 top-24 sm:right-8" delay="900ms">
                  <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_2px_rgba(52,211,153,0.6)]" />
                  Client loaded
                </FloatChip>
                <FloatChip className="bottom-6 left-6 sm:bottom-8 sm:left-10" delay="450ms">
                  <JavaIcon className="size-3.5" />
                  {release.javaVersion}
                </FloatChip>
              </div>
            </div>

            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {notes.map((note) => (
                <li
                  key={note}
                  className="panel card-hover flex items-start gap-2 px-3.5 py-3 text-xs leading-snug text-mist-300"
                >
                  <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-gooba-300" />
                  <span className="line-clamp-2">{note.replace(/^[•\-*]\s*/, "")}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-mist-500">{label}</dt>
      <dd className="mt-1 font-display text-sm font-medium text-mist-100 sm:text-base">{value}</dd>
    </div>
  );
}

function FloatChip({
  children,
  className,
  delay,
}: {
  children: React.ReactNode;
  className?: string;
  delay: string;
}) {
  return (
    <span
      style={{ animationDelay: delay }}
      className={cn(
        "animate-float-slow pointer-events-none absolute z-10 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-ink-900/85 px-2.5 py-1.5 text-[11px] font-medium text-mist-200 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)] backdrop-blur",
        className
      )}
    >
      {children}
    </span>
  );
}