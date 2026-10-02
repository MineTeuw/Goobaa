"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { ComponentType, SVGProps } from "react";

import {
  CloseIcon,
  CrosshairIcon,
  DonutIcon,
  EyeIcon,
  PenIcon,
  PersonIcon,
  SearchIcon,
  SettingsIcon,
  SlidersIcon,
  WrenchIcon,
} from "@/components/icons";
import { cn } from "@/lib/format";

type CategoryId = "combat" | "player" | "render" | "misc" | "donut" | "client";

type Category = {
  id: CategoryId;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  modules: string[];
};

const CATEGORIES: Category[] = [
  {
    id: "combat",
    label: "Combat",
    Icon: CrosshairIcon,
    modules: [
      "Anchor Macro",
      "Attack Aura",
      "Auto Crystal",
      "Auto Inv Totem",
      "Auto Totem",
      "Double Anchor",
      "Fake Tiers",
      "FakeLag",
      "Hitboxes",
      "MaceExploit",
      "MaceSwap",
      "No Friend Damage",
      "Optimized Crystals",
      "Safe Anchor",
      "Shield Breaker",
      "SpearSwap",
      "Trigger Bot",
    ],
  },
  {
    id: "player",
    label: "Player",
    Icon: PersonIcon,
    modules: [
      "Auto Tool",
      "Free Look",
      "Name Protect",
      "No Delay",
      "Player ESP",
      "Skin Protect",
    ],
  },
  {
    id: "render",
    label: "Render",
    Icon: EyeIcon,
    modules: [
      "Block ESP",
      "Block Outlines",
      "China Hat",
      "Crosshair",
      "Custom Models",
      "Fireflies",
      "Floating Cubes",
      "Fog Blur",
      "Gamma",
      "Gradient",
      "Hands",
      "Health Alert",
      "Jump Circle",
      "Name Tags",
      "No Render",
      "Particles",
      "Player Indicator",
      "Radar",
      "Shader ESP",
      "Shader Sky",
      "ShaderHand",
      "Storage ESP",
      "Swing Animation",
      "TargetESP",
      "Totem Ghost",
      "Trails",
    ],
  },
  {
    id: "misc",
    label: "Misc",
    Icon: SlidersIcon,
    modules: [
      "Air Stuck",
      "Auto Eat",
      "Auto Firework",
      "Auto Log",
      "Auto Mine",
      "Auto Reconnect",
      "Auto Trident",
      "Auto Walk",
      "Chat Macro",
      "Coord Snapper",
      "Custom FOV",
      "Elytra Fly",
      "Fake Player",
      "Fast Place",
      "Floating Hands",
      "Freecam",
      "Holes ESP",
      "Item Scroller",
      "No Inv Leak",
      "Sprint",
      "Swing Speed",
      "Weather Notifier",
      "X-Ray",
    ],
  },
  {
    id: "donut",
    label: "Donut",
    Icon: DonutIcon,
    modules: [
      "Auto Sell",
      "Auto Sell Axe",
      "Auto Spawner Sell",
      "Auto Tpahere",
      "Better Trident",
      "BlockEntityDebug",
      "Chunk Finder",
      "Chunk Finder v2",
      "Fake Scoreboard",
      "Home Macro",
      "Light Debug",
      "Spawner Breaker",
      "Spawner Dropper",
      "Spawner Notifier",
      "Spawner Protect",
      "Sus Chunk Finder",
      "Suspicious ESP",
    ],
  },
  {
    id: "client",
    label: "Client",
    Icon: PenIcon,
    modules: ["ClickGUI", "Discord Presence", "Friends", "HUD", "SpotifyHUD"],
  },
];

const ALL_MODULES = CATEGORIES.flatMap((category) => category.modules);

const DEFAULT_ON = new Set([
  "Block Outlines",
  "Chunk Finder",
  "ClickGUI",
  "Crosshair",
  "Friends",
  "Gamma",
  "HUD",
  "Name Protect",
  "Name Tags",
  "Player ESP",
  "Storage ESP",
  "Sus Chunk Finder",
]);

const MODES = ["Normal", "Smart", "Silent"] as const;
const KEYBINDS = ["None", "R", "G", "V", "B", "H", "Middle Mouse"];

type ModuleSettings = {
  range: number;
  delay: number;
  mode: string;
  key: string;
};

const DEFAULT_SETTINGS: ModuleSettings = { range: 3.5, delay: 120, mode: "Normal", key: "None" };

type ClientOption = { id: string; label: string; note: string };

