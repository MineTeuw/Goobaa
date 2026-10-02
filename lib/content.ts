export const NAV_LINKS = [
  { href: "#home", label: "Home" },
  { href: "#features", label: "Features" },
  { href: "#preview", label: "Preview" },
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
      "The module this client is built around. Scan loaded chunks for player bases, then keep every hit in a list you can revisit, sort and filter - so you can walk straight to a base instead of guessing coordinates.",
    src: "/assets/basefind.webp",
    thumb: "/assets/basefind-640.webp",
    width: 1920,
    height: 1009,
    featured: true,
  },
  {
    id: "client-modules",
    title: "Client modules",
    category: "Modules",
    blurb:
      "Every module in one screen: combat, movement, player, render and misc, each with its own settings. Toggle anything from the in-game list without restarting Minecraft.",
    src: "/assets/client-modules.webp",
    thumb: "/assets/client-modules.webp",
    width: 743,
    height: 437,
  },
  {
    id: "combat-modules",
    title: "Combat modules",
    category: "Modules",
    blurb:
      "Reach, timing and auto-attack helpers built around the same server-side rules the vanilla fight uses. Configurable delays so nothing fires faster than the tick rate allows.",
    src: "/assets/combat-modules.webp",
    thumb: "/assets/combat-modules.webp",
    width: 752,
    height: 444,
  },
  {
    id: "player-modules",
    title: "Player modules",
    category: "Modules",
    blurb:
      "Per-player information at a glance: name tags, health and armour readouts, and the extra context you want when you are being chased or when you are the one chasing.",
    src: "/assets/player-modules.webp",
    thumb: "/assets/player-modules.webp",
    width: 756,
    height: 423,
  },
  {
    id: "render-modules",
    title: "Render modules",
    category: "Modules",
    blurb:
      "ESP boxes, tracers and fullbright style overlays that render on top of the world without touching your block textures or your frame rate budget.",
    src: "/assets/render-modules.webp",
    thumb: "/assets/render-modules.webp",
    width: 735,
    height: 438,
  },
  {
    id: "donutsmp-modules",
    title: "DonutSMP modules",
    category: "Modules",
    blurb:
      "A preset aimed at DonutSMP-style servers: the base finder, ore highlighting and waypoint tools that matter most when the map is huge and the loot is far away.",
    src: "/assets/donutsmp-modules.webp",
    thumb: "/assets/donutsmp-modules.webp",
    width: 745,
    height: 433,
  },
  {
    id: "misc-modules",
    title: "Misc modules",
    category: "Modules",
    blurb:
      "The odds and ends: quality-of-life switches, server and ping readouts, and the small utilities that you end up leaving enabled permanently.",
    src: "/assets/misc-modules.webp",
    thumb: "/assets/misc-modules.webp",
    width: 744,
    height: 438,
  },
  {
    id: "stafflist",
    title: "Staff list",
    category: "Modules",
    blurb:
      "Flags the staff and moderator ranks that are loaded on the server, so you can tell a real admin from a player wearing a coloured name before you make a mistake.",
    src: "/assets/stafflist.webp",
    thumb: "/assets/stafflist.webp",
    width: 262,
    height: 520,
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

export type LauncherStep = {
  title: string;
  body: string;
  code?: string;
};

export type LauncherGuide = {
  id: string;
  label: string;
  blurb: string;
  /** True when the launcher installs Fabric for you instead of needing the manual installer. */
  handlesFabric: boolean;
  modsPath: { os: string; path: string }[];
  steps: LauncherStep[];
  warning?: string;
};

export const LAUNCHER_GUIDES: LauncherGuide[] = [
  {
    id: "official",
    label: "Minecraft Launcher",
    blurb:
      "The official Mojang launcher. The most manual route — you install Fabric yourself, then drop the JAR into the profile's mods folder.",
    handlesFabric: false,
    modsPath: [
      { os: "Windows", path: "%appdata%\\.minecraft\\versions\\<profile>\\mods" },
      { os: "macOS", path: "~/Library/Application Support/minecraft/versions/<profile>/mods" },
      { os: "Linux", path: "~/.minecraft/versions/<profile>/mods" },
    ],
    steps: [
      {
        title: "Install the correct Java runtime",
        body: "Gooba Client targets Java 21. If the launcher only offers Java 17, install a Java 21 JDK and point the launcher at it in Settings → Java.",
        code: "Java 21 (Temurin or Zulu)",
      },
      {
        title: "Download and run the Fabric installer",
        body: "Open fabricmc.net, pick Minecraft 1.21.11, choose the latest Fabric loader build and download the installer JAR. Run it like any other JAR — double click it, or java -jar fabric-installer.jar if Windows will not open it.",
        code: "Minecraft 1.21.11 → Loader: latest → Install",
      },
      {
        title: "Point the installer at your game directory",
        body: "In the installer, leave the game directory as the default .minecraft folder unless you use a custom one, then press Install Profile. The launcher gains a new profile named fabric-loader-<version>.",
        code: "Game directory: default (.minecraft)",
      },
      {
        title: "Create the mods folder",
        body: "The official launcher does not create this folder for you. Open the file manager, paste the mods path for your OS below, and create a folder called mods inside the Fabric profile folder. Create it one level above the versions folder if you are unsure — the wrong depth is the number one reason the client does not load.",
        code: "<profile folder>/mods",
      },
      {
        title: "Copy the Gooba JAR in",
        body: "Download Gooba from the button above and drop the single .jar file into that mods folder. Do not unzip it, and do not put it inside a sub-folder. Fabric API is bundled, so there is nothing else to install.",
        code: "mods/Gooba-Client.jar",
      },
      {
        title: "Launch the Fabric profile",
        body: "Close the game if it is running, pick the fabric-loader profile in the launcher and press Play. Gooba Client loads with Minecraft and its module list is in the mod screen.",
        code: "fabric-loader-<version> → Play",
      },
    ],
  },
  {
    id: "modrinth",
    label: "Modrinth App",
    blurb:
      "The fastest route. The Modrinth App manages Fabric, instances and mod folders for you, so there is no manual installer step.",
    handlesFabric: true,
    modsPath: [
      { os: "Managed by the app", path: "Right-click the instance → Open folder → mods" },
      { os: "Manual", path: "%appdata%\\.minecraft\\versions\\<profile>\\mods" },
    ],
    steps: [
      {
        title: "Install the Modrinth App",
        body: "Download the desktop app for your OS and sign in with a free Microsoft or Modrinth account. The app creates its own instance folder, so you never touch .minecraft by hand again.",
      },
      {
        title: "Create a Fabric instance",
        body: "Use Create Instance, choose Fabric as the loader and set the Minecraft version to 1.21.11. The app downloads Fabric and the matching loader for you, so there is no separate installer step.",
        code: "Loader: Fabric · Minecraft: 1.21.11",
      },
      {
        title: "Open the mods folder",
        body: "Right-click the instance in the sidebar and choose Open folder, then go into mods. Modrinth creates it automatically the first time you install a mod.",
        code: "Instance → Open folder → mods",
      },
      {
        title: "Copy the Gooba JAR in",
        body: "Download Gooba from the button above and drop the .jar into that mods folder. Close the game first if it is running, then reopen the instance so it rescans.",
        code: "mods/Gooba-Client.jar",
      },
      {
        title: "Play the instance",
        body: "Press Play on the instance. The app handles the Fabric profile and the mods folder on every launch, so this is all you repeat when you update the client.",
        code: "Instance → Play",
      },
    ],
  },
  {
    id: "curseforge",
    label: "CurseForge",
    blurb:
      "Good if you already manage a big modpack. CurseForge installs Fabric profiles and has its own mods folder per profile.",
    handlesFabric: true,
    modsPath: [
      { os: "Windows", path: "%appdata%\\.curseforge\\minecraft\\Instances\\<profile>\\mods" },
      { os: "macOS", path: "~/Library/Application Support/CurseForge/minecraft/Instances/<profile>/mods" },
      { os: "Linux", path: "~/.local/share/CurseForge/minecraft/Instances/<profile>/mods" },
    ],
    steps: [
      {
        title: "Install CurseForge for Minecraft",
        body: "Install the CurseForge desktop app, not the website. The website cannot manage instances or mods folders for you — you need the app for this route.",
      },
      {
        title: "Create or open a Fabric profile",
        body: "Create a new profile with the Fabric loader and Minecraft 1.21.11, or open an existing one if you already play Fabric. CurseForge handles the Fabric installation for you.",
        code: "Loader: Fabric · Minecraft: 1.21.11",
      },
      {
        title: "Open the profile's mods folder",
        body: "Open the profile menu and choose Open Folder. Go into mods. The exact path per OS is listed on the right if you prefer to navigate manually.",
        code: "Profile → Open Folder → mods",
      },
      {
        title: "Copy the Gooba JAR in",
        body: "Download Gooba from the button above and drop the .jar into that mods folder. If you have an older Gooba build in there, delete it first — two versions conflict and the game will not launch.",
        code: "mods/Gooba-Client.jar",
      },
      {
        title: "Play the profile",
        body: "Press Play. CurseForge passes every mod in the folder to the Fabric instance, so Gooba Client loads alongside whatever else you have installed.",
        code: "Profile → Play",
      },
    ],
    warning:
      "CurseForge profiles sometimes hide mods you added by hand if the profile is synced to a server-side modpack. Use a personal profile for Gooba if you sync one.",
  },
  {
    id: "norisk",
    label: "NoRiskClient",
    blurb:
      "A third-party launcher that ships its own Fabric profiles and a built-in mod loader. Useful if you already run it for other clients.",
    handlesFabric: true,
    modsPath: [
      { os: "Windows", path: "%appdata%\\.minecraft\\versions\\<profile>\\mods" },
      { os: "macOS", path: "~/Library/Application Support/minecraft/versions/<profile>/mods" },
      { os: "Linux", path: "~/.minecraft/versions/<profile>/mods" },
    ],
    steps: [
      {
        title: "Install NoRiskClient",
        body: "Install the launcher from its official site and let it finish downloading Minecraft. It creates its own profile folders under the normal .minecraft directory.",
      },
      {
        title: "Select or create a 1.21.11 Fabric profile",
        body: "Pick an existing Fabric profile for Minecraft 1.21.11, or let the launcher create one. NoRiskClient installs the Fabric loader into the profile itself, so no separate Fabric installer run is needed.",
        code: "Profile: Fabric · Minecraft: 1.21.11",
      },
      {
        title: "Open the profile folder",
        body: "Use the launcher's Open Folder action if it has one, otherwise navigate to the profile path listed on the right and find the mods folder. Create it if it does not exist yet.",
        code: "<profile folder>/mods",
      },
      {
        title: "Copy the Gooba JAR in",
        body: "Download Gooba from the button above and drop the .jar into that mods folder. NoRiskClient reads the same mods folder as the official launcher, so Gooba sits next to any other Fabric mods you have.",
        code: "mods/Gooba-Client.jar",
      },
      {
        title: "Launch from NoRiskClient",
        body: "Press Play on that profile rather than on the default one. Launching the wrong profile is the usual reason the client does not appear in the mod list.",
        code: "Select the Fabric profile → Play",
      },
    ],
    warning:
      "NoRiskClient is a third-party launcher maintained by other people. It is not required for Gooba Client — if you would rather not trust it, use the official Minecraft Launcher, Modrinth or CurseForge instead.",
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