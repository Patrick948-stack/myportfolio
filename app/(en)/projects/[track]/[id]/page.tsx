import DossierPage, { dossierMetadata, type DossierProps } from "@/views/DossierPage";

// Reads the live database, which a build has no access to.
export const dynamic = "force-dynamic";
export const generateMetadata = (props: DossierProps) => dossierMetadata("en", props);

export default function Page(props: DossierProps) {
  return <DossierPage lang="en" {...props} />;
}
