import Link from "next/link";
import {
  ArrowRight, Search, ShieldCheck, Zap, Gift, Smartphone, MoonStar, Download, MousePointerClick, Settings2, ChevronRight,
} from "lucide-react";
import JsonLd from "./components/JsonLd";
import ToolCard from "./components/ToolCard";
import ToolExplorer from "./components/ToolExplorer";
import { CATEGORIES, CATEGORY_ORDER, SITE, TOOLS, toolPath, toolsIn } from "./data/tools";
import { itemListLd, organizationLd, pageMetadata, websiteLd } from "./utils/seo";

export const metadata = pageMetadata({
  title: "A2Tool – Free Online Tools for Images, Text & Calculators",
  description: SITE.description,
  path: "/",
  absoluteTitle: true,
  keywords: [
    "free online tools", "online tools", "image compressor", "image resizer", "qr code generator", "json formatter",
    "word counter", "emi calculator", "gst calculator", "password generator", "unit converter", "browser tools",
  ],
});

const HOME_FAQS = [
  { q: "Are A2Tool's tools really free?", a: "Yes. Every tool on A2Tool is completely free to use with no sign-up, no watermarks and no usage limits." },
  { q: "Are my files uploaded to a server?", a: "No. Image, text, file and calculator tools run entirely inside your web browser, so your files and data never leave your device." },
  { q: "Do the tools work on mobile phones?", a: "Yes. Every tool is responsive and works on Android, iPhone, tablets and desktops in any modern browser." },
  { q: "Do I need to install anything?", a: "No installation is needed. Open a tool and start using it immediately. You can also add A2Tool to your home screen as an app." },
  { q: "Can I request a new tool?", a: "Absolutely — send us your idea from the Contact page and we will consider adding it." },
];

const WHY = [
  { icon: ShieldCheck, title: "Private by design", text: "Files are processed locally in your browser. Nothing is uploaded or stored." },
  { icon: Zap, title: "Instant results", text: "No queues, no waiting for servers — results appear as you type or drop a file." },
  { icon: Gift, title: "Free forever", text: "No accounts, no paywalls, no watermarks and no daily limits." },
  { icon: Smartphone, title: "Works everywhere", text: "Fully responsive on phones, tablets and desktops in every modern browser." },
  { icon: MoonStar, title: "Light & dark mode", text: "Easy on the eyes day and night, and follows your system theme automatically." },
  { icon: Download, title: "Install as an app", text: "Add A2Tool to your home screen for one-tap access to every tool." },
];

const STEPS = [
  { icon: MousePointerClick, title: "Pick a tool", text: "Search or browse 40+ tools organised by category." },
  { icon: Settings2, title: "Add your input", text: "Drop a file, paste text or enter values and adjust the options." },
  { icon: Download, title: "Get the result", text: "Copy or download the output instantly — that's it." },
];

