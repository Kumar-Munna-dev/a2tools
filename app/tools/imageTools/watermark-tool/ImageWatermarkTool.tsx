"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Type, ImageIcon, Archive, Loader2 } from "lucide-react";
import { Alert, FileDrop, Panel, Segmented, Slider, Toggle, canvasToBlob, downloadBlob, baseName } from "@/app/components/ui/tool-ui";
import { ExportPanel, ImageBar, ImageDrop, Stage, readImage, useExport, useImage, makeCanvas, type LoadedImage } from "../shared";

type Pos = "tl" | "tc" | "tr" | "ml" | "mc" | "mr" | "bl" | "bc" | "br";
const POSITIONS: Pos[] = ["tl", "tc", "tr", "ml", "mc", "mr", "bl", "bc", "br"];
const FONTS = ["Inter, system-ui, sans-serif", "Georgia, serif", "'Courier New', monospace", "Impact, sans-serif", "'Brush Script MT', cursive", "'Nirmala UI', 'Mangal', sans-serif"];

type Cfg = {
  kind: "text" | "logo";
  text: string;
  font: string;
  bold: boolean;
  color: string;
  size: number; // % of image width
  opacity: number;
  rotation: number;
  pos: Pos;
  margin: number;
  tiled: boolean;
  gap: number;
  stroke: boolean;
  logo: HTMLImageElement | null;
};

function paint(img: HTMLImageElement, cfg: Cfg, maxSide?: number) {
  const k = maxSide ? Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight)) : 1;
  const W = img.naturalWidth * k, H = img.naturalHeight * k;
  const [c, ctx] = makeCanvas(W, H);
  ctx.drawImage(img, 0, 0, c.width, c.height);

  // measure the mark
  let mw = 0, mh = 0;
  const fontPx = (cfg.size / 100) * W * 0.35;
  if (cfg.kind === "text") {
    ctx.font = `${cfg.bold ? "700" : "400"} ${fontPx}px ${cfg.font}`;
    mw = ctx.measureText(cfg.text).width;
    mh = fontPx;
  } else if (cfg.logo) {
    mw = (cfg.size / 100) * W;
    mh = mw * (cfg.logo.naturalHeight / cfg.logo.naturalWidth);
  } else return c;

  const drawMark = (cx: number, cy: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((cfg.rotation * Math.PI) / 180);
    if (cfg.kind === "text") {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (cfg.stroke) {
        ctx.lineWidth = Math.max(1, fontPx / 14);
        ctx.strokeStyle = "rgba(0,0,0,0.6)";
        ctx.strokeText(cfg.text, 0, 0);
      }
      ctx.fillStyle = cfg.color;
      ctx.fillText(cfg.text, 0, 0);
    } else ctx.drawImage(cfg.logo!, -mw / 2, -mh / 2, mw, mh);
    ctx.restore();
  };

  ctx.globalAlpha = cfg.opacity / 100;
  if (cfg.tiled) {
    const stepX = mw + (cfg.gap / 100) * W, stepY = mh + (cfg.gap / 100) * W;
    for (let y = -H; y < 2 * H; y += stepY) for (let x = -W + ((y / stepY) % 2 ? stepX / 2 : 0); x < 2 * W; x += stepX) drawMark(x, y);
  } else {
    const m = (cfg.margin / 100) * Math.min(W, H);
    const col = cfg.pos[1], row = cfg.pos[0];
    const x = col === "l" ? m + mw / 2 : col === "r" ? W - m - mw / 2 : W / 2;
    const y = row === "t" ? m + mh / 2 : row === "b" ? H - m - mh / 2 : H / 2;
    drawMark(x, y);
  }
  ctx.globalAlpha = 1;
  return c;
}

