export const NAV_LINKS = [
  { href: "#home", label: "Home" },
  { href: "#features", label: "Features" },
  { href: "#showcase", label: "Showcase" },
  { href: "#installation", label: "Installation" },
  { href: "#faq", label: "FAQ" },
  { href: "#download", label: "Download" },
] as const;

export type FeatureCategory = {
  id: string;
  icon: "crosshair" | "arrow" | "sparkles" | "wrench";
  title: string;
  summary: string;
  points: string[];
};

export const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    id: "combat",
    icon: "crosshair",
    title: "Combat",
    summary:
      "Client-side combat utilities with configurable controls. Every option is exposed in the in-game config so you decide what is active.",
    points: [
      "Toggleable combat utilities",
      "Per-module keybind and state control",
      "Configurable behaviour for every option",
    ],
  },
  {
    id: "movement",
    icon: "arrow",
    title: "Movement",
    summary:
      "Movement utilities with fully customisable controls, kept behind your own keybinds so nothing happens unless you press it.",
    points: [
      "Movement utilities with keybind control",
      "Adjustable timing and intensity values",
      "Safe defaults that stay out of the way",
    ],
  },
  {
    id: "visuals",
    icon: "sparkles",
    title: "Visuals",
    summary:
      "Visual customisation and HUD tools. Change the client interface, scale the overlay and keep your screen readable.",
    points: [
      "HUD and overlay customisation",
      "Interface theming for the client GUI",
      "Per-element visibility toggles",
    ],
  },
  {
    id: "utility",
    icon: "wrench",
    title: "Utility",
    summary:
      "Quality-of-life tools that make a normal session faster: find blocks and bases, remember settings and jump back in quickly.",
    points: [
      "Base / find tooling for locating blocks",
      "Configurable module categories",
      "Lightweight quality-of-life helpers",
    ],
  },
];

export type ShowcaseItem = {
  id: string;
  title: string;
  category: "Modules" | "Interface" | "Website" | "Details";
  blurb: string;
  src: string;
  thumb: string;
  width: number;
  height: number;
  featured?: boolean;
};

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "base-find",
    title: "Base & Find",
    category: "Modules",
    blurb:
      "Search the world for blocks and structures, then keep the results in a list you can revisit. Filtering, sorting and a built-in waypoint list are handled by the module itself.",
    src: "/assets/basefind.webp",
    thumb: "/assets/basefind-640.webp",
    width: 1920,
    height: 1009,
    featured: true,
  },
  {
    id: "client-interface",
    title: "Client interface",
    category: "Interface",
    blurb:
      "The in-game Gooba interface: category tabs on the left, module list in the middle and your settings on the right. Built to stay readable at any resolution.",
    src: "/assets/client.webp",
    thumb: "/assets/client.webp",
    width: 560,
    height: 360,
  },
  {
    id: "hud-detail",
    title: "HUD overlay",
    category: "Details",
    blurb:
      "HUD elements render on top of the game with configurable anchors and colours, so you can keep the information you care about and drop the rest.",
    src: "/assets/hud.webp",
    thumb: "/assets/hud-640.webp",
    width: 1200,
    height: 732,
  },
  {
    id: "frontpage",
    title: "Frontpage",
    category: "Website",
    blurb:
      "The frontpage you are reading right now: hero, feature breakdown, showcase, install steps and the changelog, all on one page with no page reloads.",
    src: "/assets/homepage.webp",
    thumb: "/assets/homepage-640.webp",
    width: 1700,
    height: 1022,
  },
  {
    id: "gui",
    title: "Client GUI",
    category: "Interface",
    blurb:
      "The full Gooba GUI in-game. Modules on the left, your settings on the right, everything reachable without leaving the screen.",
    src: "/assets/gui.webp",
    thumb: "/assets/gui.webp",
    width: 607,
    height: 362,
  },
];

export type InstallStep = {
  id: string;
  step: string;
  title: string;
  body: string;
  cta?: { label: string; href: string; download?: boolean; external?: boolean };
  note?: string;
};

