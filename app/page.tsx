import Hero from "@/components/Hero";
import About from "@/components/About";
import Services from "@/components/Services";
import ProjectTracks from "@/components/ProjectTracks";
import ComingNext from "@/components/ComingNext";
import DataVizShowcase from "@/components/DataVizShowcase";
import Research from "@/components/Research";
import LatestPosts from "@/components/blog/LatestPosts";
import Contact from "@/components/Contact";
import { getSiteContent } from "@/lib/site-content";

// Every section below reads from the live site_content DB — this route
// can't be statically prerendered at build time (no DATABASE_URL then).
export const metadata = { alternates: { canonical: "/" } };

export const dynamic = "force-dynamic";

export default async function Home() {
  const [hero, about, services, comingNext, contact] = await Promise.all([
    getSiteContent("hero"),
    getSiteContent("about"),
    getSiteContent("services"),
    getSiteContent("comingNext"),
    getSiteContent("contact"),
  ]);

  return (
    <main>
      <Hero content={hero} />
      <ProjectTracks />
      <About content={about} />
      <Services content={services} />
      <DataVizShowcase />
      <Research />
      <LatestPosts />
      <ComingNext content={comingNext} />
      <Contact content={contact} />
    </main>
  );
}
