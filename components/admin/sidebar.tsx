"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  ChartIcon,
  CloseIcon,
  FileIcon,
  HomeIcon,
  LayersIcon,
  LogoutIcon,
  MenuIcon,
  SettingsIcon,
} from "@/components/icons";
import Logo from "@/components/ui/logo";
import { cn } from "@/lib/format";

const LINKS = [
  { href: "/adminpanel", label: "Overview", icon: HomeIcon, exact: true },
  { href: "/adminpanel/release", label: "Release", icon: LayersIcon },
  { href: "/adminpanel/files", label: "Files", icon: FileIcon },
  { href: "/adminpanel/downloads", label: "Downloads", icon: ChartIcon },
  { href: "/adminpanel/settings", label: "Settings", icon: SettingsIcon },
];

type SidebarProps = {
  clientName: string;
  version: string;
  user: string;
  logout: () => Promise<void>;
  writable: boolean;
};

export default function AdminSidebar({ clientName, version, user, logout, writable }: SidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-col gap-1">
      {LINKS.map((link) => {
        const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            data-active={active}
            className="admin-nav-link"
            onClick={() => setOpen(false)}
          >
            <link.icon className="size-4 shrink-0" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* mobile bar */}
      <div className="glass sticky top-0 z-40 flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 lg:hidden">
        <Link href="/adminpanel" className="flex items-center gap-2">
          <Logo variant="mark" width={26} />
          <span className="font-display text-sm font-semibold text-mist-50">{clientName}</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close navigation" : "Open navigation"}
          className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-mist-100"
        >
          {open ? <CloseIcon className="size-4" /> : <MenuIcon className="size-4" />}
        </button>
      </div>

      {open ? (
        <div className="admin-card mt-3 p-3 lg:hidden">{nav}</div>
      ) : null}

      {/* desktop sidebar */}
      <aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col lg:gap-6">
        <div className="flex items-center gap-2.5 px-1">
          <Logo variant="mark" width={32} priority />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-mist-50">{clientName}</p>
            <p className="truncate font-mono text-[11px] text-mist-500">v{version}</p>
          </div>
        </div>

        {nav}

        <div className="mt-auto space-y-3">
          <div className="admin-card p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">Storage</p>
            <p
              className={cn(
                "mt-1.5 flex items-center gap-1.5 text-xs font-medium",
                writable ? "text-ok" : "text-warn"
              )}
            >
              <span className={cn("size-1.5 rounded-full", writable ? "bg-ok" : "bg-warn")} />
              {writable ? "Writable (local)" : "Read-only (Vercel)"}
            </p>
            <p className="admin-hint">
              {writable
                ? "Changes save straight to data/settings.json."
                : "Edit data/settings.json and redeploy to change settings."}
            </p>
          </div>

          <div className="admin-card p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mist-500">
              Signed in as
            </p>
            <p className="mt-1.5 truncate text-xs text-mist-200">{user}</p>
          </div>

          <Link
            href="/"
            className="admin-nav-link !text-[13px] !text-mist-400 hover:!text-mist-50"
          >
            <HomeIcon className="size-4" />
            View public site
          </Link>
          <form action={logout}>
            <button type="submit" className="admin-nav-link w-full !text-[13px]">
              <LogoutIcon className="size-4" />
              Log out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}