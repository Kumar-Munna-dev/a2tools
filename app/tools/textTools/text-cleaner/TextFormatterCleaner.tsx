"use client";

import { useMemo, useState } from "react";
import { Download, ArrowLeftRight, Trash2 } from "lucide-react";
import { CopyButton, Panel, Toggle, downloadText } from "@/app/components/ui/tool-ui";

type Opts = {
  trimLines: boolean;
  collapseSpaces: boolean;
  removeEmptyLines: boolean;
  removeLineBreaks: boolean;
  keepParagraphs: boolean;
  removeDuplicates: boolean;
  stripHtml: boolean;
  removeUrls: boolean;
  removeEmails: boolean;
  removeEmojis: boolean;
  removeSpecial: boolean;
  removeNumbers: boolean;
  smartQuotes: boolean;
  sort: "none" | "asc" | "desc";
};

const DEFAULTS: Opts = {
  trimLines: true,
  collapseSpaces: true,
  removeEmptyLines: false,
  removeLineBreaks: false,
  keepParagraphs: true,
  removeDuplicates: false,
  stripHtml: false,
  removeUrls: false,
  removeEmails: false,
  removeEmojis: false,
  removeSpecial: false,
  removeNumbers: false,
  smartQuotes: false,
  sort: "none",
};

function clean(input: string, o: Opts) {
  let s = input.replace(/\r\n?/g, "\n");
  if (o.stripHtml) {
    s = s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h\d)>/gi, "\n").replace(/<[^>]+>/g, "");
    s = s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  }
  if (o.removeUrls) s = s.replace(/\b(?:https?:\/\/|www\.)\S+/gi, "");
  if (o.removeEmails) s = s.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "");
  if (o.removeEmojis) s = s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "");
  if (o.smartQuotes) s = s.replace(/[“”„]/g, '"').replace(/[‘’‚]/g, "'").replace(/[–—]/g, "-").replace(/…/g, "...");
  if (o.removeSpecial) s = s.replace(/[^\p{L}\p{N}\s.,!?'"-]/gu, "");
  if (o.removeNumbers) s = s.replace(/\p{N}+/gu, "");
  if (o.collapseSpaces) s = s.replace(/[ \t ]+/g, " ");

  let lines = s.split("\n");
  if (o.trimLines) lines = lines.map((l) => l.trim());
  if (o.removeDuplicates) {
    const seen = new Set<string>();
    lines = lines.filter((l) => (l === "" ? true : seen.has(l) ? false : (seen.add(l), true)));
  }
  if (o.sort !== "none") {
    const nonEmpty = lines.filter((l) => l !== "");
    nonEmpty.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base", numeric: true }));
    if (o.sort === "desc") nonEmpty.reverse();
    lines = nonEmpty;
  }
  s = lines.join("\n");

  if (o.removeLineBreaks) {
    s = o.keepParagraphs
      ? s.split(/\n\s*\n+/).map((p) => p.replace(/\n+/g, " ").replace(/ {2,}/g, " ").trim()).filter(Boolean).join("\n\n")
      : s.replace(/\n+/g, " ").replace(/ {2,}/g, " ");
  } else if (o.removeEmptyLines) {
    s = s.split("\n").filter((l) => l.trim() !== "").join("\n");
  } else {
    s = s.replace(/\n{3,}/g, "\n\n");
  }
  return s.trim();
}

export default function TextFormatterCleaner() {
  const [input, setInput] = useState("");
  const [o, setO] = useState<Opts>(DEFAULTS);
  const set = <K extends keyof Opts>(k: K) => (v: Opts[K]) => setO((p) => ({ ...p, [k]: v }));

  const output = useMemo(() => clean(input, o), [input, o]);
  const saved = input.length - output.length;

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
      <Panel title="Cleaning options" actions={<button type="button" onClick={() => setO(DEFAULTS)} className="btn-ghost btn-sm">Reset</button>}>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          <div className="pb-2">
            <Toggle checked={o.trimLines} onChange={set("trimLines")} label="Trim each line" />
            <Toggle checked={o.collapseSpaces} onChange={set("collapseSpaces")} label="Collapse extra spaces & tabs" />
            <Toggle checked={o.removeEmptyLines} onChange={set("removeEmptyLines")} label="Remove empty lines" />
            <Toggle checked={o.removeLineBreaks} onChange={set("removeLineBreaks")} label="Remove line breaks" description="Great for text copied from PDFs" />
            {o.removeLineBreaks && <Toggle checked={o.keepParagraphs} onChange={set("keepParagraphs")} label="↳ Keep paragraphs" />}
            <Toggle checked={o.removeDuplicates} onChange={set("removeDuplicates")} label="Remove duplicate lines" />
          </div>
          <div className="py-2">
            <Toggle checked={o.stripHtml} onChange={set("stripHtml")} label="Strip HTML tags" />
            <Toggle checked={o.removeUrls} onChange={set("removeUrls")} label="Remove URLs" />
            <Toggle checked={o.removeEmails} onChange={set("removeEmails")} label="Remove email addresses" />
            <Toggle checked={o.removeEmojis} onChange={set("removeEmojis")} label="Remove emojis" />
            <Toggle checked={o.smartQuotes} onChange={set("smartQuotes")} label="Straighten quotes & dashes" />
            <Toggle checked={o.removeSpecial} onChange={set("removeSpecial")} label="Remove special characters" />
            <Toggle checked={o.removeNumbers} onChange={set("removeNumbers")} label="Remove numbers" />
          </div>
          <div className="pt-3">
            <label htmlFor="sort" className="label">Sort lines</label>
            <select id="sort" value={o.sort} onChange={(e) => set("sort")(e.target.value as Opts["sort"])} className="input">
              <option value="none">Keep original order</option>
              <option value="asc">A → Z</option>
              <option value="desc">Z → A</option>
            </select>
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Input"
          actions={
            <button type="button" onClick={() => setInput("")} disabled={!input} className="btn-ghost btn-sm text-rose-600 dark:text-rose-400">
              <Trash2 className="h-4 w-4" /> Clear
            </button>
          }
        >
          <label htmlFor="clean-in" className="sr-only">Text to clean</label>
          <textarea
            id="clean-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste messy text here…"
            className="input min-h-[380px] resize-y font-sans leading-relaxed"
          />
          <p className="hint">{input.length.toLocaleString()} characters · {input ? input.split("\n").length : 0} lines</p>
        </Panel>
        <Panel
          title="Cleaned output"
          actions={
            <>
              <button type="button" onClick={() => setInput(output)} disabled={!output} className="btn-secondary btn-sm" title="Use output as new input">
                <ArrowLeftRight className="h-4 w-4" />
              </button>
              <CopyButton text={output} size="sm" />
              <button type="button" onClick={() => downloadText(output, "cleaned-text.txt")} disabled={!output} className="btn-secondary btn-sm" aria-label="Download cleaned text">
                <Download className="h-4 w-4" />
              </button>
            </>
          }
        >
          <label htmlFor="clean-out" className="sr-only">Cleaned text</label>
          <textarea id="clean-out" value={output} readOnly placeholder="Cleaned text appears here instantly." className="input min-h-[380px] resize-y bg-slate-50 font-sans leading-relaxed dark:bg-slate-900" />
          <p className="hint">
            {output.length.toLocaleString()} characters · {output ? output.split("\n").length : 0} lines
            {saved > 0 && <span className="text-emerald-600 dark:text-emerald-400"> · {saved.toLocaleString()} removed</span>}
          </p>
        </Panel>
      </div>
    </div>
  );
}
