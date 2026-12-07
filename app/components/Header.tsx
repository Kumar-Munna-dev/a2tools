"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, Search, ChevronDown, ArrowRight, CornerDownLeft } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import Logo from "./Logo";
import { CATEGORIES, CATEGORY_ORDER, TOOLS, toolPath, toolsIn } from "../data/tools";

const NAV = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
];

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return TOOLS.filter((t) => t.popular).slice(0, 8);
    return TOOLS.filter((t) =>
      [t.name, t.short, ...t.keywords].some((x) => x.toLowerCase().includes(s))
    ).slice(0, 10);
  }, [q]);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 10);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => setActive(0), [q]);

  if (!open) return null;

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-slate-950/50 p-4 pt-[10vh] backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search tools"
        className="w-full max-w-xl animate-pop overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-800">
          <Search className="h-5 w-5 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, results.length - 1));
              }
              if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              }
              if (e.key === "Enter" && results[active]) go(toolPath(results[active]));
            }}
            placeholder="Search 40+ tools…"
            aria-label="Search tools"
            className="h-14 w-full bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <kbd className="hidden rounded-md border border-slate-200 px-1.5 py-0.5 text-xs text-slate-500 dark:border-slate-700 sm:block">Esc</kbd>
        </div>
        <ul className="max-h-[60vh] overflow-y-auto p-2" role="listbox">
          {!q && <li className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Popular</li>}
          {results.map((t, i) => {
            const Icon = t.icon;
            return (
              <li key={t.slug} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(toolPath(t))}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${
                    i === active ? "bg-brand-50 dark:bg-brand-500/10" : ""
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-brand-600 dark:bg-slate-800 dark:text-brand-400">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{t.name}</span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{t.short}</span>
                  </span>
                  {i === active && <CornerDownLeft className="h-4 w-4 text-slate-400" />}
                </button>
              </li>
            );
          })}
          {results.length === 0 && (
            <li className="px-3 py-10 text-center text-sm text-slate-500">No tools match “{q}”.</li>
          )}
        </ul>
      </div>
    </div>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const toolsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setToolsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!toolsOpen) return;
    const close = (e: MouseEvent) => !toolsRef.current?.contains(e.target as Node) && setToolsOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [toolsOpen]);

  const isActive = (href: string) => {
    const h = href.replace(/\/$/, "");
    return href === "/" ? pathname === "/" : pathname === h || pathname.startsWith(`${h}/`);
  };
  const linkCls = (active: boolean) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      active
        ? "text-brand-600 dark:text-brand-400"
        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
    }`;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl transition-all ${
          scrolled
            ? "border-slate-200 bg-white/85 shadow-sm dark:border-slate-800 dark:bg-slate-950/85"
            : "border-transparent bg-white/70 dark:bg-slate-950/70"
        }`}
      >
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label="A2Tool home">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            <Link href="/" className={linkCls(isActive("/"))}>Home</Link>

            <div className="relative" ref={toolsRef}>
              <button
                type="button"
                onClick={() => setToolsOpen((o) => !o)}
                aria-expanded={toolsOpen}
                aria-haspopup="true"
                className={`${linkCls(pathname.startsWith("/tools"))} flex items-center gap-1`}
              >
                Tools <ChevronDown className={`h-4 w-4 transition-transform ${toolsOpen ? "rotate-180" : ""}`} />
              </button>
              {toolsOpen && (
                <div className="absolute left-1/2 top-full mt-3 w-[min(92vw,860px)] -translate-x-1/2 animate-pop rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="grid grid-cols-4 gap-5">
                    {CATEGORY_ORDER.map((key) => {
                      const c = CATEGORIES[key];
                      const CIcon = c.icon;
                      return (
                        <div key={key}>
                          <Link href={c.path} className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400">
                            <span className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${c.accent} text-white`}>
                              <CIcon className="h-4 w-4" />
                            </span>
                            {c.short === "Utility" ? "Utilities" : c.name}
                          </Link>
                          <ul className="space-y-0.5">
                            {toolsIn(key).map((t) => (
                              <li key={t.slug}>
                                <Link
                                  href={toolPath(t)}
                                  className="block truncate rounded-md px-2 py-1 text-[13px] text-slate-600 hover:bg-slate-100 hover:text-brand-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-brand-300"
                                >
                                  {t.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{TOOLS.length} free tools · runs 100% in your browser</span>
                    <Link href="/tools/" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:gap-2 dark:text-brand-400">
                      Browse all tools <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {NAV.slice(1).map((item) => (
              <Link key={item.href} href={item.href} className={linkCls(isActive(item.href))}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search tools"
              className="hidden h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white/60 pl-3 pr-2 text-sm text-slate-500 transition hover:border-slate-300 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-slate-600 lg:flex"
            >
              <Search className="h-4 w-4" />
              <span className="w-28 text-left">Search tools…</span>
              <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 text-[11px] font-medium dark:border-slate-700 dark:bg-slate-800">Ctrl K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search tools"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            >
              <Search className="h-5 w-5" />
            </button>
            <div className="hidden md:block">
              <ThemeToggle />
            </div>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div
            id="mobile-menu"
            className="max-h-[calc(100dvh-4rem)] animate-pop overflow-y-auto border-t border-slate-200 bg-white px-4 pb-6 pt-4 shadow-xl dark:border-slate-800 dark:bg-slate-950 md:hidden"
          >
            <nav aria-label="Mobile" className="space-y-1">
              {[NAV[0], { label: "All Tools", href: "/tools/" }, ...NAV.slice(1)].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-xl px-3 py-2.5 text-base font-semibold ${
                    isActive(item.href) && (item.href !== "/tools/" || pathname === "/tools" || pathname === "/tools/")
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                      : "text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {CATEGORY_ORDER.map((key) => {
                const c = CATEGORIES[key];
                const CIcon = c.icon;
                return (
                  <Link key={key} href={c.path} className="card-muted flex items-center gap-2 p-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${c.accent} text-white`}>
                      <CIcon className="h-4 w-4" />
                    </span>
                    {c.short}
                  </Link>
                );
              })}
            </div>
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Theme</p>
              <ThemeToggle inline />
            </div>
          </div>
        )}
      </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
