import HomePage, { homeMetadata } from "@/views/HomePage";

// Reads the live database, which a build has no access to.
export const dynamic = "force-dynamic";
export const metadata = homeMetadata("en");

export default function Page() {
  return <HomePage lang="en" />;
}
