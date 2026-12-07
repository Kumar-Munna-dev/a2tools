"use client";

import { useId } from "react";

export const CURRENCIES = [
  { code: "INR", locale: "en-IN", symbol: "₹" },
  { code: "USD", locale: "en-US", symbol: "$" },
  { code: "EUR", locale: "de-DE", symbol: "€" },
  { code: "GBP", locale: "en-GB", symbol: "£" },
  { code: "AED", locale: "en-AE", symbol: "د.إ" },
  { code: "JPY", locale: "ja-JP", symbol: "¥" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

export function money(n: number, code: CurrencyCode = "INR", digits = 2) {
  const c = CURRENCIES.find((x) => x.code === code)!;
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat(c.locale, {
    style: "currency",
    currency: code,
    maximumFractionDigits: code === "JPY" ? 0 : digits,
    minimumFractionDigits: code === "JPY" ? 0 : Math.min(digits, 2),
  }).format(n);
}

export const num = (s: string) => {
  const v = parseFloat(String(s).replace(/,/g, ""));
  return Number.isFinite(v) ? v : NaN;
};

export function CurrencySelect({ value, onChange }: { value: CurrencyCode; onChange: (c: CurrencyCode) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">Currency</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as CurrencyCode)} className="input">
        {CURRENCIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.symbol} {c.code}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Numeric input with optional prefix/suffix adornment. */
export function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  placeholder,
  min,
  max,
  step = "any",
  hint,
}: {
  label: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number | "any";
  hint?: React.ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500 dark:text-slate-400">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`input text-base tabular-nums ${prefix ? "pl-9" : ""} ${suffix ? "pr-14" : ""}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500 dark:text-slate-400">
            {suffix}
          </span>
        )}
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}
