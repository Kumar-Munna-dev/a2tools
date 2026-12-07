import { Mail, Phone, MapPin, Clock } from "lucide-react";
import StaticPage from "@/app/components/StaticPage";
import { SITE } from "@/app/data/tools";
import { pageMetadata } from "@/app/utils/seo";
import ContactForm from "./ContactForm";

export const metadata = pageMetadata({
  title: "Contact A2Tool – Support, Feedback & Tool Requests",
  description: "Get in touch with A2Tool for help with a tool, to report a bug or to suggest a new free online tool. We usually reply within 1–2 working days.",
  path: "/contact",
});

const DETAILS = [
  { icon: Mail, label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
  { icon: Phone, label: "Phone", value: "+91 85442 21279", href: "tel:+918544221279" },
  { icon: MapPin, label: "Location", value: "India" },
  { icon: Clock, label: "Response time", value: "Usually within 1–2 working days" },
];

export default function ContactPage() {
  return (
    <StaticPage
      eyebrow="Contact"
      crumb="Contact"
      path="/contact"
      title="We'd love to hear from you"
      intro={<p>Questions, bug reports, or an idea for a new tool? Send us a message and we&apos;ll get back to you.</p>}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <section aria-labelledby="details" className="card p-6">
          <h2 id="details" className="text-xl font-bold text-slate-900 dark:text-white">Contact details</h2>
          <ul className="mt-5 space-y-3">
            {DETAILS.map((d) => {
              const inner = (
                <>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400"><d.icon className="h-5 w-5" /></span>
                  <span className="min-w-0">
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{d.label}</span>
                    <span className="block truncate font-semibold text-slate-900 dark:text-white">{d.value}</span>
                  </span>
                </>
              );
              return (
                <li key={d.label}>
                  {d.href ? (
                    <a href={d.href} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50 dark:hover:bg-slate-800/60">{inner}</a>
                  ) : (
                    <div className="flex items-center gap-3 p-2">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="message" className="card p-6">
          <h2 id="message" className="text-xl font-bold text-slate-900 dark:text-white">Send a message</h2>
          <div className="mt-5"><ContactForm email={SITE.email} /></div>
        </section>
      </div>
    </StaticPage>
  );
}