export const INSTALL_STEPS: InstallStep[] = [
  {
    id: "download",
    step: "Step 01",
    title: "Download Gooba",
    body:
      "Grab the latest build from this website. You get a single .jar file - there is no installer, no launcher and no account required.",
    cta: { label: "Download Gooba", href: "/api/download", download: true },
    note: "One file. That is the whole install.",
  },
  {
    id: "fabric",
    step: "Step 02",
    title: "Install Fabric",
    body:
      "Gooba Client is a Fabric mod, so Minecraft needs to run on the Fabric loader for 1.21.11. Install the official Fabric installer and point it at your normal Minecraft profile.",
    cta: { label: "Open fabricmc.net", href: "https://fabricmc.net/use/installer/", external: true },
    note: "Minecraft Java Edition 1.21.11 · Java 21",
  },
  {
    id: "mods-folder",
    step: "Step 03",
    title: "Drop it in your mods folder",
    body:
      "Copy the downloaded .jar into your mods directory. On Windows this is usually .minecraft/mods, on macOS and Linux it lives inside the same Minecraft folder. Leave any other Fabric mod you already use in place.",
    cta: undefined,
    note: "Windows: %appdata%/.minecraft/mods",
  },
  {
    id: "launch",
    step: "Step 04",
    title: "Launch the Fabric profile",
    body:
      "Open the official Minecraft launcher, pick the Fabric 1.21.11 profile and press play. Gooba Client loads with Minecraft and its keybind screen opens from the mod list.",
    cta: undefined,
    note: "Fabric profile → Play → Gooba Client in the mods list",
  },
];

export const TROUBLESHOOTING = [
  {
    id: "crash-loop",
    question: "The game closes immediately after launching",
    answer:
      "That usually means the wrong Minecraft or loader version. Gooba Client targets Minecraft Java Edition 1.21.11 on the Fabric loader. Re-check the profile you are launching and confirm the Fabric profile matches the version shown on the download card.",
  },
  {
    id: "not-listed",
    question: "Gooba Client is not in the mods list",
    answer:
      "Make sure the .jar sits directly inside the mods folder (not a sub-folder, not inside another archive) and that Fabric API is installed as well. Restart the launcher completely afterwards so it rescans the folder.",
  },
  {
    id: "wrong-jar",
    question: "I downloaded an old build and it stopped working",
    answer:
      "Delete the previous Gooba jar from your mods folder before copying the new one. Two versions of the client in the same folder will conflict and the game will refuse to launch.",
  },
  {
    id: "no-modules",
    question: "The client loads but nothing seems to change",
    answer:
      "Gooba Client only changes what you enable. Open the module list, pick a category, and turn on the options you want. Settings persist in your config folder, so you only do this once.",
  },
];

export const FAQ_ITEMS = [
  {
    id: "mc-version",
    question: "What version of Minecraft does Gooba Client support?",
    answer:
      "Gooba Client is built for Minecraft Java Edition 1.21.11 and requires the Fabric loader. Other Minecraft versions are not supported yet.",
  },
  {
    id: "fabric-needed",
    question: "Do I need Fabric?",
    answer:
      "Yes. Gooba Client is a Fabric mod, not a standalone client. Install Fabric for 1.21.11 through the official installer and launch the Fabric profile - that is all the loader setup there is.",
  },
  {
    id: "where-jar",
    question: "Where do I put the JAR file?",
    answer:
      "Copy the downloaded .jar into your Minecraft mods folder. On Windows that is usually %appdata%/.minecraft/mods. On macOS and Linux it is the mods folder inside your Minecraft directory.",
  },
  {
    id: "update",
    question: "How do I update Gooba Client?",
    answer:
      "Download the newest build from the download section and replace the old jar in your mods folder. Removing the previous version first avoids conflicts between two builds.",
  },
  {
    id: "free",
    question: "Is Gooba Client free?",
    answer:
      "Yes. The download is free and requires no account, no subscription and no launcher.",
  },
  {
    id: "support",
    question: "Where can I get support?",
    answer:
      "The Gooba Client Discord is the place for help, bug reports and release announcements. Staff and other users can usually answer questions there faster than anywhere else.",
  },
  {
    id: "not-launching",
    question: "What should I do if the client doesn't launch?",
    answer:
      "Check three things in order: you are on Minecraft 1.21.11, you are launching the Fabric profile, and Fabric API is installed next to the client jar. The installation page has a full troubleshooting list if that does not help.",
  },
];

export const COMPATIBILITY = [
  { label: "Minecraft", value: "Java Edition", detail: "1.21.11" },
  { label: "Mod loader", value: "Fabric", detail: "Required" },
  { label: "Runtime", value: "Java 21", detail: "Bundled with modern Minecraft" },
  { label: "Platforms", value: "Windows · macOS · Linux", detail: "Same jar on every platform" },
];

export const DASHBOARD_TILES = [
  { label: "Modules", value: "40+", detail: "across 4 categories" },
  { label: "Categories", value: "4", detail: "combat, movement, visuals, utility" },
  { label: "Config", value: "In-game", detail: "editable from the client GUI" },
  { label: "Keybinds", value: "Per module", detail: "set in Minecraft controls" },
];