"use client";

import { useState, useTransition } from "react";

import { CloseIcon } from "@/components/icons";
import { cn } from "@/lib/format";

type ServerAction = (formData: FormData) => void | Promise<void>;

type Props = {
  action: ServerAction;
  fields: Record<string, string>;
  label: string;
  title: string;
  body: string;
  confirmLabel?: string;
  tone?: "danger" | "neutral";
};

export default function ConfirmActionButton({
  action,
  fields,
  label,
  title,
  body,
  confirmLabel = "Confirm",
  tone = "danger",
}: Props) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function confirm() {
    const formData = new FormData();
    for (const [key, value] of Object.entries(fields)) formData.append(key, value);
    startTransition(async () => {
      setOpen(false);
      await action(formData);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "btn btn-ghost !px-2.5 !py-1.5 !text-[11px]",
          tone === "danger" && "!text-danger hover:!border-danger/40 hover:!bg-danger/10"
        )}
      >
        {label}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[70] grid place-items-center bg-ink-950/80 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="admin-card w-full max-w-md p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-base font-semibold text-mist-50">{title}</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="shrink-0 text-mist-400 transition-colors hover:text-white"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-mist-300">{body}</p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="btn btn-ghost !py-2.5 !text-[13px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirm}
                disabled={pending}
                className={cn(
                  "btn !py-2.5 !text-[13px]",
                  tone === "danger" ? "btn-primary !bg-danger !from-danger !to-danger" : "btn-primary"
                )}
              >
                {pending ? "Working…" : confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}