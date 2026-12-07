"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Undo2, Eye } from "lucide-react";
import { Alert, Panel, Slider } from "@/app/components/ui/tool-ui";
import { ExportPanel, ImageBar, ImageDrop, Stage, useExport, useImage, makeCanvas } from "../shared";

type F = { brightness: number; contrast: number; saturate: number; hue: number; blur: number; grayscale: number; sepia: number; invert: number; warmth: number; vignette: number };
const BASE: F = { brightness: 100, contrast: 100, saturate: 100, hue: 0, blur: 0, grayscale: 0, sepia: 0, invert: 0, warmth: 0, vignette: 0 };
const PRESETS: { name: string; f: Partial<F> }[] = [
  { name: "Original", f: {} },
  { name: "Vivid", f: { saturate: 145, contrast: 112 } },
  { name: "B&W", f: { grayscale: 100, contrast: 115 } },
  { name: "Vintage", f: { sepia: 45, contrast: 90, brightness: 105, saturate: 80, vignette: 40 } },
  { name: "Warm", f: { warmth: 35, saturate: 110 } },
  { name: "Cool", f: { warmth: -35, brightness: 103 } },
  { name: "Fade", f: { contrast: 80, brightness: 110, saturate: 75 } },
  { name: "Drama", f: { contrast: 140, saturate: 85, brightness: 95, vignette: 55 } },
  { name: "Noir", f: { grayscale: 100, contrast: 160, brightness: 90, vignette: 50 } },
  { name: "Invert", f: { invert: 100 } },
];
const SLIDERS: { k: keyof F; label: string; min: number; max: number; suffix: string }[] = [
  { k: "brightness", label: "Brightness", min: 0, max: 200, suffix: "%" },
  { k: "contrast", label: "Contrast", min: 0, max: 200, suffix: "%" },
  { k: "saturate", label: "Saturation", min: 0, max: 300, suffix: "%" },
  { k: "warmth", label: "Warmth", min: -100, max: 100, suffix: "" },
  { k: "hue", label: "Hue", min: -180, max: 180, suffix: "°" },
  { k: "grayscale", label: "Grayscale", min: 0, max: 100, suffix: "%" },
  { k: "sepia", label: "Sepia", min: 0, max: 100, suffix: "%" },
  { k: "blur", label: "Blur", min: 0, max: 20, suffix: " px" },
  { k: "vignette", label: "Vignette", min: 0, max: 100, suffix: "%" },
  { k: "invert", label: "Invert", min: 0, max: 100, suffix: "%" },
];

const cssFilter = (f: F, scale = 1) =>
  `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturate}%) hue-rotate(${f.hue}deg) grayscale(${f.grayscale}%) sepia(${f.sepia}%) invert(${f.invert}%) blur(${f.blur * scale}px)`;

function paint(img: HTMLImageElement, f: F, maxSide?: number) {
  const k = maxSide ? Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight)) : 1;
  const [c, ctx] = makeCanvas(img.naturalWidth * k, img.naturalHeight * k);
  // blur is relative to the full-size image so preview and export look the same
  ctx.filter = cssFilter(f, k * Math.max(img.naturalWidth, img.naturalHeight) / 1000);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  ctx.filter = "none";
  if (f.warmth) {
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = f.warmth > 0 ? `rgba(255,140,0,${f.warmth / 160})` : `rgba(0,120,255,${-f.warmth / 160})`;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalCompositeOperation = "source-over";
  }
  if (f.vignette) {
    const g = ctx.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.3, c.width / 2, c.height / 2, Math.hypot(c.width, c.height) / 2);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, `rgba(0,0,0,${f.vignette / 110})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  return c;
}

export default function ImageFilterTool() {
  const { image, load, clear, error } = useImage();
  const [f, setF] = useState<F>(BASE);
  const [active, setActive] = useState("Original");
  const [compare, setCompare] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const thumbs = useRef<Record<string, string>>({});
  const [thumbTick, setThumbTick] = useState(0);
  const exp = useExport("image/jpeg", 0.92);

  const draw = useCallback(() => {
    if (!image || !box.current) return;
    const c = paint(image.img, compare ? BASE : f, 1000);
    c.className = "h-auto max-h-[60vh] w-auto max-w-full";
    box.current.replaceChildren(c);
  }, [image, f, compare]);
  useEffect(draw, [draw]);

  useEffect(() => {
    if (!image) return;
    thumbs.current = Object.fromEntries(PRESETS.map((p) => [p.name, paint(image.img, { ...BASE, ...p.f }, 120).toDataURL("image/jpeg", 0.7)]));
    setThumbTick((t) => t + 1);
  }, [image]);

  if (!image) return <div className="space-y-4"><ImageDrop onFiles={load} />{error && <Alert kind="error">{error}</Alert>}</div>;

  const changed = JSON.stringify(f) !== JSON.stringify(BASE);

  return (
    <div className="space-y-4">
      <ImageBar image={image} onReset={() => { clear(); setF(BASE); setActive("Original"); }} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <div className="relative">
            <Stage><div ref={box} className="flex items-center justify-center" /></Stage>
            <button
              type="button"
              className="btn-secondary btn-sm absolute bottom-3 right-3 select-none shadow-lg"
              onPointerDown={() => setCompare(true)}
              onPointerUp={() => setCompare(false)}
              onPointerLeave={() => setCompare(false)}
              onKeyDown={(e) => e.key === " " && setCompare(true)}
              onKeyUp={() => setCompare(false)}
              disabled={!changed}
            >
              <Eye className="h-4 w-4" /> Hold to compare
            </button>
          </div>
          <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2" data-tick={thumbTick}>
            {PRESETS.map((p) => (
              <button key={p.name} type="button" onClick={() => { setF({ ...BASE, ...p.f }); setActive(p.name); }} className={`shrink-0 rounded-xl p-1 text-center transition ${active === p.name ? "ring-2 ring-brand-500" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {thumbs.current[p.name] ? <img src={thumbs.current[p.name]} alt="" className="h-16 w-16 rounded-lg object-cover" /> : <span className="block h-16 w-16 rounded-lg bg-slate-200 dark:bg-slate-700" />}
                <span className="mt-1 block text-xs font-medium text-slate-700 dark:text-slate-300">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Panel title="Adjust" actions={changed && <button type="button" onClick={() => { setF(BASE); setActive("Original"); }} className="btn-ghost btn-sm"><Undo2 className="h-4 w-4" /> Reset</button>}>
            <div className="max-h-[52vh] space-y-4 overflow-y-auto pr-1">
              {SLIDERS.map((s) => (
                <Slider key={s.k} label={s.label} value={f[s.k]} onChange={(v) => { setF({ ...f, [s.k]: v }); setActive(""); }} min={s.min} max={s.max} suffix={s.suffix} />
              ))}
            </div>
          </Panel>
          <Panel title="Export">
            <ExportPanel exp={exp} render={() => paint(image.img, f)} fileName={`${image.name}-${(active || "edited").toLowerCase().replace(/\W+/g, "-")}`} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
