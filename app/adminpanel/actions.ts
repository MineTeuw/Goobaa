"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { clearAttempts, getAuthConfig, isRateLimited, registerFailedAttempt, verifyPassword } from "@/lib/auth";
import { formatBytes } from "@/lib/format";
import { requireSession, setSessionCookie, clearSessionCookie } from "@/lib/session";
import { getPublishedRelease, getRelease, readStore, removeRelease, setPublishedRelease, updateStore } from "@/lib/store";
import { clearRemoteStats, deleteJar, putJar } from "@/lib/storage";
import { clean, cleanMultiline, isIsoDate, isJarName, isVersion, safeUrl, toInt } from "@/lib/validate";
import type { ActionResult, Release, SocialLink } from "@/lib/types";

const LOGIN_FAIL = "Incorrect password.";

/* -------------------------------------------------------------------------- */
/* auth                                                                       */
/* -------------------------------------------------------------------------- */

export async function loginAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const password = typeof formData.get("password") === "string" ? String(formData.get("password")) : "";
  const next = clean(formData.get("next"), 200) || "/adminpanel";
  const headersList = await headers();
  const ip =
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headersList.get("x-real-ip") ||
    "local";
  const key = `admin:${ip}`;

  const config = getAuthConfig();
  if (!config.ready) {
    return {
      ok: false,
      message: "Admin access is not configured yet. Set ADMIN_PASSWORD in your environment.",
    };
  }

  if (isRateLimited(key)) {
    return { ok: false, message: "Too many attempts. Wait a few minutes and try again." };
  }

  if (!verifyPassword(password)) {
    registerFailedAttempt(key);
    await new Promise((resolve) => setTimeout(resolve, 350));
    return { ok: false, message: LOGIN_FAIL };
  }

  clearAttempts(key);
  await setSessionCookie();
  redirect(next.startsWith("/") ? next : "/adminpanel");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/adminpanel/login");
}

/* -------------------------------------------------------------------------- */
/* settings                                                                   */
/* -------------------------------------------------------------------------- */

function parseSocials(raw: string): SocialLink[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, url] = line.split(/[,|\t]+/).map((part) => part.trim());
      return { label: clean(label, 32), url: safeUrl(url ?? "") };
    })
    .filter((social) => social.label && social.url)
    .slice(0, 8);
}

export async function saveSettingsAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireSession("/adminpanel/settings");
  const fieldErrors: Record<string, string> = {};

  const clientName = clean(formData.get("clientName"), 48);
  const version = clean(formData.get("version"), 32);
  const minecraftVersion = clean(formData.get("minecraftVersion"), 32);
  const loader = clean(formData.get("loader"), 32);
  const discordUrl = safeUrl(String(formData.get("discordUrl") ?? ""));
  const announcementLinkRaw = clean(formData.get("announcementLink"), 300);
  const announcementLink = announcementLinkRaw ? safeUrl(announcementLinkRaw) : "";

  if (!clientName) fieldErrors.clientName = "Client name is required.";
  if (!isVersion(version)) fieldErrors.version = "Use a version like 1.0.0 or 1.2.0-beta.";
  if (!minecraftVersion) fieldErrors.minecraftVersion = "Minecraft version is required.";
  if (!loader) fieldErrors.loader = "Loader is required.";
  if (formData.get("discordUrl") && !discordUrl) fieldErrors.discordUrl = "Must be an https:// link.";
  if (announcementLinkRaw && !announcementLink) fieldErrors.announcementLink = "Must be an https:// or / link.";

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const platforms = clean(formData.get("platforms"), 200)
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 8);

  const result = await updateStore((store) => ({
    ...store,
    settings: {
      ...store.settings,
      clientName,
      tagline: clean(formData.get("tagline"), 120),
      version,
      minecraftVersion,
      loader,
      javaVersion: clean(formData.get("javaVersion"), 32) || store.settings.javaVersion,
      platforms: platforms.length ? platforms : store.settings.platforms,
      statusMessage: clean(formData.get("statusMessage"), 80) || store.settings.statusMessage,
      downloadEnabled: formData.get("downloadEnabled") === "on",
      downloadDescription: cleanMultiline(formData.get("downloadDescription"), 600),
      releaseNotes: cleanMultiline(formData.get("releaseNotes"), 2000),
      discordUrl,
      announcement: {
        enabled: formData.get("announcementEnabled") === "on",
        text: clean(formData.get("announcementText"), 160),
        link: announcementLink,
      },
      socials: parseSocials(String(formData.get("socials") ?? "")),
      supportContact: clean(formData.get("supportContact"), 120),
    },
  }));

  if (!result.ok) {
    return {
      ok: false,
      message:
        result.reason === "read-only"
          ? "This deployment has a read-only filesystem (normal on Vercel), so settings cannot be saved at runtime. Update data/settings.json in your repository and deploy again."
          : "Could not save the settings. Check that the data folder is writable and try again.",
    };
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved. The public site is updated." };
}

