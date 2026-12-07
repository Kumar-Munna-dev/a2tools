"use client";

import { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Link2, ExternalLink, Trash2, QrCode, Loader2 } from "lucide-react";
import { Alert, CopyButton, Panel, useLocalStorage } from "@/app/components/ui/tool-ui";

type Item = { long: string; short: string; at: number };

function normalise(u: string) {
  const s = u.trim();
  if (!s) return null;
  const withProto = /^[a-z][a-z\d+.-]*:\/\//i.test(s) ? s : `https://${s}`;
  try {
    const url = new URL(withProto);
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export default function URLShortener() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [current, setCurrent] = useState<Item | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [history, setHistory] = useLocalStorage<Item[]>("a2-short-links", []);

  const shorten = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    const long = normalise(url);
    if (!long) return setError("Please enter a valid web address, e.g. https://example.com/page");
    const existing = history.find((h) => h.long === long);
    if (existing) {
      setCurrent(existing);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(long)}`);
      const short = (await res.text()).trim();
      if (!res.ok || !/^https?:\/\//.test(short)) throw new Error();
      const item = { long, short, at: Date.now() };
      setCurrent(item);
      setHistory((h) => [item, ...h].slice(0, 50));
      setShowQr(false);
    } catch {
      setError("The shortening service could not be reached. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <Panel>
          <form onSubmit={shorten} className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="long-url" className="sr-only">Long URL</label>
            <div className="relative flex-1">
              <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input id="long-url" type="text" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a long URL…" className="input h-12 pl-11 text-base" />
            </div>
            <button type="submit" disabled={loading || !url.trim()} className="btn-primary h-12 px-6">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Shorten
            </button>
          </form>
          {error && <div className="mt-4"><Alert kind="error">{error}</Alert></div>}
        </Panel>

        {current && (
          <Panel title="Your short link">
            <div className="flex flex-col gap-3 rounded-2xl bg-brand-50 p-4 dark:bg-brand-500/10 sm:flex-row sm:items-center">
              <a href={current.short} target="_blank" rel="noopener noreferrer nofollow" className="min-w-0 flex-1 truncate font-mono text-lg font-bold text-brand-700 hover:underline dark:text-brand-300">
                {current.short.replace(/^https?:\/\//, "")}
              </a>
              <div className="flex gap-2">
                <CopyButton text={current.short} className="btn-primary" />
                <button type="button" onClick={() => setShowQr((s) => !s)} className="btn-secondary" aria-label="Show QR code"><QrCode className="h-4 w-4" /></button>
                <a href={current.short} target="_blank" rel="noopener noreferrer nofollow" className="btn-secondary" aria-label="Open link"><ExternalLink className="h-4 w-4" /></a>
              </div>
            </div>
            <p className="mt-3 truncate text-sm text-slate-500 dark:text-slate-400" title={current.long}>→ {current.long}</p>
            <p className="hint">Saved {current.long.length - current.short.length > 0 ? `${current.long.length - current.short.length} characters` : ""}.</p>
            {showQr && (
              <div className="mt-4 flex justify-center rounded-2xl bg-white p-4">
                <QRCodeCanvas value={current.short} size={180} marginSize={2} />
              </div>
            )}
          </Panel>
        )}
        <p className="hint">Short links are created by the free TinyURL service. Avoid shortening private or sensitive links.</p>
      </div>

      <Panel title="Recent links" actions={history.length > 0 && <button type="button" onClick={() => setHistory([])} className="btn-ghost btn-sm"><Trash2 className="h-4 w-4" /> Clear</button>}>
        {history.length ? (
          <ul className="max-h-[480px] divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
            {history.map((h) => (
              <li key={h.at} className="flex items-center gap-2 py-2.5">
                <div className="min-w-0 flex-1">
                  <a href={h.short} target="_blank" rel="noopener noreferrer nofollow" className="block truncate font-mono text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">{h.short.replace(/^https?:\/\//, "")}</a>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400" title={h.long}>{h.long}</p>
                </div>
                <CopyButton text={h.short} label="" size="sm" className="btn-ghost" />
                <button type="button" onClick={() => setHistory((x) => x.filter((y) => y.at !== h.at))} className="btn-ghost btn-sm" aria-label="Remove from history"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">Links you shorten are saved here, in this browser only.</p>
        )}
      </Panel>
    </div>
  );
}
