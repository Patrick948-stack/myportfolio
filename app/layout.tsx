import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import "./globals.css";
import { SoundProvider } from "@/components/SoundProvider";
import SiteChrome from "@/components/SiteChrome";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://myportfolio-phi-six-16.vercel.app"),
  title: "Patrick Mulikuza — Mechanical & Software Engineering",
  description:
    "Mechanical engineering student at Lehigh University. Explore Patrick Mulikuza’s projects in robotics, mechanical design, instrumentation, and software.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} h-full scroll-pt-20`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-[#0a0b0d] text-white antialiased font-sans">
        {/* Fade-ins start invisible, so without JavaScript they need showing. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <SoundProvider>
          <SiteChrome>{children}</SiteChrome>
        </SoundProvider>
      </body>
    </html>
  );
}
