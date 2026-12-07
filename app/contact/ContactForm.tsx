"use client";

import { useState } from "react";
import { Check, Copy, Mail, Send } from "lucide-react";

const TOPICS = ["General question", "Report a bug", "Suggest a new tool", "Feature request", "Business / partnership"];

export default function ContactForm({ email }: { email: string }) {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState<"" | "email" | "message">("");

  const subject = `[A2Tool] ${topic}${name.trim() ? ` – ${name.trim()}` : ""}`;
  const body = `${message.trim()}\n\n—\nSent from ${typeof window !== "undefined" ? window.location.origin : "A2Tool"}`;
  const q = (s: string) => encodeURIComponent(s);

  const links = {
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${q(email)}&su=${q(subject)}&body=${q(body)}`,
    outlook: `https://outlook.live.com/mail/0/deeplink/compose?to=${q(email)}&subject=${q(subject)}&body=${q(body)}`,
    yahoo: `https://compose.mail.yahoo.com/?to=${q(email)}&subject=${q(subject)}&body=${q(body)}`,
    app: `mailto:${email}?subject=${q(subject)}&body=${q(body)}`,
  };

  const copy = async (what: "email" | "message") => {
    const text = what === "email" ? email : `To: ${email}\nSubject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(what);
    setTimeout(() => setCopied(""), 2000);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) setReady(true);
  };

  const edit = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setReady(false);
  };

  const opt = "btn-secondary justify-center";

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Your name</span><input value={name} onChange={(e) => edit(setName)(e.target.value)} autoComplete="name" maxLength={80} className="input" /></label>
        <label className="block"><span className="label">Topic</span>
          <select value={topic} onChange={(e) => edit(setTopic)(e.target.value)} className="input">{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
        </label>
      </div>
      <label className="block"><span className="label">Message</span>
        <textarea required value={message} onChange={(e) => edit(setMessage)(e.target.value)} rows={6} maxLength={1500} placeholder="How can we help? For bugs, tell us which tool and what happened." className="textarea" />
        <span className="mt-1 block text-right text-xs text-slate-500 dark:text-slate-400">{message.length}/1500</span>
      </label>

      {!ready ? (
        <>
          <button type="submit" disabled={!message.trim()} className="btn-primary w-full sm:w-auto"><Send className="h-4 w-4" /> Continue</button>
          <p className="hint">Next, choose how to send it: Gmail, Outlook, your email app, or copy it.</p>
        </>
      ) : (
        <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4 dark:border-brand-500/30 dark:bg-brand-500/10" role="status">
          <p className="mb-3 font-semibold text-slate-900 dark:text-white">Your message is ready. Send it with:</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <a href={links.gmail} target="_blank" rel="noopener noreferrer" className={opt}><Mail className="h-4 w-4" /> Gmail</a>
            <a href={links.outlook} target="_blank" rel="noopener noreferrer" className={opt}><Mail className="h-4 w-4" /> Outlook / Hotmail</a>
            <a href={links.yahoo} target="_blank" rel="noopener noreferrer" className={opt}><Mail className="h-4 w-4" /> Yahoo Mail</a>
            <a href={links.app} className={opt}><Send className="h-4 w-4" /> Email app on this device</a>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => copy("message")} className="btn-ghost btn-sm">{copied === "message" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied === "message" ? "Copied" : "Copy message"}</button>
            <button type="button" onClick={() => copy("email")} className="btn-ghost btn-sm">{copied === "email" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied === "email" ? "Copied" : `Copy ${email}`}</button>
          </div>
          <p className="hint mt-2">Nothing happens with “Email app”? Your device has no email app set up — use Gmail/Outlook or copy the message.</p>
        </div>
      )}
    </form>
  );
}
