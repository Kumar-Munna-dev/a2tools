"use client";

import { useMemo, useState } from "react";
import { Download, FileType, Loader2, Trash2 } from "lucide-react";
import { Alert, FileDrop, Panel, Segmented, Slider, downloadBlob, baseName } from "@/app/components/ui/tool-ui";

/* ---------- a tiny document model shared by every format ---------- */
type Block = { t: "h1" | "h2" | "h3" | "p" | "ul" | "ol" | "code" | "quote"; text: string };
type Out = "pdf" | "docx" | "html" | "md" | "txt";

const stripInline = (s: string) =>
  s.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/(\*\*|__)(.+?)\1/g, "$2").replace(/(\*|_)(.+?)\1/g, "$2").replace(/`([^`]+)`/g, "$1");

function fromText(s: string): Block[] {
  return s.replace(/\r\n?/g, "\n").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((text) => ({ t: "p", text }));
}

function fromMarkdown(s: string): Block[] {
  const out: Block[] = [];
  const lines = s.replace(/\r\n?/g, "\n").split("\n");
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ t: "p", text: stripInline(para.join(" ")) });
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    let m: RegExpMatchArray | null;
    if (/^```/.test(l)) {
      flush();
      const code: string[] = [];
      while (++i < lines.length && !/^```/.test(lines[i])) code.push(lines[i]);
      out.push({ t: "code", text: code.join("\n") });
    } else if ((m = l.match(/^(#{1,6})\s+(.*)$/))) {
      flush();
      out.push({ t: (m[1].length === 1 ? "h1" : m[1].length === 2 ? "h2" : "h3"), text: stripInline(m[2]) });
    } else if ((m = l.match(/^\s*[-*+]\s+(.*)$/))) {
      flush();
      out.push({ t: "ul", text: stripInline(m[1]) });
    } else if ((m = l.match(/^\s*\d+[.)]\s+(.*)$/))) {
      flush();
      out.push({ t: "ol", text: stripInline(m[1]) });
    } else if ((m = l.match(/^>\s?(.*)$/))) {
      flush();
      out.push({ t: "quote", text: stripInline(m[1]) });
    } else if (!l.trim()) flush();
    else para.push(l.trim());
  }
  flush();
  return out;
}

function fromHtml(s: string): Block[] {
  const doc = new DOMParser().parseFromString(s, "text/html");
  doc.querySelectorAll("script,style,noscript,template").forEach((n) => n.remove());
  const out: Block[] = [];
  const walk = (el: Element) => {
    for (const c of Array.from(el.children)) {
      const tag = c.tagName.toLowerCase();
      const text = (c.textContent || "").replace(/\s+/g, " ").trim();
      if (/^h[1-6]$/.test(tag)) text && out.push({ t: tag === "h1" ? "h1" : tag === "h2" ? "h2" : "h3", text });
      else if (tag === "p") text && out.push({ t: "p", text });
      else if (tag === "li") text && out.push({ t: c.parentElement?.tagName.toLowerCase() === "ol" ? "ol" : "ul", text });
      else if (tag === "pre") out.push({ t: "code", text: c.textContent || "" });
      else if (tag === "blockquote") text && out.push({ t: "quote", text });
      else if (c.children.length) walk(c);
      else if (text) out.push({ t: "p", text });
    }
  };
  walk(doc.body);
  return out;
}

async function fromDocx(file: File): Promise<Block[]> {
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(file);
  const xml = await zip.file("word/document.xml")?.async("string");
  if (!xml) throw new Error("Not a DOCX");
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const out: Block[] = [];
  for (const p of Array.from(doc.getElementsByTagNameNS(W, "p"))) {
    let text = "";
    p.querySelectorAll("*").forEach((n) => {
      if (n.localName === "t") text += n.textContent;
      else if (n.localName === "tab") text += "\t";
      else if (n.localName === "br") text += "\n";
    });
    const style = p.getElementsByTagNameNS(W, "pStyle")[0]?.getAttributeNS(W, "val") || p.getElementsByTagNameNS(W, "pStyle")[0]?.getAttribute("w:val") || "";
    const isList = p.getElementsByTagNameNS(W, "numPr").length > 0;
    if (!text.trim()) continue;
    const st = style.toLowerCase();
    out.push({ t: st === "title" || st === "heading1" ? "h1" : st === "heading2" ? "h2" : /^heading\d/.test(st) ? "h3" : isList ? "ul" : st.includes("quote") ? "quote" : "p", text });
  }
  return out;
}

/* ---------- writers ---------- */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function groupLists(blocks: Block[], each: (b: Block, n: number) => string, wrap: (t: "ul" | "ol", inner: string) => string) {
  const parts: string[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.t === "ul" || b.t === "ol") {
      const items: string[] = [];
      let n = 1;
      while (i < blocks.length && blocks[i].t === b.t) items.push(each(blocks[i++], n++));
      i--;
      parts.push(wrap(b.t, items.join("")));
    } else parts.push(each(b, 0));
  }
  return parts;
}

function toHtml(blocks: Block[], title: string) {
  const body = groupLists(
    blocks,
    (b) => (b.t === "ul" || b.t === "ol" ? `<li>${esc(b.text)}</li>` : b.t === "code" ? `<pre><code>${esc(b.text)}</code></pre>` : b.t === "quote" ? `<blockquote>${esc(b.text)}</blockquote>` : `<${b.t}>${esc(b.text).replace(/\n/g, "<br>")}</${b.t}>`),
    (t, inner) => `<${t}>${inner}</${t}>`,
  ).join("\n");
  return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(title)}</title>\n<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:2rem auto;padding:0 1rem;line-height:1.65;color:#1e293b}pre{background:#f1f5f9;padding:1rem;border-radius:8px;overflow:auto}blockquote{border-left:4px solid #6366f1;margin:0;padding-left:1rem;color:#475569}</style>\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
}

function toMarkdown(blocks: Block[]) {
  let n = 0;
  return blocks
    .map((b, i) => {
      n = b.t === "ol" ? (blocks[i - 1]?.t === "ol" ? n + 1 : 1) : 0;
      const sep = (b.t === "ul" || b.t === "ol") && blocks[i + 1]?.t === b.t ? "\n" : "\n\n";
      const s = b.t === "h1" ? `# ${b.text}` : b.t === "h2" ? `## ${b.text}` : b.t === "h3" ? `### ${b.text}` : b.t === "ul" ? `- ${b.text}` : b.t === "ol" ? `${n}. ${b.text}` : b.t === "code" ? "```\n" + b.text + "\n```" : b.t === "quote" ? `> ${b.text}` : b.text;
      return s + sep;
    })
    .join("")
    .trim() + "\n";
}

