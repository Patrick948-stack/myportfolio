"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { FaBars, FaXmark } from "react-icons/fa6";
import { FRENCH_IS_ON } from "@/lib/language";
import { menuFor, type MenuItem } from "@/lib/menu";
import LanguageSwitch from "./LanguageSwitch";
import { useLanguage } from "./LanguageProvider";
import { LogoMark } from "./Logo";
import SoundSwitch from "./SoundSwitch";
import { useSound } from "./SoundProvider";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff759f]";
const number = (i: number) => String(i).padStart(2, "0");

/** The last section whose top has passed this share of the screen is the current one. */
const READING_LINE = 0.45;

/** Which menu section you are in. Sections that aren't in the menu count as the one above. */
function useCurrentSection(items: MenuItem[], active: boolean) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    function check() {
      frame = 0;
      const tops = items.map(({ section }) => (section ? document.getElementById(section)?.getBoundingClientRect().top : undefined));
      const { scrollHeight } = document.documentElement;
      const atEnd = scrollHeight > window.innerHeight && window.scrollY + window.innerHeight >= scrollHeight - 2;
      // The last section can be too short to ever reach the line.
      const passed = tops.map((top) => top !== undefined && (atEnd || top <= window.innerHeight * READING_LINE));
      // On a tall screen the second section can start above the line.
      setCurrent(window.scrollY < 2 && !atEnd ? 0 : Math.max(0, passed.lastIndexOf(true)));
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(check);
    };
    schedule();
    // Images and demos can change the page's height without any scrolling.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items, active]);

  return current;
}

/** A hash on this page is a plain link, so the browser does the scrolling. */
function MenuLink({ item, ...props }: { item: MenuItem } & Omit<React.ComponentProps<"a">, "href">) {
  return item.href.startsWith("#") ? <a href={item.href} {...props} /> : <Link href={item.href} {...props} />;
}

export default function Navbar() {
  const pathname = usePathname();
  // Changes only with the page, so the scroll listener isn't set up again and again.
  const [menu, setMenu] = useState(() => ({ pathname, ...menuFor(pathname) }));
  if (menu.pathname !== pathname) setMenu({ pathname, ...menuFor(pathname) });
  const { items } = menu;
  const scrolledTo = useCurrentSection(items, menu.current === null);
  const current = menu.current ?? scrolledTo;

  const { t, to } = useLanguage();
  const { hover, click } = useSound();
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => setScrolled(latest > 20));

  // A native dialog keeps focus inside, closes with Escape, and gives focus back.
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => dialogRef.current?.close();
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 960px) and (min-height: 560px) and (hover: hover)");
    const closeIfWide = () => wide.matches && dialogRef.current?.close();
    wide.addEventListener("change", closeIfWide);
    return () => wide.removeEventListener("change", closeIfWide);
  }, []);

  const marked = (i: number) => (i !== current ? undefined : items[i].section && menu.current === null ? "location" : "page");

  return (
    <header className="intro-nav relative z-50">
      <div
        aria-hidden
        className={`fixed inset-x-0 top-0 h-16 border-b transition-colors duration-300 side:hidden ${
          scrolled ? "border-white/10 bg-[#0a0b0d]/85 backdrop-blur-md" : "border-transparent"
        }`}
      />
      <Link
        href={to("/")}
        aria-label={t.menu.logo}
        data-cursor="link"
        onMouseEnter={hover}
        onClick={click}
        className={`fixed left-[6%] top-2.5 rounded side:left-6 side:top-6 ${focusRing}`}
      >
        <LogoMark className="h-11 w-auto" />
      </Link>

      <div className="fixed right-[6%] top-3 flex items-center gap-3 side:right-6 side:top-6">
        {FRENCH_IS_ON && <LanguageSwitch section={menu.current === null && current > 0 ? items[current].section : undefined} />}
        <SoundSwitch />
        <button
          type="button"
          aria-label={t.menu.open}
          aria-haspopup="dialog"
          aria-expanded={open}
          data-cursor="link"
          onClick={() => {
            click();
            dialogRef.current?.showModal();
            setOpen(true);
          }}
          className={`-mr-2 grid h-10 w-10 place-items-center rounded-full text-2xl text-white side:hidden ${focusRing}`}
        >
          <FaBars aria-hidden />
        </button>
      </div>

      {/* Only the links catch the mouse, until one of them is pointed at. */}
      <nav
        aria-label={t.menu.main}
        className="group pointer-events-none fixed left-6 top-1/2 hidden -translate-y-1/2 hover:pointer-events-auto side:block"
      >
        <span
          aria-hidden
          className="absolute -inset-3 -right-1 rounded-2xl border border-white/10 bg-[#141414] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-has-focus-visible:opacity-100"
        />
        <ul className="relative">
          {items.map((item, i) => (
            <li key={item.href} className={item.id === "writing" && items.length > 4 ? "mt-3" : ""}>
              <MenuLink
                item={item}
                aria-current={marked(i)}
                data-cursor="link"
                onMouseEnter={hover}
                onClick={click}
                className={`group/item pointer-events-auto flex h-9 w-fit items-center rounded text-sm tabular-nums ${focusRing} ${
                  i === current ? "text-[#ff004f]" : "text-[#ababab] hover:text-white focus-visible:text-white"
                }`}
              >
                <span
                  aria-hidden
                  className={`mr-2 h-px bg-current transition-[width] duration-200 ${
                    i === current ? "w-8" : "w-4 group-hover/item:w-6 group-focus-visible/item:w-6"
                  }`}
                />
                <span aria-hidden>{number(i)}</span>
                <span className="w-0 overflow-hidden whitespace-nowrap text-base opacity-0 transition-[width,opacity] duration-200 group-hover:w-44 group-hover:opacity-100 group-has-focus-visible:w-44 group-has-focus-visible:opacity-100">
                  <span className={`pl-3 ${i === current ? "text-white" : ""}`}>{item.label}</span>
                </span>
              </MenuLink>
            </li>
          ))}
        </ul>
      </nav>

      <dialog
        ref={dialogRef}
        aria-label={t.menu.label}
        onClose={() => setOpen(false)}
        className="menu-panel fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-[#0a0b0d] px-[6%] pb-8 text-white"
      >
        <div className="flex h-16 items-center justify-end">
          <button
            type="button"
            aria-label={t.menu.close}
            data-cursor="link"
            onClick={() => {
              click();
              close();
            }}
            className={`-mr-2 grid h-10 w-10 place-items-center rounded-full text-2xl ${focusRing}`}
          >
            <FaXmark aria-hidden />
          </button>
        </div>
        <nav aria-label={t.menu.main}>
          <ul>
            {items.map((item, i) => (
              <li key={item.href} className={item.id === "writing" && items.length > 4 ? "mt-3 border-t border-white/10 pt-3" : ""}>
                <MenuLink
                  item={item}
                  aria-current={marked(i)}
                  data-cursor="link"
                  onClick={() => {
                    click();
                    close();
                  }}
                  className={`flex items-baseline gap-4 rounded py-2 text-3xl font-medium ${focusRing} ${i === current ? "text-[#ff004f]" : "text-white"}`}
                >
                  <span aria-hidden className={`w-7 shrink-0 text-base tabular-nums ${i === current ? "" : "text-[#ababab]"}`}>
                    {number(i)}
                  </span>
                  {item.label}
                </MenuLink>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </header>
  );
}
