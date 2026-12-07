import type { Metadata } from "next";
import { SITE, CATEGORIES, type Category, type Tool, toolPath, toolUrl } from "@/app/data/tools";

const OG_IMAGE = { url: "/og-image.png", width: 1200, height: 630, alt: `${SITE.name} – ${SITE.tagline}` };

/** Generic page metadata with canonical URL, Open Graph and Twitter cards. */
export function pageMetadata({
  title,
  description,
  path,
  keywords,
  absoluteTitle = false,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string; // e.g. "/about"
  keywords?: string[];
  absoluteTitle?: boolean;
  noindex?: boolean;
}): Metadata {
  const url = `${SITE.url}${path === "/" ? "/" : `${path.replace(/\/$/, "")}/`}`;
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: SITE.locale,
      title: fullTitle,
      description,
      url,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

export const toolMetadata = (tool: Tool): Metadata =>
  pageMetadata({
    title: tool.title,
    description: tool.description,
    path: toolPath(tool),
    keywords: tool.keywords,
  });

export const categoryMetadata = (cat: Category): Metadata =>
  pageMetadata({ title: cat.title, description: cat.description, path: cat.path });

/* ----------------------------- JSON-LD ----------------------------- */

export const organizationLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE.url}/#organization`,
  name: SITE.name,
  url: `${SITE.url}/`,
  logo: { "@type": "ImageObject", url: `${SITE.url}/icon-512.png`, width: 512, height: 512 },
});

export const websiteLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE.url}/#website`,
  name: SITE.name,
  alternateName: "A2Tools",
  url: `${SITE.url}/`,
  description: SITE.description,
  inLanguage: "en",
  publisher: { "@id": `${SITE.url}/#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/tools/?search={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
});

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: it.name,
    item: `${SITE.url}${it.path.endsWith("/") ? it.path : `${it.path}/`}`,
  })),
});

export const itemListLd = (name: string, tools: Tool[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  numberOfItems: tools.length,
  itemListElement: tools.map((t, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: t.name,
    url: toolUrl(t),
  })),
});

export function toolLd(tool: Tool) {
  const cat = CATEGORIES[tool.category];
  const url = toolUrl(tool);
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${url}#app`,
      name: tool.name,
      headline: tool.title,
      description: tool.description,
      url,
      applicationCategory:
        tool.category === "image" ? "MultimediaApplication" : tool.category === "utility" ? "DeveloperApplication" : "UtilitiesApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript. Works in all modern browsers.",
      isAccessibleForFree: true,
      featureList: tool.features,
      inLanguage: "en",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@id": `${SITE.url}/#organization` },
    },
    breadcrumbLd([
      { name: "Home", path: "/" },
      { name: "Tools", path: "/tools" },
      { name: cat.name, path: cat.path },
      { name: tool.name, path: toolPath(tool) },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `How to use the ${tool.name}`,
      step: tool.howTo.map((text, i) => ({ "@type": "HowToStep", position: i + 1, name: `Step ${i + 1}`, text })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: tool.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
}
