"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import dynamic from "next/dynamic";
import { Alert, Panel, Segmented, Slider, Stat, downloadText } from "@/app/components/ui/tool-ui";
import { CurrencySelect, NumberField, money, num, type CurrencyCode } from "../shared";

const ChartLoading = () => <div className="h-full w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" aria-hidden="true" />;
const SIPChart = dynamic(() => import("./SIPChart"), { ssr: false, loading: ChartLoading });

type Mode = "sip" | "lumpsum" | "both";
type Year = { year: number; invested: number; value: number; real: number };

/**
 * Month-by-month simulation. SIP instalments are invested at the start of each month
 * (the convention used by AMFI/most Indian fund calculators); step-up applies every 12 months.
 */
export function simulate(opts: { sip: number; lump: number; rate: number; years: number; stepUp: number; inflation: number }) {
  const r = opts.rate / 12 / 100;
  const months = Math.round(opts.years * 12);
  let value = opts.lump;
  let invested = opts.lump;
  const rows: Year[] = [];
  for (let m = 1; m <= months; m++) {
    const inst = opts.sip * Math.pow(1 + opts.stepUp / 100, Math.floor((m - 1) / 12));
    value = (value + inst) * (1 + r);
    invested += inst;
    if (m % 12 === 0 || m === months) {
      const y = m / 12;
      rows.push({ year: Math.ceil(y), invested, value, real: value / Math.pow(1 + opts.inflation / 100, y) });
    }
  }
  return { invested, value, gains: value - invested, real: value / Math.pow(1 + opts.inflation / 100, opts.years), rows };
}

const compact = (n: number, c: CurrencyCode) => {
  if (c === "INR") {
    if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
    if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  }
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
};

function Calculator() {
  const [mode, setMode] = useState<Mode>("sip");
  const [sip, setSip] = useState("10000");
  const [lump, setLump] = useState("100000");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("15");
  const [stepUp, setStepUp] = useState("0");
  const [inflation, setInflation] = useState("6");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");

  const S = mode === "lumpsum" ? 0 : num(sip);
  const L = mode === "sip" ? 0 : num(lump);
  const R = num(rate), Y = num(years), U = num(stepUp) || 0, I = num(inflation) || 0;
  const valid = S >= 0 && L >= 0 && S + L > 0 && R >= 0 && R <= 50 && Y > 0 && Y <= 60 && U >= 0 && U <= 100 && I >= 0 && I <= 30;
  const res = useMemo(() => (valid ? simulate({ sip: S, lump: L, rate: R, years: Y, stepUp: U, inflation: I }) : null), [valid, S, L, R, Y, U, I]);
  const m = (n: number) => money(n, currency, 0);

  const csv = () => {
    if (!res) return;
    downloadText(
      "Year,Invested,Estimated value,Gains,Inflation-adjusted value\n" + res.rows.map((r) => [r.year, r.invested, r.value, r.value - r.invested, r.real].map((v, i) => (i ? v.toFixed(0) : v)).join(",")).join("\n"),
      "sip-growth.csv",
      "text/csv",
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <Panel title="Your investment">
        <div className="space-y-5">
          <Segmented ariaLabel="Investment type" value={mode} onChange={setMode} options={[{ value: "sip", label: "SIP" }, { value: "lumpsum", label: "Lumpsum" }, { value: "both", label: "SIP + Lumpsum" }]} />
          {mode !== "lumpsum" && (
            <div className="space-y-2">
              <NumberField label="Monthly SIP amount" value={sip} onChange={setSip} min={0} />
              <Slider label={<span className="sr-only">Monthly SIP amount slider</span>} value={Math.min(200000, num(sip) || 0)} onChange={(v) => setSip(String(v))} min={500} max={200000} step={500} format={(v) => m(v)} />
            </div>
          )}
          {mode !== "sip" && (
            <div className="space-y-2">
              <NumberField label="One-time (lumpsum) investment" value={lump} onChange={setLump} min={0} />
              <Slider label={<span className="sr-only">Lumpsum amount slider</span>} value={Math.min(10000000, num(lump) || 0)} onChange={(v) => setLump(String(v))} min={1000} max={10000000} step={1000} format={(v) => m(v)} />
            </div>
          )}
          <div className="space-y-2">
            <NumberField label="Expected annual return" value={rate} onChange={setRate} suffix="%" min={0} max={50} />
            <Slider label={<span className="sr-only">Annual return slider</span>} value={Math.min(30, num(rate) || 0)} onChange={(v) => setRate(String(v))} min={1} max={30} step={0.5} suffix="%" />
          </div>
          <div className="space-y-2">
            <NumberField label="Time period" value={years} onChange={setYears} suffix="years" min={1} max={60} />
            <Slider label={<span className="sr-only">Time period slider</span>} value={Math.min(40, num(years) || 0)} onChange={(v) => setYears(String(v))} min={1} max={40} suffix=" yr" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {mode !== "lumpsum" && <NumberField label="Annual step-up" value={stepUp} onChange={setStepUp} suffix="%" min={0} max={100} hint="Increase SIP each year" />}
            <NumberField label="Inflation" value={inflation} onChange={setInflation} suffix="%" min={0} max={30} hint="For today's-money value" />
          </div>
          <CurrencySelect value={currency} onChange={setCurrency} />
          {!valid && <Alert kind="warn">Enter an amount above 0, a return of 0–50%, 1–60 years, step-up 0–100% and inflation 0–30%.</Alert>}
        </div>
      </Panel>

      <div className="min-w-0 space-y-6">
        {res && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat accent label="Estimated value" value={m(res.value)} sub={`after ${Y} year${Y === 1 ? "" : "s"}`} />
              <Stat label="Total invested" value={m(res.invested)} />
              <Stat label="Estimated gains" value={m(res.gains)} sub={`${((res.gains / res.invested) * 100).toFixed(1)}% total return`} />
              <Stat label="In today's money" value={m(res.real)} sub={`at ${I}% inflation`} />
            </div>
            <Panel title="Growth over time">
              <div className="h-64 w-full">
                <SIPChart rows={res.rows} money={(v) => m(v)} axis={(v) => compact(v, currency)} />
              </div>
              <div className="mt-2 flex justify-center gap-5 text-xs text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-indigo-500" /> Estimated value</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Invested</span>
              </div>
            </Panel>
            <Panel title="Year-by-year" actions={<button type="button" onClick={csv} className="btn-secondary btn-sm"><Download className="h-4 w-4" /> CSV</button>}>
              <div className="max-h-80 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-right text-sm tabular-nums">
                  <thead className="sticky top-0 bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                    <tr><th scope="col" className="px-3 py-2 text-left">Year</th><th scope="col" className="px-3 py-2">Invested</th><th scope="col" className="px-3 py-2">Value</th><th scope="col" className="hidden px-3 py-2 sm:table-cell">Gains</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {res.rows.map((r) => (
                      <tr key={r.year}><td className="px-3 py-2 text-left">{r.year}</td><td className="px-3 py-2">{m(r.invested)}</td><td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">{m(r.value)}</td><td className="hidden px-3 py-2 text-emerald-600 dark:text-emerald-400 sm:table-cell">{m(r.value - r.invested)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </>
        )}
        <p className="hint">Estimates assume a constant return compounded monthly. Real market returns vary; this is not financial advice.</p>
      </div>
    </div>
  );
}

