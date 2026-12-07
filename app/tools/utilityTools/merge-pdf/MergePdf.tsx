"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Combine, FileText, GripVertical, ImageIcon, Loader2, Plus, RotateCw, Trash2 } from "lucide-react";
import { Alert, FileDrop, Panel, Stat, Toggle, downloadBlob, formatBytes, baseName } from "@/app/components/ui/tool-ui";

type Item = {
  id: number;
  file: File;
  kind: "pdf" | "image";
  pages: number;
  range: string;
  rotate: 0 | 90 | 180 | 270;
  error?: string;
};
let nextId = 1;
const ACCEPT = "application/pdf,.pdf,image/jpeg,image/png";

/** Parse "1-3, 5, 8-" into zero-based page indexes. Returns an error string for invalid input. */
export function parseRange(input: string, total: number): number[] | string {
  const s = input.trim();
  if (!s) return Array.from({ length: total }, (_, i) => i);
  const out: number[] = [];
  for (const part of s.split(",")) {
    const p = part.trim();
    if (!p) continue;
    const m = p.match(/^(\d+)?\s*(-)?\s*(\d+)?$/);
    if (!m || (!m[1] && !m[3])) return `"${p}" is not a valid page or range`;
    const a = m[1] ? parseInt(m[1], 10) : 1;
    const b = m[2] ? (m[3] ? parseInt(m[3], 10) : total) : a;
    if (a < 1 || b < 1 || a > total || b > total) return `Page ${Math.max(a, b)} doesn't exist (this file has ${total})`;
    const step = a <= b ? 1 : -1;
    for (let i = a; step > 0 ? i <= b : i >= b; i += step) out.push(i - 1);
  }
  return out.length ? out : "No pages selected";
}

