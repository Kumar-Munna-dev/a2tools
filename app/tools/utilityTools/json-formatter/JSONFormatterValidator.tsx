"use client";

import { useMemo, useState } from "react";
import { Download, Upload, Trash2, CheckCircle2, WandSparkles } from "lucide-react";
import { Alert, CopyButton, Panel, Segmented, Stat, Toggle, downloadText, formatBytes } from "@/app/components/ui/tool-ui";

const SAMPLE = `{"name":"A2Tool","tools":44,"free":true,"categories":["image","text","calculator","utility"],"meta":{"version":"2.0","private":true}}`;

function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v as object).sort().map((k) => [k, sortKeys((v as Record<string, unknown>)[k])]));
  return v;
}
function stats(v: unknown, depth = 0): { keys: number; depth: number; arrays: number; objects: number } {
  if (Array.isArray(v)) return v.reduce((a, x) => { const s = stats(x, depth + 1); return { keys: a.keys + s.keys, depth: Math.max(a.depth, s.depth), arrays: a.arrays + s.arrays, objects: a.objects + s.objects }; }, { keys: 0, depth: depth + 1, arrays: 1, objects: 0 });
  if (v && typeof v === "object") return Object.values(v).reduce((a: { keys: number; depth: number; arrays: number; objects: number }, x) => { const s = stats(x, depth + 1); return { keys: a.keys + s.keys, depth: Math.max(a.depth, s.depth), arrays: a.arrays + s.arrays, objects: a.objects + s.objects }; }, { keys: Object.keys(v).length, depth: depth + 1, arrays: 0, objects: 1 });
  return { keys: 0, depth, arrays: 0, objects: 0 };
}

/** Best-effort fix for common mistakes: comments, trailing commas, single quotes, unquoted keys. */
function repair(s: string) {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'])\/\/.*$/gm, "$1")
    .replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (_, x) => `"${x.replace(/"/g, '\\"')}"`)
    .replace(/([{,]\s*)([A-Za-z_$][\w$]*)(\s*:)/g, '$1"$2"$3')
    .replace(/,(\s*[}\]])/g, "$1");
}

function locate(text: string, msg: string) {
  const pos = Number(msg.match(/position (\d+)/)?.[1]);
  let line = Number(msg.match(/line (\d+)/)?.[1]);
  let col = Number(msg.match(/column (\d+)/)?.[1]);
  if (!line && Number.isFinite(pos)) {
    const before = text.slice(0, pos);
    line = before.split("\n").length;
    col = pos - before.lastIndexOf("\n");
  }
  return line ? { line, col } : null;
}

// Small, safe syntax highlighter (escapes HTML first)
function highlight(json: string) {
  const esc = json.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return esc.replace(/("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, (m) => {
    let c = "text-amber-600 dark:text-amber-300"; // number
    if (m.startsWith('"')) c = m.endsWith(":") ? "text-brand-700 dark:text-brand-300" : "text-emerald-700 dark:text-emerald-300";
    else if (/true|false/.test(m)) c = "text-violet-600 dark:text-violet-300";
    else if (m === "null") c = "text-rose-600 dark:text-rose-300";
    return `<span class="${c}">${m}</span>`;
  });
}

export default function JSONFormatterValidator() {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<"2" | "4" | "tab">("2");
  const [sort, setSort] = useState(false);
  const [view, setView] = useState<"pretty" | "minified">("pretty");

  const result = useMemo(() => {
    if (!input.trim()) return null;
    try {
      let v = JSON.parse(input);
      if (sort) v = sortKeys(v);
      const sp = indent === "tab" ? "\t" : Number(indent);
      return { ok: true as const, pretty: JSON.stringify(v, null, sp), min: JSON.stringify(v), stats: stats(v) };
    } catch (e) {
      const msg = (e as Error).message;
      return { ok: false as const, msg, loc: locate(input, msg) };
    }
  }, [input, indent, sort]);

  const out = result?.ok ? (view === "pretty" ? result.pretty : result.min) : "";

  const onUpload = async (f?: File) => {
    if (f) setInput(await f.text());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Indent</span>
        <Segmented ariaLabel="Indent" value={indent} onChange={setIndent} options={[{ value: "2", label: "2 spaces" }, { value: "4", label: "4 spaces" }, { value: "tab", label: "Tab" }]} />
        <Toggle checked={sort} onChange={setSort} label="Sort keys A–Z" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Input JSON"
          actions={
            <>
              <label className="btn-secondary btn-sm">
                <Upload className="h-4 w-4" /> Open
                <input type="file" accept=".json,application/json,text/plain" className="sr-only" onChange={(e) => onUpload(e.target.files?.[0])} />
              </label>
              <button type="button" onClick={() => setInput(SAMPLE)} className="btn-secondary btn-sm">Sample</button>
              <button type="button" onClick={() => setInput("")} disabled={!input} className="btn-ghost btn-sm" aria-label="Clear"><Trash2 className="h-4 w-4" /></button>
            </>
          }
        >
          <label htmlFor="json-in" className="sr-only">JSON input</label>
          <textarea id="json-in" value={input} onChange={(e) => setInput(e.target.value)} placeholder='Paste JSON here, e.g. {"hello": "world"}' className="textarea min-h-[420px] text-sm" spellCheck={false} />
          {result && !result.ok && (
            <div className="mt-3 space-y-2">
              <Alert kind="error">
                <strong>Invalid JSON</strong>
                {result.loc && <> at line {result.loc.line}, column {result.loc.col}</>}: {result.msg.replace(/^JSON\.parse: /, "")}
              </Alert>
              <button type="button" onClick={() => setInput(repair(input))} className="btn-soft btn-sm"><WandSparkles className="h-4 w-4" /> Try to auto-fix</button>
            </div>
          )}
          {result?.ok && (
            <p className="mt-3 flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400"><CheckCircle2 className="h-4 w-4" /> Valid JSON</p>
          )}
        </Panel>

        <Panel
          title={<Segmented ariaLabel="Output view" value={view} onChange={setView} options={[{ value: "pretty", label: "Beautified" }, { value: "minified", label: "Minified" }]} />}
          actions={
            <>
              <CopyButton text={out} size="sm" />
              <button type="button" aria-label="Download JSON" onClick={() => downloadText(out, view === "pretty" ? "formatted.json" : "minified.json", "application/json")} disabled={!out} className="btn-secondary btn-sm"><Download className="h-4 w-4" /></button>
            </>
          }
        >
          <pre
            className="min-h-[420px] max-h-[600px] overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm leading-relaxed text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            tabIndex={0}
            aria-label="Formatted JSON"
            dangerouslySetInnerHTML={{ __html: out ? highlight(out) : '<span class="text-slate-400">Formatted output appears here.</span>' }}
          />
        </Panel>
      </div>

      {result?.ok && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Stat label="Size" value={formatBytes(new Blob([input]).size)} />
          <Stat label="Minified" value={formatBytes(new Blob([result.min]).size)} />
          <Stat label="Keys" value={result.stats.keys.toLocaleString()} />
          <Stat label="Objects / arrays" value={`${result.stats.objects} / ${result.stats.arrays}`} />
          <Stat label="Max depth" value={result.stats.depth} />
        </div>
      )}
    </div>
  );
}
