import { useId } from "react";

/** A2Tool brand mark: bracket + wrench in a white circle (inline SVG, crisp at any size, no extra request). */
export function LogoMark({ className = "h-10 w-10 drop-shadow-[0_1px_3px_rgba(15,23,42,0.18)]" }: { className?: string }) {
  // unique per instance: the logo appears in both header and footer
  const id = `a2-jaw-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <defs>
        <mask id={id}>
          <rect width="512" height="512" fill="#fff" />
          <rect x="-15" y="-60" width="30" height="62" rx="4" fill="#000" transform="translate(326 150) rotate(30)" />
          <circle cx="326" cy="150" r="15" fill="#000" />
          <circle cx="226" cy="308" r="9" fill="#000" />
        </mask>
      </defs>
      <circle cx="256" cy="256" r="248" fill="#fff" />
      <circle cx="256" cy="256" r="247" fill="none" stroke="#0f172a" strokeOpacity=".1" strokeWidth="6" />
      <path d="M246 150H214a28 28 0 0 0-28 28v156a28 28 0 0 0 28 28h38" fill="none" stroke="#0479C0" strokeWidth="30" strokeLinejoin="round" />
      <g mask={`url(#${id})`} fill="#0b0f19">
        <circle cx="326" cy="150" r="40" />
        <path d="M326 150L226 308" stroke="#0b0f19" strokeWidth="22" strokeLinecap="round" />
        <circle cx="226" cy="308" r="21" />
      </g>
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-xl">
        A2<span className="text-brand-600 dark:text-brand-400">Tool</span>
      </span>
    </span>
  );
}
