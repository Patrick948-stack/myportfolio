import HomePage, { homeMetadata } from "@/views/HomePage";

// Reads the live database, which a build has no access to.
export const dynamic = "force-dynamic";
export const metadata = homeMetadata("fr");

export default function Page() {
  return <HomePage lang="fr" />;
}
