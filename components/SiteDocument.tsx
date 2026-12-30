import type { Metadata } from "next";
import { Newsreader } from "next/font/google";
import "@/app/globals.css";
import { SoundProvider } from "@/components/SoundProvider";
import SiteChrome from "@/components/SiteChrome";
import { LanguageProvider } from "@/components/LanguageProvider";
import { dictionaries } from "@/dictionaries";
import { FRENCH_IS_ON, type Lang } from "@/lib/language";
import { INTRO } from "@/lib/intro-config";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
});

/** What every public page starts from. Pages add their own title and addresses. */
export function siteMetadata(lang: Lang): Metadata {
  return {
    metadataBase: new URL("https://myportfolio-phi-six-16.vercel.app"),
    ...dictionaries[lang].site,
    // Until the French is approved, search engines shouldn't list it.
    ...(lang === "fr" && !FRENCH_IS_ON && { robots: { index: false } }),
  };
}

// Runs before the first paint: play the loading intro once per session, only on a
// direct visit to the landing page, and never for people who prefer less motion.
// Adding ?intro to the address replays it. Until React takes over, the count
// follows how many of the page's own scripts have arrived.
const introScript = `try{(function(){
var d=document.documentElement,w=${INTRO.loading.weights.code};
if(!/^\\/(fr\\/?)?$/.test(location.pathname)||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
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

/**
 * The whole document. English, French, and the admin each have a root layout
 * that uses it, which is how <html lang> can differ without any redirects.
 */
export default function SiteDocument({ lang, chrome = true, children }: { lang: Lang; chrome?: boolean; children: React.ReactNode }) {
  return (
    <html
      lang={lang}
      className={`${newsreader.variable} h-full scroll-pt-16 side:scroll-pt-8`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-[#0a0b0d] text-white antialiased font-sans">
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        {/* Without JavaScript, show fade-ins and closed Experience panels. */}
        <noscript>
          <style>{`[style*="opacity:0"],.reveal{opacity:1!important;transform:none!important}[data-experience-panel]{display:block!important;position:static!important;width:auto!important;visibility:visible!important;opacity:1!important;clip-path:none!important}`}</style>
        </noscript>
        {chrome ? (
          <LanguageProvider lang={lang}>
            <SoundProvider>
              <SiteChrome>{children}</SiteChrome>
            </SoundProvider>
          </LanguageProvider>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
