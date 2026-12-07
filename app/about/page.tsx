import Link from "next/link";
import { ArrowRight, ShieldCheck, Zap, Smartphone, HeartHandshake, Moon, Sparkles } from "lucide-react";
import StaticPage from "@/app/components/StaticPage";
import { CATEGORIES, CATEGORY_ORDER, SITE, TOOLS, toolsIn } from "@/app/data/tools";
import { pageMetadata } from "@/app/utils/seo";

export const metadata = pageMetadata({
  title: "About A2Tool – Free, Private Online Tools",
  description: `A2Tool is a collection of ${TOOLS.length}+ free online tools for images, text, calculations and developers. Everything runs in your browser — fast, private and with no sign-up.`,
  path: "/about",
});

const VALUES = [
  { icon: ShieldCheck, title: "Private by design", desc: "Files and text are processed on your device. Nothing is uploaded to our servers." },
  { icon: Zap, title: "Instant", desc: "No queues, no waiting for uploads, no sign-up walls. Open a tool and use it." },
  { icon: Smartphone, title: "Works everywhere", desc: "Responsive on phones, tablets and desktops, in light or dark mode." },
  { icon: HeartHandshake, title: "Free forever", desc: "Every tool is free with no watermarks, limits or hidden paywalls." },
  { icon: Moon, title: "Easy on the eyes", desc: "A clean interface with a proper dark mode and keyboard shortcuts." },
  { icon: Sparkles, title: "Always improving", desc: "We add features and new tools based on what people ask for." },
];

export default function AboutPage() {
  return (
    <StaticPage
      eyebrow="About us"
      crumb="About"
      path="/about"
      title="Simple, private tools for everyday tasks"
      intro={<p>{SITE.name} brings {TOOLS.length}+ useful tools together in one fast, clean place — from compressing photos and generating QR codes to calculating EMI and formatting JSON.</p>}
    >
      <section aria-labelledby="values" className="space-y-8">
        <h2 id="values" className="section-title">What we believe in</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="card p-6">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400"><v.icon className="h-5 w-5" /></span>
              <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{v.title}</h3>
              <p className="mt-1 text-slate-600 dark:text-slate-400">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="whats-inside" className="mt-16 space-y-8">
        <h2 id="whats-inside" className="section-title">What&apos;s inside</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_ORDER.map((k) => {
            const c = CATEGORIES[k];
            return (
              <Link key={k} href={c.path} className="card group p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
                <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white ${c.accent}`}><c.icon className="h-5 w-5" /></span>
                <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{c.name}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{toolsIn(k).length} tools · {c.short}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-400">Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-16 rounded-3xl bg-gradient-to-br from-brand-600 to-violet-600 p-8 text-white sm:p-12">
        <h2 className="text-2xl font-bold sm:text-3xl">Missing a tool you need?</h2>
        <p className="mt-2 max-w-xl text-brand-100">Tell us what would make your work easier. Many of our tools started as a user request.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/tools/" className="btn-lg rounded-xl bg-white font-semibold text-brand-700 hover:bg-brand-50">Browse all tools <ArrowRight className="h-4 w-4" /></Link>
          <Link href="/contact/" className="btn-lg rounded-xl border border-white/40 font-semibold text-white hover:bg-white/10">Suggest a tool</Link>
        </div>
      </section>
    </StaticPage>
  );
}