export default function HomePage() {
  const popular = TOOLS.filter((t) => t.popular).slice(0, 8);
  const heroTools = popular.slice(0, 6);

  return (
    <>
      <JsonLd
        data={[
          organizationLd(),
          websiteLd(),
          itemListLd("Free online tools", TOOLS),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: HOME_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]}
      />

      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(148_163_184/0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgb(148_163_184/0.12)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_60%,transparent_100%)]" />
          <div className="absolute -top-40 left-1/2 h-[480px] w-[880px] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-400/30 via-violet-400/25 to-sky-400/25 blur-3xl dark:from-brand-600/25 dark:via-violet-600/20 dark:to-sky-600/15" />
        </div>

        <div className="container-page grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div className="animate-rise text-center lg:text-left">
            <p className="badge gap-2 px-3 py-1 text-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              {TOOLS.length} free tools · No sign-up
            </p>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Free online tools that{" "}
              <span className="bg-gradient-to-r from-brand-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent dark:from-brand-400 dark:via-violet-400 dark:to-fuchsia-400">
                run in your browser
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300 lg:mx-0">
              Compress and resize images, format JSON, generate QR codes and passwords, count words and calculate EMI or
              GST — fast, private and 100% free.
            </p>

            <form action="/tools/" method="get" role="search" className="mx-auto mt-8 flex max-w-xl gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-200/50 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/30 lg:mx-0">
              <label htmlFor="hero-search" className="sr-only">Search tools</label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  id="hero-search"
                  name="search"
                  type="search"
                  placeholder="Try “compress image” or “json”"
                  className="h-12 w-full rounded-xl bg-transparent pl-11 pr-3 text-base text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                />
              </div>
              <button type="submit" className="btn-primary h-12 px-5 sm:px-6">
                Search
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm lg:justify-start">
              <span className="text-slate-500 dark:text-slate-400">Popular:</span>
              {popular.slice(0, 4).map((t) => (
                <Link
                  key={t.slug}
                  href={toolPath(t)}
                  className="rounded-full border border-slate-200 bg-white/70 px-3 py-1 font-medium text-slate-700 transition hover:border-brand-300 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-brand-500/50 dark:hover:text-brand-300"
                >
                  {t.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Hero visual: floating tool tiles */}
          <div className="relative hidden lg:block" aria-hidden="true">
            <div className="grid grid-cols-2 gap-4">
              {heroTools.map((t, i) => {
                const Icon = t.icon;
                const c = CATEGORIES[t.category];
                return (
                  <div
                    key={t.slug}
                    className={`card flex items-center gap-3 p-4 shadow-xl shadow-slate-200/60 dark:shadow-black/30 ${i % 2 ? "translate-y-8" : ""} animate-float`}
                    style={{ animationDelay: `${i * 0.6}s` }}
                  >
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${c.accent} text-white`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold leading-snug text-slate-900 dark:text-white">{t.name}</span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">{c.name}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="container-page pb-12">
          <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-white/70 p-6 backdrop-blur dark:border-slate-800 dark:bg-slate-900/60 sm:grid-cols-4">
            {[
              [`${TOOLS.length}+`, "Free tools"],
              ["0", "Files uploaded"],
              ["100%", "Free, no limits"],
              ["4", "Categories"],
            ].map(([v, l]) => (
              <div key={l} className="text-center">
                <dt className="sr-only">{l}</dt>
                <dd className="text-3xl font-extrabold text-slate-900 dark:text-white">{v}</dd>
                <dd className="mt-1 text-sm text-slate-500 dark:text-slate-400">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ============================== POPULAR ============================== */}
      <section className="container-page py-16 sm:py-20" aria-labelledby="popular-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="popular-heading" className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Most popular tools
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">The tools people use every day.</p>
          </div>
          <Link href="/tools/" className="btn-secondary">
            View all tools <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((t) => (
            <li key={t.slug}>
              <ToolCard tool={t} />
            </li>
          ))}
        </ul>
      </section>

      {/* ============================== CATEGORIES ============================== */}
      <section className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40 sm:py-20" aria-labelledby="cat-heading">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="cat-heading" className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Browse by category
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">Everything you need, neatly organised.</p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {CATEGORY_ORDER.map((key) => {
              const c = CATEGORIES[key];
              const Icon = c.icon;
              const list = toolsIn(key);
              return (
                <div key={key} className="card group relative overflow-hidden p-6 transition hover:shadow-xl dark:hover:shadow-black/30">
                  <div className={`absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br ${c.accent} opacity-10 blur-2xl transition group-hover:opacity-20`} aria-hidden="true" />
                  <div className="flex items-center gap-4">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${c.accent} text-white shadow-lg`}>
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        <Link href={c.path} className="after:absolute after:inset-0">{c.name}</Link>
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{list.length} tools</p>
                    </div>
                    <ArrowRight className="ml-auto h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-brand-500 dark:text-slate-600" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{c.intro}</p>
                  <ul className="relative z-10 mt-5 flex flex-wrap gap-2">
                    {list.slice(0, 6).map((t) => (
                      <li key={t.slug}>
                        <Link
                          href={toolPath(t)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-brand-500/10 dark:hover:text-brand-300"
                        >
                          {t.name} <ChevronRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================== WHY ============================== */}
      <section className="container-page py-16 sm:py-20" aria-labelledby="why-heading">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="why-heading" className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Why people choose A2Tool
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">Professional-grade tools without the friction.</p>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map(({ icon: Icon, title, text }) => (
            <li key={title} className="card p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
            </li>
          ))}
        </ul>

        <ol className="mt-16 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative flex gap-4 rounded-2xl p-2">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 text-white shadow-lg shadow-brand-600/25">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">Step {i + 1}</p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ============================== ALL TOOLS ============================== */}
      <section className="border-t border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40 sm:py-20" aria-labelledby="all-heading">
        <div className="container-page">
          <h2 id="all-heading" className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            All tools
          </h2>
          <p className="mb-8 mt-2 text-slate-600 dark:text-slate-400">Filter by category or search by name.</p>
          <ToolExplorer />
        </div>
      </section>

      {/* ============================== FAQ ============================== */}
      <section className="container-page py-16 sm:py-20" aria-labelledby="faq-heading">
        <div className="mx-auto max-w-3xl">
          <h2 id="faq-heading" className="text-center text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Frequently asked questions
          </h2>
          <div className="card mt-10 divide-y divide-slate-200 px-6 dark:divide-slate-800">
            {HOME_FAQS.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
                  <h3>{f.q}</h3>
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">{f.a}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="relative mt-16 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-600 px-6 py-12 text-center text-white shadow-2xl shadow-brand-600/20 sm:px-12">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.18),transparent_40%)]" />
          <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">Ready to get things done?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-brand-100">
            Pick a tool and get your result in seconds — no account, no upload, no cost.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/tools/" className="btn btn-lg bg-white text-brand-700 hover:bg-brand-50">
              Explore all tools <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/contact/" className="btn btn-lg border border-white/40 text-white hover:bg-white/10">
              Request a tool
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
