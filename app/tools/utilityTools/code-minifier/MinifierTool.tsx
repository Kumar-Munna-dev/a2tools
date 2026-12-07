"use client";

import { useMemo, useState } from "react";
import { Download, Upload, Trash2 } from "lucide-react";
import { CopyButton, Panel, Segmented, Stat, Toggle, downloadText, formatBytes } from "@/app/components/ui/tool-ui";

type Lang = "html" | "css" | "js";

const SAMPLES: Record<Lang, string> = {
  html: `<!-- Page header -->
<header class="site-header">
    <h1>  Hello,   world!  </h1>
    <p>
        Welcome to   <strong>A2Tool</strong>.
    </p>
</header>`,
  css: `/* Buttons */
.button {
    color: #ffffff;
    background-color: #4f46e5;
    padding: 10px 20px;
    margin: 0px;
}

.button:hover {
    background-color: #4338ca ;
}`,
  js: `// Greet a user
function greet(name) {
    const message = "Hello, " + name + "!"; // build message
    /* log it */
    console.log(message);
    return message;
}

greet("A2Tool");`,
};

function minifyCss(css: string) {
  const strings: string[] = [];
  return css
    .replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g, (m) => `\u0000${strings.push(m) - 1}\u0000`)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>~+])\s*/g, "$1")
    .replace(/;}/g, "}")
    .replace(/(^|[^\w.-])0(px|em|rem|%|vh|vw|pt)/g, "$10")
    .replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3\b/gi, "#$1$2$3")
    .replace(/\(\s+/g, "(").replace(/\s+\)/g, ")")
    .replace(/\u0000(\d+)\u0000/g, (_, i) => strings[+i])
    .trim();
}

