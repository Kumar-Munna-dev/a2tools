"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Panel, Segmented, Slider, Toggle } from "@/app/components/ui/tool-ui";
import { ExportPanel, ImageBar, ImageDrop, Stage, useExport, useImage, makeCanvas } from "../shared";

export default function RoundCorners() {
  const { image, load, clear, error } = useImage();
  const [unit, setUnit] = useState<"%" | "px">("%");
  const [radius, setRadius] = useState(8);
  const [linked, setLinked] = useState(true);
  const [corners, setCorners] = useState({ tl: true, tr: true, br: true, bl: true });
  const [padding, setPadding] = useState(0);
  const [bgOn, setBgOn] = useState(false);
  const [bg, setBg] = useState("#ffffff");
  const [shadow, setShadow] = useState(false);
  const [borderW, setBorderW] = useState(0);
  const [borderC, setBorderC] = useState("#e2e8f0");
  const box = useRef<HTMLDivElement>(null);
  const exp = useExport("image/png");

  const render = useCallback(
    (maxSide?: number) => {
      if (!image) throw new Error();
      const k = maxSide ? Math.min(1, maxSide / Math.max(image.w, image.h)) : 1;
      const iw = image.w * k, ih = image.h * k;
      const pad = (padding / 100) * Math.min(iw, ih);
      const sh = shadow ? Math.min(iw, ih) * 0.04 : 0;
      const [c, ctx] = makeCanvas(iw + 2 * (pad + sh), ih + 2 * (pad + sh));
      if (bgOn) {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, c.width, c.height);
      }
      const r0 = unit === "%" ? (radius / 100) * Math.min(iw, ih) : radius * k;
      const r = Math.min(r0, Math.min(iw, ih) / 2);
      const radii = linked ? [r, r, r, r] : [corners.tl ? r : 0, corners.tr ? r : 0, corners.br ? r : 0, corners.bl ? r : 0];
      const x = pad + sh, y = pad + sh;
      if (shadow) {
        ctx.save();
        ctx.shadowColor = "rgba(15,23,42,0.35)";
        ctx.shadowBlur = sh * 1.5;
        ctx.shadowOffsetY = sh * 0.4;
        ctx.beginPath();
        ctx.roundRect(x, y, iw, ih, radii);
        ctx.fillStyle = "#000";
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, iw, ih, radii);
      ctx.clip();
      ctx.drawImage(image.img, x, y, iw, ih);
      ctx.restore();
      if (borderW > 0) {
        const bw = borderW * k;
        ctx.lineWidth = bw;
        ctx.strokeStyle = borderC;
        ctx.beginPath();
        ctx.roundRect(x + bw / 2, y + bw / 2, iw - bw, ih - bw, radii.map((v) => Math.max(0, v - bw / 2)));
        ctx.stroke();
      }
      return c;
    },
    [image, unit, radius, linked, corners, padding, bgOn, bg, shadow, borderW, borderC],
  );

  useEffect(() => {
    if (!image || !box.current) return;
    const c = render(900);
    c.className = "h-auto max-h-[60vh] w-auto max-w-full";
    box.current.replaceChildren(c);
  }, [image, render]);

  if (!image) return <div className="space-y-4"><ImageDrop onFiles={load} />{error && <Alert kind="error">{error}</Alert>}</div>;

  const max = unit === "%" ? 50 : Math.round(Math.min(image.w, image.h) / 2);

  return (
    <div className="space-y-4">
      <ImageBar image={image} onReset={clear} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Stage><div ref={box} className="flex items-center justify-center" /></Stage>
        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Panel title="Corners">
            <div className="space-y-4">
              <Segmented ariaLabel="Unit" value={unit} onChange={(u) => { setUnit(u); setRadius(u === "%" ? 8 : Math.round(Math.min(image.w, image.h) * 0.08)); }} options={[{ value: "%", label: "Percent" }, { value: "px", label: "Pixels" }]} />
              <Slider label="Radius" value={Math.min(radius, max)} onChange={setRadius} min={0} max={max} suffix={unit === "%" ? "%" : " px"} />
              <div className="flex flex-wrap gap-2">
                {[0, 4, 8, 16, 25, 50].filter((v) => unit === "%" || v <= max).map((v) => (
                  <button key={v} type="button" className={`chip ${radius === v ? "chip-active" : ""}`} onClick={() => setRadius(v)}>{v === 50 && unit === "%" ? "Pill / circle" : `${v}${unit === "%" ? "%" : "px"}`}</button>
                ))}
              </div>
              <Toggle checked={!linked} onChange={(v) => setLinked(!v)} label="Choose corners" />
              {!linked && (
                <div className="grid grid-cols-2 gap-2">
                  {(["tl", "tr", "bl", "br"] as const).map((k) => (
                    <button key={k} type="button" aria-pressed={corners[k]} onClick={() => setCorners({ ...corners, [k]: !corners[k] })} className={`chip justify-center ${corners[k] ? "chip-active" : ""}`}>
                      {{ tl: "Top left", tr: "Top right", bl: "Bottom left", br: "Bottom right" }[k]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Panel>
          <Panel title="Frame">
            <div className="space-y-4">
              <Slider label="Padding" value={padding} onChange={setPadding} min={0} max={25} suffix="%" />
              <Toggle checked={shadow} onChange={setShadow} label="Drop shadow" />
              <Toggle checked={bgOn} onChange={setBgOn} label="Background colour" description="Off keeps the corners transparent (PNG/WebP)." />
              {bgOn && <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700" aria-label="Background colour" />}
              <div className="flex items-end gap-3">
                <div className="flex-1"><Slider label="Border" value={borderW} onChange={setBorderW} min={0} max={40} suffix=" px" /></div>
                <input type="color" value={borderC} onChange={(e) => setBorderC(e.target.value)} className="h-9 w-12 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700" aria-label="Border colour" />
              </div>
            </div>
          </Panel>
          <Panel title="Export">
            <ExportPanel exp={exp} render={() => render()} fileName={`${image.name}-rounded`} transparentHint />
          </Panel>
        </div>
      </div>
    </div>
  );
}
