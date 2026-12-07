"use client";

import { useEffect, useRef, useState } from "react";
import Cropper from "cropperjs";
import "cropperjs/dist/cropper.css";
import { Lock, Unlock, Crop as CropIcon, Maximize, RotateCcw, RotateCw } from "lucide-react";
import { Alert, Panel, Segmented, Toggle } from "@/app/components/ui/tool-ui";
import { ExportPanel, ImageBar, ImageDrop, useExport, useImage, makeCanvas } from "../shared";

const ASPECTS = [
  { label: "Free", v: NaN },
  { label: "1:1", v: 1 },
  { label: "4:3", v: 4 / 3 },
  { label: "3:2", v: 3 / 2 },
  { label: "16:9", v: 16 / 9 },
  { label: "9:16", v: 9 / 16 },
  { label: "4:5", v: 4 / 5 },
];
const SIZE_PRESETS = [
  { label: "HD 1280×720", w: 1280, h: 720 },
  { label: "Full HD 1920×1080", w: 1920, h: 1080 },
  { label: "Instagram 1080×1080", w: 1080, h: 1080 },
  { label: "YouTube thumb 1280×720", w: 1280, h: 720 },
  { label: "Passport 600×600", w: 600, h: 600 },
  { label: "Facebook cover 820×312", w: 820, h: 312 },
];

