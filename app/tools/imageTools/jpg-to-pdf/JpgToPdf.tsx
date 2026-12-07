"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, FileDown, GripVertical, Loader2, RotateCw, Trash2, Plus } from "lucide-react";
import { Alert, FileDrop, Panel, Segmented, Slider, Toggle, canvasToBlob, downloadBlob, formatBytes, baseName } from "@/app/components/ui/tool-ui";
import { IMAGE_ACCEPT, readImage, makeCanvas, type LoadedImage } from "../shared";

type Page = { id: number; img: LoadedImage; rotate: 0 | 90 | 180 | 270 };
type Size = "a4" | "letter" | "legal" | "fit";
type Orient = "auto" | "portrait" | "landscape";
type Fit = "fit" | "fill" | "stretch";

const SIZES: Record<Exclude<Size, "fit">, [number, number]> = { a4: [595.28, 841.89], letter: [612, 792], legal: [612, 1008] };
const MM = 72 / 25.4;
let nextId = 1;

/** Draw an image (rotated, downscaled) to a canvas ready to embed. */
function prepare(p: Page, maxSide: number) {
  const { img } = p.img;
  const sideways = p.rotate === 90 || p.rotate === 270;
  const w0 = sideways ? img.naturalHeight : img.naturalWidth;
  const h0 = sideways ? img.naturalWidth : img.naturalHeight;
  const k = Math.min(1, maxSide / Math.max(w0, h0));
  const [c, ctx] = makeCanvas(w0 * k, h0 * k);
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate((p.rotate * Math.PI) / 180);
  ctx.drawImage(img, (-img.naturalWidth * k) / 2, (-img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
  return c;
}

export default function JpgToPdf() {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [size, setSize] = useState<Size>("a4");
  const [orient, setOrient] = useState<Orient>("auto");
  const [margin, setMargin] = useState(10);
  const [fit, setFit] = useState<Fit>("fit");
  const [quality, setQuality] = useState(85);
  const [maxSide, setMaxSide] = useState(2480);
  const [format, setFormat] = useState<"jpeg" | "png">("jpeg");
  const [separate, setSeparate] = useState(false);
  const [name, setName] = useState("images");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const dragFrom = useRef<number | null>(null);

  useEffect(() => () => pages.forEach((p) => URL.revokeObjectURL(p.img.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const add = async (files: File[]) => {
    setError(null);
    setResult(null);
    const imgs = files.filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!imgs.length) return setError("Please choose image files (JPG, PNG, WebP, GIF or HEIC).");
    setLoading((n) => n + imgs.length);
    let failed = 0;
    for (const f of imgs) {
      try {
        const img = await readImage(f);
        setPages((cur) => {
          if (!cur.length && name === "images") setName(img.name);
          return [...cur, { id: nextId++, img, rotate: 0 }];
        });
      } catch {
        failed++;
      } finally {
        setLoading((n) => n - 1);
      }
    }
    if (failed) setError(`${failed} file${failed > 1 ? "s" : ""} could not be opened and ${failed > 1 ? "were" : "was"} skipped.`);
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= pages.length || from === to) return;
    setPages((cur) => {
      const next = [...cur];
      const [x] = next.splice(from, 1);
      next.splice(to, 0, x);
      return next;
    });
    setResult(null);
  };
  const remove = (id: number) =>
    setPages((cur) => {
      const p = cur.find((x) => x.id === id);
      if (p) URL.revokeObjectURL(p.img.url);
      return cur.filter((x) => x.id !== id);
    });
  const rotate = (id: number) => setPages((cur) => cur.map((p) => (p.id === id ? { ...p, rotate: (((p.rotate + 90) % 360) as Page["rotate"]) } : p)));

  const build = async (list: Page[]) => {
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.create();
    pdf.setTitle(name || "Images");
    pdf.setProducer("A2Tool JPG to PDF");
    pdf.setCreator("A2Tool");
    for (const p of list) {
      const c = prepare(p, maxSide);
      const blob = format === "png" ? await canvasToBlob(c, "image/png") : await canvasToBlob(flattenWhite(c), "image/jpeg", quality / 100);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const emb = format === "png" ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
      const iw = c.width, ih = c.height;
      const m = margin * MM;
      let W: number, H: number;
      if (size === "fit") {
        // page matches the image at 150 dpi-equivalent, plus margins
        const k = 72 / 150;
        W = iw * k + 2 * m;
        H = ih * k + 2 * m;
      } else {
        [W, H] = SIZES[size];
        const landscape = orient === "landscape" || (orient === "auto" && iw > ih);
        if (landscape) [W, H] = [H, W];
      }
      const page = pdf.addPage([W, H]);
      const bw = W - 2 * m, bh = H - 2 * m;
      let dw = bw, dh = bh;
      if (fit !== "stretch") {
        const s = fit === "fit" ? Math.min(bw / iw, bh / ih) : Math.max(bw / iw, bh / ih);
        dw = iw * s;
        dh = ih * s;
      }
      page.drawImage(emb, { x: m + (bw - dw) / 2, y: m + (bh - dh) / 2, width: dw, height: dh });
    }
    return new Blob([(await pdf.save()) as BlobPart], { type: "application/pdf" });
  };

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      const safe = (name || "images").replace(/[\\/:*?"<>|]+/g, "-");
      if (separate && pages.length > 1) {
        const JSZip = (await import("jszip")).default;
        const zip = new JSZip();
        let total = 0;
        for (const p of pages) {
          const b = await build([p]);
          total += b.size;
          zip.file(`${baseName(p.img.file.name)}.pdf`, b);
        }
        downloadBlob(await zip.generateAsync({ type: "blob" }), `${safe}-pdfs.zip`);
        setResult(total);
      } else {
        const b = await build(pages);
        downloadBlob(b, `${safe}.pdf`);
        setResult(b.size);
      }
    } catch (e) {
      console.error(e);
      setError("Could not create the PDF. Try lowering the maximum image size or quality.");
    } finally {
      setBusy(false);
    }
  };

  const totalIn = pages.reduce((s, p) => s + p.img.file.size, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-4">
        {pages.length === 0 ? (
          <FileDrop multiple accept={IMAGE_ACCEPT} onFiles={add} title="Drop images here or click to browse" hint="JPG, PNG, WebP, GIF, HEIC · add as many as you like" />
        ) : (
          <Panel
            title={`${pages.length} page${pages.length > 1 ? "s" : ""} · ${formatBytes(totalIn)}`}
            actions={
              <div className="flex gap-2">
                <label className="btn-secondary btn-sm cursor-pointer">
                  <Plus className="h-4 w-4" /> Add
                  <input type="file" multiple accept={IMAGE_ACCEPT} className="sr-only" onChange={(e) => { if (e.target.files) add(Array.from(e.target.files)); e.target.value = ""; }} />
                </label>
                <button type="button" className="btn-ghost btn-sm" onClick={() => { pages.forEach((p) => URL.revokeObjectURL(p.img.url)); setPages([]); setResult(null); }}><Trash2 className="h-4 w-4" /> Clear</button>
              </div>
            }
          >
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {pages.map((p, i) => (
                <li
                  key={p.id}
                  draggable
                  onDragStart={() => (dragFrom.current = i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => { if (dragFrom.current !== null) move(dragFrom.current, i); dragFrom.current = null; }}
                  className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60"
                >
                  <div className="flex aspect-[3/4] items-center justify-center bg-white p-2 dark:bg-slate-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.img.url} alt={`Page ${i + 1}: ${p.img.file.name}`} className="max-h-full max-w-full object-contain shadow transition-transform" style={{ transform: `rotate(${p.rotate}deg)` }} />
                  </div>
                  <span className="absolute left-2 top-2 rounded-md bg-slate-900/80 px-1.5 py-0.5 text-xs font-bold text-white">{i + 1}</span>
                  <GripVertical className="absolute right-2 top-2 hidden h-4 w-4 cursor-grab text-slate-400 sm:block" aria-hidden />
                  <div className="flex items-center justify-between gap-1 border-t border-slate-200 px-1.5 py-1 dark:border-slate-700">
                    <button type="button" className="btn-ghost btn-sm px-1.5" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move page ${i + 1} earlier`}><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" className="btn-ghost btn-sm px-1.5" onClick={() => move(i, i + 1)} disabled={i === pages.length - 1} aria-label={`Move page ${i + 1} later`}><ArrowDown className="h-4 w-4" /></button>
                    <button type="button" className="btn-ghost btn-sm px-1.5" onClick={() => rotate(p.id)} aria-label={`Rotate page ${i + 1}`}><RotateCw className="h-4 w-4" /></button>
                    <button type="button" className="btn-ghost btn-sm px-1.5 hover:text-rose-600" onClick={() => remove(p.id)} aria-label={`Remove page ${i + 1}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </li>
              ))}
            </ol>
            <p className="hint">Drag pages to reorder (or use the arrows on touch screens).</p>
          </Panel>
        )}
        {loading > 0 && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Loading {loading} image{loading > 1 ? "s" : ""}…</p>}
        {error && <Alert kind="error">{error}</Alert>}
      </div>

      <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Page setup">
          <div className="space-y-4">
            <div><span className="label">Page size</span>
              <Segmented ariaLabel="Page size" value={size} onChange={setSize} options={[{ value: "a4", label: "A4" }, { value: "letter", label: "Letter" }, { value: "legal", label: "Legal" }, { value: "fit", label: "Fit image" }]} />
            </div>
            {size !== "fit" && (
              <>
                <div><span className="label">Orientation</span>
                  <Segmented ariaLabel="Orientation" value={orient} onChange={setOrient} options={[{ value: "auto", label: "Auto" }, { value: "portrait", label: "Portrait" }, { value: "landscape", label: "Landscape" }]} />
                </div>
                <div><span className="label">Image placement</span>
                  <Segmented ariaLabel="Image placement" value={fit} onChange={setFit} options={[{ value: "fit", label: "Fit" }, { value: "fill", label: "Fill page" }, { value: "stretch", label: "Stretch" }]} />
                  {fit === "fill" && <p className="hint">Fill covers the page and may crop the edges of the image.</p>}
                </div>
              </>
            )}
            <Slider label="Margin" value={margin} onChange={setMargin} min={0} max={40} suffix=" mm" />
          </div>
        </Panel>
        <Panel title="Quality & output">
          <div className="space-y-4">
            <div><span className="label">Image format</span>
              <Segmented ariaLabel="Image format" value={format} onChange={setFormat} options={[{ value: "jpeg", label: "JPEG (smaller)" }, { value: "png", label: "PNG (lossless)" }]} />
            </div>
            {format === "jpeg" && <Slider label="Image quality" value={quality} onChange={setQuality} min={30} max={100} suffix="%" />}
            <Slider label="Max image size" value={maxSide} onChange={setMaxSide} min={800} max={5000} step={100} suffix=" px" />
            <Toggle checked={separate} onChange={setSeparate} label="One PDF per image" description="Downloads a ZIP with a separate PDF for every image." />
            <label className="block"><span className="label">File name</span>
              <div className="flex items-center gap-2"><input value={name} onChange={(e) => setName(e.target.value)} className="input" maxLength={120} /><span className="text-sm text-slate-500">.{separate && pages.length > 1 ? "zip" : "pdf"}</span></div>
            </label>
            <button type="button" onClick={create} disabled={!pages.length || busy || loading > 0} className="btn-primary w-full">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} Create PDF
            </button>
            {result !== null && <Alert kind="success">Done! Your PDF is {formatBytes(result)}.</Alert>}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function flattenWhite(c: HTMLCanvasElement) {
  const [out, ctx] = makeCanvas(c.width, c.height);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(c, 0, 0);
  return out;
}
