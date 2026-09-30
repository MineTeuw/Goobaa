import Link from "next/link";
import { redirect } from "next/navigation";

import { logoutAction } from "@/app/adminpanel/actions";
import AdminSidebar from "@/components/admin/sidebar";
import { getSession } from "@/lib/session";
import { getSiteData } from "@/lib/site";
import { isStoreWritable } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const [session, site, writable] = await Promise.all([getSession(), getSiteData(), isStoreWritable()]);

  if (!session) {
    redirect("/adminpanel/login");
  }

  return (
    <div className="mx-auto flex w-full max-w-[110rem] flex-col gap-4 px-4 py-4 lg:flex-row lg:gap-6 lg:px-6 lg:py-6">
      <AdminSidebar
        clientName={site.store.settings.clientName}
        version={site.release.version}
        user={session.user}
        logout={logoutAction}
        writable={writable}
      />

      <main className="min-w-0 flex-1">
        {!writable ? (
          <div className="admin-card mb-5 flex flex-col gap-2 border-l-2 !border-l-warn p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] leading-relaxed text-mist-200">
              <span className="font-semibold text-warn">Read-only deployment.</span> The JAR ships with the
              build, so release metadata is edited in{" "}
              <code className="font-mono text-gooba-300">data/settings.json</code> and applied on the next
              deploy. Everything below still works read-only.
            </p>
            <Link
              href="/adminpanel/files"
              className="btn btn-ghost shrink-0 !px-3.5 !py-2 !text-xs"
            >
              How to update the JAR
            </Link>
          </div>
        ) : null}
        {children}
      </main>
    </div>
  );
}