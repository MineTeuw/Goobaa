export type Release = {
  id: string;
  version: string;
  minecraftVersion: string;
  loader: string;
  fileName: string;
  fileSize: number | null;
  releaseDate: string;
  notes: string;
  published: boolean;
  featured: boolean;
};

export type SocialLink = {
  label: string;
  url: string;
};

export type Announcement = {
  enabled: boolean;
  text: string;
  link: string;
};

export type SiteSettings = {
  clientName: string;
  tagline: string;
  version: string;
  minecraftVersion: string;
  loader: string;
  javaVersion: string;
  platforms: string[];
  statusMessage: string;
  downloadEnabled: boolean;
  downloadDescription: string;
  releaseNotes: string;
  discordUrl: string;
  announcement: Announcement;
  socials: SocialLink[];
  supportContact: string;
};

export type DownloadLogEntry = {
  at: string;
  releaseId: string;
  version: string;
  fileName: string;
};

export type DownloadStats = {
  total: number;
  persistent: boolean;
  recent: DownloadLogEntry[];
};

export type StoreData = {
  settings: SiteSettings;
  releases: Release[];
  downloads: DownloadStats;
};

export type ActionResult = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
};

export type JarFile = {
  name: string;
  size: number | null;
  sha256: string | null;
  modifiedAt: string | null;
};

/** Everything the public site needs to know about the current build. */
export type PublicRelease = {
  version: string;
  minecraftVersion: string;
  loader: string;
  javaVersion: string;
  fileName: string;
  fileSize: number | null;
  releaseDate: string;
  notes: string;
  available: boolean;
  downloadsEnabled: boolean;
};