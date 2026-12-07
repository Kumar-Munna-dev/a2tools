"use client";

import { useCallback, useEffect, useState } from "react";
import { ImagePlus, RefreshCcw, Download, Loader2 } from "lucide-react";
import { FileDrop, Segmented, Slider, canvasToBlob, downloadBlob, formatBytes, loadImage, baseName } from "@/app/components/ui/tool-ui";

export type LoadedImage = { file: File; url: string; img: HTMLImageElement; name: string; w: number; h: number };

export const IMAGE_ACCEPT = "image/*,.heic,.heif";

const isHeic = (f: File) => /\.(heic|heif)$/i.test(f.name) || /heic|heif/i.test(f.type);

/** Turns any browser-readable image (plus HEIC) into a decoded <img>. */
export async function readImage(file: File): Promise<LoadedImage> {
  let blob: Blob = file;
  if (isHeic(file)) {
    const heic2any = (await import("heic2any")).default;
    const r = await heic2any({ blob: file, toType: "image/png" });
    blob = Array.isArray(r) ? r[0] : r;
  }
  const url = URL.createObjectURL(blob);
  const img = await loadImage(url);
  return { file, url, img, name: baseName(file.name), w: img.naturalWidth, h: img.naturalHeight };
}

/** Single-image state with loading + error handling. */
export function useImage() {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async (files: File[]) => {
    const f = files.find((x) => x.type.startsWith("image/") || isHeic(x));
    if (!f) return setError("Please choose an image file (JPG, PNG, WebP, GIF, AVIF or HEIC).");
    setError(null);
    setLoading(true);
    try {
      const next = await readImage(f);
      setImage((old) => {
        if (old) URL.revokeObjectURL(old.url);
        return next;
      });
    } catch {
      setError("This image could not be opened. It may be damaged or in an unsupported format.");
    } finally {
      setLoading(false);
    }
  }, []);
  const clear = useCallback(() => setImage((old) => (old && URL.revokeObjectURL(old.url), null)), []);
  useEffect(() => () => { if (image) URL.revokeObjectURL(image.url); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { image, load, clear, loading, error, setError };
}

export function ImageDrop({ onFiles, multiple, title, hint }: { onFiles: (f: File[]) => void; multiple?: boolean; title?: string; hint?: string }) {
  return (
    <FileDrop
      accept={IMAGE_ACCEPT}
      multiple={multiple}
      onFiles={onFiles}
      title={title ?? (multiple ? "Drop images here or click to browse" : "Drop an image here or click to browse")}
      hint={hint ?? "JPG, PNG, WebP, GIF, AVIF, HEIC · stays on your device"}
      icon={<ImagePlus className="h-8 w-8" />}
    />
  );
}

export function ImageBar({ image, onReset, children }: { image: LoadedImage; onReset: () => void; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.url} alt="" className="h-10 w-10 rounded-lg object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{image.file.name}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{image.w} × {image.h}px · {formatBytes(image.file.size)}</p>
      </div>
      {children}
      <button type="button" onClick={onReset} className="btn-ghost btn-sm"><RefreshCcw className="h-4 w-4" /> New image</button>
    </div>
  );
}

export type OutFormat = "image/png" | "image/jpeg" | "image/webp";
export const FORMAT_OPTIONS: { value: OutFormat; label: string }[] = [
  { value: "image/png", label: "PNG" },
  { value: "image/jpeg", label: "JPG" },
  { value: "image/webp", label: "WebP" },
];

export function useExport(initial: OutFormat = "image/png", initialQ = 0.92) {
  const [format, setFormat] = useState<OutFormat>(initial);
  const [quality, setQuality] = useState(initialQ);
  return { format, setFormat, quality, setQuality };
}

/** Format + quality controls with a download button. `render` must return the final canvas. */
export function ExportPanel({
  exp,
  render,
  fileName,
  transparentHint,
  formats = FORMAT_OPTIONS,
  label = "Download",
}: {
  exp: ReturnType<typeof useExport>;
  render: () => HTMLCanvasElement | Promise<HTMLCanvasElement>;
  fileName: string;
  transparentHint?: boolean;
  formats?: { value: OutFormat; label: string }[];
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [lastSize, setLastSize] = useState<number | null>(null);
  const ext = exp.format === "image/jpeg" ? "jpg" : exp.format === "image/webp" ? "webp" : "png";
  const go = async () => {
    setBusy(true);
    try {
      let c = await render();
      if (exp.format === "image/jpeg") c = flatten(c, "#ffffff");
      const blob = await canvasToBlob(c, exp.format, exp.format === "image/png" ? undefined : exp.quality);
      setLastSize(blob.size);
      downloadBlob(blob, `${fileName}.${ext}`);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-4">
      <div>
        <span className="label">Format</span>
        <Segmented ariaLabel="Output format" value={exp.format} onChange={exp.setFormat} options={formats} />
        {transparentHint && exp.format === "image/jpeg" && <p className="hint">JPG has no transparency: transparent areas become white.</p>}
      </div>
      {exp.format !== "image/png" && <Slider label="Quality" value={Math.round(exp.quality * 100)} onChange={(v) => exp.setQuality(v / 100)} min={10} max={100} suffix="%" />}
      <button type="button" onClick={go} disabled={busy} className="btn-primary w-full">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} {label} .{ext}
      </button>
      {lastSize !== null && <p className="hint text-center">Last download: {formatBytes(lastSize)}</p>}
    </div>
  );
}

export function flatten(c: HTMLCanvasElement, bg: string) {
  const out = document.createElement("canvas");
  out.width = c.width;
  out.height = c.height;
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(c, 0, 0);
  return out;
}

export function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  return [c, ctx] as const;
}

/** A neutral stage that shows a preview on a checkerboard and keeps it inside the viewport. */
export function Stage({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`checkerboard flex min-h-[280px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 p-3 dark:border-slate-800 sm:min-h-[380px] ${className}`}>{children}</div>;
}
