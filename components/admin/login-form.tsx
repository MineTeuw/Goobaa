"use client";

import { useActionState } from "react";

import { loginAction } from "@/app/adminpanel/actions";
import { WarningIcon } from "@/components/icons";
import type { ActionResult } from "@/lib/types";

type LoginFormProps = {
  next: string;
  configured: boolean;
  problems: string[];
};

const INITIAL: ActionResult = { ok: false, message: "" };

export default function LoginForm({ next, configured, problems }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(loginAction, INITIAL);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />

      {configured ? null : (
        <div className="flex items-start gap-2.5 rounded-2xl border border-warn/30 bg-warn/[0.07] p-4 text-[13px] leading-relaxed text-warn/90">
          <WarningIcon className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Admin access is not configured.</p>
            <ul className="mt-1.5 space-y-0.5 font-mono text-[11.5px] text-warn/80">
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
            <p className="mt-2 text-warn/80">
              Copy <code className="font-mono">.env.example</code> to <code className="font-mono">.env</code>{" "}
              and fill in the values.
            </p>
          </div>
        </div>
      )}

      <div>
        <label className="admin-label" htmlFor="username">
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          required
          maxLength={128}
          className="admin-input"
          placeholder="admin"
        />
      </div>

      <div>
        <label className="admin-label" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={256}
          className="admin-input"
          placeholder="••••••••••"
        />
      </div>

      {state.message && !configured ? null : state.message ? (
        <p
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/[0.07] px-4 py-3 text-[13px] text-danger"
        >
          {state.message}
        </p>
      ) : null}

      <button type="submit" disabled={pending || !configured} className="btn btn-primary w-full">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}