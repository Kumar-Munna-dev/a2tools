"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X, SearchX } from "lucide-react";
import ToolCard from "./ToolCard";
import { CATEGORIES, CATEGORY_ORDER, TOOLS, type CategoryKey } from "../data/tools";

/** Searchable, filterable tool grid used on the home page and /tools. */
export default function ToolExplorer({ autoFocus = false, syncUrl = false }: { autoFocus?: boolean; syncUrl?: boolean }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategoryKey | "all">("all");

  useEffect(() => {
    if (!syncUrl) return;
    const s = new URLSearchParams(window.location.search).get("search");
    if (s) setQuery(s);
  }, [syncUrl]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter(
      (t) =>
        (cat === "all" || t.category === cat) &&
        (!q || [t.name, t.short, ...t.keywords].some((s) => s.toLowerCase().includes(q)))
    );
  }, [query, cat]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: TOOLS.length };
    CATEGORY_ORDER.forEach((k) => (c[k] = TOOLS.filter((t) => t.category === k).length));
    return c;
  }, []);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filter by category">
          {(["all", ...CATEGORY_ORDER] as const).map((k) => {
            const active = cat === k;
            const label = k === "all" ? "All tools" : CATEGORIES[k].short === "Utility" ? "Utilities" : CATEGORIES[k].name;
            return (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCat(k)}
                className={`chip shrink-0 rounded-full px-4 py-2 ${active ? "chip-active" : ""}`}
              >
                {label}
                <span className={`rounded-full px-1.5 text-xs ${active ? "bg-white/20" : "bg-slate-100 dark:bg-slate-800"}`}>
                  {counts[k]}
                </span>
              </button>
            );
          })}
        </div>
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            autoFocus={autoFocus}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools…"
            aria-label="Filter tools"
            className="input rounded-full pl-10 pr-10"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {filtered.length > 0 ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((t) => (
            <li key={t.slug} className="animate-fade-up">
              <ToolCard tool={t} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="card mt-8 flex flex-col items-center px-6 py-16 text-center">
          <SearchX className="h-12 w-12 text-slate-300 dark:text-slate-600" aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">No tools found</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Nothing matches “{query}”. Try another word.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCat("all");
            }}
            className="btn-soft mt-6"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
