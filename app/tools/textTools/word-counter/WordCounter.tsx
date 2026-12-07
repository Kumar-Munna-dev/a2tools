"use client";

import { useMemo, useState } from "react";
import { Trash2, Download, ClipboardPaste } from "lucide-react";
import { CopyButton, Panel, Stat, Toggle, downloadText, useLocalStorage } from "@/app/components/ui/tool-ui";

const STOP_WORDS = new Set(
  "a an and are as at be but by for from has have he her his i if in into is it its me my no not of on or our she so that the their them they this to was we were what when which who will with you your".split(" ")
);

const LIMITS = [
  { label: "X / Twitter post", max: 280 },
  { label: "Meta description", max: 160 },
  { label: "SEO title", max: 60 },
  { label: "Instagram caption", max: 2200 },
  { label: "SMS message", max: 160 },
];

function fmtTime(minutes: number) {
  if (minutes <= 0) return "0 sec";
  if (minutes < 1) return `${Math.max(1, Math.round(minutes * 60))} sec`;
  const m = Math.floor(minutes);
  const s = Math.round((minutes - m) * 60);
  return s ? `${m} min ${s} sec` : `${m} min`;
}

export default function WordCounter() {
  const [text, setText] = useLocalStorage("a2-word-counter", "");
  const [ignoreStop, setIgnoreStop] = useState(true);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.match(/[\p{L}\p{N}'’-]+/gu) ?? [] : [];
    const sentences = trimmed ? trimmed.split(/[.!?।]+(?:\s|$)/).filter((s) => s.trim()).length : 0;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
    const lines = text ? text.split(/\n/).length : 0;
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const unique = new Set(words.map((w) => w.toLowerCase())).size;
    const avgWord = words.length ? words.reduce((a, w) => a + w.length, 0) / words.length : 0;
    const longest = words.reduce((a, w) => (w.length > a.length ? w : a), "");

    const freq = new Map<string, number>();
    for (const w of words) {
      const k = w.toLowerCase();
      if (ignoreStop && (STOP_WORDS.has(k) || k.length < 3)) continue;
      freq.set(k, (freq.get(k) ?? 0) + 1);
    }
    const keywords = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

    return {
      words: words.length, sentences, paragraphs, lines, chars, charsNoSpaces, unique, avgWord, longest, keywords,
      reading: words.length / 238, speaking: words.length / 150,
    };
  }, [text, ignoreStop]);

  const paste = async () => {
    try {
      setText(await navigator.clipboard.readText());
    } catch {}
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat accent label="Words" value={stats.words.toLocaleString()} />
          <Stat label="Characters" value={stats.chars.toLocaleString()} sub={`${stats.charsNoSpaces.toLocaleString()} without spaces`} />
          <Stat label="Sentences" value={stats.sentences.toLocaleString()} />
          <Stat label="Paragraphs" value={stats.paragraphs.toLocaleString()} />
        </div>

        <Panel
          title="Your text"
          actions={
            <>
              <button type="button" onClick={paste} className="btn-secondary btn-sm">
                <ClipboardPaste className="h-4 w-4" /> Paste
              </button>
              <CopyButton text={text} size="sm" />
              <button type="button" onClick={() => downloadText(text, "text.txt")} disabled={!text} className="btn-secondary btn-sm">
                <Download className="h-4 w-4" /> .txt
              </button>
              <button type="button" onClick={() => setText("")} disabled={!text} className="btn-ghost btn-sm text-rose-600 dark:text-rose-400">
                <Trash2 className="h-4 w-4" /> Clear
              </button>
            </>
          }
        >
          <label htmlFor="wc-text" className="sr-only">Text to count</label>
          <textarea
            id="wc-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Start typing or paste your text here…"
            className="input min-h-[340px] resize-y font-sans text-base leading-relaxed"
            spellCheck
          />
          <p className="hint">Your text is saved automatically in this browser only.</p>
        </Panel>
      </div>

      <div className="space-y-6">
        <Panel title="Details">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {[
              ["Reading time", fmtTime(stats.reading)],
              ["Speaking time", fmtTime(stats.speaking)],
              ["Unique words", stats.unique.toLocaleString()],
              ["Lines", stats.lines.toLocaleString()],
              ["Avg. word length", stats.avgWord ? `${stats.avgWord.toFixed(1)} chars` : "—"],
              ["Longest word", stats.longest || "—"],
            ].map(([k, v]) => (
              <div key={k} className="card-muted p-3">
                <dt className="text-xs text-slate-500 dark:text-slate-400">{k}</dt>
                <dd className="mt-0.5 truncate font-semibold text-slate-900 dark:text-white" title={String(v)}>{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel title="Keyword density">
          <Toggle checked={ignoreStop} onChange={setIgnoreStop} label="Ignore common words" description="Skips words like “the”, “and”, “is”." />
          {stats.keywords.length ? (
            <ul className="mt-3 space-y-2">
              {stats.keywords.map(([w, n]) => {
                const pct = stats.words ? (n / stats.words) * 100 : 0;
                return (
                  <li key={w}>
                    <div className="flex justify-between text-sm">
                      <span className="truncate font-medium text-slate-800 dark:text-slate-200">{w}</span>
                      <span className="tabular-nums text-slate-500 dark:text-slate-400">{n} · {pct.toFixed(1)}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.min(100, pct * 5)}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Keywords appear once you add some text.</p>
          )}
        </Panel>

        <Panel title="Character limits">
          <ul className="space-y-3">
            {LIMITS.map((l) => {
              const pct = Math.min(100, (stats.chars / l.max) * 100);
              const over = stats.chars > l.max;
              return (
                <li key={l.label}>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">{l.label}</span>
                    <span className={`tabular-nums font-medium ${over ? "text-rose-600 dark:text-rose-400" : "text-slate-500 dark:text-slate-400"}`}>
                      {stats.chars}/{l.max}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className={`h-full rounded-full ${over ? "bg-rose-500" : pct > 85 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
