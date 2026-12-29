import SiteDocument, { siteMetadata } from "@/components/SiteDocument";

export const metadata = siteMetadata("fr");

export default function FrenchLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument lang="fr">{children}</SiteDocument>;
}
