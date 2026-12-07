"use client";

import { useState } from "react";
import { Archive, Download, Loader2, Trash2, RefreshCw } from "lucide-react";
import { Alert, Panel, Segmented, Slider, Toggle, canvasToBlob, downloadBlob, formatBytes, baseName } from "@/app/components/ui/tool-ui";
import { ImageDrop, readImage, makeCanvas } from "../shared";

type Target = "image/jpeg" | "image/png" | "image/webp" | "image/avif" | "image/bmp" | "image/x-icon";
type Item = { id: number; file: File; out?: Blob; error?: string; working?: boolean };
let nextId = 1;

const TARGETS: { value: Target; label: string; ext: string }[] = [
  { value: "image/jpeg", label: "JPG", ext: "jpg" },
  { value: "image/png", label: "PNG", ext: "png" },
  { value: "image/webp", label: "WebP", ext: "webp" },
  { value: "image/avif", label: "AVIF", ext: "avif" },
  { value: "image/bmp", label: "BMP", ext: "bmp" },
  { value: "image/x-icon", label: "ICO", ext: "ico" },
];

function encodeBmp(c: HTMLCanvasElement): Blob {
  const { width: w, height: h } = c;
  const data = c.getContext("2d")!.getImageData(0, 0, w, h).data;
  const row = Math.ceil((w * 3) / 4) * 4;
  const buf = new ArrayBuffer(54 + row * h);
  const v = new DataView(buf);
  v.setUint16(0, 0x4d42, true);
  v.setUint32(2, buf.byteLength, true);
  v.setUint32(10, 54, true);
  v.setUint32(14, 40, true);
  v.setInt32(18, w, true);
  v.setInt32(22, h, true);
  v.setUint16(26, 1, true);
  v.setUint16(28, 24, true);
  v.setUint32(34, row * h, true);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const s = ((h - 1 - y) * w + x) * 4;
      const d = 54 + y * row + x * 3;
      v.setUint8(d, data[s + 2]);
      v.setUint8(d + 1, data[s + 1]);
      v.setUint8(d + 2, data[s]);
    }
  return new Blob([buf], { type: "image/bmp" });
}

async function encodeIco(img: HTMLImageElement): Promise<Blob> {
  const sizes = [16, 32, 48, 64, 128, 256];
  const pngs: Uint8Array[] = [];
  for (const s of sizes) {
    const [c, ctx] = makeCanvas(s, s);
    const r = Math.min(s / img.naturalWidth, s / img.naturalHeight);
    const w = img.naturalWidth * r, h = img.naturalHeight * r;
    ctx.drawImage(img, (s - w) / 2, (s - h) / 2, w, h);
    pngs.push(new Uint8Array(await (await canvasToBlob(c)).arrayBuffer()));
  }
  const head = 6 + 16 * sizes.length;
  const total = head + pngs.reduce((a, p) => a + p.length, 0);
  const out = new Uint8Array(total);
  const v = new DataView(out.buffer);
  v.setUint16(2, 1, true);
  v.setUint16(4, sizes.length, true);
  let off = head;
  sizes.forEach((s, i) => {
    const e = 6 + i * 16;
    v.setUint8(e, s === 256 ? 0 : s);
    v.setUint8(e + 1, s === 256 ? 0 : s);
    v.setUint16(e + 4, 1, true);
    v.setUint16(e + 6, 32, true);
    v.setUint32(e + 8, pngs[i].length, true);
    v.setUint32(e + 12, off, true);
    out.set(pngs[i], off);
    off += pngs[i].length;
  });
  return new Blob([out], { type: "image/x-icon" });
}

