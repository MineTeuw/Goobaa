"use client";

import { useActionState } from "react";

import { CheckIcon, FileIcon, UploadIcon, WarningIcon } from "@/components/icons";
import { formatBytes } from "@/lib/format";
import type { ActionResult, PublicRelease } from "@/lib/types";
import { uploadJarAction } from "@/app/adminpanel/actions";

type UploadFormProps = {
  release: PublicRelease;
  uploadsEnabled: boolean;
  storageLabel: string;
};

export default function UploadForm({ release, uploadsEnabled, storageLabel }: UploadFormProps) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(uploadJarAction, {
    ok: false,
    message: "",
  });

  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="jar" className="admin-label">
          Client JAR
        </label>
        <div className="mt-2 flex items-center gap-3">
          <input
            id="jar"
            name="jar"
            type="file"
            accept=".jar,application/java-archive"
            required
            className="block w-full cursor-pointer rounded-xl border border-white/[0.08] bg-ink-950/60 px-3.5 py-3 text-[13px] text-mist-300 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-gooba-500/20 file:px-3.5 file:py-2 file:text-[12px] file:font-semibold file:text-gooba-100 hover:file:bg-gooba-500/30"
          />
        </div>
        <p className="mt-2 text-[12px] text-mist-500">
          Stored in {storageLabel} · .jar only · up to 128 MB · uploading a file with the same name replaces it
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="version" className="admin-label">
            Version
          </label>
          <input
            id="version"
            name="version"
            defaultValue={release.version}
            placeholder="1.4.0"
            className="admin-input mt-2"
          />
        </div>
        <div>
          <label htmlFor="minecraftVersion" className="admin-label">
            Minecraft version
          </label>
          <input
            id="minecraftVersion"
            name="minecraftVersion"
            defaultValue={release.minecraftVersion}
            placeholder="1.21.11"
            className="admin-input mt-2"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="loader" className="admin-label">
            Loader
          </label>
          <input id="loader" name="loader" defaultValue={release.loader} placeholder="Fabric" className="admin-input mt-2" />
        </div>
        <div>
          <label htmlFor="releaseDateNote" className="admin-label">
            Release date
          </label>
          <input
            id="releaseDateNote"
            value={new Date().toISOString().slice(0, 10)}
            readOnly
            className="admin-input mt-2 !text-mist-500"
          />
        </div>
      </div>

      <div>
        <label htmlFor="notes" className="admin-label">
          Release notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={4}
          placeholder="What changed in this build?"
          className="admin-input mt-2 resize-y"
        />
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
        <input type="checkbox" name="publish" defaultChecked className="mt-0.5 size-4 accent-gooba-400" />
        <span className="min-w-0">
          <span className="block text-[13px] font-medium text-mist-100">Publish immediately</span>
          <span className="mt-0.5 block text-[12px] leading-relaxed text-mist-400">
            Makes this the live download and unpublishes the previous build. Leave it off to keep the
            upload as a draft you can review on the release page.
          </span>
        </span>
      </label>

      {state.message ? (
        <p
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[12.5px] leading-relaxed ${
            state.ok
              ? "border-ok/25 bg-ok/10 text-ok"
              : "border-warn/30 bg-warn/10 text-warn"
          }`}
        >
          {state.ok ? <CheckIcon className="mt-0.5 size-4 shrink-0" /> : <WarningIcon className="mt-0.5 size-4 shrink-0" />}
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending || !uploadsEnabled}
          className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-45"
        >
          <UploadIcon className="size-4" />
          {pending ? "Uploading..." : "Upload JAR"}
        </button>
        {!uploadsEnabled ? (
          <span className="text-[12px] text-warn">
            Uploads are disabled: this host is read-only and has no Supabase credentials.
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-[12px] text-mist-500">
            <FileIcon className="size-3.5" />
            Current live build: <span className="font-mono text-mist-300">{release.fileName}</span>{" "}
            {release.fileSize ? `(${formatBytes(release.fileSize)})` : null}
          </span>
        )}
      </div>
    </form>
  );
}