function Goal() {
  const [target, setTarget] = useState("5000000");
  const [rate, setRate] = useState("12");
  const [years, setYears] = useState("15");
  const [stepUp, setStepUp] = useState("0");
  const [lump, setLump] = useState("0");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const T = num(target), R = num(rate), Y = num(years), U = num(stepUp) || 0, L = num(lump) || 0;
  const valid = T > 0 && R >= 0 && R <= 50 && Y > 0 && Y <= 60 && U >= 0 && U <= 100 && L >= 0;
  const res = useMemo(() => {
    if (!valid) return null;
    // value is linear in the SIP amount, so simulate 1 unit and scale
    const unit = simulate({ sip: 1, lump: 0, rate: R, years: Y, stepUp: U, inflation: 0 });
    const fromLump = simulate({ sip: 0, lump: L, rate: R, years: Y, stepUp: 0, inflation: 0 }).value;
    const need = Math.max(0, (T - fromLump) / unit.value);
    const full = simulate({ sip: need, lump: L, rate: R, years: Y, stepUp: U, inflation: 0 });
    return { need, invested: full.invested, lumpCovers: fromLump >= T };
  }, [valid, T, R, Y, U, L]);
  const m = (n: number) => money(n, currency, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Your goal">
        <div className="space-y-4">
          <NumberField label="Target amount" value={target} onChange={setTarget} min={0} />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Expected annual return" value={rate} onChange={setRate} suffix="%" />
            <NumberField label="Years to goal" value={years} onChange={setYears} suffix="years" />
            <NumberField label="Annual step-up" value={stepUp} onChange={setStepUp} suffix="%" />
            <NumberField label="Already invested (lumpsum)" value={lump} onChange={setLump} />
          </div>
          <CurrencySelect value={currency} onChange={setCurrency} />
        </div>
      </Panel>
      <div className="space-y-4">
        {res ? (
          res.lumpCovers ? (
            <Alert kind="success">Your existing lumpsum is already expected to reach this goal. No SIP needed!</Alert>
          ) : (
            <>
              <Stat accent label={U ? "Starting monthly SIP needed" : "Monthly SIP needed"} value={m(Math.ceil(res.need))} sub={U ? `increasing ${U}% every year` : undefined} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Stat label="You'll invest" value={m(res.invested)} />
                <Stat label="Market gains" value={m(Math.max(0, T - res.invested))} />
              </div>
            </>
          )
        ) : (
          <Alert kind="warn">Enter a target above 0, a return of 0–50% and 1–60 years.</Alert>
        )}
      </div>
    </div>
  );
}

export default function SIPCalculator() {
  const [tab, setTab] = useState<"calc" | "goal">("calc");
  return (
    <div className="space-y-6">
      <Segmented ariaLabel="Calculator" value={tab} onChange={setTab} options={[{ value: "calc", label: "SIP returns" }, { value: "goal", label: "Goal planner" }]} />
      {tab === "calc" ? <Calculator /> : <Goal />}
    </div>
  );
}