export default function ImageFormatConverter() {
  const [items, setItems] = useState<Item[]>([]);
  const [target, setTarget] = useState<Target>("image/webp");
  const [quality, setQuality] = useState(90);
  const [bg, setBg] = useState("#ffffff");
  const [scale, setScale] = useState(100);
  const [busy, setBusy] = useState(false);
  const [avifOk, setAvifOk] = useState<boolean | null>(null);
  const [resizeOn, setResizeOn] = useState(false);

  const t = TARGETS.find((x) => x.value === target)!;
  const lossy = target === "image/jpeg" || target === "image/webp" || target === "image/avif";
  const opaque = target === "image/jpeg" || target === "image/bmp";

  const convertOne = async (file: File): Promise<Blob> => {
    const { img, url } = await readImage(file);
    try {
      if (target === "image/x-icon") return await encodeIco(img);
      const k = resizeOn ? scale / 100 : 1;
      const [c, ctx] = makeCanvas(img.naturalWidth * k, img.naturalHeight * k);
      if (opaque) {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.drawImage(img, 0, 0, c.width, c.height);
      if (target === "image/bmp") return encodeBmp(c);
      const blob = await canvasToBlob(c, target, lossy ? quality / 100 : undefined);
      if (blob.type !== target) throw new Error(`${t.label} encoding is not supported by this browser`);
      return blob;
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const run = async () => {
    setBusy(true);
    if (target === "image/avif" && avifOk === null) {
      const [c] = makeCanvas(2, 2);
      const b = await canvasToBlob(c, "image/avif").catch(() => null);
      const ok = b?.type === "image/avif";
      setAvifOk(ok);
      if (!ok) return setBusy(false);
    }
    for (const it of items) {
      setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, working: true, error: undefined } : x)));
      try {
        const out = await convertOne(it.file);
        setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, out, working: false } : x)));
      } catch (e) {
        setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, working: false, error: (e as Error).message || "Failed" } : x)));
      }
    }
    setBusy(false);
  };

  const done = items.filter((i) => i.out);
  const nameFor = (i: Item) => `${baseName(i.file.name)}.${t.ext}`;
  const reset = () => setItems((cur) => cur.map((x) => ({ ...x, out: undefined, error: undefined })));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <ImageDrop multiple onFiles={(fs) => setItems((cur) => [...cur, ...fs.map((file) => ({ id: nextId++, file }))])} hint="JPG, PNG, WebP, GIF, AVIF, BMP, SVG and iPhone HEIC · batch supported" />
        {items.length > 0 && (
          <Panel
            title={`${items.length} file${items.length > 1 ? "s" : ""}`}
            actions={
              <div className="flex gap-2">
                {done.length > 1 && (
                  <button type="button" className="btn-secondary btn-sm" onClick={async () => {
                    const JSZip = (await import("jszip")).default;
                    const z = new JSZip();
                    done.forEach((i) => z.file(nameFor(i), i.out!));
                    downloadBlob(await z.generateAsync({ type: "blob" }), `converted-${t.ext}.zip`);
                  }}><Archive className="h-4 w-4" /> ZIP all</button>
                )}
                <button type="button" onClick={() => setItems([])} className="btn-ghost btn-sm"><Trash2 className="h-4 w-4" /> Clear</button>
              </div>
            }
          >
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((it) => (
                <li key={it.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className="badge shrink-0 uppercase">{it.file.name.split(".").pop()}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900 dark:text-white">{it.file.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatBytes(it.file.size)}{it.out && <> → {t.label} · <strong>{formatBytes(it.out.size)}</strong></>}
                      {it.error && <span className="text-rose-600"> · {it.error}</span>}
                    </p>
                  </div>
                  {it.working && <Loader2 className="h-4 w-4 animate-spin text-brand-500" />}
                  {it.out && <button type="button" className="btn-secondary btn-sm" onClick={() => downloadBlob(it.out!, nameFor(it))} aria-label={`Download ${nameFor(it)}`}><Download className="h-4 w-4" /></button>}
                  <button type="button" className="btn-ghost btn-sm" onClick={() => setItems(items.filter((x) => x.id !== it.id))} aria-label={`Remove ${it.file.name}`}><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
      <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Convert to">
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-2">
              {TARGETS.map((x) => (
                <button key={x.value} type="button" onClick={() => { setTarget(x.value); reset(); }} aria-pressed={target === x.value} className={`chip justify-center py-2.5 ${target === x.value ? "chip-active" : ""}`}>{x.label}</button>
              ))}
            </div>
            {lossy && <Slider label="Quality" value={quality} onChange={(v) => { setQuality(v); reset(); }} min={10} max={100} suffix="%" />}
            {opaque && (
              <label className="flex items-center justify-between gap-3"><span className="label mb-0">Background for transparent areas</span>
                <input type="color" value={bg} onChange={(e) => { setBg(e.target.value); reset(); }} className="h-9 w-14 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700" />
              </label>
            )}
            {target === "image/x-icon" ? (
              <p className="hint">ICO files contain 16, 32, 48, 64, 128 and 256 px sizes, ready to use as a favicon.</p>
            ) : (
              <>
                <Toggle checked={resizeOn} onChange={(v) => { setResizeOn(v); reset(); }} label="Resize while converting" />
                {resizeOn && <Slider label="Scale" value={scale} onChange={(v) => { setScale(v); reset(); }} min={5} max={200} suffix="%" />}
              </>
            )}
            <div>
              <span className="label">Quick pick</span>
              <Segmented ariaLabel="Presets" value={target} onChange={(v) => { setTarget(v); reset(); }} options={[{ value: "image/jpeg" as Target, label: "HEIC → JPG" }, { value: "image/png" as Target, label: "WebP → PNG" }, { value: "image/webp" as Target, label: "→ WebP" }]} />
            </div>
            <button type="button" onClick={run} disabled={!items.length || busy} className="btn-primary w-full">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Convert to {t.label}
            </button>
          </div>
        </Panel>
        {avifOk === false && target === "image/avif" && <Alert kind="warn">Your browser can&apos;t encode AVIF. Use Chrome or Edge, or pick WebP for similar savings.</Alert>}
      </div>
    </div>
  );
}
