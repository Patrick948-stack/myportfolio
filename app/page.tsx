import Hero from "@/components/Hero";
import { getSiteContent } from "@/lib/site-content";

export const metadata = { alternates: { canonical: "/" } };

// Reads from the live site_content DB, so this route can't be statically
// prerendered at build time (no DATABASE_URL then).
export const dynamic = "force-dynamic";

export default async function Home() {
  return (
    <main>
      <Hero content={await getSiteContent("hero")} />
    </main>
  );
}
