import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Home, Search } from "lucide-react";
import { TOOLS, toolPath } from "@/app/data/tools";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist. Browse A2Tool's free online tools instead.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const popular = TOOLS.filter((t) => t.popular).slice(0, 6);
  return (
    <section className="container-page flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <p className="bg-gradient-to-br from-brand-600 to-violet-600 bg-clip-text text-7xl font-extrabold text-transparent sm:text-9xl">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">This page doesn&apos;t exist</h1>
      <p className="mt-2 max-w-md text-slate-600 dark:text-slate-400">The link may be broken or the page may have moved. Try one of these instead:</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary btn-lg"><Home className="h-4 w-4" /> Home</Link>
        <Link href="/tools/" className="btn-secondary btn-lg"><Search className="h-4 w-4" /> All tools</Link>
      </div>
      {popular.length > 0 && (
        <ul className="mt-10 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
          {popular.map((t) => (
            <li key={t.slug}>
              <Link href={toolPath(t)} className="card flex items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-slate-800 transition hover:border-brand-300 dark:text-slate-200">
                {t.name} <ArrowRight className="h-4 w-4 text-brand-500" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
