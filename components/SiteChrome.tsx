import Navbar from "@/components/Navbar";
import CustomCursor from "@/components/CustomCursor";
import CommandPalette from "@/components/CommandPalette";

/** What surrounds every public page. The admin has its own layout, without this. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="page-light" />
      <Navbar />
      {children}
      <CustomCursor />
      <CommandPalette />
    </>
  );
}
