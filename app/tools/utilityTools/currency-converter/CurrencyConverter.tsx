"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, RefreshCcw, Star, Loader2 } from "lucide-react";
import { Alert, CopyButton, Panel, useLocalStorage } from "@/app/components/ui/tool-ui";

type RateData = { base: string; rates: Record<string, number>; updated: number };
const CACHE_KEY = "a2-fx-cache";
const POPULAR = ["USD", "EUR", "INR", "GBP", "JPY", "AED", "CAD", "AUD", "SGD", "CNY", "CHF", "SAR"];

let names: Intl.DisplayNames | null = null;
const nameOf = (code: string) => {
  try {
    names ??= new Intl.DisplayNames(["en"], { type: "currency" });
    return names.of(code) ?? code;
  } catch {
    return code;
  }
};
const fmt = (n: number, code: string) => {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: code, maximumFractionDigits: n !== 0 && Math.abs(n) < 1 ? 6 : 2 }).format(n);
  } catch {
    return `${n.toFixed(2)} ${code}`;
  }
};

export default function CurrencyConverter() {
  const [data, setData] = useState<RateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [amount, setAmount] = useState("1");
  const [from, setFrom] = useLocalStorage("a2-fx-from", "USD");
  const [to, setTo] = useLocalStorage("a2-fx-to", "INR");
  const [favs, setFavs] = useLocalStorage<string[]>("a2-fx-favs", ["EUR", "GBP", "INR", "JPY", "AED"]);

  const load = async (force = false) => {
    setError(null);
    setLoading(true);
    try {
      if (!force) {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          const c = JSON.parse(cached) as RateData;
          if (Date.now() - c.updated < 6 * 3600 * 1000) {
            setData(c);
            setLoading(false);
            return;
          }
        }
      }
      const res = await fetch("https://open.er-api.com/v6/latest/USD");
      const j = await res.json();
      if (j.result !== "success") throw new Error();
      const d: RateData = { base: "USD", rates: j.rates, updated: (j.time_last_update_unix ?? Date.now() / 1000) * 1000 };
      localStorage.setItem(CACHE_KEY, JSON.stringify(d));
      setData(d);
    } catch {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) setData(JSON.parse(cached));
      setError("Could not fetch live rates. Showing the last saved rates if available.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const codes = useMemo(() => (data ? Object.keys(data.rates).sort((a, b) => nameOf(a).localeCompare(nameOf(b))) : POPULAR), [data]);
  const rate = (a: string, b: string) => (data?.rates[a] && data?.rates[b] ? data.rates[b] / data.rates[a] : NaN);
  const amt = parseFloat(amount);
  const result = amt * rate(from, to);
  const toggleFav = (c: string) => setFavs((f) => (f.includes(c) ? f.filter((x) => x !== c) : [...f, c]));

  const Select = ({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="input" aria-label={label}>
      <optgroup label="Popular">
        {POPULAR.map((c) => <option key={`p-${c}`} value={c}>{c} — {nameOf(c)}</option>)}
      </optgroup>
      <optgroup label="All currencies">
        {codes.map((c) => <option key={c} value={c}>{c} — {nameOf(c)}</option>)}
      </optgroup>
    </select>
  );

  return (
    <div className="space-y-6">
      {error && <Alert kind="warn">{error}</Alert>}
      <Panel>
        <div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
          <div className="space-y-2">
            <label htmlFor="fx-amt" className="label">Amount</label>
            <input id="fx-amt" type="number" inputMode="decimal" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} className="input h-14 text-2xl font-semibold tabular-nums" />
            <Select value={from} onChange={setFrom} label="From currency" />
          </div>
          <button type="button" onClick={() => { setFrom(to); setTo(from); }} className="btn-secondary mx-auto mb-14 h-12 w-12 rounded-full p-0 md:mb-[3.25rem]" aria-label="Swap currencies">
            <ArrowLeftRight className="h-5 w-5" />
          </button>
          <div className="space-y-2">
            <span className="label">Converted</span>
            <div className="flex h-14 items-center justify-between gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3.5 dark:border-brand-500/30 dark:bg-brand-500/10">
              <output className="truncate text-2xl font-bold tabular-nums text-brand-700 dark:text-brand-300" aria-live="polite">
                {loading && !data ? <Loader2 className="h-5 w-5 animate-spin" /> : Number.isFinite(result) ? fmt(result, to) : "—"}
              </output>
              <CopyButton text={Number.isFinite(result) ? result.toFixed(4) : ""} label="" size="sm" className="btn-ghost" />
            </div>
            <Select value={to} onChange={setTo} label="To currency" />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {[1, 10, 100, 1000, 10000].map((n) => (
            <button key={n} type="button" onClick={() => setAmount(String(n))} className={`chip ${amt === n ? "chip-active" : ""}`}>{n.toLocaleString()}</button>
          ))}
        </div>
        <div className="mt-5 flex flex-col gap-2 border-t border-slate-200 pt-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p>1 {from} = <strong className="text-slate-900 dark:text-white">{Number.isFinite(rate(from, to)) ? rate(from, to).toFixed(6) : "—"}</strong> {to}</p>
            <p>1 {to} = <strong className="text-slate-900 dark:text-white">{Number.isFinite(rate(to, from)) ? rate(to, from).toFixed(6) : "—"}</strong> {from}</p>
          </div>
          <div className="flex items-center gap-3">
            {data && <span className="text-xs">Rates updated {new Date(data.updated).toLocaleString()}</span>}
            <button type="button" onClick={() => load(true)} disabled={loading} className="btn-secondary btn-sm"><RefreshCcw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh</button>
          </div>
        </div>
      </Panel>

      <Panel title={`${Number.isFinite(amt) ? amt.toLocaleString() : 0} ${from} in your favourite currencies`}>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {favs.filter((c) => c !== from).map((c) => (
            <li key={c} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 dark:border-slate-800">
              <button type="button" onClick={() => setTo(c)} className="min-w-0 flex-1 text-left">
                <span className="block text-xs text-slate-500 dark:text-slate-400">{c} · {nameOf(c)}</span>
                <span className="block truncate font-semibold tabular-nums text-slate-900 dark:text-white">{Number.isFinite(amt * rate(from, c)) ? fmt(amt * rate(from, c), c) : "—"}</span>
              </button>
              <button type="button" onClick={() => toggleFav(c)} className="btn-ghost btn-sm" aria-label={`Remove ${c} from favourites`}><Star className="h-4 w-4 fill-amber-400 text-amber-400" /></button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          {POPULAR.filter((c) => !favs.includes(c)).map((c) => (
            <button key={c} type="button" onClick={() => toggleFav(c)} className="chip"><Star className="h-3 w-3" /> {c}</button>
          ))}
        </div>
      </Panel>
      <p className="hint">Mid-market reference rates from open.er-api.com, refreshed daily. Banks and card providers add their own margin, so check before you make a payment.</p>
    </div>
  );
}
