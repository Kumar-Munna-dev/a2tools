"use client";

import { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { CopyButton, Panel } from "@/app/components/ui/tool-ui";

type RGB = { r: number; g: number; b: number; a: number };
const clamp = (v: number, lo = 0, hi = 255) => Math.min(hi, Math.max(lo, v));
const toHex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
const rgbToHex = ({ r, g, b, a }: RGB) => `#${toHex(r)}${toHex(g)}${toHex(b)}${a < 1 ? toHex(a * 255) : ""}`.toUpperCase();

function rgbToHsl({ r, g, b }: RGB) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return { h, s: s * 100, l: l * 100 };
}
function hslToRgb(h: number, s: number, l: number, a = 1): RGB {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const f = (n: number) => l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255, a };
}
function rgbToHsv({ r, g, b }: RGB) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = rgbToHsl({ r: r * 255, g: g * 255, b: b * 255, a: 1 }).h;
  return { h, s: max ? (d / max) * 100 : 0, v: max * 100 };
}
function rgbToCmyk({ r, g, b }: RGB) {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return { c: ((1 - r / 255 - k) / (1 - k)) * 100, m: ((1 - g / 255 - k) / (1 - k)) * 100, y: ((1 - b / 255 - k) / (1 - k)) * 100, k: k * 100 };
}
const lum = ({ r, g, b }: RGB) => {
  const ch = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
};
const contrast = (a: RGB, b: RGB) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

function parse(input: string): RGB | null {
  const s = input.trim().toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join("");
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) return { r: clamp(+m[1]), g: clamp(+m[2]), b: clamp(+m[3]), a: m[4] ? (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4]) : 1 };
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) return hslToRgb(+m[1], +m[2], +m[3], m[4] ? (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4]) : 1);
  if (typeof document !== "undefined") {
    const ctx = document.createElement("canvas").getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#010203";
      ctx.fillStyle = s;
      if (ctx.fillStyle !== "#010203" || s === "#010203") return parse(ctx.fillStyle as string);
    }
  }
  return null;
}

