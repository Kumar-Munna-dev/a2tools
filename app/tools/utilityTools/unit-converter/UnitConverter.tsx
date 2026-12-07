"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { CopyButton, Panel, Slider } from "@/app/components/ui/tool-ui";

type Unit = { id: string; name: string; f: number } | { id: string; name: string; to: (v: number) => number; from: (v: number) => number };
type Cat = { name: string; base: string; units: Unit[] };

const CATS: Record<string, Cat> = {
  length: { name: "Length", base: "m", units: [
    { id: "mm", name: "Millimetre (mm)", f: 0.001 }, { id: "cm", name: "Centimetre (cm)", f: 0.01 }, { id: "m", name: "Metre (m)", f: 1 },
    { id: "km", name: "Kilometre (km)", f: 1000 }, { id: "in", name: "Inch (in)", f: 0.0254 }, { id: "ft", name: "Foot (ft)", f: 0.3048 },
    { id: "yd", name: "Yard (yd)", f: 0.9144 }, { id: "mi", name: "Mile (mi)", f: 1609.344 }, { id: "nmi", name: "Nautical mile", f: 1852 }, { id: "um", name: "Micrometre (µm)", f: 1e-6 },
  ] },
  weight: { name: "Weight", base: "kg", units: [
    { id: "mg", name: "Milligram (mg)", f: 1e-6 }, { id: "g", name: "Gram (g)", f: 0.001 }, { id: "kg", name: "Kilogram (kg)", f: 1 },
    { id: "t", name: "Tonne (t)", f: 1000 }, { id: "oz", name: "Ounce (oz)", f: 0.028349523125 }, { id: "lb", name: "Pound (lb)", f: 0.45359237 },
    { id: "st", name: "Stone (st)", f: 6.35029318 }, { id: "ct", name: "Carat (ct)", f: 0.0002 }, { id: "tola", name: "Tola", f: 0.01166381 },
  ] },
  temperature: { name: "Temperature", base: "c", units: [
    { id: "c", name: "Celsius (°C)", to: (v) => v, from: (v) => v },
    { id: "f", name: "Fahrenheit (°F)", to: (v) => ((v - 32) * 5) / 9, from: (v) => (v * 9) / 5 + 32 },
    { id: "k", name: "Kelvin (K)", to: (v) => v - 273.15, from: (v) => v + 273.15 },
  ] },
  area: { name: "Area", base: "m2", units: [
    { id: "cm2", name: "Square cm", f: 1e-4 }, { id: "m2", name: "Square metre", f: 1 }, { id: "km2", name: "Square km", f: 1e6 },
    { id: "ha", name: "Hectare", f: 10000 }, { id: "acre", name: "Acre", f: 4046.8564224 }, { id: "ft2", name: "Square foot", f: 0.09290304 },
    { id: "in2", name: "Square inch", f: 0.00064516 }, { id: "yd2", name: "Square yard", f: 0.83612736 }, { id: "mi2", name: "Square mile", f: 2589988.110336 },
    { id: "bigha", name: "Bigha (UP/Raj., approx.)", f: 2529.29 }, { id: "gaj", name: "Gaj (sq. yard)", f: 0.83612736 },
  ] },
  volume: { name: "Volume", base: "l", units: [
    { id: "ml", name: "Millilitre (ml)", f: 0.001 }, { id: "l", name: "Litre (L)", f: 1 }, { id: "m3", name: "Cubic metre", f: 1000 },
    { id: "tsp", name: "Teaspoon (US)", f: 0.00492892 }, { id: "tbsp", name: "Tablespoon (US)", f: 0.0147868 }, { id: "cup", name: "Cup (US)", f: 0.236588 },
    { id: "floz", name: "Fluid ounce (US)", f: 0.0295735 }, { id: "gal", name: "Gallon (US)", f: 3.78541 }, { id: "galuk", name: "Gallon (UK)", f: 4.54609 }, { id: "ft3", name: "Cubic foot", f: 28.3168 },
  ] },
  speed: { name: "Speed", base: "ms", units: [
    { id: "ms", name: "Metres / second", f: 1 }, { id: "kmh", name: "Km / hour", f: 1 / 3.6 }, { id: "mph", name: "Miles / hour", f: 0.44704 },
    { id: "kn", name: "Knot", f: 0.514444 }, { id: "fts", name: "Feet / second", f: 0.3048 }, { id: "mach", name: "Mach (sea level)", f: 343 },
  ] },
  time: { name: "Time", base: "s", units: [
    { id: "ms", name: "Millisecond", f: 0.001 }, { id: "s", name: "Second", f: 1 }, { id: "min", name: "Minute", f: 60 }, { id: "h", name: "Hour", f: 3600 },
    { id: "d", name: "Day", f: 86400 }, { id: "wk", name: "Week", f: 604800 }, { id: "mo", name: "Month (avg)", f: 2629746 }, { id: "yr", name: "Year (365.24 d)", f: 31556952 },
  ] },
  data: { name: "Data", base: "B", units: [
    { id: "bit", name: "Bit", f: 0.125 }, { id: "B", name: "Byte", f: 1 }, { id: "KB", name: "Kilobyte (1000)", f: 1e3 }, { id: "MB", name: "Megabyte (1000²)", f: 1e6 },
    { id: "GB", name: "Gigabyte (1000³)", f: 1e9 }, { id: "TB", name: "Terabyte (1000⁴)", f: 1e12 }, { id: "KiB", name: "Kibibyte (1024)", f: 1024 },
    { id: "MiB", name: "Mebibyte (1024²)", f: 1048576 }, { id: "GiB", name: "Gibibyte (1024³)", f: 1073741824 }, { id: "TiB", name: "Tebibyte (1024⁴)", f: 1099511627776 },
  ] },
  pressure: { name: "Pressure", base: "pa", units: [
    { id: "pa", name: "Pascal", f: 1 }, { id: "kpa", name: "Kilopascal", f: 1000 }, { id: "bar", name: "Bar", f: 1e5 }, { id: "psi", name: "PSI", f: 6894.757 },
    { id: "atm", name: "Atmosphere", f: 101325 }, { id: "mmhg", name: "mmHg", f: 133.322 },
  ] },
  energy: { name: "Energy", base: "j", units: [
    { id: "j", name: "Joule", f: 1 }, { id: "kj", name: "Kilojoule", f: 1000 }, { id: "cal", name: "Calorie", f: 4.184 }, { id: "kcal", name: "Kilocalorie", f: 4184 },
    { id: "wh", name: "Watt-hour", f: 3600 }, { id: "kwh", name: "Kilowatt-hour (unit)", f: 3.6e6 }, { id: "btu", name: "BTU", f: 1055.06 },
  ] },
};

