import Image from "next/image";

import { DiscordIcon } from "@/components/icons";
import Reveal from "@/components/ui/reveal";
import type { SiteSettings } from "@/lib/types";

type CtaProps = {
  settings: SiteSettings;
};

export default function CommunityCta({ settings }: CtaProps) {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-ink-900 px-6 py-14 text-center sm:px-12 sm:py-20">
            <Image
              src="/assets/mark.png"
              alt=""
              aria-hidden
              width={520}
              height={520}
              className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 opacity-[0.07]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(156,31,240,0.22),transparent_65%)]"
            />

            <div className="relative">
              <span className="chip">
                <span className="size-1.5 rounded-full bg-gooba-400 shadow-[0_0_10px_2px_rgba(180,92,247,0.8)]" />
                Community
              </span>
              <h2 className="mx-auto mt-6 max-w-2xl font-display text-3xl font-semibold tracking-tight text-mist-50 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
                Need help or want updates?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[0.95rem] leading-relaxed text-mist-300 sm:text-base">
                Join the Gooba Client community for release announcements, configuration help and people
                running the same setup you are.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href={settings.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-discord w-full sm:w-auto"
                >
                  <DiscordIcon className="size-[18px]" />
                  Join Discord
                </a>
                <a href="#download" className="btn btn-ghost w-full sm:w-auto">
                  Download Gooba
                </a>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.16em] text-mist-500">
                <span>Release notes</span>
                <span className="size-1 rounded-full bg-white/20" />
                <span>Support</span>
                <span className="size-1 rounded-full bg-white/20" />
                <span>Configuration help</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}