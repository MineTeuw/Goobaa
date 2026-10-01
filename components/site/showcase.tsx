"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { CloseIcon, ExpandIcon } from "@/components/icons";
import { SHOWCASE_ITEMS } from "@/lib/content";
import { cn } from "@/lib/format";

const FILTERS = ["All", "Modules", "Interface", "Website", "Details"] as const;

export default function Showcase() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [lightbox, setLightbox] = useState<string | null>(null);

  const items = SHOWCASE_ITEMS.filter((item) => {
    return filter === "All" || item.category === filter;
  });
  const featured = SHOWCASE_ITEMS.find((item) => item.featured) ?? SHOWCASE_ITEMS[0];
  const list = items.filter((item) => item.id !== featured.id);
  const active = SHOWCASE_ITEMS.find((item) => item.id === lightbox) ?? null;

  const close = useCallback(() => setLightbox(null), []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const index = SHOWCASE_ITEMS.findIndex((i) => i.id === active.id);
        const nextIndex =
          (index + (e.key === "ArrowRight" ? 1 : -1) + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length;
        setLightbox(SHOWCASE_ITEMS[nextIndex].id);
      }
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [active, close]);

  return (
    <section id="showcase" className="relative scroll-mt-28 py-20 sm:py-28">
      <div className="container-page">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gooba-300">
              <span className="h-px w-6 bg-gradient-to-r from-transparent to-gooba-400" />
              Showcase
              <span className="h-px w-6 bg-gradient-to-l from-transparent to-gooba-400" />
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-mist-50 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
              The client, as it actually looks
            </h2>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-mist-300 sm:text-base">
              Screenshots taken from a running Minecraft session with Gooba Client loaded. Click any image
              to open it larger.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setFilter(name)}
                className={cn(
                  "rounded-full px-3.5 py-2 text-xs font-medium transition-all duration-200",
                  filter === name
                    ? "bg-gooba-600/25 text-white shadow-[inset_0_0_0_1px_rgba(180,92,247,0.3)]"
                    : "border border-white/10 text-mist-300 hover:border-gooba-400/40 hover:text-white"
                )}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* featured */}
        <div className="mt-12 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <button
            type="button"
            onClick={() => setLightbox(featured.id)}
            className="group relative overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-900 text-left shadow-[0_40px_80px_-60px_rgba(0,0,0,1)] transition-colors duration-300 hover:border-gooba-500/30"
          >
            <Image
              src={featured.src}
              alt={`${featured.title} screenshot`}
              width={featured.width}
              height={featured.height}
              className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/25 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5 sm:p-7">
              <span className="chip w-fit !border-gooba-400/30 !bg-gooba-600/20 !text-gooba-200">
                {featured.category}
              </span>
              <span className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
                {featured.title}
              </span>
              <span className="line-clamp-2 max-w-xl text-sm text-mist-300">{featured.blurb}</span>
            </span>
            <span className="absolute right-4 top-4 grid size-9 place-items-center rounded-full border border-white/15 bg-ink-950/70 text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
              <ExpandIcon className="size-4" />
            </span>
          </button>

          <div className="flex flex-col gap-5">
            {list.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightbox(item.id)}
                className="group panel card-hover flex items-center gap-4 overflow-hidden p-4 text-left"
              >
                <span className="relative block w-28 shrink-0 overflow-hidden rounded-2xl border border-white/[0.07] sm:w-32">
                  <Image
                    src={item.thumb}
                    alt=""
                    width={item.width}
                    height={item.height}
                    className="h-auto w-full"
                  />
                </span>
                <span className="min-w-0">
                  <span className="chip !px-2 !py-0.5 !text-[10px]">{item.category}</span>
                  <span className="mt-2 block font-display text-base font-semibold text-mist-50">
                    {item.title}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-mist-400">
                    {item.blurb}
                  </span>
                </span>
              </button>
            ))}

            {items.some((item) => item.id === featured.id) && list.length === 0 ? (
              <p className="text-[13px] leading-relaxed text-mist-400">
                That is the only {filter.toLowerCase()} shot so far — it is the large screenshot above.
              </p>
            ) : null}

            <div className="panel flex-1 p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">
                Screenshot credits
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-mist-300">
                Captured in a normal Minecraft session with Gooba Client loaded — default game settings,
                no extra resource pack.
              </p>
            </div>
          </div>
        </div>

        {/* thumbnails */}
        <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
          {SHOWCASE_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightbox(item.id)}
              aria-label={`Open ${item.title}`}
              className={cn(
                "relative shrink-0 overflow-hidden rounded-2xl border transition-all duration-300",
                lightbox === item.id
                  ? "border-gooba-400/60 shadow-[0_0_0_1px_rgba(180,92,247,0.4)]"
                  : "border-white/[0.07] opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={item.thumb}
                alt=""
                width={item.width}
                height={item.height}
                className="h-16 w-28 object-cover sm:h-20 sm:w-36"
              />
            </button>
          ))}
        </div>
      </div>

      {/* lightbox */}
      {active ? (
        <Lightbox itemId={active.id} onClose={close} onNavigate={setLightbox} />
      ) : null}
    </section>
  );
}

