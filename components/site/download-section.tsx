import { CheckIcon, DiscordIcon, DownloadIcon, FabricIcon, JavaIcon, RefreshIcon } from "@/components/icons";
import Reveal from "@/components/ui/reveal";
import SectionHeading from "@/components/ui/section-heading";
import { cn, formatBytes, formatDate, noteLines } from "@/lib/format";
import type { PublicRelease, SiteSettings } from "@/lib/types";

type DownloadSectionProps = {
  settings: SiteSettings;
  release: PublicRelease;
};

export default function DownloadSection({ settings, release }: DownloadSectionProps) {
  const notes = noteLines(release.notes);
  const ready = release.available && release.downloadsEnabled;

  return (
    <section id="download" className="relative scroll-mt-28 py-20 sm:py-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Download"
            title="Grab the latest build"
            description="One JAR file, served straight from this site. The details below come from the published release, so they always match the file you get."
          />
        </Reveal>

        <Reveal delay={80}>
          <div className="panel relative mt-14 overflow-hidden">
            <div
              aria-hidden
              className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-gooba-600/20 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-32 -right-20 size-80 rounded-full bg-gooba-800/30 blur-3xl"
            />

            <div className="relative grid gap-8 p-6 sm:p-9 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-10">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="chip !border-gooba-400/30 !bg-gooba-600/20 !text-gooba-200">
                    Latest release
                  </span>
                  <span className="chip">
                    <FabricIcon className="size-3.5" />
                    {release.loader}
                  </span>
                  <span className="chip">
                    <JavaIcon className="size-3.5" />
                    {release.javaVersion}
                  </span>
                  <span
                    className={cn(
                      "chip",
                      ready ? "!border-emerald-400/30 !text-emerald-300" : "!border-amber-400/30 !text-amber-300"
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        ready ? "bg-emerald-400" : "bg-amber-400"
                      )}
                    />
                    {ready ? "Available" : "Not published"}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-3xl font-semibold tracking-tight text-mist-50 sm:text-4xl">
                  {settings.clientName}{" "}
                  <span className="text-gradient">v{release.version}</span>
                </h3>
                <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-mist-300">
                  {settings.downloadDescription}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  {ready ? (
                    <a href="/api/download" download className="btn btn-primary w-full sm:w-auto">
                      <DownloadIcon className="size-[18px]" />
                      Download Gooba
                    </a>
                  ) : (
                    <span className="btn btn-ghost w-full cursor-not-allowed sm:w-auto">
                      <DownloadIcon className="size-[18px]" />
                      {release.available ? "Downloads paused" : "No build published yet"}
                    </span>
                  )}
                  <a href="#installation" className="btn btn-ghost w-full sm:w-auto">
                    Installation guide
                  </a>
                </div>

                {!release.available ? (
                  <p className="mt-4 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-[13px] leading-relaxed text-amber-200/90">
                    No JAR was found in <code className="font-mono">public/downloads/</code>. Add one and
                    redeploy — until then the download button stays disabled.
                  </p>
                ) : null}
              </div>

              <div className="rounded-3xl border border-white/[0.07] bg-ink-950/50 p-5 sm:p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                  Release details
                </p>
                <dl className="mt-4 space-y-3 text-sm">
                  <Row label="Client" value={settings.clientName} />
                  <Row label="Version" value={`v${release.version}`} />
                  <Row label="Minecraft" value={`Java Edition ${release.minecraftVersion}`} />
                  <Row label="Mod loader" value={release.loader} />
                  <Row label="File name" value={release.fileName} mono />
                  <Row label="File size" value={formatBytes(release.fileSize)} />
                  <Row label="Release date" value={formatDate(release.releaseDate)} />
                  <Row label="Platforms" value={settings.platforms.join(" · ")} />
                </dl>
              </div>
            </div>

            {notes.length > 0 ? (
              <div className="relative border-t border-white/[0.06] px-6 py-6 sm:px-9">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                  Release notes · v{release.version}
                </p>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {notes.map((note) => (
                    <li key={note} className="flex items-start gap-2.5 text-[13px] text-mist-300">
                      <CheckIcon className="mt-0.5 size-4 shrink-0 text-gooba-300" />
                      {note.replace(/^[•\-*]\s*/, "")}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="relative flex flex-col gap-3 border-t border-white/[0.06] bg-white/[0.015] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-9">
              <p className="text-[13px] text-mist-400">
                Need help getting it running? The community is on Discord.
              </p>
              <a
                href={settings.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-discord !py-2.5 !text-[13px]"
              >
                <DiscordIcon className="size-4" />
                Join Discord
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delay={140}>
          <p className="mt-6 flex items-start gap-2.5 text-center text-xs leading-relaxed text-mist-500 sm:justify-center">
            <RefreshIcon className="mt-0.5 size-3.5 shrink-0" />
            Updates are released on a regular cadence. Replace the old JAR in your mods folder with the new
            one — do not keep two versions side by side.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.05] pb-2.5 last:border-0 last:pb-0">
      <dt className="shrink-0 text-mist-500">{label}</dt>
      <dd className={cn("truncate text-right font-medium text-mist-100", mono && "font-mono text-[12.5px]")}>
        {value}
      </dd>
    </div>
  );
}