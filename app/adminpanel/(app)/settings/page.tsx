import { getAuthConfig } from "@/lib/auth";
import { getAdminData } from "@/lib/site";
import { isStoreWritable } from "@/lib/store";
import SettingsForm from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [data, writable, auth] = await Promise.all([getAdminData(), isStoreWritable(), getAuthConfig()]);
  const { store } = data;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-mist-50">Settings</h1>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-mist-400">
          Everything here is stored in <code className="font-mono">data/settings.json</code> and read by the
          public site. Changes apply immediately on a writable host, or on the next deploy on Vercel.
        </p>
      </header>

      <SettingsForm settings={store.settings} writable={writable} />

      <section className="admin-card p-5">
        <h2 className="font-display text-sm font-semibold text-mist-50">Environment</h2>
        <dl className="mt-3 divide-y divide-white/[0.05]">
          {[
            { label: "Admin password", value: auth.ready ? "configured" : "missing" },
            { label: "Filesystem", value: writable ? "writable" : "read-only" },
            { label: "Data source", value: data.live ? "public/downloads (live)" : "build-time manifest" },
          ].map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-[12.5px] text-mist-500">{row.label}</dt>
              <dd className="font-mono text-[12px] text-mist-200">{row.value}</dd>
            </div>
          ))}
        </dl>
        {auth.problems.length > 0 ? (
          <ul className="mt-3 space-y-1 font-mono text-[11.5px] text-warn">
            {auth.problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        ) : null}
        <p className="admin-hint mt-3">
          The admin password is never stored in the repository — set it as{" "}
          <code className="font-mono">ADMIN_PASSWORD</code> on the host. Changing it also signs every active
          session out.
        </p>
      </section>
    </div>
  );
}