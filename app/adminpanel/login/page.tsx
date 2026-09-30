import Link from "next/link";
import { redirect } from "next/navigation";

import LoginForm from "@/components/admin/login-form";
import { getAuthConfig } from "@/lib/auth";
import { getSession } from "@/lib/session";
import Logo from "@/components/ui/logo";

export const dynamic = "force-dynamic";

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const session = await getSession();
  if (session) redirect("/adminpanel");

  const { next } = await searchParams;
  const config = getAuthConfig();
  const target = next && next.startsWith("/adminpanel") ? next : "/adminpanel";

  return (
    <main id="main" className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0" />
        <div className="absolute left-1/2 top-1/3 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(156,31,240,0.28),transparent_65%)] blur-xl" />
      </div>

      <div className="w-full max-w-sm">
        <div className="admin-card p-6 sm:p-7">
          <div className="flex flex-col items-center text-center">
            <Logo variant="mark" width={54} priority />
            <h1 className="mt-5 font-display text-xl font-semibold tracking-tight text-mist-50">
              Admin panel
            </h1>
            <p className="mt-1.5 text-[13px] text-mist-400">
              Sign in to manage the Gooba Client release.
            </p>
          </div>

          <div className="mt-7">
            <LoginForm next={target} configured={config.ready} problems={config.problems} />
          </div>
        </div>

        <p className="mt-5 text-center text-[12px] text-mist-500">
          <Link href="/" className="link-underline hover:text-mist-200">
            Back to the public site
          </Link>
        </p>
      </div>
    </main>
  );
}