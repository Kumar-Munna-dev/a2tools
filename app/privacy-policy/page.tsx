import Link from "next/link";
import StaticPage from "@/app/components/StaticPage";
import { SITE } from "@/app/data/tools";
import { pageMetadata } from "@/app/utils/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How A2Tool handles your data: files are processed in your browser and never uploaded, settings stay on your device, and few tools use outside services.",
  path: "/privacy-policy",
});

export default function PrivacyPage() {
  return (
    <StaticPage
      eyebrow="Legal"
      crumb="Privacy Policy"
      path="/privacy-policy"
      title="Privacy Policy"
      updated="December 7, 2026"
      intro={<p>Short version: your files and text stay on your device. We don&apos;t ask you to sign up, and we don&apos;t sell data.</p>}
    >
      <article className="prose-content card mx-auto max-w-3xl p-6 sm:p-10">
        <h2>1. Files and text you use in our tools</h2>
        <p>
          Almost every {SITE.name} tool works entirely in your web browser. Images you compress, documents you convert, passwords you generate and text you
          format are processed on your own device and are <strong>not uploaded</strong> to our servers.
        </p>

        <h2>2. Tools that contact other services</h2>
        <p>A few tools need the internet to work. When you use them, only the data they need is sent:</p>
        <ul>
          <li><strong>Currency Converter</strong> downloads exchange rates from open.er-api.com. No personal data is sent.</li>
          <li><strong>URL Shortener</strong> sends the link you choose to shorten to TinyURL, which creates the short link. Don&apos;t shorten private links.</li>
          <li><strong>Phone Number Lookup</strong> and <strong>Image Metadata Viewer</strong> can show a map from OpenStreetMap; the map tiles for that area are loaded from OpenStreetMap.</li>
          <li><strong>Speech to Text</strong> uses your browser&apos;s speech recognition, which in some browsers (such as Chrome) is processed by the browser vendor.</li>
        </ul>

        <h2>3. Information stored on your device</h2>
        <p>
          We use your browser&apos;s local storage for things like your light/dark theme, notes in the Online Notepad, favourite currencies and tool
          history. This stays on your device; you can delete it anytime by clearing your browser&apos;s site data.
        </p>

        <h2>4. Cookies and analytics</h2>
        <p>
          We don&apos;t use advertising or tracking cookies. We may use privacy-friendly, aggregated analytics (for example, which tools are popular and how
          fast pages load) that do not identify you.
        </p>

        <h2>5. Server logs</h2>
        <p>Like any website, our hosting provider may keep standard technical logs (IP address, browser type, pages requested) for security and reliability. These are kept for a limited time and are not used to build profiles.</p>

        <h2>6. Children</h2>
        <p>{SITE.name} is a general-audience site and does not knowingly collect personal information from children.</p>

        <h2>7. Changes to this policy</h2>
        <p>If we change how we handle data, we&apos;ll update this page and the date above.</p>

        <h2>8. Contact</h2>
        <p>
          Questions about privacy? Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or use our <Link href="/contact/">contact page</Link>.
        </p>
      </article>
    </StaticPage>
  );
}
