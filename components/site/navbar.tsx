"use client";

import { useEffect, useState } from "react";

import { DiscordIcon, DownloadIcon, MenuIcon, CloseIcon } from "@/components/icons";
import Logo from "@/components/ui/logo";
import { NAV_LINKS } from "@/lib/content";
import { cn } from "@/lib/format";

type NavbarProps = {
  discordUrl: string;
  clientName: string;
  downloadEnabled: boolean;
  version: string;
};

export default function Navbar({ discordUrl, clientName, downloadEnabled, version }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("#home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.slice(1));
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(`#${visible.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: [0.01, 0.25, 0.5] }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "py-2" : "py-3.5 sm:py-5"
      )}
    >
      <div className="container-page">
        <nav
          aria-label="Primary"
          className={cn(
            "flex items-center justify-between gap-4 rounded-full transition-all duration-300",
            scrolled
              ? "glass px-3 py-2 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.95)] sm:px-4"
              : "border border-transparent px-1 py-2 sm:px-2"
          )}
        >
          <a
            href="#home"
            className="flex shrink-0 items-center gap-2.5"
            aria-label={`${clientName} home`}
          >
            <Logo variant="mark" width={scrolled ? 30 : 34} priority className="transition-all duration-300" />
            <span className="hidden sm:block">
              <Logo width={scrolled ? 108 : 122} priority className="transition-all duration-300" />
            </span>
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200",
                    active === link.href
                      ? "text-white"
                      : "text-mist-300 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "pointer-events-none absolute inset-x-3.5 -bottom-px h-px bg-gradient-to-r from-transparent via-gooba-400 to-transparent transition-opacity duration-300",
                      active === link.href ? "opacity-100" : "opacity-0"
                    )}
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-mist-300 transition-colors duration-200 hover:bg-white/5 hover:text-white md:inline-flex"
            >
              <DiscordIcon className="size-4" />
              Discord
            </a>
            {downloadEnabled ? (
              <a href="/api/download" download className="btn btn-primary !px-4 !py-2.5 !text-sm">
                <DownloadIcon className="size-4" />
                <span className="hidden sm:inline">Download</span>
                <span className="sm:hidden">Get</span>
              </a>
            ) : null}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid size-10 place-items-center rounded-full border border-white/10 bg-white/5 text-mist-100 transition-colors hover:border-gooba-400/40 hover:text-white lg:hidden"
            >
              {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
            </button>
          </div>
        </nav>
      </div>

      <div
        id="mobile-menu"
        className={cn(
          "container-page overflow-hidden transition-all duration-300 lg:hidden",
          open ? "mt-2 max-h-[80dvh] opacity-100" : "pointer-events-none max-h-0 opacity-0"
        )}
      >
        <div className="glass rounded-3xl p-3 shadow-[0_30px_60px_-30px_rgba(0,0,0,1)]">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-2xl px-4 py-3 text-[0.95rem] font-medium transition-colors",
                    active === link.href
                      ? "bg-gooba-600/15 text-white"
                      : "text-mist-200 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {link.label}
                  <span className="text-xs text-mist-500">v{version}</span>
                </a>
              </li>
            ))}
          </ul>
          <a
            href={discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="btn btn-discord mt-3 w-full"
          >
            <DiscordIcon className="size-4" />
            Join the Discord
          </a>
        </div>
      </div>
    </header>
  );
}