/** Token-aware JS minifier: removes comments and whitespace but never touches strings, template literals or regexes. */
function minifyJs(src: string) {
  let out = "";
  let i = 0;
  const n = src.length;
  let pendingSpace = false;
  let pendingNewline = false;
  const lastSig = () => out.replace(/\s+$/, "").slice(-1);
  const isWord = (c: string) => /[\w$\u0080-\uffff]/.test(c);
  const regexAllowedAfter = (c: string) => !c || /[(,=:[!&|?{};+\-*%<>~^]/.test(c) || /\b(return|typeof|case|do|else|in|of|void|throw|new|delete)$/.test(out);

  const flush = (next: string) => {
    if (pendingNewline) {
      const prev = lastSig();
      // keep a newline only where automatic semicolon insertion could matter
      if (prev && !/[{(,;=:[!&|?+\-*/%<>~^]/.test(prev) && !/[)\]},.;:?=&|+*/%<>]/.test(next)) out += "\n";
      else if (isWord(prev) && isWord(next)) out += " ";
    } else if (pendingSpace) {
      const prev = out.slice(-1);
      if ((isWord(prev) && isWord(next)) || (prev === "+" && next === "+") || (prev === "-" && next === "-")) out += " ";
    }
    pendingSpace = pendingNewline = false;
  };

  while (i < n) {
    const c = src[i];
    const c2 = src[i + 1];
    if (c === "/" && c2 === "/") { while (i < n && src[i] !== "\n") i++; continue; }
    if (c === "/" && c2 === "*") { const e = src.indexOf("*/", i + 2); i = e < 0 ? n : e + 2; pendingSpace = true; continue; }
    if (c === "\n" || c === "\r") { pendingNewline = true; i++; continue; }
    if (/\s/.test(c)) { pendingSpace = true; i++; continue; }
    if (c === '"' || c === "'" || c === "`") {
      flush(c);
      let j = i + 1;
      while (j < n && src[j] !== c) {
        if (src[j] === "\\") j++;
        else if (c === "`" && src[j] === "$" && src[j + 1] === "{") {
          let depth = 1; j += 2;
          while (j < n && depth) { if (src[j] === "{") depth++; else if (src[j] === "}") depth--; j++; }
          continue;
        }
        j++;
      }
      out += src.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if (c === "/" && regexAllowedAfter(lastSig())) {
      flush(c);
      let j = i + 1;
      let cls = false;
      while (j < n && (src[j] !== "/" || cls) && src[j] !== "\n") {
        if (src[j] === "\\") j++;
        else if (src[j] === "[") cls = true;
        else if (src[j] === "]") cls = false;
        j++;
      }
      j++;
      while (j < n && /[a-z]/i.test(src[j])) j++;
      out += src.slice(i, j);
      i = j;
      continue;
    }
    flush(c);
    out += c;
    i++;
  }
  return out.trim();
}

function minifyHtml(html: string, opts: { comments: boolean; inline: boolean }) {
  const keep: string[] = [];
  let s = html.replace(/<(pre|textarea|script|style)\b[\s\S]*?<\/\1>/gi, (m) => {
    let block = m;
    if (opts.inline && /^<style/i.test(m)) block = m.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/i, (_, a, b, c) => a + minifyCss(b) + c);
    if (opts.inline && /^<script/i.test(m) && !/type=["']?(text\/template|application\/ld\+json)/i.test(m))
      block = m.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)/i, (_, a, b, c) => a + minifyJs(b) + c);
    return `\u0000${keep.push(block) - 1}\u0000`;
  });
  if (opts.comments) s = s.replace(/<!--(?!\[if)[\s\S]*?-->/g, "");
  s = s.replace(/\s+/g, " ").replace(/>\s+</g, "><").replace(/\s+>/g, ">").replace(/<\s+/g, "<").trim();
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
}

export default function MinifierTool() {
  const [lang, setLang] = useState<Lang>("js");
  const [input, setInput] = useState("");
  const [comments, setComments] = useState(true);
  const [inline, setInline] = useState(true);

  const output = useMemo(() => {
    if (!input.trim()) return "";
    try {
      return lang === "css" ? minifyCss(input) : lang === "js" ? minifyJs(input) : minifyHtml(input, { comments, inline });
    } catch {
      return "";
    }
  }, [input, lang, comments, inline]);

  const a = new Blob([input]).size;
  const b = new Blob([output]).size;
  const saved = a ? ((a - b) / a) * 100 : 0;
  const ext = lang === "js" ? "min.js" : lang === "css" ? "min.css" : "min.html";

  const onUpload = async (f?: File) => {
    if (!f) return;
    const e = f.name.split(".").pop()?.toLowerCase();
    if (e === "css") setLang("css");
    else if (e === "html" || e === "htm") setLang("html");
    else setLang("js");
    setInput(await f.text());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Segmented ariaLabel="Language" value={lang} onChange={(l) => { setLang(l); setInput(""); }} options={[{ value: "js", label: "JavaScript" }, { value: "css", label: "CSS" }, { value: "html", label: "HTML" }]} />
        {lang === "html" && (
          <>
            <Toggle checked={comments} onChange={setComments} label="Remove comments" />
            <Toggle checked={inline} onChange={setInline} label="Minify inline CSS & JS" />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Original code"
          actions={
            <>
              <label className="btn-secondary btn-sm"><Upload className="h-4 w-4" /> Open<input type="file" accept=".js,.mjs,.css,.html,.htm,.txt" className="sr-only" onChange={(e) => onUpload(e.target.files?.[0])} /></label>
              <button type="button" onClick={() => setInput(SAMPLES[lang])} className="btn-secondary btn-sm">Sample</button>
              <button type="button" onClick={() => setInput("")} disabled={!input} className="btn-ghost btn-sm" aria-label="Clear"><Trash2 className="h-4 w-4" /></button>
            </>
          }
        >
          <label htmlFor="min-in" className="sr-only">Code to minify</label>
          <textarea id="min-in" value={input} onChange={(e) => setInput(e.target.value)} className="textarea min-h-[380px] text-sm" spellCheck={false} placeholder={`Paste your ${lang.toUpperCase()} here…`} />
        </Panel>
        <Panel
          title="Minified code"
          actions={
            <>
              <CopyButton text={output} size="sm" />
              <button type="button" onClick={() => downloadText(output, `code.${ext}`)} disabled={!output} className="btn-primary btn-sm"><Download className="h-4 w-4" /> Download</button>
            </>
          }
        >
          <textarea readOnly value={output} className="textarea min-h-[380px] break-all bg-slate-50 text-sm dark:bg-slate-900" aria-label="Minified code" placeholder="Minified output appears instantly." />
        </Panel>
      </div>

      {output && (
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Original" value={formatBytes(a)} />
          <Stat label="Minified" value={formatBytes(b)} />
          <Stat accent label="Saved" value={`${saved.toFixed(1)}%`} sub={formatBytes(a - b)} />
        </div>
      )}
      <p className="hint">For production builds of large apps, also use a bundler (e.g. esbuild or Terser) which can rename variables safely.</p>
    </div>
  );
}
