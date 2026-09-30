import { CheckIcon, FabricIcon, JavaIcon } from "@/components/icons";
import Reveal from "@/components/ui/reveal";
import SectionHeading from "@/components/ui/section-heading";
import { COMPATIBILITY } from "@/lib/content";
import type { PublicRelease, SiteSettings } from "@/lib/types";

type CompatibilityProps = {
  settings: SiteSettings;
  release: PublicRelease;
};

export default function Compatibility({ settings, release }: CompatibilityProps) {
  return (
    <section id="compatibility" className="relative scroll-mt-28 py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Compatibility"
            title="Runs where Minecraft runs"
            description="Gooba Client is a Fabric mod for Minecraft Java Edition. One jar, every platform that can launch the Fabric profile."
          />
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COMPATIBILITY.map((item) => (
              <div key={item.label} className="panel card-hover p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                  {item.label}
                </p>
                <p className="mt-3 font-display text-base font-semibold text-mist-50">{item.value}</p>
                <p className="mt-1 text-[12px] text-mist-400">{item.detail}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={140}>
          <div className="panel mt-4 flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-gooba-500/25 bg-gooba-600/15 text-gooba-300">
                <FabricIcon className="size-5" />
              </span>
              <div>
                <h3 className="font-display text-base font-semibold text-mist-50">
                  This is a Fabric mod, not a standalone launcher
                </h3>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-mist-300">
                  Gooba Client loads through Fabric, so you keep your own Minecraft account, worlds and
                  launcher. Fabric API needs to be installed next to the client jar.
                </p>
              </div>
            </div>
            <a
              href="https://fabricmc.net/use/installer/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost shrink-0 !text-sm"
            >
              <JavaIcon className="size-4" />
              Install Fabric
            </a>
          </div>
        </Reveal>

        <Reveal delay={180}>
          <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
            {[`Minecraft ${release.minecraftVersion}`, release.loader, release.javaVersion, ...settings.platforms].map(
              (item) => (
                <li key={item} className="chip">
                  <CheckIcon className="size-3.5 text-gooba-300" />
                  {item}
                </li>
              )
            )}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}