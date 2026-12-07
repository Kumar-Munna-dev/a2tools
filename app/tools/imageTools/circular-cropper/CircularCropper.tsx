"use client";

import { useCallback, useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Alert, Panel, Segmented, Slider, Toggle } from "@/app/components/ui/tool-ui";
import { ExportPanel, ImageBar, ImageDrop, useExport, useImage, makeCanvas } from "../shared";

type Shape = "circle" | "squircle" | "square";

function shapePath(ctx: CanvasRenderingContext2D, shape: Shape, s: number, inset = 0) {
  const r = s / 2 - inset;
  ctx.beginPath();
  if (shape === "circle") ctx.arc(s / 2, s / 2, r, 0, Math.PI * 2);
  else ctx.roundRect(inset, inset, s - 2 * inset, s - 2 * inset, shape === "squircle" ? r * 0.45 : 0);
  ctx.closePath();
}

export default function CircularCropper() {
  const { image, load, clear, error } = useImage();
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [area, setArea] = useState<Area | null>(null);
  const [size, setSize] = useState(512);
  const [shape, setShape] = useState<Shape>("circle");
  const [borderOn, setBorderOn] = useState(false);
  const [border, setBorder] = useState(8);
  const [borderColor, setBorderColor] = useState("#6366f1");
  const [bgOn, setBgOn] = useState(false);
  const [bg, setBg] = useState("#ffffff");
  const [preview, setPreview] = useState<string | null>(null);
  const exp = useExport("image/png");

  const onComplete = useCallback((_: Area, px: Area) => setArea(px), []);

  const render = useCallback(
    (out = size) => {
      if (!image || !area) throw new Error("No crop");
      const [c, ctx] = makeCanvas(out, out);
      const bw = borderOn ? (border / 512) * out : 0;
      ctx.save();
      shapePath(ctx, shape, out);
      ctx.clip();
      if (bgOn) {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, out, out);
      }
      // draw rotated source so that the crop area maps onto the canvas
      const k = out / area.width;
      ctx.translate(-area.x * k, -area.y * k);
      ctx.scale(k, k);
      const rad = (rotation * Math.PI) / 180;
      const iw = image.w, ih = image.h;
      const bW = Math.abs(iw * Math.cos(rad)) + Math.abs(ih * Math.sin(rad));
      const bH = Math.abs(iw * Math.sin(rad)) + Math.abs(ih * Math.cos(rad));
      ctx.translate(bW / 2, bH / 2);
      ctx.rotate(rad);
      ctx.drawImage(image.img, -iw / 2, -ih / 2);
      ctx.restore();
      if (bw > 0) {
        ctx.lineWidth = bw;
        ctx.strokeStyle = borderColor;
        shapePath(ctx, shape, out, bw / 2);
        ctx.stroke();
      }
      return c;
    },
    [image, area, size, shape, borderOn, border, borderColor, bgOn, bg, rotation],
  );

  useEffect(() => {
    if (!area) return;
    const id = setTimeout(() => {
      try {
        setPreview(render(256).toDataURL());
      } catch {}
    }, 60);
    return () => clearTimeout(id);
  }, [area, render]);

  if (!image) return <div className="space-y-4"><ImageDrop onFiles={load} hint="Perfect for profile pictures · JPG, PNG, WebP, HEIC" />{error && <Alert kind="error">{error}</Alert>}</div>;

  return (
    <div className="space-y-4">
      <ImageBar image={image} onReset={() => { clear(); setZoom(1); setRotation(0); setPreview(null); }} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel className="min-w-0">
          <div className="relative overflow-hidden rounded-2xl bg-slate-900" style={{ height: "min(60vh, 480px)" }}>
            <Cropper
              image={image.url}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={1}
              cropShape={shape === "circle" ? "round" : "rect"}
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onRotationChange={setRotation}
              onCropComplete={onComplete}
              maxZoom={6}
            />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Slider label="Zoom" value={Math.round(zoom * 100)} onChange={(v) => setZoom(v / 100)} min={100} max={600} suffix="%" />
            <Slider label="Rotation" value={rotation} onChange={setRotation} min={-180} max={180} suffix="°" />
          </div>
          <p className="hint">Drag to position, pinch or scroll to zoom.</p>
        </Panel>

        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Panel title="Preview">
            <div className="flex items-end justify-center gap-4">
              {[128, 72, 40].map((s) => (
                <div key={s} className="checkerboard overflow-hidden" style={{ width: s, height: s, borderRadius: shape === "circle" ? "50%" : shape === "squircle" ? "22%" : 0 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {preview && <img src={preview} alt={s === 128 ? "Cropped avatar preview" : ""} width={s} height={s} />}
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="Style">
            <div className="space-y-4">
              <Segmented ariaLabel="Shape" value={shape} onChange={setShape} options={[{ value: "circle", label: "Circle" }, { value: "squircle", label: "Rounded" }, { value: "square", label: "Square" }]} />
              <Toggle checked={borderOn} onChange={setBorderOn} label="Border ring" />
              {borderOn && (
                <div className="flex items-end gap-3">
                  <div className="flex-1"><Slider label="Thickness" value={border} onChange={setBorder} min={1} max={40} suffix=" px" /></div>
                  <input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="h-9 w-12 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700" aria-label="Border colour" />
                </div>
              )}
              <Toggle checked={bgOn} onChange={setBgOn} label="Background colour" description="Fill behind transparent images." />
              {bgOn && <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700" aria-label="Background colour" />}
              <div>
                <span className="label">Output size</span>
                <div className="flex flex-wrap gap-2">
                  {[128, 256, 400, 512, 800, 1024].map((s) => (
                    <button key={s} type="button" onClick={() => setSize(s)} className={`chip ${size === s ? "chip-active" : ""}`}>{s}px</button>
                  ))}
                </div>
              </div>
            </div>
          </Panel>
          <Panel title="Export">
            <ExportPanel exp={exp} render={() => render()} fileName={`${image.name}-${shape}-${size}`} formats={[{ value: "image/png", label: "PNG (transparent)" }, { value: "image/webp", label: "WebP" }, { value: "image/jpeg", label: "JPG" }]} transparentHint />
          </Panel>
        </div>
      </div>
    </div>
  );
}