const toBase = (u: Unit, v: number) => ("f" in u ? v * u.f : u.to(v));
const fromBase = (u: Unit, v: number) => ("f" in u ? v / u.f : u.from(v));

const DEFAULTS: Record<string, [string, string]> = {
  length: ["cm", "in"], weight: ["kg", "lb"], temperature: ["c", "f"], area: ["m2", "ft2"], volume: ["l", "gal"],
  speed: ["kmh", "mph"], time: ["h", "min"], data: ["GB", "MB"], pressure: ["bar", "psi"], energy: ["kwh", "kj"],
};

export default function UnitConverter() {
  const [cat, setCat] = useState("length");
  const [from, setFrom] = useState("cm");
  const [to, setTo] = useState("in");
  const [value, setValue] = useState("100");
  const [precision, setPrecision] = useState(4);
  // use the visitor's number format only after hydration (the server pre-renders with en-US)
  const [locale, setLocale] = useState("en-US");
  useEffect(() => setLocale(navigator.language || "en-US"), []);

  const c = CATS[cat];
  const uFrom = c.units.find((u) => u.id === from) ?? c.units[0];
  const uTo = c.units.find((u) => u.id === to) ?? c.units[1];
  const v = parseFloat(value);
  const fmt = (n: number) => {
    if (!Number.isFinite(n)) return "—";
    if (n !== 0 && (Math.abs(n) >= 1e12 || Math.abs(n) < 1e-6)) return n.toExponential(precision);
    return parseFloat(n.toFixed(precision)).toLocaleString(locale, { maximumFractionDigits: precision });
  };
  const result = Number.isFinite(v) ? fromBase(uTo, toBase(uFrom, v)) : NaN;
  const all = useMemo(() => (Number.isFinite(v) ? c.units.map((u) => [u, fromBase(u, toBase(uFrom, v))] as const) : []), [c, uFrom, v]);
  const oneUnit = fromBase(uTo, toBase(uFrom, 1));

  const pickCat = (k: string) => {
    setCat(k);
    setFrom(DEFAULTS[k][0]);
    setTo(DEFAULTS[k][1]);
  };

  return (
    <div className="space-y-6">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Category">
        {Object.entries(CATS).map(([k, x]) => (
          <button key={k} type="button" role="tab" aria-selected={cat === k} onClick={() => pickCat(k)} className={`chip shrink-0 ${cat === k ? "chip-active" : ""}`}>{x.name}</button>
        ))}
      </div>

      <Panel>
        <div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
          <div className="space-y-2">
            <label htmlFor="uc-val" className="label">From</label>
            <input id="uc-val" type="number" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} className="input h-14 text-2xl font-semibold tabular-nums" />
            <select value={from} onChange={(e) => setFrom(e.target.value)} className="input" aria-label="From unit">
              {c.units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <button type="button" onClick={() => { setFrom(to); setTo(from); if (Number.isFinite(result)) setValue(String(parseFloat(result.toPrecision(12)))); }} className="btn-secondary mx-auto mb-14 h-12 w-12 rounded-full p-0 md:mb-[3.25rem]" aria-label="Swap units">
            <ArrowLeftRight className="h-5 w-5" />
          </button>
          <div className="space-y-2">
            <span className="label">To</span>
            <div className="flex h-14 items-center justify-between gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3.5 dark:border-brand-500/30 dark:bg-brand-500/10">
              <output className="truncate text-2xl font-bold tabular-nums text-brand-700 dark:text-brand-300" aria-live="polite">{fmt(result)}</output>
              <CopyButton text={Number.isFinite(result) ? String(parseFloat(result.toFixed(precision))) : ""} label="" size="sm" className="btn-ghost" />
            </div>
            <select value={to} onChange={(e) => setTo(e.target.value)} className="input" aria-label="To unit">
              {c.units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            1 {uFrom.name.split(" (")[0]} = <strong className="text-slate-900 dark:text-white">{fmt(oneUnit)}</strong> {uTo.name.split(" (")[0]}
          </p>
          <div className="w-full sm:w-60"><Slider label="Decimal places" value={precision} onChange={setPrecision} min={0} max={10} /></div>
        </div>
      </Panel>

      {all.length > 0 && (
        <Panel title={`${fmt(v)} ${uFrom.name.split(" (")[0]} in all ${c.name.toLowerCase()} units`}>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {all.map(([u, n]) => (
              <li key={u.id}>
                <button type="button" onClick={() => setTo(u.id)} className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition ${u.id === to ? "border-brand-400 bg-brand-50 dark:border-brand-500/50 dark:bg-brand-500/10" : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"}`}>
                  <span className="truncate text-slate-600 dark:text-slate-400">{u.name}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-slate-900 dark:text-white">{fmt(n)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
