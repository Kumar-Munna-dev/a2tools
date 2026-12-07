import Link from "next/link";
import StaticPage from "@/app/components/StaticPage";
import { SITE } from "@/app/data/tools";
import { pageMetadata } from "@/app/utils/seo";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description: "The terms for using A2Tool's free online tools: acceptable use, accuracy of results, intellectual property and limitation of liability.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <StaticPage
      eyebrow="Legal"
      crumb="Terms of Use"
      path="/terms"
      title="Terms of Use"
      updated="December 7, 2026"
      intro={<p>By using {SITE.name} you agree to these simple terms. Please read them — they&apos;re short.</p>}
    >
      <article className="prose-content card mx-auto max-w-3xl p-6 sm:p-10">
        <h2>1. Using the tools</h2>
        <p>{SITE.name} tools are free for personal and commercial use. You may not use the site to break the law, to harm others, or to attack, overload or scrape the service.</p>

        <h2>2. Your content</h2>
        <p>You keep all rights to the files and text you use with our tools. Because processing happens in your browser, we don&apos;t receive or store your content (see the <Link href="/privacy-policy/">Privacy Policy</Link> for the few exceptions).</p>

        <h2>3. Accuracy of results</h2>
        <p>
          We work hard to make every tool accurate, but results are provided &quot;as is&quot;. Calculators (EMI, GST, BMI and others) give estimates for
          information only and are not financial, tax or medical advice. Exchange rates are reference rates and may differ from your bank&apos;s rate.
          Always double-check important results.
        </p>

        <h2>4. Availability</h2>
        <p>We may add, change or remove tools at any time. We aim for the site to be available all the time but can&apos;t guarantee it.</p>

        <h2>5. Third-party services</h2>
        <p>Some tools use third-party services (such as TinyURL or OpenStreetMap). Their own terms apply when you use those features.</p>

        <h2>6. Limitation of liability</h2>
        <p>To the extent permitted by law, {SITE.name} is not liable for any loss or damage arising from your use of the tools, including lost data. Keep a copy of your original files.</p>

        <h2>7. Intellectual property</h2>
        <p>The {SITE.name} name, logo, design and code belong to us. Please don&apos;t copy the site or present it as your own.</p>

        <h2>8. Contact</h2>
        <p>Questions? Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or visit the <Link href="/contact/">contact page</Link>.</p>
      </article>
    </StaticPage>
  );
}
