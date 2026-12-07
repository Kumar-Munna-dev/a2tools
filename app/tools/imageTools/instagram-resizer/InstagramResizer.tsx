"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Alert, Panel, Segmented, Slider } from "@/app/components/ui/tool-ui";
import { ExportPanel, ImageBar, ImageDrop, useExport, useImage, makeCanvas } from "../shared";

const SIZES = [
  { id: "square", label: "Square post", w: 1080, h: 1080 },
  { id: "portrait", label: "Portrait post 4:5", w: 1080, h: 1350 },
  { id: "tall", label: "Tall post 3:4", w: 1080, h: 1440 },
  { id: "landscape", label: "Landscape 1.91:1", w: 1080, h: 566 },
  { id: "story", label: "Story / Reel 9:16", w: 1080, h: 1920 },
  { id: "profile", label: "Profile photo", w: 320, h: 320 },
] as const;
type Mode = "crop" | "fit";
type Bg = "blur" | "color" | "white" | "black";

export default function InstagramResizer() {
  const { image, load, clear, error } = useImage();
  const [sizeId, setSizeId] = useState<(typeof SIZES)[number]["id"]>("portrait");
  const [mode, setMode] = useState<Mode>("crop");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [bg, setBg] = useState<Bg>("blur");
  const [color, setColor] = useState("#f1f5f9");
  const [blur, setBlur] = useState(40);
  const [padding, setPadding] = useState(0);
  const fitRef = useRef<HTMLDivElement>(null);
  const exp = useExport("image/jpeg", 0.92);
  const S = SIZES.find((s) => s.id === sizeId)!;

  const renderFit = useCallback(
    (scale = 1) => {
      if (!image) throw new Error();
      const [c, ctx] = makeCanvas(S.w * scale, S.h * scale);
      const W = c.width, H = c.height;
      if (bg === "blur") {
        const cover = Math.max(W / image.w, H / image.h);
        ctx.filter = `blur(${blur * scale}px) brightness(0.9)`;
        const bw = image.w * cover * 1.1, bh = image.h * cover * 1.1;
        ctx.drawImage(image.img, (W - bw) / 2, (H - bh) / 2, bw, bh);
        ctx.filter = "none";
      } else {
        ctx.fillStyle = bg === "white" ? "#ffffff" : bg === "black" ? "#000000" : color;
        ctx.fillRect(0, 0, W, H);
      }
      const pad = (padding / 100) * Math.min(W, H);
      const fit = Math.min((W - 2 * pad) / image.w, (H - 2 * pad) / image.h);
      const w = image.w * fit, h = image.h * fit;
      ctx.drawImage(image.img, (W - w) / 2, (H - h) / 2, w, h);
      return c;
    },
    [image, S, bg, color, blur, padding],
  );

  const renderCrop = () => {
    if (!image || !area) throw new Error();
    const [c, ctx] = makeCanvas(S.w, S.h);
    ctx.drawImage(image.img, area.x, area.y, area.width, area.height, 0, 0, S.w, S.h);
    return c;
  };

  useEffect(() => {
    if (mode !== "fit" || !image || !fitRef.current) return;
    const c = renderFit(0.4);
    c.className = "h-auto max-h-[60vh] w-auto max-w-full rounded-lg shadow-lg";
    fitRef.current.replaceChildren(c);
  }, [mode, image, renderFit]);

  if (!image) return <div className="space-y-4"><ImageDrop onFiles={load} />{error && <Alert kind="error">{error}</Alert>}</div>;

  return (
    <div className="space-y-4">
      <ImageBar image={image} onReset={clear} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel className="min-w-0">
          <div className="mb-3 flex flex-wrap gap-2">
            {SIZES.map((s) => (
              <button key={s.id} type="button" onClick={() => setSizeId(s.id)} className={`chip ${sizeId === s.id ? "chip-active" : ""}`}>{s.label}</button>
            ))}
          </div>
          {mode === "crop" ? (
            <div className="relative overflow-hidden rounded-2xl bg-slate-900" style={{ height: "min(62vh, 520px)" }}>
              <Cropper image={image.url} crop={crop} zoom={zoom} aspect={S.w / S.h} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(_, px) => setArea(px)} maxZoom={5} />
            </div>
          ) : (
            <div ref={fitRef} className="flex items-center justify-center rounded-2xl bg-slate-100 p-4 dark:bg-slate-800" style={{ minHeight: "min(62vh, 520px)" }} />
          )}
          {mode === "crop" && <div className="mt-4"><Slider label="Zoom" value={Math.round(zoom * 100)} onChange={(v) => setZoom(v / 100)} min={100} max={500} suffix="%" /></div>}
          <p className="hint">Output: {S.w} × {S.h}px — Instagram&apos;s full-quality size, so it won&apos;t be re-compressed as much.</p>
        </Panel>

        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Panel title="Fit">
            <div className="space-y-4">
              <Segmented ariaLabel="Fit mode" value={mode} onChange={setMode} options={[{ value: "crop", label: "Crop to fill" }, { value: "fit", label: "No crop (fit)" }]} />
              {mode === "fit" && (
                <>
                  <div>
                    <span className="label">Background</span>
                    <Segmented ariaLabel="Background" value={bg} onChange={setBg} options={[{ value: "blur", label: "Blur" }, { value: "white", label: "White" }, { value: "black", label: "Black" }, { value: "color", label: "Colour" }]} />
                  </div>
                  {bg === "blur" && <Slider label="Blur amount" value={blur} onChange={setBlur} min={5} max={100} suffix=" px" />}
                  {bg === "color" && <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700" aria-label="Background colour" />}
                  <Slider label="Padding" value={padding} onChange={setPadding} min={0} max={20} suffix="%" />
                </>
              )}
            </div>
          </Panel>
          <Panel title="Export">
            <ExportPanel exp={exp} render={() => (mode === "fit" ? renderFit(1) : renderCrop())} fileName={`${image.name}-instagram-${S.id}`} formats={[{ value: "image/jpeg", label: "JPG" }, { value: "image/png", label: "PNG" }]} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
