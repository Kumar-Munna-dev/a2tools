"use client";

import { useMemo, useState } from "react";
import exifr from "exifr";
import { MapPin, ShieldCheck, Search, Download, Loader2, Camera } from "lucide-react";
import { Alert, CopyButton, Panel, Stat, canvasToBlob, downloadBlob, downloadText, formatBytes } from "@/app/components/ui/tool-ui";
import { ImageBar, ImageDrop, useImage, makeCanvas } from "../shared";

type Meta = Record<string, unknown>;

const show = (v: unknown): string => {
  if (v == null) return "";
  if (v instanceof Date) return v.toLocaleString();
  if (v instanceof Uint8Array || ArrayBuffer.isView(v)) return `[${(v as Uint8Array).length} bytes]`;
  if (Array.isArray(v)) return v.length > 12 ? `[${v.length} values]` : v.map(show).join(", ");
  if (typeof v === "object") return JSON.stringify(v);
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(+v.toFixed(6));
  return String(v);
};

export default function ImageMetadataViewer() {
  const { image, load, clear, error } = useImage();
  const [meta, setMeta] = useState<Meta | null>(null);
  const [gps, setGps] = useState<{ latitude: number; longitude: number } | null>(null);
  const [q, setQ] = useState("");
  const [reading, setReading] = useState(false);
  const [stripping, setStripping] = useState(false);

  const onFiles = async (fs: File[]) => {
    setMeta(null);
    setGps(null);
    await load(fs);
    const f = fs[0];
    if (!f) return;
    setReading(true);
    try {
      const m = (await exifr.parse(f, { tiff: true, exif: true, gps: true, iptc: true, xmp: true, icc: false, interop: true, ifd1: false, mergeOutput: true, translateValues: true, reviveValues: true })) as Meta | undefined;
      setMeta(m ?? {});
      const g = await exifr.gps(f).catch(() => null);
      if (g && Number.isFinite(g.latitude)) setGps(g);
    } catch {
      setMeta({});
    } finally {
      setReading(false);
    }
  };

  const rows = useMemo(() => {
    if (!meta) return [];
    const s = q.trim().toLowerCase();
    return Object.entries(meta)
      .map(([k, v]) => [k, show(v)] as const)
      .filter(([k, v]) => v && (!s || k.toLowerCase().includes(s) || v.toLowerCase().includes(s)));
  }, [meta, q]);

  const strip = async () => {
    if (!image) return;
    setStripping(true);
    const [c, ctx] = makeCanvas(image.w, image.h);
    ctx.drawImage(image.img, 0, 0);
    const type = image.file.type === "image/png" ? "image/png" : image.file.type === "image/webp" ? "image/webp" : "image/jpeg";
    const blob = await canvasToBlob(c, type, 0.95);
    downloadBlob(blob, `${image.name}-clean.${type.split("/")[1].replace("jpeg", "jpg")}`);
    setStripping(false);
  };

  if (!image) return <div className="space-y-4"><ImageDrop onFiles={onFiles} hint="JPG, HEIC, TIFF, PNG, WebP · read locally, never uploaded" />{error && <Alert kind="error">{error}</Alert>}</div>;

  const m = meta ?? {};
  const camera = [m.Make, m.Model].filter(Boolean).join(" ");
  const settings = [m.FNumber && `f/${m.FNumber}`, m.ExposureTime && (Number(m.ExposureTime) < 1 ? `1/${Math.round(1 / Number(m.ExposureTime))}s` : `${m.ExposureTime}s`), m.ISO && `ISO ${m.ISO}`, m.FocalLength && `${m.FocalLength}mm`].filter(Boolean).join(" · ");
  const taken = m.DateTimeOriginal ?? m.CreateDate;

  return (
    <div className="space-y-4">
      <ImageBar image={image} onReset={() => { clear(); setMeta(null); setGps(null); }}>
        <button type="button" onClick={strip} disabled={stripping} className="btn-primary btn-sm">{stripping ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />} Remove metadata</button>
      </ImageBar>
      {reading && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Reading metadata…</p>}
      {meta && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Camera" value={<span className="text-base">{camera || "—"}</span>} sub={(m.LensModel as string) || undefined} />
            <Stat label="Settings" value={<span className="text-base">{settings || "—"}</span>} />
            <Stat label="Taken" value={<span className="text-base">{taken ? show(taken) : "—"}</span>} />
            <Stat label="File" value={<span className="text-base">{image.w}×{image.h}</span>} sub={`${formatBytes(image.file.size)} · ${image.file.type || "unknown"}`} />
          </div>
          {gps ? (
            <Alert kind="warn">
              <span className="flex flex-wrap items-center gap-2">
                <MapPin className="h-4 w-4" /> This photo contains its GPS location: <strong>{gps.latitude.toFixed(5)}, {gps.longitude.toFixed(5)}</strong>
                <a className="font-semibold underline" href={`https://www.openstreetmap.org/?mlat=${gps.latitude}&mlon=${gps.longitude}#map=15/${gps.latitude}/${gps.longitude}`} target="_blank" rel="noopener noreferrer">View on map</a>
                <span>· Use “Remove metadata” before sharing it publicly.</span>
              </span>
            </Alert>
          ) : rows.length > 0 ? (
            <Alert kind="success"><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> No GPS location found in this image.</span></Alert>
          ) : null}
          {gps && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
              <iframe title="Photo location map" loading="lazy" className="h-64 w-full" src={`https://www.openstreetmap.org/export/embed.html?bbox=${gps.longitude - 0.01},${gps.latitude - 0.006},${gps.longitude + 0.01},${gps.latitude + 0.006}&layer=mapnik&marker=${gps.latitude},${gps.longitude}`} />
            </div>
          )}
          <Panel
            title={`All metadata (${rows.length})`}
            actions={
              rows.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter" aria-label="Filter metadata" className="input h-9 w-40 py-1 pl-8 text-sm" />
                  </div>
                  <CopyButton text={JSON.stringify(Object.fromEntries(rows), null, 2)} label="Copy JSON" size="sm" className="btn-secondary" />
                  <button type="button" className="btn-secondary btn-sm" onClick={() => downloadText(JSON.stringify(Object.fromEntries(rows), null, 2), `${image.name}-metadata.json`, "application/json")}><Download className="h-4 w-4" /> JSON</button>
                </div>
              )
            }
          >
            {rows.length ? (
              <div className="max-h-[520px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-sm">
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {rows.map(([k, v]) => (
                      <tr key={k} className="align-top">
                        <th scope="row" className="w-1/3 whitespace-nowrap bg-slate-50 px-3 py-2 font-medium text-slate-600 dark:bg-slate-900/60 dark:text-slate-400">{k}</th>
                        <td className="break-all px-3 py-2 text-slate-900 dark:text-slate-200">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                <Camera className="h-8 w-8" />
                No EXIF, IPTC or XMP metadata found. Screenshots and images from social media usually have it removed already.
              </div>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