export default function ImageResizerCropper() {
  const { image, load, clear, loading, error } = useImage();
  const imgRef = useRef<HTMLImageElement>(null);
  const cropper = useRef<Cropper | null>(null);
  const [cropOn, setCropOn] = useState(true);
  const [aspect, setAspect] = useState(NaN);
  const [area, setArea] = useState({ w: 0, h: 0 });
  const [unit, setUnit] = useState<"px" | "%">("px");
  const [w, setW] = useState(0);
  const [h, setH] = useState(0);
  const [pct, setPct] = useState(100);
  const [lock, setLock] = useState(true);
  const [touched, setTouched] = useState(false);
  const exp = useExport("image/jpeg", 0.9);

  // set up / tear down cropper whenever the image or crop mode changes
  useEffect(() => {
    if (!image || !imgRef.current) return;
    if (!cropOn) {
      setArea({ w: image.w, h: image.h });
      return;
    }
    const c = new Cropper(imgRef.current, {
      viewMode: 1,
      autoCropArea: 1,
      aspectRatio: aspect,
      background: false,
      responsive: true,
      checkOrientation: false,
      crop(e) {
        setArea({ w: Math.round(e.detail.width), h: Math.round(e.detail.height) });
      },
    });
    cropper.current = c;
    return () => {
      c.destroy();
      cropper.current = null;
    };
  }, [image, cropOn]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    cropper.current?.setAspectRatio(aspect);
  }, [aspect]);

  // output size follows the crop area until the user types their own
  useEffect(() => {
    if (!touched && area.w) {
      setW(area.w);
      setH(area.h);
    }
  }, [area, touched]);

  const ratio = area.w && area.h ? area.w / area.h : 1;
  const outW = unit === "%" ? Math.round((area.w * pct) / 100) : w;
  const outH = unit === "%" ? Math.round((area.h * pct) / 100) : h;

  const setWidth = (v: number) => {
    setTouched(true);
    setW(v);
    if (lock) setH(Math.max(1, Math.round(v / ratio)));
  };
  const setHeight = (v: number) => {
    setTouched(true);
    setH(v);
    if (lock) setW(Math.max(1, Math.round(v * ratio)));
  };
  const preset = (p: { w: number; h: number }) => {
    setUnit("px");
    setTouched(true);
    setW(p.w);
    setH(p.h);
    if (cropOn) setAspect(p.w / p.h);
  };

  const render = () => {
    if (!image) throw new Error("No image");
    if (cropOn && cropper.current) {
      return cropper.current.getCroppedCanvas({ width: outW, height: outH, imageSmoothingEnabled: true, imageSmoothingQuality: "high" });
    }
    const [c, ctx] = makeCanvas(outW, outH);
    ctx.drawImage(image.img, 0, 0, c.width, c.height);
    return c;
  };

  if (!image) {
    return (
      <div className="space-y-4">
        <ImageDrop onFiles={load} />
        {loading && <p className="text-sm text-slate-500">Loading image…</p>}
        {error && <Alert kind="error">{error}</Alert>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ImageBar image={image} onReset={() => { clear(); setTouched(false); }} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Segmented ariaLabel="Mode" value={cropOn ? "crop" : "resize"} onChange={(v) => { setCropOn(v === "crop"); setTouched(false); }} options={[{ value: "crop", label: <span className="flex items-center gap-1.5"><CropIcon className="h-4 w-4" /> Crop & resize</span> }, { value: "resize", label: <span className="flex items-center gap-1.5"><Maximize className="h-4 w-4" /> Resize only</span> }]} />
            {cropOn && (
              <div className="ml-auto flex gap-1">
                <button type="button" className="btn-ghost btn-sm" onClick={() => cropper.current?.rotate(-90)} aria-label="Rotate left"><RotateCcw className="h-4 w-4" /></button>
                <button type="button" className="btn-ghost btn-sm" onClick={() => cropper.current?.rotate(90)} aria-label="Rotate right"><RotateCw className="h-4 w-4" /></button>
                <button type="button" className="btn-ghost btn-sm" onClick={() => cropper.current?.reset()}>Reset</button>
              </div>
            )}
          </div>
          {cropOn && (
            <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Aspect ratio">
              {ASPECTS.map((a) => (
                <button key={a.label} type="button" onClick={() => { setAspect(a.v); setTouched(false); }} className={`chip ${Object.is(aspect, a.v) || aspect === a.v ? "chip-active" : ""}`}>{a.label}</button>
              ))}
            </div>
          )}
          <div className="checkerboard overflow-hidden rounded-2xl" style={{ height: "min(65vh, 520px)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={`${image.url}-${cropOn}`} ref={imgRef} src={image.url} alt="Image being edited" className="mx-auto block h-full max-w-full object-contain" />
          </div>
          {cropOn && <p className="hint">Crop area: {area.w} × {area.h}px · drag the box or its handles, scroll to zoom.</p>}
        </Panel>

        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Panel title="Output size">
            <div className="space-y-4">
              <Segmented ariaLabel="Unit" value={unit} onChange={setUnit} options={[{ value: "px", label: "Pixels" }, { value: "%", label: "Percent" }]} />
              {unit === "px" ? (
                <div className="flex items-end gap-2">
                  <label className="flex-1"><span className="label">Width</span><input type="number" min={1} value={w || ""} onChange={(e) => setWidth(Math.max(1, +e.target.value || 1))} className="input tabular-nums" /></label>
                  <button type="button" onClick={() => setLock((l) => !l)} className={`btn-ghost mb-0.5 ${lock ? "text-brand-600 dark:text-brand-400" : ""}`} aria-pressed={lock} aria-label="Lock aspect ratio">{lock ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}</button>
                  <label className="flex-1"><span className="label">Height</span><input type="number" min={1} value={h || ""} onChange={(e) => setHeight(Math.max(1, +e.target.value || 1))} className="input tabular-nums" /></label>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {[25, 50, 75, 100, 150, 200].map((p) => (
                    <button key={p} type="button" onClick={() => setPct(p)} className={`chip ${pct === p ? "chip-active" : ""}`}>{p}%</button>
                  ))}
                </div>
              )}
              <p className="text-sm text-slate-600 dark:text-slate-400">Result: <strong className="text-slate-900 dark:text-white">{outW} × {outH}px</strong></p>
              {touched && <button type="button" className="btn-ghost btn-sm" onClick={() => setTouched(false)}>Match crop size</button>}
              <details className="group">
                <summary className="cursor-pointer text-sm font-medium text-brand-600 dark:text-brand-400">Size presets</summary>
                <div className="mt-2 grid gap-1.5">
                  {SIZE_PRESETS.map((p) => (
                    <button key={p.label} type="button" onClick={() => preset(p)} className="rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800">{p.label}</button>
                  ))}
                </div>
              </details>
              {unit === "px" && !lock && cropOn === false && <Toggle checked={lock} onChange={setLock} label="Keep proportions" />}
            </div>
          </Panel>
          <Panel title="Export">
            <ExportPanel exp={exp} render={render} fileName={`${image.name}-${outW}x${outH}`} transparentHint />
          </Panel>
        </div>
      </div>
    </div>
  );
}
