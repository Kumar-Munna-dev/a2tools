import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import Logo from "./Logo";
import { CATEGORIES, CATEGORY_ORDER, SITE, toolPath, toolsIn } from "../data/tools";

const COMPANY = [
  { label: "All Tools", href: "/tools/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
  { label: "Privacy Policy", href: "/privacy-policy/" },
  { label: "Terms of Service", href: "/terms/" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_3fr]">
          <div className="space-y-4">
            <Link href="/" aria-label="A2Tool home" className="inline-block">
              <Logo />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Free, fast and private online tools for images, text, calculations and developers. Everything runs in
              your browser — your files never leave your device.
            </p>
            <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" /> No uploads · No sign-up
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {CATEGORY_ORDER.map((key) => {
              const c = CATEGORIES[key];
              return (
                <nav key={key} aria-label={c.name}>
                  <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                    <Link href={c.path} className="hover:text-brand-600 dark:hover:text-brand-400">
                      {c.short === "Utility" ? "Utilities" : c.name}
                    </Link>
                  </h2>
                  <ul className="space-y-2">
                    {toolsIn(key)
                      .slice(0, 8)
                      .map((t) => (
                        <li key={t.slug}>
                          <Link
                            href={toolPath(t)}
                            className="text-sm text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
                          >
                            {t.name}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </nav>
              );
            })}
            <nav aria-label="Company">
              <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Company</h2>
              <ul className="space-y-2">
                {COMPANY.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
          <p>© {year} {SITE.name}. All rights reserved.</p>
          <p>Made with care for creators, students & developers.</p>
        </div>
      </div>
    </footer>
  );
}
