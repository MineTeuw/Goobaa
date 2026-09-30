"use client";

import { useActionState, useState } from "react";

import { saveReleaseAction } from "@/app/adminpanel/actions";
import { CloseIcon, WarningIcon } from "@/components/icons";
import type { ActionResult, Release } from "@/lib/types";

const INITIAL: ActionResult = { ok: false, message: "" };

type Props = {
  releases: Release[];
  publishedId: string | null;
  minecraftVersions: string[];
  jarNames: string[];
  writable: boolean;
};

const NEW = "__new__";

export default function ReleaseEditor({ releases, publishedId, minecraftVersions, jarNames, writable }: Props) {
  const [state, formAction, pending] = useActionState(saveReleaseAction, INITIAL);
  const [selected, setSelected] = useState(publishedId ?? releases[0]?.id ?? NEW);

  const current = releases.find((item) => item.id === selected) ?? null;
  const isNew = selected === NEW;

  return (
    <section className="admin-card overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <h2 className="font-display text-sm font-semibold text-mist-50">
          {isNew ? "Add a release" : `Edit release v${current?.version ?? ""}`}
        </h2>
        <label className="flex items-center gap-2 text-[12px] text-mist-400">
          Release
          <select
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
            className="admin-input !w-auto !py-1.5 !text-[12.5px]"
          >
            {releases.map((item) => (
              <option key={item.id} value={item.id}>
                v{item.version}
                {item.published ? " (published)" : ""}
              </option>
            ))}
            <option value={NEW}>+ Add a release</option>
          </select>
        </label>
      </header>

      {state.message ? (
        <p
          role="status"
          className={`mx-5 mt-4 rounded-xl border px-4 py-3 text-[12.5px] leading-relaxed ${
            state.ok
              ? "border-ok/30 bg-ok/[0.07] text-ok"
              : "border-danger/30 bg-danger/[0.07] text-danger"
          }`}
        >
          {state.message}
        </p>
      ) : null}

      <form key={selected} action={formAction} className="grid gap-4 p-5 sm:grid-cols-2">
        <input type="hidden" name="id" value={isNew ? "" : current?.id ?? ""} />

        <Field
          label="Version"
          name="version"
          defaultValue={isNew ? "" : current?.version ?? ""}
          required
          error={state.fieldErrors?.version}
          placeholder="1.0.0"
        />
        <div>
          <label className="admin-label" htmlFor="minecraftVersion">
            Minecraft version
          </label>
          <input
            id="minecraftVersion"
            name="minecraftVersion"
            list="minecraft-versions"
            required
            defaultValue={isNew ? (minecraftVersions[0] ?? "1.21.11") : current?.minecraftVersion ?? ""}
            className="admin-input"
          />
          <datalist id="minecraft-versions">
            {minecraftVersions.map((version) => (
              <option key={version} value={version} />
            ))}
          </datalist>
          {state.fieldErrors?.minecraftVersion ? (
            <p className="mt-1 text-[11.5px] text-danger">{state.fieldErrors.minecraftVersion}</p>
          ) : null}
        </div>

        <Field label="Loader" name="loader" defaultValue={isNew ? "Fabric" : current?.loader ?? ""} required />

        <div>
          <label className="admin-label" htmlFor="fileName">
            JAR file name
          </label>
          <input
            id="fileName"
            name="fileName"
            list="jar-names"
            defaultValue={isNew ? (jarNames[0] ?? "Gooba-Client.jar") : current?.fileName ?? ""}
            className="admin-input font-mono"
            placeholder="Gooba-Client.jar"
          />
          <datalist id="jar-names">
            {jarNames.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <p className="admin-hint">
            Must match a file in <code className="font-mono">public/downloads/</code>. Leave empty to fall back
            to the only JAR found there.
          </p>
          {state.fieldErrors?.fileName ? (
            <p className="mt-1 text-[11.5px] text-danger">{state.fieldErrors.fileName}</p>
          ) : null}
        </div>

        <Field
          label="File size in bytes (optional)"
          name="fileSize"
          type="number"
          defaultValue={isNew ? "" : current?.fileSize ?? ""}
          hint="Detected automatically from the file. A manual value is only a fallback."
          error={state.fieldErrors?.fileSize}
        />
        <Field
          label="Release date"
          name="releaseDate"
          type="date"
          defaultValue={isNew ? new Date().toISOString().slice(0, 10) : current?.releaseDate ?? ""}
          error={state.fieldErrors?.releaseDate}
        />

        <div className="sm:col-span-2">
          <label className="admin-label" htmlFor="notes">
            Release notes
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={5}
            defaultValue={isNew ? "" : current?.notes ?? ""}
            className="admin-input resize-y font-mono text-[12.5px]"
            placeholder={"• Added the new overlay layout\n• Fixed the config screen crash"}
          />
          <p className="admin-hint">One change per line. A leading • is optional and rendered as a check mark.</p>
        </div>

        <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
          <label className="flex items-center gap-2 text-[13px] text-mist-200">
            <input type="checkbox" name="published" defaultChecked={isNew ? false : current?.published ?? false} />
            Published
          </label>
          <label className="flex items-center gap-2 text-[13px] text-mist-200">
            <input type="checkbox" name="featured" defaultChecked={isNew ? false : current?.featured ?? false} />
            Show in the changelog
          </label>
        </div>

        <div className="flex items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={pending || !writable}
            className="btn btn-primary !py-2.5 !text-[13px]"
          >
            {pending ? "Saving…" : isNew ? "Create release" : "Save release"}
          </button>
          {!writable ? (
            <p className="text-[12px] text-warn">Saving is disabled on this read-only deployment.</p>
          ) : null}
        </div>
      </form>
    </section>
  );
}

type FieldProps = {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  error?: string;
  type?: string;
};

function Field({ label, name, defaultValue, required, placeholder, hint, error, type = "text" }: FieldProps) {
  return (
    <div>
      <label className="admin-label" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue ?? ""}
        className="admin-input"
      />
      {hint ? <p className="admin-hint">{hint}</p> : null}
      {error ? <p className="mt-1 text-[11.5px] text-danger">{error}</p> : null}
    </div>
  );
}

export function ReadOnlyBanner() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-warn/30 bg-warn/[0.07] p-4 text-[12.5px] leading-relaxed text-warn/90">
      <WarningIcon className="mt-0.5 size-4 shrink-0" />
      <p className="flex-1">
        Saving is disabled while this deployment runs from a read-only filesystem. Edit{" "}
        <code className="font-mono">data/settings.json</code> locally and deploy to publish changes.
      </p>
      <button type="button" onClick={() => setDismissed(true)} aria-label="Dismiss" className="shrink-0">
        <CloseIcon className="size-3.5" />
      </button>
    </div>
  );
}