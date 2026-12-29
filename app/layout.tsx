import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import "./globals.css";
import { SoundProvider } from "@/components/SoundProvider";
import SiteChrome from "@/components/SiteChrome";
import { INTRO } from "@/lib/intro-config";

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

// Runs before the first paint: play the loading intro once per session, only on a
// direct visit to the landing page, and never for people who prefer less motion.
// Adding ?intro to the address replays it. Until React takes over, the count
// follows how many of the page's own scripts have arrived.
const introScript = `try{(function(){
var d=document.documentElement,w=${INTRO.loading.weights.code};
if(location.pathname!=="/"||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var again=/[?&]intro\\b/.test(location.search);
if(!again&&sessionStorage.getItem("intro"))return;
sessionStorage.setItem("intro","1");
d.dataset.intro="play";
var s=window.__intro={at:performance.now(),shown:0};
var t=setInterval(function(){
if(d.dataset.intro!=="play")return clearInterval(t);
var all=[].filter.call(document.scripts,function(x){return x.src}),got=all.filter(function(x){return performance.getEntriesByName(x.src).length});
if(all.length)s.shown=Math.max(s.shown,Math.min(s.shown+.04,w*got.length/all.length));
var p=document.querySelector("[data-intro-percent]"),o=document.querySelector("[data-intro-outline]");
if(p)p.textContent=Math.floor(s.shown*100)+"%";
if(o)o.style.strokeDashoffset=1-s.shown;
},50)})()}catch(e){}`;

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
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        {/* Without JavaScript, show fade-ins and closed Experience panels. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}[data-experience-panel]{display:block!important;position:static!important;width:auto!important;visibility:visible!important;opacity:1!important;clip-path:none!important}`}</style>
        </noscript>
        <SoundProvider>
          <SiteChrome>{children}</SiteChrome>
        </SoundProvider>
      </body>
    </html>
  );
}
