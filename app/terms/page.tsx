import type { Metadata } from "next";

import Footer from "@/components/site/footer";
import Navbar from "@/components/site/navbar";
import { getSiteData } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Terms of use",
    description: `Terms of use for ${"Gooba Client"} — an independent Minecraft modification.`,
  };
}

export default async function TermsPage() {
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
          Terms of use
        </h1>
        <p className="mt-3 text-sm text-mist-400">Last updated: {new Date().toISOString().slice(0, 10)}</p>

        <div className="mt-10 space-y-8 text-[0.95rem] leading-relaxed text-mist-300">
          <section>
            <h2 className="font-display text-lg font-semibold text-mist-50">1. Independent project</h2>
            <p className="mt-2">
              {settings.clientName} is an independent, community project. It is not affiliated with,
              endorsed by, sponsored by, or connected to Mojang Studios or Microsoft. Minecraft is a
              trademark of Mojang Studios.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-mist-50">2. Use at your own risk</h2>
            <p className="mt-2">
              The software is provided &quot;as is&quot;, without warranty of any kind. You are responsible
              for how you use it and for complying with the Minecraft End User License Agreement and the
              rules of the servers you play on. Individual servers may prohibit modifications; that is your
              decision to make.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-mist-50">3. No warranty</h2>
            <p className="mt-2">
              We make no guarantee that the client is error-free, compatible with every mod, or suitable
              for a particular purpose. Keep backups of important worlds and configurations.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-mist-50">4. Changes</h2>
            <p className="mt-2">
              Builds may be updated or withdrawn at any time. Version {release.version} targets Minecraft
              Java Edition {release.minecraftVersion} on {release.loader}.
            </p>
          </section>
        </div>
      </main>
      <Footer settings={settings} release={release} />
    </>
  );
}