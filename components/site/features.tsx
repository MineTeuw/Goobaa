import { CrosshairIcon, MovementIcon, SparklesIcon, WrenchIcon } from "@/components/icons";
import Reveal from "@/components/ui/reveal";
import SectionHeading from "@/components/ui/section-heading";
import { FEATURE_CATEGORIES } from "@/lib/content";

const ICONS = {
  crosshair: CrosshairIcon,
  arrow: MovementIcon,
  sparkles: SparklesIcon,
  wrench: WrenchIcon,
} as const;

export default function Features() {
  return (
    <section id="features" className="relative scroll-mt-28 py-20 sm:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(ellipse_at_center,rgba(106,12,176,0.14),transparent_70%)]"
      />
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Modules"
            title="Everything grouped where it belongs"
            description="Four categories, one consistent interface. Enable what you want, bind the keys you use and adjust the values in the in-game config."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          {FEATURE_CATEGORIES.map((category, index) => {
            const Icon = ICONS[category.icon];
            return (
              <Reveal key={category.id} delay={index * 90}>
                <article className="panel card-hover group relative h-full overflow-hidden p-6 sm:p-7">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-gooba-600/20 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                  />
                  <div className="relative flex items-start gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-gooba-500/25 bg-gooba-600/15 text-gooba-300 transition-transform duration-300 group-hover:scale-105">
                      <Icon className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-semibold tracking-tight text-mist-50">
                        {category.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-mist-300">{category.summary}</p>
                    </div>
                  </div>

                  <ul className="relative mt-6 space-y-2.5 border-t border-white/[0.06] pt-5">
                    {category.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[13px] text-mist-300">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gooba-400/80" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={120}>
          <div className="panel mt-5 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
              <h3 className="font-display text-base font-semibold text-mist-50">
                One config file, one keybind screen
              </h3>
              <p className="mt-1.5 max-w-xl text-sm text-mist-300">
                Gooba stores its settings next to your other Fabric mods, so switching profiles keeps your
                configuration intact. Rebind anything from the Minecraft controls screen.
              </p>
            </div>
            <a href="#installation" className="btn btn-ghost shrink-0 !text-sm">
              See the setup
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}