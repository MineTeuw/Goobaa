import type { Release, SiteSettings } from "./types";

export const DEFAULT_JAR_NAME = "Gooba-Client.jar";

export const DEFAULT_SETTINGS: SiteSettings = {
  clientName: "Gooba Client",
  tagline: "A free cheating Minecraft client built for Fabric.",
  version: "1.0.0",
  minecraftVersion: "1.21.11",
  loader: "Fabric",
  javaVersion: "Java 21",
  platforms: ["Windows", "macOS", "Linux"],
  statusMessage: "All systems operational",
  downloadEnabled: true,
  downloadDescription:
    "Gooba Client is a free cheating client for Minecraft Java Edition. Its Base & Find module locates player bases, and it ships combat, player, render and misc modules in one JAR. Drop it in your mods folder and launch the Fabric profile.",
  releaseNotes:
    "Initial public release.\n• Fabric module framework\n• Base & Find module to locate player bases\n• Combat, player, render and misc modules\n• Configurable HUD and interface\n• In-game config GUI",
  discordUrl: "https://discord.gg/TU9bHXyxQk",
  announcement: {
    enabled: false,
    text: "Gooba Client v1.0.0 is live — download the latest build.",
    link: "/download",
  },
  socials: [
    { label: "Discord", url: "https://discord.gg/TU9bHXyxQk" },
    { label: "Fabric", url: "https://fabricmc.net/use/installer/" },
  ],
  supportContact: "Ask in the Gooba Client Discord",
};

export const DEFAULT_RELEASES: Release[] = [
  {
    id: "r-1-0-0",
    version: "1.0.0",
    minecraftVersion: "1.21.11",
    loader: "Fabric",
    fileName: DEFAULT_JAR_NAME,
    fileSize: null,
    releaseDate: "2026-01-01",
    notes:
      "Initial public release.\n• Fabric module framework\n• Base & Find module to locate player bases\n• Combat, player, render and misc modules\n• Configurable HUD and interface\n• In-game config GUI",
    published: true,
    featured: true,
  },
];