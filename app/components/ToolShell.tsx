import Link from "next/link";
import { ChevronRight, ShieldCheck, Zap, BadgeCheck, ArrowRight, HelpCircle, ListChecks, Sparkles } from "lucide-react";
import { CATEGORIES, relatedTools, toolPath, type Tool } from "@/app/data/tools";
import { toolLd } from "@/app/utils/seo";
import JsonLd from "./JsonLd";

/**
 * Shared, server-rendered page frame for every tool:
 * breadcrumbs, H1 + intro, the interactive tool, how-to / features / FAQ,
 * related tools and all structured data. Tool components render only their UI.
 */
export default function ToolShell({ tool, children }: { tool: Tool; children: React.ReactNode }) {
  const cat = CATEGORIES[tool.category];
  const Icon = tool.icon;
  const related = relatedTools(tool, 6);

  return (
    <div className="pb-16">
      <JsonLd data={toolLd(tool)} />

      {/* ---------- Header ---------- */}
      <section className="border-b border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="container-page py-6 sm:py-8">
          <nav aria-label="Breadcrumb" className="mb-4 overflow-x-auto">
            <ol className="flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              <li><Link href="/" className="hover:text-brand-600 dark:hover:text-brand-400">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li><Link href="/tools/" className="hover:text-brand-600 dark:hover:text-brand-400">Tools</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li><Link href={cat.path} className="hover:text-brand-600 dark:hover:text-brand-400">{cat.name}</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li aria-current="page" className="font-medium text-slate-700 dark:text-slate-200">{tool.name}</li>
            </ol>
          </nav>

          <div className="flex items-start gap-4">
            <div className={`hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.accent} text-white shadow-lg sm:flex`}>
              <Icon className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl">
                {tool.name}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
                {tool.description}
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 sm:text-sm">
                <li className="flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" /> 100% free</li>
                <li className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" /> Private – runs in your browser</li>
                <li className="flex items-center gap-1.5"><Zap className="h-4 w-4 text-emerald-500" aria-hidden="true" /> No sign-up</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- The tool ---------- */}
      <section aria-label={tool.name} className="container-page mt-6 sm:mt-8">
        {children}
      </section>

      {/* ---------- SEO content + related ---------- */}
      <div className="container-page mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <article className="min-w-0 space-y-8 lg:col-span-2">
          <section className="card p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
              <ListChecks className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
              How to use the {tool.name}
            </h2>
            <ol className="mt-5 space-y-4">
              {tool.howTo.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white dark:bg-brand-500">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed text-slate-600 dark:text-slate-300">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="card p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
              <Sparkles className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
              Features
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {tool.features.map((f) => (
                <li key={f} className="flex gap-3 text-slate-600 dark:text-slate-300">
                  <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" aria-hidden="true" />
                  <span className="leading-relaxed">{f}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
              <HelpCircle className="h-5 w-5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
              Frequently asked questions
            </h2>
            <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-800">
              {tool.faqs.map((f, i) => (
                <details key={f.q} className="group py-4" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 marker:hidden dark:text-slate-100 [&::-webkit-details-marker]:hidden">
                    <h3 className="text-base">{f.q}</h3>
                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-90" aria-hidden="true" />
                  </summary>
                  <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        </article>

        <aside className="min-w-0 space-y-4" aria-label="Related tools">
          <div className="lg:sticky lg:top-24">
            <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Related tools</h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {related.map((t) => {
                const RIcon = t.icon;
                return (
                  <li key={t.slug}>
                    <Link
                      href={toolPath(t)}
                      className="card group flex items-center gap-3 p-3.5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:hover:border-brand-500/40"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                        <RIcon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-slate-900 group-hover:text-brand-600 dark:text-slate-100 dark:group-hover:text-brand-400">
                          {t.name}
                        </span>
                        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{t.short}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link href={cat.path} className="btn-soft mt-4 w-full">
              All {cat.name.toLowerCase()} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
