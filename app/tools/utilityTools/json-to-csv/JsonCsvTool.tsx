"use client";

import { useMemo, useState } from "react";
import { Download, Upload, Trash2, ArrowRightLeft } from "lucide-react";
import { Alert, CopyButton, Panel, Segmented, Toggle, downloadText } from "@/app/components/ui/tool-ui";

type Delim = "," | ";" | "\t" | "|";
const SAMPLE_JSON = `[
  {"id": 1, "name": "Asha", "city": "Pune", "skills": ["design", "ui"], "address": {"pin": "411001"}},
  {"id": 2, "name": "Rahul", "city": "Delhi", "skills": ["react"], "address": {"pin": "110001"}}
]`;
const SAMPLE_CSV = `id,name,city,score\n1,Asha,Pune,92\n2,Rahul,Delhi,88\n3,"Mehta, K.",Mumbai,79`;

function flatten(obj: unknown, prefix = "", out: Record<string, unknown> = {}) {
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  } else if (Array.isArray(obj)) {
    out[prefix] = obj.every((x) => x === null || typeof x !== "object") ? obj.join("; ") : JSON.stringify(obj);
  } else out[prefix] = obj;
  return out;
}

function toCsv(data: unknown, d: Delim, flat: boolean, header: boolean) {
  const arr = Array.isArray(data) ? data : [data];
  const rows = arr.map((r) => (flat ? flatten(r) : (r as Record<string, unknown>)));
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r ?? {})))];
  const cell = (v: unknown) => {
    if (v === null || v === undefined) return "";
    const s = typeof v === "object" ? JSON.stringify(v) : String(v);
    return /["\n\r]|^\s|\s$/.test(s) || s.includes(d) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = rows.map((r) => cols.map((c) => cell(r?.[c])).join(d));
  return { csv: (header ? [cols.map(cell).join(d), ...lines] : lines).join("\n"), cols, rows: rows.map((r) => cols.map((c) => r?.[c])) };
}

function parseCsv(text: string, d: Delim) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === d) { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cur); rows.push(row); row = []; cur = "";
    } else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((c) => c !== ""));
}

const typed = (s: string) => (s === "" ? null : s === "true" ? true : s === "false" ? false : /^-?\d+(\.\d+)?$/.test(s) && !/^0\d/.test(s) ? Number(s) : s);

function guessDelim(t: string): Delim {
  const line = t.split("\n")[0] ?? "";
  const counts = ([",", ";", "\t", "|"] as Delim[]).map((d) => [d, line.split(d).length] as const);
  return counts.sort((a, b) => b[1] - a[1])[0][0];
}