/* -------------------------------------------------------------------------- */
/* releases                                                                   */
/* -------------------------------------------------------------------------- */

function releaseFromForm(formData: FormData, existing?: Release | null): Release {
  const notes = cleanMultiline(formData.get("notes"), 2000);
  const fileName = clean(formData.get("fileName"), 96);
  const releaseDate = clean(formData.get("releaseDate"), 10);

  const errors: Record<string, string> = {};
  const version = clean(formData.get("version"), 32);
  if (!isVersion(version)) errors.version = "Use a version like 1.0.0.";
  if (fileName && !isJarName(fileName)) {
    errors.fileName = "File name must end in .jar and contain no spaces or slashes.";
  }
  if (releaseDate && !isIsoDate(releaseDate)) errors.releaseDate = "Use the date picker.";
  if (Object.keys(errors).length > 0) {
    const error = new Error("validation") as Error & { fieldErrors?: Record<string, string> };
    error.fieldErrors = errors;
    throw error;
  }

  return {
    id: existing?.id ?? `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    version,
    minecraftVersion: clean(formData.get("minecraftVersion"), 32),
    loader: clean(formData.get("loader"), 32),
    fileName,
    fileSize: toInt(formData.get("fileSize")),
    releaseDate: releaseDate || new Date().toISOString().slice(0, 10),
    notes,
    published: formData.get("published") === "on",
    featured: formData.get("featured") === "on",
  };
}

export async function saveReleaseAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireSession("/adminpanel/release");

  const id = clean(formData.get("id"), 40);
  const store = await readStore();
  const existing = id ? getRelease(store, id) : null;

  let release: Release;
  try {
    release = releaseFromForm(formData, existing);
  } catch (error) {
    const fieldErrors = (error as { fieldErrors?: Record<string, string> }).fieldErrors;
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const result = await updateStore((current) => {
    const published = release.published;
    const releases = published
      ? current.releases.map((r) => ({ ...r, published: false }))
      : current.releases;
    const list = existing
      ? releases.map((r) => (r.id === release.id ? release : r))
      : [...releases, release];
    return { ...current, releases: list };
  });

  if (!result.ok) {
    return {
      ok: false,
      message: readOnlyMessage(result.reason),
    };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    message: existing ? `Release v${release.version} updated.` : `Release v${release.version} created.`,
  };
}

/* -------------------------------------------------------------------------- */
/* jar uploads                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Accepts a .jar, stores it in Supabase (or the local folder as a fallback) and
 * registers a draft release pointing at it, so publishing is one extra click.
 */
export async function uploadJarAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireSession("/adminpanel/files");

  const upload = formData.get("jar");
  if (!(upload instanceof File) || upload.size === 0) {
    return { ok: false, message: "Choose a .jar file first." };
  }

  const rawName = upload.name || "Gooba-Client.jar";
  const bytes = new Uint8Array(await upload.arrayBuffer());
  const result = await putJar(rawName, bytes);

  if (!result.ok) {
    return { ok: false, message: result.message };
  }

  const version = clean(formData.get("version"), 32) || `build-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}`;
  const minecraftVersion = clean(formData.get("minecraftVersion"), 32);
  const loader = clean(formData.get("loader"), 32);
  const notes = cleanMultiline(formData.get("notes"), 2000);
  const publishNow = formData.get("publish") === "on";

  const store = await readStore();
  const alreadyKnown = getRelease(store, result.file.name) ?? store.releases.find((r) => r.fileName === result.file.name);

  const release: Release = {
    id: clean(formData.get("id"), 40) || alreadyKnown?.id || `r-${Date.now().toString(36)}`,
    version: isVersion(version) ? version : store.settings.version,
    minecraftVersion: minecraftVersion || store.settings.minecraftVersion,
    loader: loader || store.settings.loader,
    fileName: result.file.name,
    fileSize: result.file.size,
    releaseDate: new Date().toISOString().slice(0, 10),
    notes,
    published: publishNow,
    featured: publishNow,
  };

  const saved = await updateStore((current) => {
    const cleared = release.published
      ? current.releases.map((r) => ({ ...r, published: false }))
      : current.releases;
    const withoutDuplicate = cleared.filter(
      (r) => r.fileName !== release.fileName && r.id !== release.id
    );
    return { ...current, releases: [...withoutDuplicate, release] };
  });

  if (!saved.ok) {
    // The JAR is already stored, so tell the truth instead of pretending it failed.
    return {
      ok: false,
      message: `The JAR was uploaded to ${result.backend}, but the release record could not be saved: ${readOnlyMessage(saved.reason)}`,
    };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    message: `${result.file.name} (${formatBytes(result.file.size ?? 0)}) uploaded to ${result.backend}.${publishNow ? " It is live now." : " It is a draft - publish it from the release page."}`,
  };
}

export async function deleteJarAction(formData: FormData): Promise<void> {
  await requireSession("/adminpanel/files");
  const name = clean(formData.get("name"), 120);

  const store = await readStore();
  const published = getPublishedRelease(store);
  if (published && published.fileName.toLowerCase() === name.toLowerCase()) {
    redirect(
      `/adminpanel/files?error=${encodeURIComponent("That JAR is the live download. Publish another release before deleting it.")}`
    );
  }

  const result = await deleteJar(name);
  if (!result.ok) {
    redirect(`/adminpanel/files?error=${encodeURIComponent(result.message ?? "Could not delete that file.")}`);
  }

  revalidatePath("/", "layout");
  redirect("/adminpanel/files?deleted=1");
}

export async function resetCounterAction(formData: FormData): Promise<void> {
  await requireSession("/adminpanel/downloads");
  const confirm = formData.get("confirm") === "on";
  if (!confirm) {
    redirect(`/adminpanel/downloads?error=${encodeURIComponent("Tick the confirmation box to reset the counter.")}`);
  }

  const remote = await clearRemoteStats();
  const local = await updateStore((current) => ({
    ...current,
    downloads: { total: 0, persistent: true, recent: [] },
  }));

  if (!remote && !local.ok) {
    redirect(
      `/adminpanel/downloads?error=${encodeURIComponent(
        remote
          ? "Supabase rejected the reset."
          : "Nothing to reset: configure Supabase or run on a writable host."
      )}`
    );
  }

  revalidatePath("/", "layout");
  redirect("/adminpanel/downloads?reset=1");
}

export async function publishReleaseAction(formData: FormData): Promise<void> {
  await requireSession("/adminpanel/release");
  const id = clean(formData.get("id"), 40);
  const publish = formData.get("publish") === "on";

  const result = await updateStore((store) => setPublishedRelease(store, id, publish));

  if (!result.ok) redirect(`/adminpanel/release?error=${encodeURIComponent(readOnlyMessage(result.reason))}`);
  revalidatePath("/", "layout");
  redirect("/adminpanel/release?saved=1");
}

export async function deleteReleaseAction(formData: FormData): Promise<void> {
  await requireSession("/adminpanel/release");
  const id = clean(formData.get("id"), 40);

  const result = await updateStore((store) => removeRelease(store, id));

  if (!result.ok) redirect(`/adminpanel/release?error=${encodeURIComponent(readOnlyMessage(result.reason))}`);
  revalidatePath("/", "layout");
  redirect("/adminpanel/release?deleted=1");
}

function readOnlyMessage(reason: "read-only" | "error"): string {
  return reason === "read-only"
    ? "This deployment has a read-only filesystem (normal on Vercel), so release data cannot be changed at runtime. Edit data/settings.json in your repository and deploy again."
    : "Could not save the release. Check that the data folder is writable and try again.";
}