export default function MergePdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("merged");
  const [title, setTitle] = useState("");
  const [fitImagesA4, setFitImagesA4] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ size: number; pages: number } | null>(null);
  const dragFrom = useRef<number | null>(null);

  const add = async (files: File[]) => {
    setError(null);
    setResult(null);
    setLoading(true);
    const { PDFDocument } = await import("pdf-lib");
    const added: Item[] = [];
    for (const f of files) {
      const isPdf = f.type === "application/pdf" || /\.pdf$/i.test(f.name);
      const isImg = f.type === "image/jpeg" || f.type === "image/png";
      if (!isPdf && !isImg) {
        setError(`"${f.name}" was skipped: only PDF, JPG and PNG files can be merged.`);
        continue;
      }
      const it: Item = { id: nextId++, file: f, kind: isPdf ? "pdf" : "image", pages: 1, range: "", rotate: 0 };
      if (isPdf) {
        try {
          const doc = await PDFDocument.load(await f.arrayBuffer());
          it.pages = doc.getPageCount();
        } catch (e) {
          it.error = /encrypt/i.test(String(e)) ? "This PDF is password-protected. Remove the password first." : "This file isn't a valid PDF or is damaged.";
          it.pages = 0;
        }
      }
      added.push(it);
    }
    setItems((cur) => [...cur, ...added]);
    setLoading(false);
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    setItems((cur) => {
      const next = [...cur];
      const [x] = next.splice(from, 1);
      next.splice(to, 0, x);
      return next;
    });
    setResult(null);
  };
  const patch = (id: number, p: Partial<Item>) => {
    setItems((cur) => cur.map((x) => (x.id === id ? { ...x, ...p } : x)));
    setResult(null);
  };

  const ranges = items.map((it) => (it.kind === "pdf" && !it.error ? parseRange(it.range, it.pages) : null));
  const rangeErr = ranges.some((r) => typeof r === "string");
  const usable = items.filter((it) => !it.error);
  const totalPages = items.reduce((s, it, i) => s + (it.error ? 0 : it.kind === "image" ? 1 : Array.isArray(ranges[i]) ? (ranges[i] as number[]).length : 0), 0);

  const merge = async () => {
    setBusy(true);
    setError(null);
    try {
      const { PDFDocument, degrees } = await import("pdf-lib");
      const out = await PDFDocument.create();
      out.setTitle(title.trim() || name || "Merged PDF");
      out.setProducer("A2Tool Merge PDF");
      out.setCreator("A2Tool");
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.error) continue;
        const bytes = await it.file.arrayBuffer();
        if (it.kind === "pdf") {
          const src = await PDFDocument.load(bytes);
          const idx = ranges[i] as number[];
          const copied = await out.copyPages(src, idx);
          for (const p of copied) {
            if (it.rotate) p.setRotation(degrees((p.getRotation().angle + it.rotate) % 360));
            out.addPage(p);
          }
        } else {
          const emb = it.file.type === "image/png" ? await out.embedPng(bytes) : await out.embedJpg(bytes);
          const sideways = it.rotate === 90 || it.rotate === 270;
          const iw = sideways ? emb.height : emb.width, ih = sideways ? emb.width : emb.height;
          let W = iw, H = ih;
          if (fitImagesA4) [W, H] = iw > ih ? [841.89, 595.28] : [595.28, 841.89];
          const page = out.addPage([W, H]);
          const s = Math.min((W - (fitImagesA4 ? 56 : 0)) / iw, (H - (fitImagesA4 ? 56 : 0)) / ih, fitImagesA4 ? Infinity : 1);
          const dw = emb.width * s, dh = emb.height * s;
          // rotate the drawn image around the page centre
          const cx = W / 2, cy = H / 2;
          // pdf-lib rotates images counter-clockwise; use a negative angle so images turn clockwise like PDF pages
          const ang = -it.rotate;
          const rad = (ang * Math.PI) / 180;
          const x = cx - (dw / 2) * Math.cos(rad) + (dh / 2) * Math.sin(rad);
          const y = cy - (dw / 2) * Math.sin(rad) - (dh / 2) * Math.cos(rad);
          page.drawImage(emb, { x, y, width: dw, height: dh, rotate: degrees(ang) });
        }
      }
      const blob = new Blob([(await out.save()) as BlobPart], { type: "application/pdf" });
      downloadBlob(blob, `${(name || "merged").replace(/[\\/:*?"<>|]+/g, "-")}.pdf`);
      setResult({ size: blob.size, pages: out.getPageCount() });
    } catch (e) {
      console.error(e);
      setError("Merging failed. One of the files may be damaged — try removing files one by one to find it.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-4">
        {items.length === 0 ? (
          <FileDrop multiple accept={ACCEPT} onFiles={add} title="Drop PDF files here or click to browse" hint="Add 2 or more PDFs · JPG and PNG images work too" icon={<Combine className="h-8 w-8" />} />
        ) : (
          <Panel
            title={`${items.length} file${items.length > 1 ? "s" : ""}`}
            actions={
              <div className="flex gap-2">
                <label className="btn-secondary btn-sm cursor-pointer">
                  <Plus className="h-4 w-4" /> Add files
                  <input type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => { if (e.target.files) add(Array.from(e.target.files)); e.target.value = ""; }} />
                </label>
                <button type="button" className="btn-ghost btn-sm" onClick={() => { setItems([]); setResult(null); }}><Trash2 className="h-4 w-4" /> Clear</button>
              </div>
            }
          >
            <ol className="space-y-2">
              {items.map((it, i) => {
                const r = ranges[i];
                return (
                  <li
                    key={it.id}
                    draggable
                    onDragStart={() => (dragFrom.current = i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => { if (dragFrom.current !== null) move(dragFrom.current, i); dragFrom.current = null; }}
                    className={`rounded-xl border p-3 ${it.error ? "border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/5" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}
                  >
                    <div className="flex items-center gap-3">
                      <GripVertical className="hidden h-4 w-4 shrink-0 cursor-grab text-slate-400 sm:block" aria-hidden />
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                        {it.kind === "pdf" ? <FileText className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{i + 1}. {it.file.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{formatBytes(it.file.size)} · {it.kind === "pdf" ? `${it.pages} page${it.pages === 1 ? "" : "s"}` : "image → 1 page"}{it.rotate ? ` · rotated ${it.rotate}°` : ""}</p>
                      </div>
                      <div className="flex shrink-0 items-center">
                        <button type="button" className="btn-ghost btn-sm px-1.5" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move ${it.file.name} up`}><ArrowUp className="h-4 w-4" /></button>
                        <button type="button" className="btn-ghost btn-sm px-1.5" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} aria-label={`Move ${it.file.name} down`}><ArrowDown className="h-4 w-4" /></button>
                        <button type="button" className="btn-ghost btn-sm px-1.5" disabled={!!it.error} onClick={() => patch(it.id, { rotate: (((it.rotate + 90) % 360) as Item["rotate"]) })} aria-label={`Rotate ${it.file.name}`}><RotateCw className="h-4 w-4" /></button>
                        <button type="button" className="btn-ghost btn-sm px-1.5 hover:text-rose-600" onClick={() => setItems((cur) => cur.filter((x) => x.id !== it.id))} aria-label={`Remove ${it.file.name}`}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                    {it.error && <p className="mt-2 text-sm text-rose-700 dark:text-rose-300">{it.error}</p>}
                    {it.kind === "pdf" && !it.error && it.pages > 1 && (
                      <div className="mt-2 sm:pl-[3.75rem]">
                        <label className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="text-slate-600 dark:text-slate-400">Pages</span>
                          <input value={it.range} onChange={(e) => patch(it.id, { range: e.target.value })} placeholder={`All (1-${it.pages})`} className={`input h-9 max-w-[220px] py-1 text-sm ${typeof r === "string" ? "border-rose-400 focus:ring-rose-400" : ""}`} aria-invalid={typeof r === "string"} aria-label={`Page range for ${it.file.name}`} />
                          {Array.isArray(r) && it.range.trim() && <span className="text-xs text-slate-500">{r.length} page{r.length === 1 ? "" : "s"}</span>}
                        </label>
                        {typeof r === "string" && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{r}</p>}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="hint">Drag files to reorder. Page ranges: e.g. <code>1-3, 5, 8-</code> (8- means page 8 to the end, 5-1 reverses).</p>
          </Panel>
        )}
        {loading && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Reading files…</p>}
        {error && <Alert kind="error">{error}</Alert>}
      </div>

      <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Output">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Files" value={usable.length} />
              <Stat label="Total pages" value={totalPages} />
            </div>
            <label className="block"><span className="label">File name</span>
              <div className="flex items-center gap-2"><input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} className="input" /><span className="text-sm text-slate-500">.pdf</span></div>
            </label>
            <label className="block"><span className="label">Document title (optional)</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} placeholder={items[0] ? baseName(items[0].file.name) : "Shown in PDF readers"} className="input" />
            </label>
            {items.some((i) => i.kind === "image") && <Toggle checked={fitImagesA4} onChange={setFitImagesA4} label="Place images on A4 pages" description="Off keeps each image's own size as the page size." />}
            <button type="button" onClick={merge} disabled={busy || loading || rangeErr || totalPages === 0 || usable.length === 0} className="btn-primary w-full">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Combine className="h-4 w-4" />} Merge PDF
            </button>
            {usable.length === 1 && items[0]?.kind === "pdf" && <p className="hint">Tip: with one file you can still extract or reorder pages using a page range.</p>}
            {result && <Alert kind="success">Done! {result.pages} pages · {formatBytes(result.size)}</Alert>}
          </div>
        </Panel>
      </div>
    </div>
  );
}
