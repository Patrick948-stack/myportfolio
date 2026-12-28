// The P and M share one line weight; the M is always the accent color.
export default function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ""}`}>
      <svg viewBox="0 0 46 40" fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" className="h-9 w-auto sm:h-10" aria-hidden>
        <path d="M4 36V4h8a8.5 8.5 0 0 1 0 17H4" stroke="#fff" />
        <path d="M22 36V13l10 13 10-13v23" stroke="#ff004f" />
      </svg>
      <span className="text-lg font-medium leading-none tracking-tight text-white sm:text-xl">Patrick Mulikuza</span>
    </span>
  );
}
