"use client";

import { useEffect, useRef, useState } from "react";
import { Pipette, Trash2, Download } from "lucide-react";
import { Alert, CopyButton, Panel, downloadText, useCopy, useLocalStorage } from "@/app/components/ui/tool-ui";
import { ImageBar, ImageDrop, useImage } from "../shared";

type RGB = [number, number, number];
const hex = ([r, g, b]: RGB) => "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
function hsl([r, g, b]: RGB) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}
function cmyk([r, g, b]: RGB) {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k === 1) return "cmyk(0%, 0%, 0%, 100%)";
  const f = (v: number) => Math.round(((1 - v / 255 - k) / (1 - k)) * 100);
  return `cmyk(${f(r)}%, ${f(g)}%, ${f(b)}%, ${Math.round(k * 100)}%)`;
}
const lum = ([r, g, b]: RGB) => 0.299 * r + 0.587 * g + 0.114 * b;

/** Simple k-means on a downsampled image for a dominant-colour palette. */
function palette(data: Uint8ClampedArray, k = 8): RGB[] {
  const px: RGB[] = [];
  for (let i = 0; i < data.length; i += 4 * 4) if (data[i + 3] > 125) px.push([data[i], data[i + 1], data[i + 2]]);
  if (!px.length) return [];
  let cents: RGB[] = Array.from({ length: k }, (_, i) => px[Math.floor((i / k) * px.length)]);
  let counts: number[] = [];
  for (let it = 0; it < 8; it++) {
    const sums = cents.map(() => [0, 0, 0, 0]);
    for (const p of px) {
      let best = 0, bd = Infinity;
      cents.forEach((c, j) => {
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < bd) { bd = d; best = j; }
      });
      const s = sums[best];
      s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++;
    }
    cents = sums.map((s, j) => (s[3] ? [Math.round(s[0] / s[3]), Math.round(s[1] / s[3]), Math.round(s[2] / s[3])] : cents[j]) as RGB);
    counts = sums.map((s) => s[3]);
  }
  const sorted = cents.map((c, i) => ({ c, n: counts[i] })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).map((x) => x.c);
  return sorted.filter((c, i) => sorted.findIndex((d) => Math.abs(d[0] - c[0]) + Math.abs(d[1] - c[1]) + Math.abs(d[2] - c[2]) < 24) === i);
}

function ColorRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-800">
      <span className="w-12 text-xs font-semibold uppercase text-slate-500">{label}</span>
      <code className="min-w-0 flex-1 truncate text-sm text-slate-900 dark:text-white">{value}</code>
      <CopyButton text={value} label="" size="sm" className="btn-ghost" />
    </div>
  );
}

