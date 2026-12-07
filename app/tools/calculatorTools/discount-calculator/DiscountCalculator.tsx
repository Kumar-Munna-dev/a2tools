"use client";

import { useState } from "react";
import { Panel, Segmented, Stat } from "@/app/components/ui/tool-ui";
import { CurrencySelect, NumberField, money, num, type CurrencyCode } from "../shared";

export default function DiscountCalculator() {
  const [price, setPrice] = useState("1999");
  const [type, setType] = useState<"percent" | "flat">("percent");
  const [d1, setD1] = useState("20");
  const [d2, setD2] = useState("");
  const [tax, setTax] = useState("");
  const [qty, setQty] = useState("1");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");

  const q = Math.max(1, Math.floor(num(qty) || 1));
  const P = num(price) * q;
  const first = type === "percent" ? (P * Math.min(100, Math.max(0, num(d1) || 0))) / 100 : Math.min(P, Math.max(0, (num(d1) || 0) * q));
  const afterFirst = P - first;
  const second = (afterFirst * Math.min(100, Math.max(0, num(d2) || 0))) / 100;
  const afterDiscount = afterFirst - second;
  const taxAmt = (afterDiscount * Math.max(0, num(tax) || 0)) / 100;
  const final = afterDiscount + taxAmt;
  const saved = P - afterDiscount;
  const effective = P > 0 ? (saved / P) * 100 : 0;
  const valid = P > 0;
  const m = (n: number) => money(n, currency);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Price & discount">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <NumberField label="Original price (per item)" value={price} onChange={setPrice} min={0} />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <NumberField label="Quantity" value={qty} onChange={setQty} min={1} step={1} />
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="label mb-0">Discount type</span>
              <Segmented ariaLabel="Discount type" value={type} onChange={setType} options={[{ value: "percent", label: "% off" }, { value: "flat", label: "Flat amount" }]} />
            </div>
            <NumberField label={type === "percent" ? "Discount" : "Discount per item"} value={d1} onChange={setD1} min={0} suffix={type === "percent" ? "%" : undefined} />
            {type === "percent" && (
              <div className="mt-2 flex flex-wrap gap-2">
                {[5, 10, 15, 20, 25, 30, 40, 50, 70].map((v) => (
                  <button key={v} type="button" onClick={() => setD1(String(v))} className={`chip ${num(d1) === v ? "chip-active" : ""}`}>{v}%</button>
                ))}
              </div>
            )}
          </div>
          <NumberField label="Extra discount (optional)" value={d2} onChange={setD2} min={0} max={100} suffix="%" hint="Applied after the first discount, e.g. a coupon on a sale price." />
          <NumberField label="Tax after discount (optional)" value={tax} onChange={setTax} min={0} suffix="%" />
        </div>
      </Panel>

      <div className="space-y-6">
        {valid ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat accent label="Final price" value={m(final)} sub={q > 1 ? `${m(final / q)} per item` : undefined} />
              <Stat label="You save" value={m(saved)} sub={`${effective.toFixed(2)}% effective discount`} />
            </div>
            <Panel title="Breakdown">
              <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                <div className="flex justify-between py-2.5"><dt>Original price{q > 1 ? ` × ${q}` : ""}</dt><dd className="tabular-nums">{m(P)}</dd></div>
                <div className="flex justify-between py-2.5 text-emerald-700 dark:text-emerald-400"><dt>Discount {type === "percent" ? `(${num(d1) || 0}%)` : ""}</dt><dd className="tabular-nums">− {m(first)}</dd></div>
                {second > 0 && <div className="flex justify-between py-2.5 text-emerald-700 dark:text-emerald-400"><dt>Extra discount ({num(d2)}%)</dt><dd className="tabular-nums">− {m(second)}</dd></div>}
                <div className="flex justify-between py-2.5"><dt>Price after discount</dt><dd className="font-semibold tabular-nums">{m(afterDiscount)}</dd></div>
                {taxAmt > 0 && <div className="flex justify-between py-2.5"><dt>Tax ({num(tax)}%)</dt><dd className="tabular-nums">+ {m(taxAmt)}</dd></div>}
                <div className="flex justify-between py-3 text-base font-bold"><dt>Final price</dt><dd className="tabular-nums text-brand-600 dark:text-brand-400">{m(final)}</dd></div>
              </dl>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-slate-400"><span>You pay {(100 - effective).toFixed(1)}%</span><span>You save {effective.toFixed(1)}%</span></div>
                <div className="flex h-3 overflow-hidden rounded-full bg-emerald-200 dark:bg-emerald-500/30">
                  <div className="h-full bg-brand-500" style={{ width: `${100 - effective}%` }} />
                </div>
              </div>
            </Panel>
          </>
        ) : (
          <Panel><p className="text-sm text-slate-500 dark:text-slate-400">Enter the original price to see the sale price.</p></Panel>
        )}
      </div>
    </div>
  );
}
