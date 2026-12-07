"use client";

import { useState } from "react";
import { Trash2, Download, Undo2 } from "lucide-react";
import { CopyButton, Panel, downloadText } from "@/app/components/ui/tool-ui";

const words = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

const SMALL = new Set("a an and as at but by for in nor of on or per the to vs via".split(" "));
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

const CASES: { id: string; label: string; fn: (s: string) => string }[] = [
  { id: "upper", label: "UPPERCASE", fn: (s) => s.toUpperCase() },
  { id: "lower", label: "lowercase", fn: (s) => s.toLowerCase() },
  {
    id: "sentence",
    label: "Sentence case",
    fn: (s) => s.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase()),
  },
  {
    id: "title",
    label: "Title Case",
    fn: (s) =>
      s.toLowerCase().replace(/[\p{L}\p{N}'’]+/gu, (w, offset: number) =>
        offset > 0 && SMALL.has(w) ? w : cap(w)
      ),
  },
  { id: "capital", label: "Capitalize Each Word", fn: (s) => s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (m) => m.toUpperCase()) },
  { id: "alt", label: "aLtErNaTiNg", fn: (s) => { let i = 0; return [...s].map((c) => (/\p{L}/u.test(c) ? (i++ % 2 ? c.toUpperCase() : c.toLowerCase()) : c)).join(""); } },
  { id: "inverse", label: "iNVERSE cASE", fn: (s) => [...s].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("") },
  { id: "camel", label: "camelCase", fn: (s) => s.split("\n").map((l) => words(l).map((w, i) => (i ? cap(w) : w.toLowerCase())).join("")).join("\n") },
  { id: "pascal", label: "PascalCase", fn: (s) => s.split("\n").map((l) => words(l).map(cap).join("")).join("\n") },
  { id: "snake", label: "snake_case", fn: (s) => s.split("\n").map((l) => words(l).map((w) => w.toLowerCase()).join("_")).join("\n") },
  { id: "constant", label: "CONSTANT_CASE", fn: (s) => s.split("\n").map((l) => words(l).map((w) => w.toUpperCase()).join("_")).join("\n") },
  { id: "kebab", label: "kebab-case", fn: (s) => s.split("\n").map((l) => words(l).map((w) => w.toLowerCase()).join("-")).join("\n") },
  { id: "dot", label: "dot.case", fn: (s) => s.split("\n").map((l) => words(l).map((w) => w.toLowerCase()).join(".")).join("\n") },
];

export default function TextCaseConverter() {
  const [text, setText] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);

  const apply = (id: string) => {
    const c = CASES.find((x) => x.id === id)!;
    setHistory((h) => [...h.slice(-19), text]);
    setText(c.fn(text));
    setLast(id);
  };

  const undo = () => {
    setHistory((h) => {
      if (!h.length) return h;
      setText(h[h.length - 1]);
      return h.slice(0, -1);
    });
    setLast(null);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      <Panel title="Choose a case">
        <div className="flex flex-wrap gap-2">
          {CASES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => apply(c.id)}
              disabled={!text}
              className={`chip ${last === c.id ? "chip-active" : ""} disabled:opacity-50`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </Panel>

      <Panel
        title="Text"
        actions={
          <>
            <button type="button" onClick={undo} disabled={!history.length} className="btn-secondary btn-sm">
              <Undo2 className="h-4 w-4" /> Undo
            </button>
            <CopyButton text={text} size="sm" />
            <button type="button" onClick={() => downloadText(text, "converted-text.txt")} disabled={!text} className="btn-secondary btn-sm">
              <Download className="h-4 w-4" /> .txt
            </button>
            <button type="button" onClick={() => { setText(""); setHistory([]); setLast(null); }} disabled={!text} className="btn-ghost btn-sm text-rose-600 dark:text-rose-400">
              <Trash2 className="h-4 w-4" /> Clear
            </button>
          </>
        }
      >
        <label htmlFor="case-text" className="sr-only">Text to convert</label>
        <textarea
          id="case-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text, then pick a case above…"
          className="input min-h-[300px] resize-y font-sans text-base leading-relaxed"
        />
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {text.length.toLocaleString()} characters · {wordCount.toLocaleString()} words · {text ? text.split("\n").length : 0} lines
        </p>
      </Panel>
    </div>
  );
}
