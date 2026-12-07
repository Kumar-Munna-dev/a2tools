"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, RotateCw, FlipHorizontal2, FlipVertical2, Undo2 } from "lucide-react";
import { Alert, Panel, Slider, Toggle } from "@/app/components/ui/tool-ui";
import { ExportPanel, ImageBar, ImageDrop, Stage, useExport, useImage, makeCanvas } from "../shared";

function draw(img: HTMLImageElement, angle: number, fx: boolean, fy: boolean, fill: string | null, maxSide?: number) {
  const rad = (angle * Math.PI) / 180;
  const iw = img.naturalWidth, ih = img.naturalHeight;
  let W = Math.abs(iw * Math.cos(rad)) + Math.abs(ih * Math.sin(rad));
  let H = Math.abs(iw * Math.sin(rad)) + Math.abs(ih * Math.cos(rad));
  const k = maxSide ? Math.min(1, maxSide / Math.max(W, H)) : 1;
  W *= k;
  H *= k;
  const [c, ctx] = makeCanvas(W, H);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate(rad);
  ctx.scale((fx ? -1 : 1) * k, (fy ? -1 : 1) * k);
  ctx.drawImage(img, -iw / 2, -ih / 2);
  return c;
}

export default function ImageRotatorFlipper() {
  const { image, load, clear, error } = useImage();
  const [angle, setAngle] = useState(0);
  const [fx, setFx] = useState(false);
  const [fy, setFy] = useState(false);
  const [fillOn, setFillOn] = useState(false);
  const [fill, setFill] = useState("#ffffff");
  const box = useRef<HTMLDivElement>(null);
  const exp = useExport("image/png");

  useEffect(() => {
    if (!image || !box.current) return;
    const c = draw(image.img, angle, fx, fy, fillOn ? fill : null, 900);
    c.className = "max-h-[60vh] max-w-full h-auto w-auto";
    c.setAttribute("role", "img");
    c.setAttribute("aria-label", "Rotated image preview");
    box.current.replaceChildren(c);
  }, [image, angle, fx, fy, fillOn, fill]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!image || (e.target as HTMLElement).closest("input,textarea,select")) return;
      if (e.key === "[") setAngle((a) => ((a - 90 + 540) % 360) - 180);
      if (e.key === "]") setAngle((a) => ((a + 90 + 540) % 360) - 180);
      if (e.key.toLowerCase() === "h") setFx((v) => !v);
      if (e.key.toLowerCase() === "v") setFy((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [image]);

  if (!image) return <div className="space-y-4"><ImageDrop onFiles={load} />{error && <Alert kind="error">{error}</Alert>}</div>;

  const norm = (a: number) => ((a + 540) % 360) - 180;
  const reset = () => { setAngle(0); setFx(false); setFy(false); };

  return (
    <div className="space-y-4">
      <ImageBar image={image} onReset={() => { clear(); reset(); }} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Stage><div ref={box} className="flex items-center justify-center" /></Stage>
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Panel title="Rotate & flip" actions={<button type="button" onClick={reset} className="btn-ghost btn-sm"><Undo2 className="h-4 w-4" /> Reset</button>}>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="btn-secondary" onClick={() => setAngle((a) => norm(a - 90))}><RotateCcw className="h-4 w-4" /> Left 90°</button>
              <button type="button" className="btn-secondary" onClick={() => setAngle((a) => norm(a + 90))}><RotateCw className="h-4 w-4" /> Right 90°</button>
              <button type="button" className={fx ? "btn-soft" : "btn-secondary"} aria-pressed={fx} onClick={() => setFx((v) => !v)}><FlipHorizontal2 className="h-4 w-4" /> Mirror</button>
              <button type="button" className={fy ? "btn-soft" : "btn-secondary"} aria-pressed={fy} onClick={() => setFy((v) => !v)}><FlipVertical2 className="h-4 w-4" /> Flip</button>
            </div>
            <div className="mt-5 space-y-4">
              <Slider label="Angle" value={angle} onChange={setAngle} min={-180} max={180} step={0.5} suffix="°" />
              <div className="flex flex-wrap gap-2">
                {[-45, -15, -1, 1, 15, 45].map((d) => (
                  <button key={d} type="button" className="chip" onClick={() => setAngle((a) => norm(a + d))}>{d > 0 ? "+" : ""}{d}°</button>
                ))}
              </div>
              <Toggle checked={fillOn} onChange={setFillOn} label="Fill background" description="Colour the corners created by angled rotation (otherwise transparent)." />
              {fillOn && <input type="color" value={fill} onChange={(e) => setFill(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700" aria-label="Fill colour" />}
              <p className="hint">Shortcuts: <kbd>[</kbd> <kbd>]</kbd> rotate · <kbd>H</kbd> mirror · <kbd>V</kbd> flip</p>
            </div>
          </Panel>
          <Panel title="Export">
            <ExportPanel exp={exp} render={() => draw(image.img, angle, fx, fy, fillOn ? fill : null)} fileName={`${image.name}-rotated`} transparentHint />
          </Panel>
        </div>
      </div>
    </div>
  );
}
