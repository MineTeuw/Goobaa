import type { Release, SiteSettings } from "./types";

export const DEFAULT_JAR_NAME = "Gooba-Client.jar";

export const DEFAULT_SETTINGS: SiteSettings = {
  clientName: "Gooba Client",
  tagline: "A modern Minecraft client built for Fabric.",
  version: "1.0.0",
  minecraftVersion: "1.21.11",
  loader: "Fabric",
  javaVersion: "Java 21",
  platforms: ["Windows", "macOS", "Linux"],
  statusMessage: "All systems operational",
  downloadEnabled: true,
  downloadDescription:
    "Gooba Client is a lightweight Fabric client for Minecraft Java Edition. Drop the JAR into your mods folder and launch the Fabric profile.",
  releaseNotes:
    "Initial public release.\nâ€¢ Fabric module framework\nâ€¢ Configurable HUD and interface\nâ€¢ Combat, movement, visual and utility modules\nâ€¢ In-game config GUI",
  discordUrl: "https://discord.gg/TU9bHXyxQk",
  announcement: {
    enabled: false,
    text: "Gooba Client v1.0.0 is live â€” download the latest build.",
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
      "Initial public release.\nâ€¢ Fabric module framework\nâ€¢ Configurable HUD and interface\nâ€¢ Combat, movement, visual and utility modules\nâ€¢ In-game config GUI",
    published: true,
    featured: true,
  },
];