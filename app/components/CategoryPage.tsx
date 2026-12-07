import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ToolCard from "./ToolCard";
import JsonLd from "./JsonLd";
import { CATEGORIES, CATEGORY_ORDER, type CategoryKey, toolsIn } from "../data/tools";
import { breadcrumbLd, itemListLd } from "../utils/seo";

/** Server-rendered landing page for one tool category. */
export default function CategoryPage({ category }: { category: CategoryKey }) {
  const c = CATEGORIES[category];
  const Icon = c.icon;
  const list = toolsIn(category);
  const others = CATEGORY_ORDER.filter((k) => k !== category).map((k) => CATEGORIES[k]);

  return (
    <>
      <JsonLd
        data={[
          itemListLd(c.name, list),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: c.name, path: c.path },
          ]),
        ]}
      />
      <section className="relative overflow-hidden border-b border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-900/40">
        <div aria-hidden="true" className={`absolute -top-32 right-0 h-80 w-80 rounded-full bg-gradient-to-br ${c.accent} opacity-15 blur-3xl`} />
        <div className="container-page relative py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <li><Link href="/" className="hover:text-brand-600 dark:hover:text-brand-400">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li><Link href="/tools/" className="hover:text-brand-600 dark:hover:text-brand-400">Tools</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li aria-current="page" className="font-medium text-slate-700 dark:text-slate-200">{c.name}</li>
            </ol>
          </nav>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${c.accent} text-white shadow-xl`}>
              <Icon className="h-8 w-8" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                Free online {c.name.toLowerCase()}
              </h1>
              <p className="mt-3 max-w-2xl text-lg text-slate-600 dark:text-slate-400">{c.intro}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12" aria-label={`${c.name} list`}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((t) => (
            <li key={t.slug}>
              <ToolCard tool={t} headingLevel={2} />
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page pb-16" aria-labelledby="more-cats">
        <h2 id="more-cats" className="text-xl font-bold text-slate-900 dark:text-white">More categories</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {others.map((o) => {
            const OIcon = o.icon;
            return (
              <Link key={o.key} href={o.path} className="card group flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${o.accent} text-white`}>
                  <OIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-semibold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">{o.name}</span>
                <ChevronRight className="ml-auto h-4 w-4 text-slate-400" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
