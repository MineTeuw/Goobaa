"use client";

import { useActionState } from "react";

import { saveSettingsAction } from "@/app/adminpanel/actions";
import { WarningIcon } from "@/components/icons";
import type { ActionResult, SiteSettings } from "@/lib/types";

const INITIAL: ActionResult = { ok: false, message: "" };

type Props = {
  settings: SiteSettings;
  writable: boolean;
};

export default function SettingsForm({ settings, writable }: Props) {
  const [state, formAction, pending] = useActionState(saveSettingsAction, INITIAL);

  return (
    <form action={formAction} className="space-y-5">
      {state.message ? (
        <p
          role="status"
          className={`rounded-2xl border px-4 py-3 text-[12.5px] leading-relaxed ${
            state.ok ? "border-ok/30 bg-ok/[0.07] text-ok" : "border-danger/30 bg-danger/[0.07] text-danger"
          }`}
        >
          {state.message}
        </p>
      ) : null}

      {!writable ? (
        <p className="flex items-start gap-2.5 rounded-2xl border border-warn/30 bg-warn/[0.07] p-4 text-[12.5px] leading-relaxed text-warn/90">
          <WarningIcon className="mt-0.5 size-4 shrink-0" />
          This deployment cannot write files. The form is disabled — edit{" "}
          <code className="font-mono">data/settings.json</code> in the repository and deploy instead.
        </p>
      ) : null}

      <fieldset disabled={pending || !writable} className="space-y-5 disabled:opacity-70">
        <Panel title="Identity" description="Shown in the navbar, footer, admin panel and page titles.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Client name" name="clientName" defaultValue={settings.clientName} />
            <Field label="Tagline" name="tagline" defaultValue={settings.tagline} />
            <Field label="Fallback version" name="version" defaultValue={settings.version} hint="Used when no release is published." />
            <Field label="Status message" name="statusMessage" defaultValue={settings.statusMessage} />
          </div>
        </Panel>

        <Panel title="Compatibility" description="Displayed in the hero, download card and FAQ.">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Minecraft version" name="minecraftVersion" defaultValue={settings.minecraftVersion} />
            <Field label="Loader" name="loader" defaultValue={settings.loader} />
            <Field label="Java version" name="javaVersion" defaultValue={settings.javaVersion} />
          </div>
          <div className="mt-4">
            <Field
              label="Supported platforms"
              name="platforms"
              defaultValue={settings.platforms.join(", ")}
              hint="Comma separated, for example: Windows, macOS, Linux"
            />
          </div>
        </Panel>

        <Panel title="Download" description="Controls the public download button and its copy.">
          <label className="mb-4 flex items-center gap-2 text-[13px] text-mist-200">
            <input type="checkbox" name="downloadEnabled" defaultChecked={settings.downloadEnabled} />
            Enable the download button
          </label>
          <div className="space-y-4">
            <TextArea label="Download description" name="downloadDescription" defaultValue={settings.downloadDescription} />
            <TextArea label="Fallback release notes" name="releaseNotes" defaultValue={settings.releaseNotes} hint="Only used when no release is published." />
          </div>
        </Panel>

        <Panel title="Announcement bar" description="Optional strip above the navbar. Leave empty to hide it.">
          <label className="mb-4 flex items-center gap-2 text-[13px] text-mist-200">
            <input type="checkbox" name="announcementEnabled" defaultChecked={settings.announcement.enabled} />
            Show the announcement bar
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Text" name="announcementText" defaultValue={settings.announcement.text} />
            <Field label="Link (optional)" name="announcementLink" defaultValue={settings.announcement.link} hint="Must be a full https:// URL." />
          </div>
        </Panel>

        <Panel title="Links" description="Community links used in the footer and call to action.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Discord invite" name="discordUrl" defaultValue={settings.discordUrl} />
            <Field label="Support contact" name="supportContact" defaultValue={settings.supportContact} />
          </div>
          <div className="mt-4">
            <label className="admin-label" htmlFor="socials">
              Social links
            </label>
            <textarea
              id="socials"
              name="socials"
              rows={4}
              defaultValue={settings.socials.map((social) => `${social.label}, ${social.url}`).join("\n")}
              className="admin-input resize-y font-mono text-[12.5px]"
              placeholder={"GitHub, https://github.com/gooba-client\nDonate, https://example.com/donate"}
            />
            <p className="admin-hint">One per line as Label, https://url. Invalid or unsafe links are dropped.</p>
          </div>
        </Panel>

        <div className="flex items-center gap-3">
          <button type="submit" className="btn btn-primary !py-2.5 !text-[13px]">
            {pending ? "Saving…" : "Save settings"}
          </button>
          {!writable ? <span className="text-[12px] text-warn">Read-only deployment</span> : null}
        </div>
      </fieldset>
    </form>
  );
}

function Panel({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="admin-card p-5">
      <h2 className="font-display text-sm font-semibold text-mist-50">{title}</h2>
      <p className="mt-1 text-[12px] text-mist-500">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

type FieldProps = {
  label: string;
  name: string;
  defaultValue?: string;
  hint?: string;
  error?: string;
};

function Field({ label, name, defaultValue = "", hint, error }: FieldProps) {
  return (
    <div>
      <label className="admin-label" htmlFor={name}>
        {label}
      </label>
      <input id={name} name={name} defaultValue={defaultValue} className="admin-input" />
      {hint ? <p className="admin-hint">{hint}</p> : null}
      {error ? <p className="mt-1 text-[11.5px] text-danger">{error}</p> : null}
    </div>
  );
}

function TextArea({ label, name, defaultValue = "", hint }: Omit<FieldProps, "defaultValue"> & { defaultValue?: string }) {
  return (
    <div>
      <label className="admin-label" htmlFor={name}>
        {label}
      </label>
      <textarea id={name} name={name} rows={4} defaultValue={defaultValue} className="admin-input resize-y" />
      {hint ? <p className="admin-hint">{hint}</p> : null}
    </div>
  );
}