export default function ImageColorPicker() {
  const { image, load, clear, error } = useImage();
  const canvas = useRef<HTMLCanvasElement>(null);
  const loupe = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState<{ rgb: RGB; x: number; y: number; cx: number; cy: number } | null>(null);
  const [picked, setPicked] = useState<RGB | null>(null);
  const [pal, setPal] = useState<RGB[]>([]);
  const { copy } = useCopy();
  const [copiedHex, setCopiedHex] = useState("");
  const [history, setHistory] = useLocalStorage<string[]>("a2-picked-colors", []);

  useEffect(() => {
    if (!image || !canvas.current) return;
    const c = canvas.current;
    const k = Math.min(1, 1600 / Math.max(image.w, image.h));
    c.width = Math.round(image.w * k);
    c.height = Math.round(image.h * k);
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(image.img, 0, 0, c.width, c.height);
    const small = document.createElement("canvas");
    const sk = Math.min(1, 160 / Math.max(image.w, image.h));
    small.width = Math.max(1, Math.round(image.w * sk));
    small.height = Math.max(1, Math.round(image.h * sk));
    const sctx = small.getContext("2d")!;
    sctx.drawImage(image.img, 0, 0, small.width, small.height);
    setPal(palette(sctx.getImageData(0, 0, small.width, small.height).data));
    setPicked(null);
  }, [image]);

  const sample = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvas.current!;
    const r = c.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * c.width);
    const y = Math.floor(((e.clientY - r.top) / r.height) * c.height);
    if (x < 0 || y < 0 || x >= c.width || y >= c.height) return null;
    const d = c.getContext("2d")!.getImageData(x, y, 1, 1).data;
    const l = loupe.current;
    if (l) {
      const lc = l.getContext("2d")!;
      lc.imageSmoothingEnabled = false;
      lc.clearRect(0, 0, l.width, l.height);
      lc.drawImage(c, x - 7, y - 7, 15, 15, 0, 0, l.width, l.height);
      lc.strokeStyle = lum([d[0], d[1], d[2]]) > 140 ? "#000" : "#fff";
      lc.lineWidth = 2;
      const cell = l.width / 15;
      lc.strokeRect(7 * cell, 7 * cell, cell, cell);
    }
    return { rgb: [d[0], d[1], d[2]] as RGB, x, y, cx: e.clientX - r.left, cy: e.clientY - r.top };
  };

  const pick = (rgb: RGB) => {
    setPicked(rgb);
    const h = hex(rgb);
    setHistory((hs) => [h, ...hs.filter((x) => x !== h)].slice(0, 24));
  };

  const eyeDropper = async () => {
    const ED = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
    if (!ED) return;
    try {
      const { sRGBHex } = await new ED().open();
      const n = parseInt(sRGBHex.slice(1), 16);
      pick([(n >> 16) & 255, (n >> 8) & 255, n & 255]);
    } catch {}
  };

  const shown = hover?.rgb ?? picked;

  if (!image) return <div className="space-y-4"><ImageDrop onFiles={load} />{error && <Alert kind="error">{error}</Alert>}</div>;

  return (
    <div className="space-y-4">
      <ImageBar image={image} onReset={clear}>
        {typeof window !== "undefined" && "EyeDropper" in window && <button type="button" onClick={eyeDropper} className="btn-secondary btn-sm"><Pipette className="h-4 w-4" /> Pick from screen</button>}
      </ImageBar>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <div className="checkerboard relative flex justify-center overflow-hidden rounded-2xl border border-slate-200 p-2 dark:border-slate-800">
            <canvas
              ref={canvas}
              className="h-auto max-h-[65vh] w-auto max-w-full cursor-crosshair touch-none"
              onPointerMove={(e) => setHover(sample(e))}
              onPointerLeave={() => setHover(null)}
              onPointerDown={(e) => { const s = sample(e); if (s) pick(s.rgb); }}
              aria-label="Click anywhere on the image to pick a colour"
              role="img"
            />
            <canvas
              ref={loupe}
              width={120}
              height={120}
              className={`pointer-events-none absolute rounded-full border-4 border-white shadow-xl transition-opacity ${hover ? "opacity-100" : "opacity-0"}`}
              style={hover ? { left: Math.max(0, hover.cx - 140), top: Math.max(0, hover.cy - 140) } : undefined}
              aria-hidden
            />
          </div>
          {pal.length > 0 && (
            <Panel title="Dominant colours" actions={<button type="button" className="btn-ghost btn-sm" onClick={() => downloadText(`:root {\n${pal.map((c, i) => `  --color-${i + 1}: ${hex(c)};`).join("\n")}\n}\n`, `${image.name}-palette.css`, "text/css")}><Download className="h-4 w-4" /> CSS</button>}>
              <div className="flex overflow-hidden rounded-xl">
                {pal.map((c) => (
                  <button key={hex(c)} type="button" onClick={() => pick(c)} className="group h-20 flex-1 transition hover:flex-[1.6]" style={{ background: hex(c) }} aria-label={`Select ${hex(c)}`}>
                    <span className={`text-[10px] font-bold opacity-0 transition group-hover:opacity-100 sm:text-xs ${lum(c) > 140 ? "text-black" : "text-white"}`}>{hex(c)}</span>
                  </button>
                ))}
              </div>
            </Panel>
          )}
        </div>
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Panel title={hover ? "Under cursor" : "Selected colour"}>
            {shown ? (
              <div className="space-y-3">
                <div className="flex h-24 items-end rounded-2xl p-3 shadow-inner" style={{ background: hex(shown) }}>
                  <span className={`text-lg font-bold ${lum(shown) > 140 ? "text-black" : "text-white"}`}>{hex(shown)}</span>
                </div>
                <ColorRow label="HEX" value={hex(shown)} />
                <ColorRow label="RGB" value={`rgb(${shown.join(", ")})`} />
                <ColorRow label="HSL" value={hsl(shown)} />
                <ColorRow label="CMYK" value={cmyk(shown)} />
                {hover && <p className="hint">Pixel {hover.x}, {hover.y} · click to select</p>}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Move over the image and click to pick a colour.</p>
            )}
          </Panel>
          <Panel title="History" actions={history.length > 0 && <button type="button" className="btn-ghost btn-sm" onClick={() => setHistory([])}><Trash2 className="h-4 w-4" /> Clear</button>}>
            {history.length ? (
              <div className="grid grid-cols-6 gap-2">
                {history.map((h) => (
                  <button key={h} type="button" title={`Copy ${h}`} onClick={() => { copy(h); setCopiedHex(h); setTimeout(() => setCopiedHex((c) => (c === h ? "" : c)), 1200); }} className={`aspect-square rounded-lg border shadow-sm transition hover:scale-110 ${copiedHex === h ? "border-brand-500 ring-2 ring-brand-500" : "border-slate-200 dark:border-slate-700"}`} style={{ background: h }} aria-label={copiedHex === h ? `Copied ${h}` : `Copy ${h}`} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Colours you pick are saved here.</p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
