"use client";

import { useState } from "react";
import { CopyButton } from "@/app/components/ui/tool-ui";
import { num } from "../shared";

const fmt = (n: number) => (Number.isFinite(n) ? parseFloat(n.toFixed(6)).toLocaleString(undefined, { maximumFractionDigits: 6 }) : "—");

type Calc = {
  id: string;
  title: string;
  parts: [string, string, string]; // text before A, between A and B, after B
  solve: (a: number, b: number) => { value: number; suffix?: string; formula: string };
};

const CALCS: Calc[] = [
  { id: "of", title: "Percentage of a number", parts: ["What is", "% of", "?"], solve: (a, b) => ({ value: (a / 100) * b, formula: `${a} ÷ 100 × ${b}` }) },
  { id: "is", title: "X is what percent of Y", parts: ["", "is what % of", "?"], solve: (a, b) => ({ value: (a / b) * 100, suffix: "%", formula: `${a} ÷ ${b} × 100` }) },
  { id: "change", title: "Percentage change", parts: ["From", "to", ""], solve: (a, b) => ({ value: ((b - a) / Math.abs(a)) * 100, suffix: "%", formula: `(${b} − ${a}) ÷ |${a}| × 100` }) },
  { id: "inc", title: "Increase by percentage", parts: ["Increase", "by", "%"], solve: (a, b) => ({ value: a * (1 + b / 100), formula: `${a} × (1 + ${b}/100)` }) },
  { id: "dec", title: "Decrease by percentage", parts: ["Decrease", "by", "%"], solve: (a, b) => ({ value: a * (1 - b / 100), formula: `${a} × (1 − ${b}/100)` }) },
  { id: "whole", title: "Find the whole", parts: ["", "is", "% of what?"], solve: (a, b) => ({ value: (a / b) * 100, formula: `${a} ÷ ${b} × 100` }) },
  { id: "diff", title: "Percentage difference", parts: ["Between", "and", ""], solve: (a, b) => ({ value: (Math.abs(a - b) / ((a + b) / 2)) * 100, suffix: "%", formula: `|${a} − ${b}| ÷ ((${a} + ${b}) ÷ 2) × 100` }) },
  { id: "frac", title: "Fraction to percentage", parts: ["", "/", "as a %"], solve: (a, b) => ({ value: (a / b) * 100, suffix: "%", formula: `${a} ÷ ${b} × 100` }) },
];

function Row({ c }: { c: Calc }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const A = num(a);
  const B = num(b);
  const has = Number.isFinite(A) && Number.isFinite(B);
  const r = has ? c.solve(A, B) : null;
  const ok = r && Number.isFinite(r.value);
  const text = ok ? `${fmt(r!.value)}${r!.suffix ?? ""}` : "";
  const inputCls = "input w-28 text-center text-base tabular-nums sm:w-32";

  return (
    <div className="card p-5">
      <h2 className="section-title">{c.title}</h2>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
        {c.parts[0] && <span>{c.parts[0]}</span>}
        <input aria-label="First value" type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={inputCls} placeholder="0" />
        <span>{c.parts[1]}</span>
        <input aria-label="Second value" type="number" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} className={inputCls} placeholder="0" />
        {c.parts[2] && <span>{c.parts[2]}</span>}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
        <div className="min-w-0">
          <p className={`text-2xl font-bold tabular-nums ${ok ? (c.id === "change" && r!.value < 0 ? "text-rose-600 dark:text-rose-400" : "text-brand-600 dark:text-brand-400") : "text-slate-300 dark:text-slate-600"}`} aria-live="polite">
            {ok ? text : has ? "Undefined" : "—"}
          </p>
          {ok && (
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {c.id === "change" ? (r!.value >= 0 ? "Increase · " : "Decrease · ") : ""}
              {r!.formula}
            </p>
          )}
        </div>
        {ok && <CopyButton text={text} label="" size="sm" className="btn-ghost" />}
      </div>
    </div>
  );
}

export default function PercentageCalculator() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {CALCS.map((c) => (
        <Row key={c.id} c={c} />
      ))}
    </div>
  );
}
