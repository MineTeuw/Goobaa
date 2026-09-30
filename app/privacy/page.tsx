import type { Metadata } from "next";

import Footer from "@/components/site/footer";
import Navbar from "@/components/site/navbar";
import { getSiteData } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Privacy policy",
    description: "What this website stores about you — which is deliberately almost nothing.",
  };
}

export default async function PrivacyPage() {
  const { store, release } = await getSiteData();
  const settings = store.settings;

  return (
    <>
      <Navbar
        discordUrl={settings.discordUrl}
        clientName={settings.clientName}
        downloadEnabled={false}
        version={release.version}
      />
      <main id="main" className="container-page max-w-3xl pt-32 pb-24 sm:pt-40">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-mist-50 sm:text-4xl">
          Privacy policy
        </h1>
        <p className="mt-3 text-sm text-mist-400">Last updated: {new Date().toISOString().slice(0, 10)}</p>

        <div className="mt-10 space-y-8 text-[0.95rem] leading-relaxed text-mist-300">
          <section>
            <h2 className="font-display text-lg font-semibold text-mist-50">What we collect</h2>
            <p className="mt-2">
              This website does not ask for accounts, names, email addresses or any other personal
              information. There is no analytics or advertising tracker embedded in the site.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-mist-50">Download counter</h2>
            <p className="mt-2">
              A single counter is incremented when the download button is used so the project can see rough
              interest in a release. It stores a number and a timestamp only — no IP address, no device
              identifier and no cookie is associated with it.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-mist-50">Admin area</h2>
            <p className="mt-2">
              Logging into the admin panel sets one strictly necessary session cookie so you stay signed
              in. It contains a signed session token, not your credentials, and it expires automatically.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-mist-50">Third parties</h2>
            <p className="mt-2">
              Links to Discord and to the official Fabric installer are provided for convenience. Those
              services have their own privacy policies once you follow the links.
            </p>
          </section>
        </div>
      </main>
      <Footer settings={settings} release={release} />
    </>
  );
}