export default function ColorConverterPicker() {
  const [rgb, setRgb] = useState<RGB>({ r: 79, g: 70, b: 229, a: 1 });
  const [text, setText] = useState("#4F46E5");
  const [invalid, setInvalid] = useState(false);

  const update = (c: RGB, t?: string) => {
    setRgb(c);
    setText(t ?? rgbToHex(c));
    setInvalid(false);
  };

  const v = useMemo(() => {
    const hsl = rgbToHsl(rgb), hsv = rgbToHsv(rgb), cmyk = rgbToCmyk(rgb);
    const R = Math.round;
    const alpha = rgb.a < 1 ? `, ${+rgb.a.toFixed(2)}` : "";
    return {
      hsl,
      formats: [
        ["HEX", rgbToHex(rgb)],
        ["RGB", `rgb${alpha ? "a" : ""}(${R(rgb.r)}, ${R(rgb.g)}, ${R(rgb.b)}${alpha})`],
        ["HSL", `hsl${alpha ? "a" : ""}(${R(hsl.h)}, ${R(hsl.s)}%, ${R(hsl.l)}%${alpha})`],
        ["HSV", `hsv(${R(hsv.h)}, ${R(hsv.s)}%, ${R(hsv.v)}%)`],
        ["CMYK", `cmyk(${R(cmyk.c)}%, ${R(cmyk.m)}%, ${R(cmyk.y)}%, ${R(cmyk.k)}%)`],
        ["CSS var", `--color-primary: ${rgbToHex(rgb)};`],
        ["Tailwind", `bg-[${rgbToHex(rgb)}]`],
      ] as [string, string][],
      white: contrast(rgb, { r: 255, g: 255, b: 255, a: 1 }),
      black: contrast(rgb, { r: 0, g: 0, b: 0, a: 1 }),
    };
  }, [rgb]);

  const shades = useMemo(() => [95, 85, 75, 65, 55, 45, 35, 25, 15].map((l) => hslToRgb(v.hsl.h, v.hsl.s, l)), [v.hsl.h, v.hsl.s]);
  const harmonies = useMemo(
    () => ([
      ["Complementary", [0, 180]],
      ["Analogous", [-30, 0, 30]],
      ["Triadic", [0, 120, 240]],
      ["Split", [0, 150, 210]],
    ] as [string, number[]][]).map(([n, offs]) => [n, offs.map((o) => hslToRgb((v.hsl.h + o + 360) % 360, v.hsl.s, v.hsl.l))] as const),
    [v.hsl]
  );

  const grade = (c: number) => (c >= 7 ? "AAA" : c >= 4.5 ? "AA" : c >= 3 ? "AA Large" : "Fail");
  const fg = v.white > v.black ? "#fff" : "#000";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="space-y-6">
        <div className="card overflow-hidden">
          <div className="flex h-44 items-end justify-between p-5 transition-colors" style={{ background: `rgba(${rgb.r},${rgb.g},${rgb.b},${rgb.a})`, color: fg }}>
            <span className="font-mono text-2xl font-bold">{rgbToHex(rgb)}</span>
            <button type="button" onClick={() => update({ r: Math.random() * 255, g: Math.random() * 255, b: Math.random() * 255, a: 1 })} className="rounded-xl bg-black/15 p-2 backdrop-blur hover:bg-black/25" aria-label="Random color">
              <Shuffle className="h-5 w-5" />
            </button>
          </div>
          <div className="space-y-4 p-5">
            <div className="flex gap-3">
              <label className="relative h-11 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-slate-300 dark:border-slate-700" style={{ background: rgbToHex({ ...rgb, a: 1 }) }}>
                <span className="sr-only">Pick a color</span>
                <input type="color" value={rgbToHex({ ...rgb, a: 1 }).toLowerCase()} onChange={(e) => update({ ...parse(e.target.value)!, a: rgb.a })} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
              </label>
              <div className="flex-1">
                <label htmlFor="color-in" className="sr-only">Color value</label>
                <input
                  id="color-in"
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    const p = parse(e.target.value);
                    setInvalid(!p);
                    if (p) setRgb(p);
                  }}
                  className={`input font-mono ${invalid ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15" : ""}`}
                  placeholder="#4F46E5, rgb(…), hsl(…), red"
                />
              </div>
            </div>
            {invalid && <p className="text-xs text-rose-600 dark:text-rose-400">Unrecognised colour. Try HEX, rgb(), hsl() or a CSS name.</p>}
            {(["r", "g", "b"] as const).map((k) => (
              <div key={k} className="flex items-center gap-3">
                <span className="w-4 text-sm font-bold uppercase text-slate-500">{k}</span>
                <input type="range" min={0} max={255} value={Math.round(rgb[k])} onChange={(e) => update({ ...rgb, [k]: +e.target.value })} className="flex-1" aria-label={`${k.toUpperCase()} channel`} />
                <span className="w-9 text-right font-mono text-sm tabular-nums">{Math.round(rgb[k])}</span>
              </div>
            ))}
            <div className="flex items-center gap-3">
              <span className="w-4 text-sm font-bold text-slate-500">A</span>
              <input type="range" min={0} max={1} step={0.01} value={rgb.a} onChange={(e) => update({ ...rgb, a: +e.target.value })} className="flex-1" aria-label="Alpha" />
              <span className="w-9 text-right font-mono text-sm tabular-nums">{Math.round(rgb.a * 100)}%</span>
            </div>
          </div>
        </div>

        <Panel title="Contrast (WCAG)">
          <div className="grid grid-cols-2 gap-3">
            {[["White text", "#fff", v.white], ["Black text", "#000", v.black]].map(([l, c, r]) => (
              <div key={l as string} className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="p-4 text-center text-lg font-bold" style={{ background: rgbToHex({ ...rgb, a: 1 }), color: c as string }}>Aa</div>
                <div className="p-3 text-center text-sm">
                  <p className="font-semibold">{(r as number).toFixed(2)} : 1</p>
                  <p className={`text-xs font-bold ${grade(r as number) === "Fail" ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>{l as string} · {grade(r as number)}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="space-y-6">
        <Panel title="Formats">
          <dl className="divide-y divide-slate-100 dark:divide-slate-800">
            {v.formats.map(([k, val]) => (
              <div key={k} className="flex items-center justify-between gap-3 py-2">
                <dt className="w-20 shrink-0 text-sm font-medium text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="min-w-0 flex-1 truncate font-mono text-sm text-slate-900 dark:text-white">{val}</dd>
                <CopyButton text={val} label="" size="sm" className="btn-ghost" />
              </div>
            ))}
          </dl>
        </Panel>

        <Panel title="Tints & shades">
          <div className="grid grid-cols-9 overflow-hidden rounded-xl">
            {shades.map((c, i) => (
              <button key={i} type="button" onClick={() => update(c)} title={rgbToHex(c)} aria-label={`Use ${rgbToHex(c)}`} className="h-14 transition hover:scale-y-110" style={{ background: rgbToHex(c) }} />
            ))}
          </div>
          <div className="mt-1 grid grid-cols-9 text-center font-mono text-[10px] text-slate-500">
            {[50, 100, 200, 300, 400, 500, 600, 700, 800].map((n) => <span key={n}>{n}</span>)}
          </div>
        </Panel>

        <Panel title="Color harmonies">
          <div className="grid gap-3 sm:grid-cols-2">
            {harmonies.map(([name, cols]) => (
              <div key={name}>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{name}</p>
                <div className="flex overflow-hidden rounded-xl">
                  {cols.map((c, i) => (
                    <button key={i} type="button" onClick={() => update(c)} title={rgbToHex(c)} aria-label={`Use ${rgbToHex(c)}`} className="h-12 flex-1" style={{ background: rgbToHex(c) }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