function toText(blocks: Block[]) {
  let n = 0;
  return blocks
    .map((b, i) => {
      n = b.t === "ol" ? (blocks[i - 1]?.t === "ol" ? n + 1 : 1) : 0;
      const sep = (b.t === "ul" || b.t === "ol") && blocks[i + 1]?.t === b.t ? "\n" : "\n\n";
      const s = b.t === "h1" ? b.text.toUpperCase() : b.t === "ul" ? `• ${b.text}` : b.t === "ol" ? `${n}. ${b.text}` : b.t === "quote" ? `“${b.text}”` : b.text;
      return s + sep;
    })
    .join("")
    .trim() + "\n";
}

async function toDocx(blocks: Block[], font: string, size: number) {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import("docx");
  let n = 0;
  const children = blocks.map((b, i) => {
    n = b.t === "ol" ? (blocks[i - 1]?.t === "ol" ? n + 1 : 1) : 0;
    if (b.t === "h1" || b.t === "h2" || b.t === "h3")
      return new Paragraph({ heading: b.t === "h1" ? HeadingLevel.HEADING_1 : b.t === "h2" ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3, children: [new TextRun({ text: b.text, font })] });
    if (b.t === "ul") return new Paragraph({ bullet: { level: 0 }, children: [new TextRun({ text: b.text, font, size: size * 2 })] });
    const lines = (b.t === "ol" ? `${n}. ${b.text}` : b.text).split("\n");
    return new Paragraph({
      spacing: { after: 160 },
      indent: b.t === "quote" || b.t === "ol" ? { left: 360 } : undefined,
      children: lines.map((l, j) => new TextRun({ text: l, break: j ? 1 : 0, font: b.t === "code" ? "Consolas" : font, size: size * 2, italics: b.t === "quote" })),
    });
  });
  return Packer.toBlob(new Document({ sections: [{ children }] }));
}

