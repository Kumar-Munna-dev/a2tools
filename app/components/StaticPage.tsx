import Link from "next/link";
import { ChevronRight } from "lucide-react";
import JsonLd from "./JsonLd";
import { breadcrumbLd } from "@/app/utils/seo";

export default function StaticPage({
  eyebrow,
  title,
  intro,
  path,
  crumb,
  children,
  updated,
}: {
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  path: string;
  crumb: string;
  children: React.ReactNode;
  updated?: string;
}) {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: crumb, path }])} />
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-brand-50/70 to-transparent dark:border-slate-800 dark:from-brand-500/5">
        <div className="container-page py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500 dark:text-slate-400">
            <ol className="flex items-center gap-1.5">
              <li><Link href="/" className="hover:text-brand-600 dark:hover:text-brand-400">Home</Link></li>
              <li aria-hidden><ChevronRight className="h-3.5 w-3.5" /></li>
              <li aria-current="page" className="font-medium text-slate-700 dark:text-slate-200">{crumb}</li>
            </ol>
          </nav>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">{eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">{title}</h1>
          <div className="mt-4 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">{intro}</div>
          {updated && <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Last updated: {updated}</p>}
        </div>
      </section>
      <div className="container-page py-12 sm:py-16">{children}</div>
    </>
  );
}
