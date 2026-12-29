import TrackPage, { trackMetadata, type TrackProps } from "@/views/TrackPage";

// Reads the live database, which a build has no access to.
export const dynamic = "force-dynamic";
export const generateMetadata = (props: TrackProps) => trackMetadata("fr", props);

export default function Page(props: TrackProps) {
  return <TrackPage lang="fr" {...props} />;
}
