"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import dynamic from "next/dynamic";
import { Panel, Segmented, Slider, Stat, downloadText } from "@/app/components/ui/tool-ui";
import { CurrencySelect, NumberField, money, num, type CurrencyCode } from "../shared";

const ChartLoading = () => <div className="h-full w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" aria-hidden="true" />;
const EMIChart = dynamic(() => import("./EMIChart"), { ssr: false, loading: ChartLoading });

type Row = { period: number; opening: number; principal: number; interest: number; closing: number };

function schedule(P: number, annualRate: number, n: number, extra: number) {
  const r = annualRate / 12 / 100;
  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const rows: Row[] = [];
  let bal = P;
  for (let m = 1; m <= n && bal > 0.005; m++) {
    const interest = bal * r;
    let principal = Math.min(bal, emi - interest + extra);
    if (principal < 0) principal = 0;
    rows.push({ period: m, opening: bal, principal, interest, closing: bal - principal });
    bal -= principal;
  }
  const totalInterest = rows.reduce((a, x) => a + x.interest, 0);
  return { emi, rows, totalInterest, total: P + totalInterest, months: rows.length };
}

export default function EMICalculator() {
  const [amount, setAmount] = useState("2500000");
  const [rate, setRate] = useState("8.5");
  const [tenure, setTenure] = useState("20");
  const [unit, setUnit] = useState<"years" | "months">("years");
  const [extra, setExtra] = useState("0");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [view, setView] = useState<"yearly" | "monthly">("yearly");

  const P = num(amount);
  const R = num(rate);
  const N = Math.round(num(tenure) * (unit === "years" ? 12 : 1));
  const X = Math.max(0, num(extra) || 0);
  const valid = P > 0 && R >= 0 && R <= 50 && N > 0 && N <= 600;

  const base = useMemo(() => (valid ? schedule(P, R, N, 0) : null), [valid, P, R, N]);
  const res = useMemo(() => (valid ? schedule(P, R, N, X) : null), [valid, P, R, N, X]);

  const yearly = useMemo(() => {
    if (!res) return [];
    const out: Row[] = [];
    res.rows.forEach((row) => {
      const y = Math.ceil(row.period / 12);
      const cur = out[y - 1];
      if (!cur) out.push({ period: y, opening: row.opening, principal: row.principal, interest: row.interest, closing: row.closing });
      else {
        cur.principal += row.principal;
        cur.interest += row.interest;
        cur.closing = row.closing;
      }
    });
    return out;
  }, [res]);

  const m = (n: number) => money(n, currency, 0);
  const rows = view === "yearly" ? yearly : res?.rows ?? [];

  const exportCsv = () => {
    if (!res) return;
    const head = "Month,Opening balance,Principal,Interest,Closing balance\n";
    const body = res.rows.map((r) => [r.period, r.opening, r.principal, r.interest, r.closing].map((v, i) => (i ? v.toFixed(2) : v)).join(",")).join("\n");
    downloadText(head + body, "emi-schedule.csv", "text/csv");
  };

  const data = res ? [{ name: "Principal", value: P }, { name: "Interest", value: res.totalInterest }] : [];
  const saved = base && res ? base.totalInterest - res.totalInterest : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title="Loan details">
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
              <NumberField label="Loan amount" value={amount} onChange={setAmount} min={0} />
              <CurrencySelect value={currency} onChange={setCurrency} />
            </div>
            <Slider label="Amount" value={Math.min(P || 0, 20000000)} onChange={(v) => setAmount(String(v))} min={10000} max={20000000} step={10000} format={(v) => m(v)} />
            <NumberField label="Interest rate (per year)" value={rate} onChange={setRate} suffix="%" min={0} max={50} />
            <Slider label="Rate" value={Math.min(R || 0, 30)} onChange={(v) => setRate(String(v))} min={1} max={30} step={0.05} suffix="%" />
            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <NumberField label="Loan tenure" value={tenure} onChange={setTenure} min={1} suffix={unit === "years" ? "yrs" : "mo"} />
              <Segmented
                ariaLabel="Tenure unit"
                value={unit}
                onChange={(u) => {
                  const t = num(tenure);
                  if (Number.isFinite(t)) setTenure(String(u === "months" ? Math.round(t * 12) : +(t / 12).toFixed(1)));
                  setUnit(u);
                }}
                options={[{ value: "years", label: "Years" }, { value: "months", label: "Months" }]}
              />
            </div>
            <NumberField label="Extra monthly prepayment (optional)" value={extra} onChange={setExtra} min={0} hint="Pay a bit more each month to finish sooner and save interest." />
          </div>
        </Panel>

        <div className="space-y-6">
          {res ? (
            <>
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <Stat accent label="Monthly EMI" value={m(res.emi + X)} sub={X ? `${m(res.emi)} + ${m(X)} extra` : undefined} />
                <Stat label="Total interest" value={m(res.totalInterest)} />
                <Stat label="Total payment" value={m(res.total)} />
              </div>
              <Panel title="Breakdown">
                <div className="flex flex-col items-center gap-6 sm:flex-row">
                  <div className="h-48 w-48 shrink-0">
                    <EMIChart data={data} money={(v) => m(v)} />
                  </div>
                  <ul className="w-full space-y-3 text-sm">
                    <li className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-brand-500" /> Principal</span>
                      <span className="font-semibold tabular-nums">{m(P)} · {((P / res.total) * 100).toFixed(1)}%</span>
                    </li>
                    <li className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-amber-500" /> Interest</span>
                      <span className="font-semibold tabular-nums">{m(res.totalInterest)} · {((res.totalInterest / res.total) * 100).toFixed(1)}%</span>
                    </li>
                    <li className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                      <span>Loan closes in</span>
                      <span className="font-semibold">{Math.floor(res.months / 12)} yrs {res.months % 12} mo</span>
                    </li>
                    {X > 0 && saved > 0 && (
                      <li className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
                        Prepaying saves <strong>{m(saved)}</strong> interest and {N - res.months} months.
                      </li>
                    )}
                  </ul>
                </div>
              </Panel>
            </>
          ) : (
            <Panel><p className="text-sm text-slate-500 dark:text-slate-400">Enter a loan amount, interest rate (0–50%) and tenure (up to 50 years) to see your EMI.</p></Panel>
          )}
        </div>
      </div>

      {res && (
        <Panel
          title="Amortization schedule"
          actions={
            <>
              <Segmented ariaLabel="Schedule view" value={view} onChange={setView} options={[{ value: "yearly", label: "Yearly" }, { value: "monthly", label: "Monthly" }]} />
              <button type="button" onClick={exportCsv} className="btn-secondary btn-sm"><Download className="h-4 w-4" /> CSV</button>
            </>
          }
        >
          <div className="max-h-[420px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="sticky top-0 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">{view === "yearly" ? "Year" : "Month"}</th>
                  <th className="px-4 py-3 text-right">Principal</th>
                  <th className="px-4 py-3 text-right">Interest</th>
                  <th className="px-4 py-3 text-right">Balance</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((r) => {
                  const paid = ((P - r.closing) / P) * 100;
                  return (
                    <tr key={r.period} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-2.5 font-medium">{r.period}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{m(r.principal)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{m(r.interest)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{m(Math.max(0, r.closing))}</td>
                      <td className="hidden w-32 px-4 py-2.5 sm:table-cell">
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div className="h-full bg-brand-500" style={{ width: `${paid}%` }} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
