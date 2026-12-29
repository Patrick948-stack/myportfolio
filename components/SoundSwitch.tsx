"use client";
import { FaVolumeHigh, FaVolumeXmark } from "react-icons/fa6";
import { useLanguage } from "./LanguageProvider";
import { useSound } from "./SoundProvider";

export default function SoundSwitch() {
  const { t } = useLanguage();
  const { enabled, toggle } = useSound();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={t.menu.sound}
      data-cursor="link"
      onClick={toggle}
      className="h-8 w-14 rounded-full border border-white/15 bg-[#141414] p-[3px] transition-colors duration-200 hover:border-[#ff004f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff759f]"
    >
      <span
        className={`grid h-6 w-6 place-items-center rounded-full bg-white text-xs text-[#0a0b0d] transition-transform duration-200 ${enabled ? "translate-x-6" : ""}`}
      >
        {enabled ? <FaVolumeHigh aria-hidden /> : <FaVolumeXmark aria-hidden />}
      </span>
    </button>
  );
}