const PAGE = { a4: [595.28, 841.89], letter: [612, 792] } as const;

function pdfLayout(blocks: Block[]) {
  let n = 0;
  return blocks.map((b, i) => {
    n = b.t === "ol" ? (blocks[i - 1]?.t === "ol" ? n + 1 : 1) : 0;
    const scale = b.t === "h1" ? 1.8 : b.t === "h2" ? 1.45 : b.t === "h3" ? 1.2 : 1;
    return { text: b.t === "ul" ? `•  ${b.text}` : b.t === "ol" ? `${n}.  ${b.text}` : b.text, scale, bold: b.t.startsWith("h"), mono: b.t === "code", indent: b.t === "ul" || b.t === "ol" || b.t === "quote" ? 18 : 0, after: b.t === "ul" || b.t === "ol" ? 4 : 10 };
  });
}

function wrap(text: string, max: number, width: (s: string) => number) {
  const lines: string[] = [];
  for (const raw of text.split("\n")) {
    let line = "";
    for (const word of raw.split(/(\s+)/)) {
      const next = line + word;
      if (width(next) <= max || !line.trim()) {
        line = next;
        while (width(line) > max && line.length > 1) {
          let k = line.length - 1;
          while (k > 1 && width(line.slice(0, k)) > max) k--;
          lines.push(line.slice(0, k));
          line = line.slice(k);
        }
      } else {
        lines.push(line.trimEnd());
        line = word.trimStart();
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

const latinOnly = (s: string) => /^[\u0000-ÿ–—‘’“”•…€]*$/.test(s);

async function toPdf(blocks: Block[], opts: { size: number; page: keyof typeof PAGE; margin: number; title: string }) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  pdf.setTitle(opts.title);
  pdf.setProducer("A2Tool File Converter");
  const [W, H] = PAGE[opts.page];
  const m = opts.margin;
  const items = pdfLayout(blocks);
  const all = items.map((i) => i.text).join("");

  if (latinOnly(all)) {
    const reg = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const mono = await pdf.embedFont(StandardFonts.Courier);
    let page = pdf.addPage([W, H]);
    let y = H - m;
    for (const it of items) {
      const font = it.mono ? mono : it.bold ? bold : reg;
      const sz = opts.size * it.scale;
      const lh = sz * 1.45;
      for (const line of wrap(it.text.replace(/\t/g, "    "), W - 2 * m - it.indent, (s) => font.widthOfTextAtSize(s, sz))) {
        if (y - lh < m) {
          page = pdf.addPage([W, H]);
          y = H - m;
        }
        y -= lh;
        page.drawText(line, { x: m + it.indent, y: y + (lh - sz) / 2, size: sz, font, color: rgb(0.12, 0.16, 0.23) });
      }
      y -= it.after;
    }
  } else {
    // Non-Latin scripts (Hindi, Arabic, CJK…): render each page with the browser's fonts.
    const S = 2;
    const canvas = document.createElement("canvas");
    canvas.width = W * S;
    canvas.height = H * S;
    const ctx = canvas.getContext("2d")!;
    const pages: HTMLCanvasElement[] = [];
    const fresh = () => {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#1e293b";
      ctx.textBaseline = "top";
    };
    const flushPage = () => {
      const c = document.createElement("canvas");
      c.width = canvas.width;
      c.height = canvas.height;
      c.getContext("2d")!.drawImage(canvas, 0, 0);
      pages.push(c);
    };
    fresh();
    let y = m;
    for (const it of items) {
      const sz = opts.size * it.scale;
      const lh = sz * 1.6;
      ctx.font = `${it.bold ? "700" : "400"} ${sz * S}px ${it.mono ? "ui-monospace, Consolas, monospace" : "system-ui, 'Noto Sans', 'Nirmala UI', 'Mangal', sans-serif"}`;
      for (const line of wrap(it.text, W - 2 * m - it.indent, (s) => ctx.measureText(s).width / S)) {
        if (y + lh > H - m) {
          flushPage();
          fresh();
          y = m;
        }
        ctx.fillText(line, (m + it.indent) * S, (y + (lh - sz) / 2) * S);
        y += lh;
      }
      y += it.after;
    }
    flushPage();
    for (const c of pages) {
      const png = await pdf.embedPng(c.toDataURL("image/png"));
      pdf.addPage([W, H]).drawImage(png, { x: 0, y: 0, width: W, height: H });
    }
  }
  return new Blob([(await pdf.save()) as BlobPart], { type: "application/pdf" });
}

/* ---------- UI ---------- */
const FORMATS: { value: Out; label: string; ext: string; mime: string }[] = [
  { value: "pdf", label: "PDF", ext: "pdf", mime: "application/pdf" },
  { value: "docx", label: "Word (DOCX)", ext: "docx", mime: "" },
  { value: "html", label: "HTML", ext: "html", mime: "text/html;charset=utf-8" },
  { value: "md", label: "Markdown", ext: "md", mime: "text/markdown;charset=utf-8" },
  { value: "txt", label: "Plain text", ext: "txt", mime: "text/plain;charset=utf-8" },
];
type InKind = "txt" | "md" | "html";

export default function FileConverter() {
  const [source, setSource] = useState("");
  const [kind, setKind] = useState<InKind>("txt");
  const [docxBlocks, setDocxBlocks] = useState<Block[] | null>(null);
  const [fileName, setFileName] = useState("document");
  const [out, setOut] = useState<Out>("pdf");
  const [size, setSize] = useState(11);
  const [page, setPage] = useState<"a4" | "letter">("a4");
  const [margin, setMargin] = useState(56);
  const [font, setFont] = useState("Calibri");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const blocks = useMemo(() => docxBlocks ?? (kind === "md" ? fromMarkdown(source) : kind === "html" ? fromHtml(source) : fromText(source)), [docxBlocks, kind, source]);

  const onFile = async (fs: File[]) => {
    const f = fs[0];
    if (!f) return;
    setError(null);
    setFileName(baseName(f.name));
    const ext = f.name.split(".").pop()?.toLowerCase();
    try {
      if (ext === "docx") {
        const b = await fromDocx(f);
        setDocxBlocks(b);
        setSource(toText(b));
        setKind("txt");
      } else if (ext === "pdf" || ext === "doc") {
        setError(`.${ext} files can't be read yet. Upload TXT, Markdown, HTML or DOCX.`);
      } else {
        setDocxBlocks(null);
        setSource(await f.text());
        setKind(ext === "md" || ext === "markdown" ? "md" : ext === "html" || ext === "htm" ? "html" : "txt");
      }
    } catch {
      setError("Could not read this file. Make sure it is a valid TXT, MD, HTML or DOCX file.");
    }
  };

  const convert = async () => {
    setBusy(true);
    setError(null);
    try {
      const f = FORMATS.find((x) => x.value === out)!;
      const name = `${fileName || "document"}.${f.ext}`;
      let blob: Blob;
      if (out === "pdf") blob = await toPdf(blocks, { size, page, margin, title: fileName });
      else if (out === "docx") blob = await toDocx(blocks, font, size);
      else blob = new Blob([out === "html" ? toHtml(blocks, fileName) : out === "md" ? toMarkdown(blocks) : toText(blocks)], { type: f.mime });
      downloadBlob(blob, name);
    } catch (e) {
      console.error(e);
      setError("Conversion failed. Try a smaller document or a different format.");
    } finally {
      setBusy(false);
    }
  };

  const preview = useMemo(() => toHtml(blocks, fileName).match(/<body>([\s\S]*)<\/body>/)?.[1] ?? "", [blocks, fileName]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <FileDrop compact accept=".txt,.md,.markdown,.html,.htm,.docx,text/plain,text/markdown,text/html" onFiles={onFile} title="Drop a TXT, MD, HTML or DOCX file" hint="or type / paste below" icon={<FileType className="h-6 w-6" />} />
        <Panel
          title="Source"
          actions={
            <div className="flex items-center gap-2">
              <Segmented ariaLabel="Input format" value={docxBlocks ? "txt" : kind} onChange={(v) => { setDocxBlocks(null); setKind(v); }} options={[{ value: "txt", label: "Text" }, { value: "md", label: "Markdown" }, { value: "html", label: "HTML" }]} />
              {source && <button type="button" onClick={() => { setSource(""); setDocxBlocks(null); }} className="btn-ghost btn-sm" aria-label="Clear"><Trash2 className="h-4 w-4" /></button>}
            </div>
          }
        >
          {docxBlocks && <div className="mb-3"><Alert kind="info">Loaded from DOCX with headings and lists kept. Editing the text below switches to plain-text mode.</Alert></div>}
          <label htmlFor="fc-src" className="sr-only">Source text</label>
          <textarea id="fc-src" value={source} onChange={(e) => { setDocxBlocks(null); setSource(e.target.value); }} rows={14} placeholder={"# My document\n\nWrite or paste text, Markdown or HTML here…"} className="textarea font-mono text-sm" />
          <p className="hint">{blocks.length} blocks · {source.length.toLocaleString()} characters</p>
        </Panel>
      </div>

      <div className="space-y-4">
        <Panel title="Convert to">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {FORMATS.map((f) => (
              <button key={f.value} type="button" onClick={() => setOut(f.value)} className={`chip justify-center py-2.5 ${out === f.value ? "chip-active" : ""}`} aria-pressed={out === f.value}>{f.label}</button>
            ))}
          </div>
          <div className="mt-5 space-y-4">
            <label className="block"><span className="label">File name</span><input value={fileName} onChange={(e) => setFileName(e.target.value)} className="input" /></label>
            {(out === "pdf" || out === "docx") && <Slider label="Font size" value={size} onChange={setSize} min={8} max={20} suffix=" pt" />}
            {out === "pdf" && (
              <>
                <div><span className="label">Page size</span><Segmented ariaLabel="Page size" value={page} onChange={setPage} options={[{ value: "a4", label: "A4" }, { value: "letter", label: "US Letter" }]} /></div>
                <Slider label="Margins" value={margin} onChange={setMargin} min={24} max={96} step={4} suffix=" pt" />
              </>
            )}
            {out === "docx" && (
              <label className="block"><span className="label">Font</span>
                <select value={font} onChange={(e) => setFont(e.target.value)} className="input">{["Calibri", "Arial", "Times New Roman", "Georgia", "Verdana", "Nirmala UI", "Mangal"].map((f) => <option key={f}>{f}</option>)}</select>
              </label>
            )}
            <button type="button" onClick={convert} disabled={!blocks.length || busy} className="btn-primary w-full">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Convert & download .{FORMATS.find((f) => f.value === out)!.ext}
            </button>
          </div>
        </Panel>
        {error && <Alert kind="error">{error}</Alert>}
        <Panel title="Preview">
          {blocks.length ? (
            <div className="prose-content max-h-80 overflow-y-auto text-sm" dangerouslySetInnerHTML={{ __html: preview }} />
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Your formatted document will appear here.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
