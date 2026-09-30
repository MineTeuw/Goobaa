import Announcement from "@/components/site/announcement";
import Compatibility from "@/components/site/compatibility";
import CommunityCta from "@/components/site/cta";
import DashboardPreview from "@/components/site/dashboard-preview";
import DownloadSection from "@/components/site/download-section";
import Faq from "@/components/site/faq";
import Features from "@/components/site/features";
import Footer from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Installation from "@/components/site/installation";
import Navbar from "@/components/site/navbar";
import Showcase from "@/components/site/showcase";
import Reveal from "@/components/ui/reveal";
import SectionHeading from "@/components/ui/section-heading";
import { getSiteData } from "@/lib/site";

// Release info is read per request so an admin change is visible immediately.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { store, release } = await getSiteData();
  const settings = store.settings;

  return (
    <>
      <Navbar
        discordUrl={settings.discordUrl}
        clientName={settings.clientName}
        downloadEnabled={release.downloadsEnabled && release.available}
        version={release.version}
      />
      <Announcement settings={settings} />

      <main id="main">
        <Hero settings={settings} release={release} />

        <section className="pb-20 sm:pb-28">
          <div className="container-page">
            <Reveal>
              <SectionHeading
                eyebrow="Client dashboard"
                title="Everything about the build, in one place"
                description="Version, loader, file details and module state — the same information you need before and after downloading."
              />
            </Reveal>
            <Reveal delay={90}>
              <div className="mt-12">
                <DashboardPreview settings={settings} release={release} />
              </div>
            </Reveal>
          </div>
        </section>

        <Features />
        <Showcase />
        <Installation release={release} />
        <DownloadSection settings={settings} release={release} />
        <Compatibility settings={settings} release={release} />
        <Faq settings={settings} />
        <CommunityCta settings={settings} />
      </main>

      <Footer settings={settings} release={release} />
    </>
  );
}