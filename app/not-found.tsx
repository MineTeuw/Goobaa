import Link from "next/link";

import Logo from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-6 py-24">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0" />
        <div className="absolute left-1/2 top-1/3 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(156,31,240,0.25),transparent_65%)] blur-xl" />
      </div>

      <div className="panel max-w-lg p-8 text-center sm:p-10">
        <Logo width={132} className="mx-auto" />
        <p className="mt-8 font-display text-5xl font-semibold tracking-tight text-mist-50">404</p>
        <h1 className="mt-3 font-display text-lg font-semibold text-mist-100">This page does not exist</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-mist-400">
          The link may be outdated, or the page was moved. Everything else is still where you left it.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn btn-primary w-full sm:w-auto">
            Back to homepage
          </Link>
          <Link href="/#download" className="btn btn-ghost w-full sm:w-auto">
            Download Gooba
          </Link>
        </div>
      </div>
    </main>
  );
}