export default function JsonCsvTool() {
  const [mode, setMode] = useState<"json2csv" | "csv2json">("json2csv");
  const [input, setInput] = useState("");
  const [delim, setDelim] = useState<Delim>(",");
  const [flat, setFlat] = useState(true);
  const [header, setHeader] = useState(true);
  const [typesOn, setTypesOn] = useState(true);

  const result = useMemo(() => {
    if (!input.trim()) return null;
    try {
      if (mode === "json2csv") {
        const r = toCsv(JSON.parse(input), delim, flat, header);
        return { out: r.csv, cols: r.cols, rows: r.rows };
      }
      const rows = parseCsv(input, delim);
      const cols = header ? rows[0] : rows[0].map((_, i) => `column${i + 1}`);
      const body = header ? rows.slice(1) : rows;
      const json = body.map((r) => Object.fromEntries(cols.map((c, i) => [c, typesOn ? typed(r[i] ?? "") : r[i] ?? ""])));
      return { out: JSON.stringify(json, null, 2), cols, rows: body };
    } catch (e) {
      return { error: mode === "json2csv" ? `Invalid JSON: ${(e as Error).message}` : "Could not parse CSV." };
    }
  }, [input, mode, delim, flat, header, typesOn]);

  const swap = () => {
    if (result && "out" in result && result.out) setInput(result.out);
    setMode((m) => (m === "json2csv" ? "csv2json" : "json2csv"));
  };

  const onUpload = async (f?: File) => {
    if (!f) return;
    const t = await f.text();
    if (/\.(csv|tsv|txt)$/i.test(f.name)) {
      setMode("csv2json");
      setDelim(f.name.endsWith(".tsv") ? "\t" : guessDelim(t));
    } else setMode("json2csv");
    setInput(t);
  };

  const ok = !!result && "out" in result;
  const okRes = (ok ? result : { out: "", cols: [], rows: [] }) as { out: string; cols: string[]; rows: unknown[][] };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Segmented ariaLabel="Direction" value={mode} onChange={(m) => { setMode(m); setInput(""); }} options={[{ value: "json2csv", label: "JSON → CSV" }, { value: "csv2json", label: "CSV → JSON" }]} />
        <div className="flex items-center gap-2">
          <label htmlFor="delim" className="text-sm font-medium text-slate-600 dark:text-slate-400">Delimiter</label>
          <select id="delim" value={delim} onChange={(e) => setDelim(e.target.value as Delim)} className="input w-auto py-1.5">
            <option value=",">Comma ,</option>
            <option value=";">Semicolon ;</option>
            <option value={"\t"}>Tab</option>
            <option value="|">Pipe |</option>
          </select>
        </div>
        <Toggle checked={header} onChange={setHeader} label="Header row" />
        {mode === "json2csv" ? <Toggle checked={flat} onChange={setFlat} label="Flatten nested objects" /> : <Toggle checked={typesOn} onChange={setTypesOn} label="Detect numbers & booleans" />}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={mode === "json2csv" ? "JSON input" : "CSV input"}
          actions={
            <>
              <label className="btn-secondary btn-sm"><Upload className="h-4 w-4" /> Open<input type="file" accept=".json,.csv,.tsv,.txt" className="sr-only" onChange={(e) => onUpload(e.target.files?.[0])} /></label>
              <button type="button" onClick={() => setInput(mode === "json2csv" ? SAMPLE_JSON : SAMPLE_CSV)} className="btn-secondary btn-sm">Sample</button>
              <button type="button" onClick={() => setInput("")} disabled={!input} className="btn-ghost btn-sm" aria-label="Clear"><Trash2 className="h-4 w-4" /></button>
            </>
          }
        >
          <label htmlFor="jc-in" className="sr-only">Input</label>
          <textarea id="jc-in" value={input} onChange={(e) => setInput(e.target.value)} className="textarea min-h-[320px] text-sm" spellCheck={false} placeholder={mode === "json2csv" ? '[{"name": "Asha", "age": 28}]' : "name,age\nAsha,28"} />
        </Panel>
        <Panel
          title={mode === "json2csv" ? "CSV output" : "JSON output"}
          actions={
            ok && (
              <>
                <button type="button" onClick={swap} className="btn-secondary btn-sm" title="Use output as input"><ArrowRightLeft className="h-4 w-4" /></button>
                <CopyButton text={okRes.out} size="sm" />
                <button
                  type="button"
                  onClick={() => (mode === "json2csv" ? downloadText("﻿" + okRes.out, delim === "\t" ? "data.tsv" : "data.csv", "text/csv") : downloadText(okRes.out, "data.json", "application/json"))}
                  className="btn-primary btn-sm"
                >
                  <Download className="h-4 w-4" /> Download
                </button>
              </>
            )
          }
        >
          {result && "error" in result ? (
            <Alert kind="error">{result.error}</Alert>
          ) : (
            <textarea readOnly value={ok ? okRes.out : ""} className="textarea min-h-[320px] bg-slate-50 text-sm dark:bg-slate-900" aria-label="Output" placeholder="Output appears here." />
          )}
        </Panel>
      </div>

      {ok && okRes.cols.length > 0 && (
        <Panel title={`Preview · ${okRes.rows.length} rows × ${okRes.cols.length} columns`}>
          <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800">
                <tr>{okRes.cols.map((c) => <th key={c} className="whitespace-nowrap px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-200">{c}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {okRes.rows.slice(0, 100).map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    {okRes.cols.map((_, j) => <td key={j} className="max-w-xs truncate px-3 py-2 text-slate-600 dark:text-slate-300">{String((r as unknown[])[j] ?? "")}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {okRes.rows.length > 100 && <p className="hint">Showing first 100 rows.</p>}
        </Panel>
      )}
    </div>
  );
}