const CLIENT_OPTIONS: ClientOption[] = [
  { id: "clickgui", label: "ClickGUI", note: "Opens this screen in game" },
  { id: "hud", label: "HUD", note: "Watermark, FPS and coordinates" },
  { id: "friends", label: "Friends", note: "Never target your own party" },
  { id: "discord", label: "Discord Presence", note: "Shows your session in Discord" },
  { id: "spotify", label: "SpotifyHUD", note: "Now playing overlay" },
];

export default function ClientPreview() {
  const [active, setActive] = useState<CategoryId>("combat");
  const [query, setQuery] = useState("");
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(ALL_MODULES.map((name) => [name, DEFAULT_ON.has(name)]))
  );
  const [values, setValues] = useState<Record<string, ModuleSettings>>(() =>
    Object.fromEntries(ALL_MODULES.map((name) => [name, { ...DEFAULT_SETTINGS }]))
  );
  const [openModule, setOpenModule] = useState<string | null>(null);
  const [clientSettings, setClientSettings] = useState(false);
  const [options, setOptions] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CLIENT_OPTIONS.map((option) => [option.id, option.id !== "spotify"]))
  );

  const trimmed = query.trim().toLowerCase();

  const visible = useMemo(() => {
    if (trimmed) {
      return CATEGORIES.flatMap((category) =>
        category.modules
          .filter((name) => name.toLowerCase().includes(trimmed))
          .map((name) => ({ name, category }))
      );
    }
    const category = CATEGORIES.find((item) => item.id === active) ?? CATEGORIES[0];
    return category.modules.map((name) => ({ name, category }));
  }, [trimmed, active]);

  const enabledCount = ALL_MODULES.filter((name) => enabled[name]).length;

  const toggle = (name: string) =>
    setEnabled((prev) => ({ ...prev, [name]: !prev[name] }));

  const patch = (name: string, next: Partial<ModuleSettings>) =>
    setValues((prev) => ({ ...prev, [name]: { ...prev[name], ...next } }));

  const resetAll = () => {
    setEnabled(Object.fromEntries(ALL_MODULES.map((name) => [name, DEFAULT_ON.has(name)])));
    setValues(Object.fromEntries(ALL_MODULES.map((name) => [name, { ...DEFAULT_SETTINGS }])));
    setOpenModule(null);
  };

  const drawerModule = openModule;

  return (
    <div className="panel relative overflow-hidden">
      {/* ------------------------------------------------------------- header */}
      <div className="flex flex-wrap items-center gap-3 border-b border-white/[0.06] px-4 py-3.5 sm:px-5">
        <div className="relative min-w-[180px] flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mist-500" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search modules"
            aria-label="Search modules"
            style={{
              borderRadius: "9999px",
              backgroundColor: "rgb(255 255 255 / 0.04)",
              borderColor: "rgb(255 255 255 / 0.1)",
              fontSize: "13px",
              paddingTop: "0.6rem",
              paddingBottom: "0.6rem",
              paddingLeft: "2.5rem",
              paddingRight: "1rem",
            }}
          />
        </div>

        <span className="chip !px-2.5 !py-1 !text-[11px]">
          <span className="size-1.5 rounded-full bg-gooba-400 shadow-[0_0_8px_2px_rgba(180,92,247,0.7)]" />
          {enabledCount} / {ALL_MODULES.length} on
        </span>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 sm:flex">
            <Image src="/assets/mark.png" alt="" width={18} height={18} className="h-auto w-auto" />
            <span className="text-[12px] font-semibold tracking-[0.14em] text-gooba-300">GOOBAA</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setClientSettings((v) => !v);
              setOpenModule(null);
            }}
            aria-label="Client settings"
            aria-pressed={clientSettings}
            className={cn(
              "grid size-9 place-items-center rounded-full border transition-colors",
              clientSettings
                ? "border-gooba-400/50 bg-gooba-600/25 text-white"
                : "border-white/10 bg-white/[0.04] text-mist-300 hover:border-gooba-400/40 hover:text-white"
            )}
          >
            <SettingsIcon className="size-[18px]" />
          </button>
        </div>
      </div>

      {/* --------------------------------------------------------------- body */}
      <div className="relative flex min-h-[430px]">
        <aside className="w-[124px] shrink-0 border-b border-white/[0.06] px-2.5 py-4 sm:w-[176px] sm:border-b-0 sm:border-r sm:px-3">
          <div className="mb-4 flex justify-center px-1">
            <span className="relative grid place-items-center">
              <span
                aria-hidden
                className="absolute size-24 rounded-full bg-[radial-gradient(circle,rgba(156,31,240,0.5),rgba(156,31,240,0.12)_45%,transparent_72%)] blur-lg"
              />
              <Image
                src="/assets/preview-ghost.png"
                alt="Gooba Client"
                width={68}
                height={61}
                className="relative h-auto w-auto max-w-full object-contain drop-shadow-[0_0_14px_rgba(156,31,240,0.85)]"
              />
            </span>
          </div>
          <nav className="flex gap-1.5 overflow-x-auto sm:flex-col sm:overflow-visible">
            {CATEGORIES.map((category) => {
              const isActive = !trimmed && active === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setActive(category.id);
                    setQuery("");
                    setOpenModule(null);
                  }}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-xl px-2.5 py-2.5 text-[13px] font-medium transition-colors sm:gap-2.5",
                    isActive
                      ? "bg-gooba-600/20 text-white shadow-[inset_0_0_0_1px_rgba(180,92,247,0.3)]"
                      : "text-mist-400 hover:bg-white/[0.05] hover:text-mist-100"
                  )}
                >
                  <category.Icon className={cn("size-4", isActive && "text-gooba-300")} />
                  {category.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3 sm:block">
            <p className="text-[11px] text-mist-500">Server preset</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-mist-100">
              <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_2px_rgba(52,211,153,0.5)]" />
              DonutSMP
            </p>
          </div>
        </aside>

        <div className="min-w-0 flex-1 px-3 py-4 sm:px-5 sm:py-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">
              {trimmed ? `Results for “${query.trim()}”` : CATEGORIES.find((c) => c.id === active)?.label}
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-mist-300 transition-colors hover:border-gooba-400/40 hover:text-white"
            >
              Reset all
            </button>
          </div>

          {visible.length === 0 ? (
            <div className="grid min-h-[260px] place-items-center rounded-2xl border border-dashed border-white/10 px-6 text-center">
              <div>
                <p className="text-sm font-medium text-mist-200">No module matches that</p>
                <p className="mt-1 text-xs text-mist-500">Try “ESP”, “Auto” or clear the search.</p>
              </div>
            </div>
          ) : (
            <ul className="grid max-h-[430px] gap-x-6 gap-y-0.5 overflow-y-auto pb-1 sm:grid-cols-2">
              {visible.map(({ name, category }) => {
                const on = enabled[name] ?? false;
                const isDrawer = drawerModule === name;
                return (
                  <li
                    key={name}
                    className={cn(
                      "flex items-center gap-2 rounded-xl px-2.5 py-2 transition-colors",
                      isDrawer ? "bg-gooba-600/15" : "hover:bg-white/[0.04]"
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate text-[13px] text-mist-200">
                      {name}
                      {trimmed ? (
                        <span className="ml-2 text-[10px] uppercase tracking-wider text-mist-500">
                          {category.label}
                        </span>
                      ) : null}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        setOpenModule(isDrawer ? null : name);
                        setClientSettings(false);
                      }}
                      aria-label={`Settings for ${name}`}
                      aria-expanded={isDrawer}
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-lg transition-colors",
                        isDrawer
                          ? "bg-white/10 text-white"
                          : "text-mist-500 hover:bg-white/[0.06] hover:text-mist-200"
                      )}
                    >
                      <SettingsIcon className="size-[15px]" />
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={`Toggle ${name}`}
                      onClick={() => toggle(name)}
                      className={cn(
                        "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
                        on ? "bg-gooba-500 shadow-[0_0_12px_-2px_rgba(156,31,240,0.9)]" : "bg-white/12"
                      )}
                    >
                      <span
                        className={cn(
                          "absolute left-0.5 top-0.5 size-4 rounded-full bg-white transition-transform duration-200",
                          on ? "translate-x-4" : "translate-x-0"
                        )}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* ------------------------------------------------------ module drawer */}
        {drawerModule ? (
          <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/10 bg-ink-900/95 p-4 backdrop-blur-xl sm:inset-y-0 sm:left-auto sm:right-0 sm:w-[300px] sm:border-l sm:border-t-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gooba-300">
                  Module settings
                </p>
                <p className="mt-1 truncate font-display text-lg font-semibold text-white">
                  {drawerModule}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenModule(null)}
                aria-label="Close settings"
                className="grid size-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-mist-300 transition-colors hover:text-white"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5">
              <span className="text-[13px] text-mist-200">Enabled</span>
              <button
                type="button"
                role="switch"
                aria-checked={enabled[drawerModule] ?? false}
                aria-label={`Toggle ${drawerModule}`}
                onClick={() => toggle(drawerModule)}
                className={cn(
                  "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
                  enabled[drawerModule] ? "bg-gooba-500" : "bg-white/12"
                )}
              >
                <span
                  className={cn(
                    "absolute left-0.5 top-0.5 size-4 rounded-full bg-white transition-transform duration-200",
                    enabled[drawerModule] ? "translate-x-4" : "translate-x-0"
                  )}
                />
              </button>
            </div>

            <Slider
              label="Range"
              value={values[drawerModule].range}
              min={1}
              max={6}
              step={0.1}
              suffix=" blocks"
              onChange={(range) => patch(drawerModule, { range })}
            />
            <Slider
              label="Delay"
              value={values[drawerModule].delay}
              min={0}
              max={500}
              step={10}
              suffix=" ms"
              onChange={(delay) => patch(drawerModule, { delay })}
            />

            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">Mode</p>
              <div className="mt-2 flex gap-1.5">
                {MODES.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => patch(drawerModule, { mode })}
                    className={cn(
                      "flex-1 rounded-lg px-2 py-2 text-[12px] font-medium transition-colors",
                      values[drawerModule].mode === mode
                        ? "bg-gooba-600/30 text-white shadow-[inset_0_0_0_1px_rgba(180,92,247,0.35)]"
                        : "border border-white/10 text-mist-400 hover:text-mist-200"
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">Keybind</p>
              <button
                type="button"
                onClick={() =>
                  patch(drawerModule, {
                    key: KEYBINDS[(KEYBINDS.indexOf(values[drawerModule].key) + 1) % KEYBINDS.length],
                  })
                }
                className="mt-2 flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[13px] text-mist-200 transition-colors hover:border-gooba-400/40"
              >
                <span>Bind</span>
                <kbd className="rounded-md border border-white/10 bg-ink-950/70 px-2 py-1 font-mono text-[11px] text-gooba-200">
                  {values[drawerModule].key}
                </kbd>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setValues((prev) => ({ ...prev, [drawerModule]: { ...DEFAULT_SETTINGS } }))}
              className="mt-4 w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[12px] font-medium text-mist-300 transition-colors hover:border-gooba-400/40 hover:text-white"
            >
              Reset module
            </button>

            <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-mist-500">
              <WrenchIcon className="mt-0.5 size-3.5 shrink-0" />
              Preview values only — nothing here is sent to Minecraft.
            </p>
          </div>
        ) : null}

        {/* --------------------------------------------------- client drawer */}
        {clientSettings ? (
          <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/10 bg-ink-900/95 p-4 backdrop-blur-xl sm:inset-y-0 sm:left-auto sm:right-0 sm:w-[300px] sm:border-l sm:border-t-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gooba-300">
                  Client settings
                </p>
                <p className="mt-1 font-display text-lg font-semibold text-white">Interface</p>
              </div>
              <button
                type="button"
                onClick={() => setClientSettings(false)}
                aria-label="Close client settings"
                className="grid size-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-mist-300 transition-colors hover:text-white"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>

            <ul className="mt-4 space-y-2">
              {CLIENT_OPTIONS.map((option) => {
                const on = options[option.id];
                return (
                  <li
                    key={option.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] text-mist-200">{option.label}</span>
                      <span className="block truncate text-[11px] text-mist-500">{option.note}</span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={`Toggle ${option.label}`}
                      onClick={() => setOptions((prev) => ({ ...prev, [option.id]: !on }))}
                      className={cn(
                        "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
                        on ? "bg-gooba-500" : "bg-white/12"
                      )}
                    >
                      <span
                        className={cn(
                          "absolute left-0.5 top-0.5 size-4 rounded-full bg-white transition-transform duration-200",
                          on ? "translate-x-4" : "translate-x-0"
                        )}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
              <p className="text-[11px] text-mist-500">Theme</p>
              <div className="mt-2 flex gap-2">
                {["Gooba", "Midnight", "Donut"].map((theme, index) => (
                  <span
                    key={theme}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[11px] font-medium",
                      index === 0
                        ? "bg-gooba-600/30 text-white shadow-[inset_0_0_0_1px_rgba(180,92,247,0.35)]"
                        : "border border-white/10 text-mist-400"
                    )}
                  >
                    {theme}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* ------------------------------------------------------------ footer */}
      <p className="relative flex items-center gap-2 border-t border-white/[0.06] bg-white/[0.015] px-4 py-3 text-[11px] text-mist-500 sm:px-5">
        <WrenchIcon className="size-3.5" />
        Interactive preview — click categories, toggles and gears to look around. It does not run Minecraft.
      </p>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="mt-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-mist-500">{label}</p>
        <p className="font-mono text-[11px] text-gooba-200">
          {value}
          {suffix}
        </p>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-gooba-500"
      />
    </div>
  );
}
