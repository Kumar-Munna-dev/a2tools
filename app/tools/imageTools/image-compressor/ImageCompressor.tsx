"use client";

import { useState } from "react";
import imageCompression from "browser-image-compression";
import { Download, Loader2, Trash2, Archive, Zap } from "lucide-react";
import { Alert, Panel, Segmented, Slider, Stat, Toggle, downloadBlob, formatBytes, baseName } from "@/app/components/ui/tool-ui";
import { ImageDrop } from "../shared";

type Item = { id: number; file: File; preview: string; out?: Blob; status: "ready" | "working" | "done" | "error" };
type Fmt = "same" | "image/jpeg" | "image/webp" | "image/png";
let nextId = 1;

const extOf = (mime: string) => (mime === "image/jpeg" ? "jpg" : mime === "image/webp" ? "webp" : mime === "image/png" ? "png" : "img");

export default function ImageCompressor() {
  const [items, setItems] = useState<Item[]>([]);
  const [mode, setMode] = useState<"quality" | "size">("quality");
  const [quality, setQuality] = useState(75);
  const [targetKb, setTargetKb] = useState(200);
  const [maxDim, setMaxDim] = useState(2560);
  const [limitDim, setLimitDim] = useState(true);
  const [format, setFormat] = useState<Fmt>("same");
  const [keepExif, setKeepExif] = useState(false);
  const [busy, setBusy] = useState(false);

  const add = (files: File[]) =>
    setItems((cur) => [
      ...cur,
      ...files.filter((f) => f.type.startsWith("image/") && f.type !== "image/svg+xml").map((file) => ({ id: nextId++, file, preview: URL.createObjectURL(file), status: "ready" as const })),
    ]);

  const outType = (f: File) => (format === "same" ? (["image/jpeg", "image/png", "image/webp"].includes(f.type) ? f.type : "image/jpeg") : format);

  const run = async () => {
    setBusy(true);
    for (const it of items) {
      setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, status: "working" } : x)));
      try {
        const out = await imageCompression(it.file, {
          maxSizeMB: mode === "size" ? targetKb / 1024 : Infinity,
          maxWidthOrHeight: limitDim ? maxDim : undefined,
          initialQuality: mode === "quality" ? quality / 100 : 0.9,
          alwaysKeepResolution: !limitDim,
          fileType: outType(it.file),
          useWebWorker: true,
          // self-hosted copy of the worker library (no third-party CDN; keeps the CSP strict)
          libURL: `${window.location.origin}/vendor/browser-image-compression.js`,
          preserveExif: keepExif,
        });
        // never hand back a bigger file than the user started with
        const best = out.size < it.file.size || outType(it.file) !== it.file.type ? out : it.file;
        setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, out: best, status: "done" } : x)));
      } catch {
        setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, status: "error" } : x)));
      }
    }
    setBusy(false);
  };

  const nameFor = (it: Item) => `${baseName(it.file.name)}-compressed.${extOf(it.out?.type || outType(it.file))}`;
  const done = items.filter((i) => i.out);
  const before = done.reduce((s, i) => s + i.file.size, 0);
  const after = done.reduce((s, i) => s + (i.out?.size ?? 0), 0);

  const zipAll = async () => {
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    done.forEach((i) => zip.file(nameFor(i), i.out!));
    downloadBlob(await zip.generateAsync({ type: "blob" }), "compressed-images.zip");
  };

  const settingsChanged = () => setItems((cur) => cur.map((x) => ({ ...x, out: undefined, status: "ready" })));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <ImageDrop multiple onFiles={add} />
        {done.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Before" value={formatBytes(before)} />
            <Stat label="After" value={formatBytes(after)} />
            <Stat accent label="Saved" value={`${Math.max(0, Math.round((1 - after / before) * 100))}%`} sub={formatBytes(Math.max(0, before - after))} />
          </div>
        )}
        {items.length > 0 && (
          <Panel
            title={`${items.length} image${items.length > 1 ? "s" : ""}`}
            actions={
              <div className="flex gap-2">
                {done.length > 1 && <button type="button" onClick={zipAll} className="btn-secondary btn-sm"><Archive className="h-4 w-4" /> ZIP all</button>}
                <button type="button" onClick={() => { items.forEach((i) => URL.revokeObjectURL(i.preview)); setItems([]); }} className="btn-ghost btn-sm"><Trash2 className="h-4 w-4" /> Clear</button>
              </div>
            }
          >
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((it) => {
                const saved = it.out ? Math.round((1 - it.out.size / it.file.size) * 100) : 0;
                return (
                  <li key={it.id} className="flex items-center gap-3 py-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.preview} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{it.file.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatBytes(it.file.size)}
                        {it.out && <> → <strong className="text-slate-800 dark:text-slate-200">{formatBytes(it.out.size)}</strong> <span className={saved > 0 ? "text-emerald-600 dark:text-emerald-400" : ""}>({saved > 0 ? `−${saved}%` : "already optimal"})</span></>}
                        {it.status === "error" && <span className="text-rose-600"> · failed</span>}
                      </p>
                    </div>
                    {it.status === "working" && <Loader2 className="h-4 w-4 animate-spin text-brand-500" />}
                    {it.out && <button type="button" onClick={() => downloadBlob(it.out!, nameFor(it))} className="btn-secondary btn-sm" aria-label={`Download ${it.file.name}`}><Download className="h-4 w-4" /></button>}
                    <button type="button" onClick={() => { URL.revokeObjectURL(it.preview); setItems(items.filter((x) => x.id !== it.id)); }} className="btn-ghost btn-sm" aria-label={`Remove ${it.file.name}`}><Trash2 className="h-4 w-4" /></button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        )}
      </div>

      <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Compression settings">
          <div className="space-y-5">
            <Segmented ariaLabel="Mode" value={mode} onChange={(v) => { setMode(v); settingsChanged(); }} options={[{ value: "quality", label: "By quality" }, { value: "size", label: "Target size" }]} />
            {mode === "quality" ? (
              <Slider label="Quality" value={quality} onChange={(v) => { setQuality(v); settingsChanged(); }} min={10} max={100} suffix="%" />
            ) : (
              <label className="block"><span className="label">Max size per image (KB)</span>
                <input type="number" min={10} value={targetKb} onChange={(e) => { setTargetKb(Math.max(10, +e.target.value || 10)); settingsChanged(); }} className="input" />
              </label>
            )}
            <div>
              <span className="label">Output format</span>
              <Segmented ariaLabel="Output format" value={format} onChange={(v) => { setFormat(v); settingsChanged(); }} options={[{ value: "same", label: "Same" }, { value: "image/jpeg", label: "JPG" }, { value: "image/webp", label: "WebP" }, { value: "image/png", label: "PNG" }]} />
              <p className="hint">WebP is usually 25–35% smaller than JPG at the same quality.</p>
            </div>
            <Toggle checked={limitDim} onChange={(v) => { setLimitDim(v); settingsChanged(); }} label="Limit dimensions" description="Downscale very large photos." />
            {limitDim && <Slider label="Longest side" value={maxDim} onChange={(v) => { setMaxDim(v); settingsChanged(); }} min={320} max={6000} step={40} suffix=" px" />}
            <Toggle checked={keepExif} onChange={(v) => { setKeepExif(v); settingsChanged(); }} label="Keep EXIF data (JPG)" description="Off removes camera and GPS info for privacy." />
            <button type="button" onClick={run} disabled={!items.length || busy} className="btn-primary w-full">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />} Compress {items.length > 1 ? `${items.length} images` : "image"}
            </button>
          </div>
        </Panel>
        {items.some((i) => i.status === "error") && <Alert kind="error">Some images could not be compressed. Try a different format.</Alert>}
      </div>
    </div>
  );
}
