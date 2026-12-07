# A2Tool – Developer & Intern Guide

A2Tool is a set of 44 free browser tools built with **Next.js 16 (App Router, Turbopack)**, **React 19**, **TypeScript** and **Tailwind CSS v4**. Every tool runs client-side, so there is no backend and nothing is uploaded. Every page is generated statically at build time.

```bash
npm install
npm run dev        # http://localhost:3000
npx next build     # production build (must pass before merging)
npx tsc --noEmit   # type check
```

---

## 1. Project structure

```
app/
├── data/tools.ts            ← THE registry: site info, categories and every tool's SEO content
├── utils/seo.ts             ← metadata + JSON-LD helpers (pageMetadata, toolMetadata, toolLd …)
├── components/
│   ├── ToolShell.tsx        ← wraps every tool page: H1, breadcrumbs, how-to, features, FAQ, related tools, JSON-LD
│   ├── CategoryPage.tsx     ← category landing pages
│   ├── StaticPage.tsx       ← about / contact / privacy / terms layout
│   ├── ToolCard.tsx, ToolExplorer.tsx, Header.tsx, Footer.tsx, ThemeToggle.tsx, Logo.tsx, JsonLd.tsx
│   └── ui/tool-ui.tsx       ← shared UI kit: Panel, FileDrop, Segmented, Slider, Toggle, Stat, Alert,
│                              CopyButton, useLocalStorage, downloadBlob, formatBytes …
├── tools/
│   ├── calculatorTools/     (shared.tsx = currencies, number inputs)
│   ├── imageTools/          (shared.tsx = useImage, ImageDrop, ImageBar, ExportPanel, Stage)
│   ├── textTools/
│   └── utilityTools/
├── sitemap.ts, robots.ts, manifest.ts   ← generated from the registry
├── globals.css              ← design tokens + component classes (card, btn-*, input, chip, stat …)
└── layout.tsx               ← site metadata, theme provider, header/footer
public/                      ← og-image.png, logo.png, icons
```

## 2. How a tool page works

Each tool folder has two files:

```tsx
// app/tools/utilityTools/my-tool/page.tsx  (server component, no UI of its own)
import ToolShell from "@/app/components/ToolShell";
import { getTool } from "@/app/data/tools";
import { toolMetadata } from "@/app/utils/seo";
import Tool from "./MyTool";

const tool = getTool("utility", "my-tool");
export const metadata = toolMetadata(tool);
export default function Page() {
  return <ToolShell tool={tool}><Tool /></ToolShell>;
}
```

```tsx
// app/tools/utilityTools/my-tool/MyTool.tsx  ("use client" – only the interactive UI)
```

**Rules for tool components**
- **No `<h1>`.** ToolShell renders the only H1. Use `Panel title="…"` for section headings.
- Use the shared UI kit and CSS classes (`card`, `btn-primary`, `input`, `chip` …) so light/dark mode and spacing stay consistent.
- Every colour needs a `dark:` variant.
- Use responsive layouts: stack on mobile, two columns from `lg:` up. Give grid children `min-w-0` so long content can't overflow on phones.
- Process files locally. If a tool must call an outside service, say so in the UI and in the privacy policy.

## 3. Adding a new tool

1. Add an entry to `TOOLS` in `app/data/tools.ts`: slug, category, name, title (≤ 60 characters), description (120–160 characters), short, keywords, icon (lucide), howTo, features, faqs. Set `popular: true` to feature it on the home page.
2. Create `app/tools/<category>Tools/<slug>/page.tsx` (copy the pattern above) and the client component.
3. That's it: the sitemap, header search, footer, category page, home page, related tools and structured data all pick it up from the registry.

## 4. SEO checklist (already handled for registry tools)

- Unique title + meta description, canonical URL with trailing slash (`trailingSlash: true`).
- Internal links always end with `/` (`toolPath()` and the category `path` already do), so there are no redirects.
- JSON-LD: WebApplication, BreadcrumbList, HowTo and FAQPage on tool pages; Organization, WebSite and ItemList on the home page.
- Open Graph / Twitter image: `public/og-image.png` (1200×630).
- One H1 per page, semantic sections, `alt` on images, labelled inputs.

## 5. Theme

`next-themes` adds the `dark` class to `<html>`. Tailwind v4 is wired to it in `globals.css` with
`@custom-variant dark (&:where(.dark, .dark *));`. The toggle offers Light, Dark and System.

## 6. Gotchas

- Tailwind v4: `@apply` can only reuse classes declared with `@utility` (see `card`, `input`, `btn` in globals.css).
- lucide-react 0.552 has no `Wand2`, `FileType2` or `FileCode2`; use `WandSparkles`, `FileType` and `FileCode`.
- Browser-only APIs (`window`, `localStorage`, canvas) belong inside effects or event handlers; use `useLocalStorage` for persisted settings.
- If the build fails with odd `.next/types` errors, stop the dev server and delete `.next`.
