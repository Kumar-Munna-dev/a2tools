"use client";

import { useState } from "react";
import { CopyButton, Panel, Segmented, Stat, Toggle } from "@/app/components/ui/tool-ui";
import { CurrencySelect, NumberField, money, num, type CurrencyCode } from "../shared";

const SLABS = [0.25, 3, 5, 12, 18, 28];

export default function GSTVatCalculator() {
  const [amount, setAmount] = useState("1000");
  const [rate, setRate] = useState("18");
  const [mode, setMode] = useState<"add" | "remove">("add");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [split, setSplit] = useState(true);
  const [qty, setQty] = useState("1");

  const A = num(amount) * Math.max(1, num(qty) || 1);
  const R = num(rate);
  const valid = A >= 0 && R >= 0 && R <= 100;

  const net = mode === "add" ? A : A / (1 + R / 100);
  const tax = mode === "add" ? (A * R) / 100 : A - net;
  const gross = net + tax;
  const m = (n: number) => money(n, currency);

  const summary = valid
    ? `Net: ${m(net)}\nGST @ ${R}%: ${m(tax)}${split ? `\n  CGST @ ${R / 2}%: ${m(tax / 2)}\n  SGST @ ${R / 2}%: ${m(tax / 2)}` : ""}\nTotal: ${m(gross)}`
    : "";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Calculate tax">
        <div className="space-y-5">
          <Segmented
            ariaLabel="Mode"
            value={mode}
            onChange={setMode}
            className="w-full [&>button]:flex-1"
            options={[
              { value: "add", label: "Add GST (exclusive)" },
              { value: "remove", label: "Remove GST (inclusive)" },
            ]}
          />
          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <NumberField label={mode === "add" ? "Amount before tax" : "Amount including tax"} value={amount} onChange={setAmount} min={0} />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <NumberField label="Quantity" value={qty} onChange={setQty} min={1} step={1} hint="Multiply the amount by a quantity (optional)." />
          <div>
            <NumberField label="GST / VAT rate" value={rate} onChange={setRate} suffix="%" min={0} max={100} />
            <div className="mt-2 flex flex-wrap gap-2">
              {SLABS.map((s) => (
                <button key={s} type="button" onClick={() => setRate(String(s))} className={`chip ${num(rate) === s ? "chip-active" : ""}`}>
                  {s}%
                </button>
              ))}
              {[20, 15, 10, 7.5].map((s) => (
                <button key={s} type="button" onClick={() => setRate(String(s))} className={`chip ${num(rate) === s ? "chip-active" : ""}`} title="Common VAT rate">
                  {s}%
                </button>
              ))}
            </div>
          </div>
          <Toggle checked={split} onChange={setSplit} label="Show CGST + SGST split" description="For intra-state supplies in India" />
        </div>
      </Panel>

      <div className="space-y-6">
        {valid ? (
          <>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <Stat label="Net amount" value={m(net)} />
              <Stat label={`Tax @ ${R}%`} value={m(tax)} />
              <Stat accent label="Total amount" value={m(gross)} />
            </div>
            <Panel title="Invoice breakdown" actions={<CopyButton text={summary} size="sm" />}>
              <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                <div className="flex justify-between py-2.5"><dt>Net price</dt><dd className="font-semibold tabular-nums">{m(net)}</dd></div>
                {split ? (
                  <>
                    <div className="flex justify-between py-2.5"><dt>CGST @ {R / 2}%</dt><dd className="tabular-nums">{m(tax / 2)}</dd></div>
                    <div className="flex justify-between py-2.5"><dt>SGST @ {R / 2}%</dt><dd className="tabular-nums">{m(tax / 2)}</dd></div>
                    <div className="flex justify-between py-2.5 text-slate-500 dark:text-slate-400"><dt>or IGST @ {R}% (inter-state)</dt><dd className="tabular-nums">{m(tax)}</dd></div>
                  </>
                ) : (
                  <div className="flex justify-between py-2.5"><dt>Tax @ {R}%</dt><dd className="tabular-nums">{m(tax)}</dd></div>
                )}
                <div className="flex justify-between py-3 text-base"><dt className="font-bold">Total</dt><dd className="font-bold tabular-nums text-brand-600 dark:text-brand-400">{m(gross)}</dd></div>
              </dl>
              <p className="hint mt-3">
                Formula: {mode === "add" ? `Tax = Amount × ${R}/100` : `Net = Amount ÷ (1 + ${R}/100)`}
              </p>
            </Panel>
          </>
        ) : (
          <Panel><p className="text-sm text-slate-500 dark:text-slate-400">Enter an amount and a rate between 0 and 100%.</p></Panel>
        )}
      </div>
    </div>
  );
}
