import { ArrowRightIcon, CheckIcon, ExternalIcon } from "@/components/icons";
import Accordion from "@/components/ui/accordion";
import Reveal from "@/components/ui/reveal";
import SectionHeading from "@/components/ui/section-heading";
import InstallGuide from "@/components/site/install-guide";
import { INSTALL_STEPS, TROUBLESHOOTING } from "@/lib/content";
import type { PublicRelease } from "@/lib/types";

type InstallationProps = {
  release: PublicRelease;
};

export default function Installation({ release }: InstallationProps) {
  return (
    <section id="installation" className="relative scroll-mt-28 py-20 sm:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 h-96 bg-[radial-gradient(ellipse_at_center,rgba(156,31,240,0.12),transparent_70%)]"
      />
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Installation"
            title="Get started with Gooba"
            description="Pick your launcher below and follow the steps for it. You only need Fabric for the matching Minecraft version - most launchers install that for you."
          />
        </Reveal>

        <Reveal delay={60}>
          <InstallGuide release={release} />
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {INSTALL_STEPS.map((step, index) => (
            <Reveal key={step.id} delay={index * 80}>
              <article className="panel card-hover relative flex h-full flex-col overflow-hidden p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-gooba-500/25 bg-gooba-600/15 font-mono text-xs font-semibold text-gooba-200">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mist-500">
                    {step.step}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-mist-50">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-mist-300">{step.body}</p>

                {step.id === "mods-folder" ? (
                  <div className="mt-5 rounded-2xl border border-white/[0.07] bg-ink-950/60 px-4 py-3.5 font-mono text-[12px] leading-relaxed text-mist-200">
                    <p className="text-mist-500">Windows</p>
                    <p>%appdata%\.minecraft\mods</p>
                    <p className="mt-2.5 text-mist-500">macOS</p>
                    <p>~/Library/Application Support/minecraft/mods</p>
                    <p className="mt-2.5 text-mist-500">Linux</p>
                    <p>~/.minecraft/mods</p>
                  </div>
                ) : null}

                {step.cta ? (
                  <a
                    href={step.cta.href}
                    {...(step.cta.download ? { download: "" } : {})}
                    {...(step.cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className={`btn mt-6 w-full sm:w-fit ${step.cta.download ? "btn-primary" : "btn-ghost"}`}
                  >
                    {step.cta.label}
                    {step.cta.external ? (
                      <ExternalIcon className="size-4" />
                    ) : (
                      <ArrowRightIcon className="size-4" />
                    )}
                  </a>
                ) : null}

                {step.note ? (
                  <p className="mt-auto flex items-start gap-2 pt-5 text-[11.5px] leading-relaxed text-mist-500">
                    <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-gooba-300" />
                    {step.note}
                  </p>
                ) : null}
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-14 grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <div className="panel p-6 sm:p-7">
              <h3 className="font-display text-base font-semibold text-mist-50">Requirements</h3>
              <ul className="mt-4 space-y-3 text-sm text-mist-300">
                {[
                  `Minecraft Java Edition ${release.minecraftVersion}`,
                  `${release.loader} loader (official installer)`,
                  `${release.javaVersion} runtime`,
                  "Any operating system Minecraft runs on",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-gooba-300" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-mist-50">Troubleshooting</h3>
              <p className="mt-2 text-sm text-mist-400">
                The four problems people hit most often when the client does not load.
              </p>
              <Accordion items={TROUBLESHOOTING} tone="compact" className="mt-4" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}