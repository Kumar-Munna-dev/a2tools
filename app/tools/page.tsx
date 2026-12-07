import Link from "next/link";
import ToolExplorer from "../components/ToolExplorer";
import JsonLd from "../components/JsonLd";
import { CATEGORIES, CATEGORY_ORDER, TOOLS, toolsIn } from "../data/tools";
import { breadcrumbLd, itemListLd, pageMetadata } from "../utils/seo";

export const metadata = pageMetadata({
  title: "All Free Online Tools – Image, Text & Calculators",
  description: `Browse all ${TOOLS.length} free A2Tool tools: image compressor, resizer, converter, word counter, EMI & GST calculators, JSON formatter, QR code generator and more.`,
  path: "/tools",
  keywords: ["online tools", "free online tools", "image tools", "text tools", "calculators", "developer tools"],
});

export default function ToolsPage() {
  return (
    <>
      <JsonLd
        data={[
          itemListLd("All A2Tool tools", TOOLS),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
          ]),
        ]}
      />
      <section className="border-b border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="container-page py-12 text-center sm:py-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">All free online tools</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            {TOOLS.length} fast, private tools that run entirely in your browser. Pick a category or search below.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {CATEGORY_ORDER.map((k) => {
              const c = CATEGORIES[k];
              const Icon = c.icon;
              return (
                <Link key={k} href={c.path} className="btn-secondary rounded-full">
                  <Icon className="h-4 w-4" aria-hidden="true" /> {c.name}
                  <span className="text-slate-400">({toolsIn(k).length})</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <div className="container-page py-12">
        <h2 className="sr-only">Browse all tools</h2>
        <ToolExplorer syncUrl />
      </div>
    </>
  );
}
