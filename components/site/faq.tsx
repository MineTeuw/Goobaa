import Accordion from "@/components/ui/accordion";
import Reveal from "@/components/ui/reveal";
import SectionHeading from "@/components/ui/section-heading";
import { DiscordIcon } from "@/components/icons";
import { FAQ_ITEMS } from "@/lib/content";
import type { SiteSettings } from "@/lib/types";

type FaqProps = {
  settings: SiteSettings;
};

export default function Faq({ settings }: FaqProps) {
  return (
    <section id="faq" className="relative scroll-mt-28 py-20 sm:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-[radial-gradient(ellipse_at_center,rgba(156,31,240,0.1),transparent_70%)]"
      />
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                align="left"
                eyebrow="FAQ"
                title="Questions, answered"
                description="The things people ask most often about installing Gooba Client and keeping it updated."
              />
              <div className="panel mt-8 p-5">
                <p className="text-sm font-medium text-mist-100">Still stuck?</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-mist-400">{settings.supportContact}</p>
                <a
                  href={settings.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-discord mt-4 w-full !py-2.5 !text-[13px]"
                >
                  <DiscordIcon className="size-4" />
                  Join Discord
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <Accordion items={FAQ_ITEMS} defaultOpenId={FAQ_ITEMS[0]?.id} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}