import Link from "next/link";

import { DiscordIcon, DownloadIcon } from "@/components/icons";
import Logo from "@/components/ui/logo";
import { NAV_LINKS } from "@/lib/content";
import type { PublicRelease, SiteSettings } from "@/lib/types";

type FooterProps = {
  settings: SiteSettings;
  release: PublicRelease;
};

const LEGAL_LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

export default function Footer({ settings, release }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-white/[0.06] bg-ink-950 pb-10 pt-16">
      <div className="container-page">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <Logo label={settings.clientName} className="text-[26px]" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist-400">
              {settings.clientName} — a modern Minecraft client for Fabric. Free, open configuration, and
              built for Minecraft Java Edition {release.minecraftVersion}.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href="/api/download"
                download
                className="btn btn-ghost !px-3.5 !py-2 !text-xs"
              >
                <DownloadIcon className="size-3.5" />
                Download v{release.version}
              </a>
              <a
                href={settings.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost !px-3.5 !py-2 !text-xs"
              >
                <DiscordIcon className="size-3.5" />
                Discord
              </a>
            </div>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">Navigate</h2>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="link-underline text-sm text-mist-300 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">
              Community & legal
            </h2>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href={settings.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-sm text-mist-300 transition-colors hover:text-white"
                >
                  Discord server
                </a>
              </li>
              {settings.socials
                .filter((social) => social.url !== settings.discordUrl)
                .map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline text-sm text-mist-300 transition-colors hover:text-white"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              <li>
                <a href="#faq" className="link-underline text-sm text-mist-300 transition-colors hover:text-white">
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="#installation"
                  className="link-underline text-sm text-mist-300 transition-colors hover:text-white"
                >
                  Installation
                </a>
              </li>
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="link-underline text-sm text-mist-300 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 space-y-4 border-t border-white/[0.06] pt-6">
          <p className="text-[11.5px] leading-relaxed text-mist-500">
            {settings.clientName} is an independent project and is not affiliated with, endorsed by, or
            sponsored by Mojang Studios or Microsoft. Minecraft is a trademark of Mojang Studios.
            Gooba Client is a third-party modification and is not an official Minecraft product.
          </p>
          <p className="text-[11.5px] leading-relaxed text-mist-500">
            Use this software responsibly and follow the Minecraft EULA. No personal data is collected
            through this website.
          </p>
          <p className="text-[11.5px] text-mist-500">
            © {year} {settings.clientName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}