function Lightbox({
  itemId,
  onClose,
  onNavigate,
}: {
  itemId: string;
  onClose: () => void;
  onNavigate: (id: string) => void;
}) {
  const item = SHOWCASE_ITEMS.find((i) => i.id === itemId) ?? SHOWCASE_ITEMS[0];
  const index = SHOWCASE_ITEMS.findIndex((i) => i.id === itemId);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lazySrc = item.src;

  useEffect(() => {
    closeRef.current?.focus();
  }, [itemId]);

  const step = (direction: 1 | -1) => {
    const next = (index + direction + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length;
    onNavigate(SHOWCASE_ITEMS[next].id);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} preview`}
      className="fixed inset-0 z-[60] flex flex-col bg-ink-950/92 backdrop-blur-md"
      onClick={onClose}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="min-w-0">
          <p className="chip w-fit !px-2 !py-0.5 !text-[10px]">{item.category}</p>
          <p className="mt-1.5 truncate font-display text-base font-semibold text-white">{item.title}</p>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-white/12 bg-white/5 text-white transition-colors hover:bg-white/10"
          aria-label="Close preview"
        >
          <CloseIcon className="size-5" />
        </button>
      </div>

      <div
        className="flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex max-h-full w-full max-w-5xl items-center">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous image"
            className="absolute left-0 z-10 hidden size-11 -translate-x-1/2 place-items-center rounded-full border border-white/12 bg-ink-900/80 text-white backdrop-blur transition-colors hover:bg-white/10 sm:grid"
          >
            ‹
          </button>
          <div className="mx-auto max-h-[72dvh] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-900 shadow-[0_50px_100px_-50px_rgba(0,0,0,1)]">
            <Image
              src={lazySrc}
              alt={`${item.title} screenshot`}
              width={item.width}
              height={item.height}
              className="h-auto max-h-[72dvh] w-full object-contain"
            />
          </div>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next image"
            className="absolute right-0 z-10 hidden size-11 translate-x-1/2 place-items-center rounded-full border border-white/12 bg-ink-900/80 text-white backdrop-blur transition-colors hover:bg-white/10 sm:grid"
          >
            ›
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 px-5 pb-6 sm:pb-8">
        {SHOWCASE_ITEMS.map((thumb) => (
          <button
            key={thumb.id}
            type="button"
            onClick={() => onNavigate(thumb.id)}
            className={cn(
              "overflow-hidden rounded-xl border transition-all duration-200",
              thumb.id === item.id
                ? "border-gooba-400/60 opacity-100"
                : "border-white/10 opacity-60 hover:opacity-100"
            )}
            aria-label={thumb.title}
          >
            <Image
              src={thumb.thumb}
              alt=""
              width={thumb.width}
              height={thumb.height}
              className="h-12 w-20 object-cover sm:h-14 sm:w-24"
            />
          </button>
        ))}
      </div>
    </div>
  );
}