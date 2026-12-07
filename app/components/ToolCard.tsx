import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES, toolPath, type Tool } from "../data/tools";

export default function ToolCard({ tool, headingLevel = 3 }: { tool: Tool; headingLevel?: 2 | 3 }) {
  const Icon = tool.icon;
  const cat = CATEGORIES[tool.category];
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link
      href={toolPath(tool)}
      className="card group relative flex h-full flex-col p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-600/5 dark:hover:border-brand-500/40 dark:hover:shadow-black/40"
    >
      <div className="mb-4 flex items-start justify-between">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${cat.accent} text-white shadow-md transition-transform duration-300 group-hover:scale-110`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <ArrowUpRight className="h-5 w-5 text-slate-300 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-500 dark:text-slate-600" aria-hidden="true" />
      </div>
      <H className="font-bold text-slate-900 transition-colors group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
        {tool.name}
      </H>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{tool.short}</p>
      {tool.isNew ? (
        <span className="absolute right-12 top-5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          New
        </span>
      ) : tool.popular && (
        <span className="absolute right-12 top-5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          Popular
        </span>
      )}
    </Link>
  );
}
