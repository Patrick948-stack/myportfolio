import SiteDocument, { siteMetadata } from "@/components/SiteDocument";

export const metadata = siteMetadata("en");

/** The admin has its own header, and none of the public menu, cursor, or search. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteDocument lang="en" chrome={false}>
      {children}
    </SiteDocument>
  );
}