export default function ImageWatermarkTool() {
  const { image, load, clear, error } = useImage();
  const [extra, setExtra] = useState<LoadedImage[]>([]);
  const [cfg, setCfg] = useState<Cfg>({ kind: "text", text: "© Your Name", font: FONTS[0], bold: true, color: "#ffffff", size: 30, opacity: 60, rotation: 0, pos: "br", margin: 3, tiled: false, gap: 12, stroke: true, logo: null });
  const [batchBusy, setBatchBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const exp = useExport("image/jpeg", 0.92);
  const set = <K extends keyof Cfg>(k: K, v: Cfg[K]) => setCfg((c) => ({ ...c, [k]: v }));

  const preview = useCallback(() => {
    if (!image || !box.current) return;
    const c = paint(image.img, cfg, 1000);
    c.className = "h-auto max-h-[60vh] w-auto max-w-full";
    box.current.replaceChildren(c);
  }, [image, cfg]);
  useEffect(preview, [preview]);

  const onLogo = async (fs: File[]) => {
    if (!fs[0]) return;
    const l = await readImage(fs[0]);
    setCfg((c) => ({ ...c, kind: "logo", logo: l.img, size: 20 }));
  };

  const batch = async () => {
    setBatchBusy(true);
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    const ext = exp.format === "image/jpeg" ? "jpg" : exp.format === "image/webp" ? "webp" : "png";
    for (const im of [image!, ...extra]) {
      const blob = await canvasToBlob(paint(im.img, cfg), exp.format, exp.quality);
      zip.file(`${baseName(im.file.name)}-watermarked.${ext}`, blob);
    }
    downloadBlob(await zip.generateAsync({ type: "blob" }), "watermarked-images.zip");
    setBatchBusy(false);
  };

  if (!image)
    return (
      <div className="space-y-4">
        <ImageDrop multiple onFiles={async (fs) => { await load(fs.slice(0, 1)); setExtra(await Promise.all(fs.slice(1).map(readImage))); }} hint="Add several images to watermark them all at once" />
        {error && <Alert kind="error">{error}</Alert>}
      </div>
    );

  return (
    <div className="space-y-4">
      <ImageBar image={image} onReset={() => { clear(); setExtra([]); }}>{extra.length > 0 && <span className="badge">+{extra.length} more</span>}</ImageBar>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Stage><div ref={box} className="flex items-center justify-center" /></Stage>
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Panel title="Watermark">
            <div className="space-y-4">
              <Segmented ariaLabel="Watermark type" value={cfg.kind} onChange={(v) => set("kind", v)} options={[{ value: "text", label: <span className="flex items-center gap-1.5"><Type className="h-4 w-4" /> Text</span> }, { value: "logo", label: <span className="flex items-center gap-1.5"><ImageIcon className="h-4 w-4" /> Logo</span> }]} />
              {cfg.kind === "text" ? (
                <>
                  <input value={cfg.text} onChange={(e) => set("text", e.target.value)} className="input" aria-label="Watermark text" />
                  <div className="flex gap-2">
                    <select value={cfg.font} onChange={(e) => set("font", e.target.value)} className="input flex-1" aria-label="Font">
                      {FONTS.map((f) => <option key={f} value={f}>{f.split(",")[0].replace(/'/g, "")}</option>)}
                    </select>
                    <input type="color" value={cfg.color} onChange={(e) => set("color", e.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700" aria-label="Text colour" />
                  </div>
                  <div className="flex flex-wrap gap-4">
                    <Toggle checked={cfg.bold} onChange={(v) => set("bold", v)} label="Bold" />
                    <Toggle checked={cfg.stroke} onChange={(v) => set("stroke", v)} label="Outline" />
                  </div>
                </>
              ) : (
                <>
                  <FileDrop compact accept="image/*" onFiles={onLogo} title={cfg.logo ? "Replace logo" : "Upload logo (PNG with transparency works best)"} />
                </>
              )}
              <Slider label="Size" value={cfg.size} onChange={(v) => set("size", v)} min={3} max={100} suffix="%" />
              <Slider label="Opacity" value={cfg.opacity} onChange={(v) => set("opacity", v)} min={5} max={100} suffix="%" />
              <Slider label="Rotation" value={cfg.rotation} onChange={(v) => set("rotation", v)} min={-90} max={90} suffix="°" />
            </div>
          </Panel>
          <Panel title="Position">
            <div className="space-y-4">
              <Toggle checked={cfg.tiled} onChange={(v) => { set("tiled", v); if (v && cfg.rotation === 0) set("rotation", -30); }} label="Tile across image" description="Repeat the mark in a pattern; harder to crop out." />
              {cfg.tiled ? (
                <Slider label="Spacing" value={cfg.gap} onChange={(v) => set("gap", v)} min={0} max={50} suffix="%" />
              ) : (
                <>
                  <div className="mx-auto grid w-36 grid-cols-3 gap-1.5" role="radiogroup" aria-label="Position">
                    {POSITIONS.map((p) => (
                      <button key={p} type="button" role="radio" aria-checked={cfg.pos === p} aria-label={p} onClick={() => set("pos", p)} className={`aspect-square rounded-lg border transition ${cfg.pos === p ? "border-brand-500 bg-brand-500" : "border-slate-200 bg-slate-50 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"}`} />
                    ))}
                  </div>
                  <Slider label="Margin" value={cfg.margin} onChange={(v) => set("margin", v)} min={0} max={20} suffix="%" />
                </>
              )}
            </div>
          </Panel>
          <Panel title="Export">
            <ExportPanel exp={exp} render={() => paint(image.img, cfg)} fileName={`${image.name}-watermarked`} />
            {extra.length > 0 && (
              <button type="button" onClick={batch} disabled={batchBusy} className="btn-secondary mt-3 w-full">
                {batchBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />} Watermark all {extra.length + 1} as ZIP
              </button>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
