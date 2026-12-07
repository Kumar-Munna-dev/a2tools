"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Search, Trash2, Download, Maximize2, Minimize2, FileText, Pin, Check } from "lucide-react";
import { CopyButton, downloadText, useLocalStorage } from "@/app/components/ui/tool-ui";

type Note = { id: string; title: string; body: string; updated: number; pinned?: boolean };
const newNote = (): Note => ({ id: crypto.randomUUID?.() ?? String(Date.now()), title: "", body: "", updated: Date.now() });
const titleOf = (n: Note) => n.title.trim() || n.body.trim().split("\n")[0].slice(0, 40) || "Untitled note";
const ago = (t: number) => {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(t).toLocaleDateString();
};

export default function OnlineNotepad() {
  const [notes, setNotes] = useLocalStorage<Note[]>("a2-notepad", []);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [full, setFull] = useState(false);
  const [fontSize, setFontSize] = useLocalStorage("a2-notepad-font", 16);
  const [mono, setMono] = useLocalStorage("a2-notepad-mono", false);
  const [savedTick, setSavedTick] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!notes.length) {
      const n = newNote();
      setNotes([n]);
      setActiveId(n.id);
    } else if (!activeId || !notes.some((n) => n.id === activeId)) setActiveId(notes[0].id);
  }, [notes, activeId, setNotes]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && full) setFull(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        setSavedTick(true);
        setTimeout(() => setSavedTick(false), 1200);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  const active = notes.find((n) => n.id === activeId) ?? null;
  const update = (patch: Partial<Note>) => setNotes((ns) => ns.map((n) => (n.id === activeId ? { ...n, ...patch, updated: Date.now() } : n)));

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return [...notes]
      .filter((n) => !s || `${n.title} ${n.body}`.toLowerCase().includes(s))
      .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updated - a.updated);
  }, [notes, q]);

  const add = () => {
    const n = newNote();
    setNotes((ns) => [n, ...ns]);
    setActiveId(n.id);
    setTimeout(() => ta.current?.focus(), 50);
  };
  const remove = (id: string) => {
    if (!confirm("Delete this note? This cannot be undone.")) return;
    setNotes((ns) => ns.filter((n) => n.id !== id));
  };

  const words = active?.body.trim() ? active.body.trim().split(/\s+/).length : 0;

  const editor = active && (
    <div className={`flex min-h-0 flex-1 flex-col ${full ? "fixed inset-0 z-[70] bg-white p-4 dark:bg-slate-950 sm:p-10" : ""}`}>
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <input
          value={active.title}
          onChange={(e) => update({ title: e.target.value })}
          placeholder={titleOf({ ...active, title: "" })}
          aria-label="Note title"
          className="min-w-0 flex-1 bg-transparent text-xl font-bold text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
        />
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setFontSize((f) => Math.max(12, f - 1))} className="btn-ghost btn-sm" aria-label="Smaller text">A−</button>
          <button type="button" onClick={() => setFontSize((f) => Math.min(28, f + 1))} className="btn-ghost btn-sm" aria-label="Larger text">A+</button>
          <button type="button" onClick={() => setMono((m) => !m)} className={`btn-ghost btn-sm ${mono ? "text-brand-600 dark:text-brand-400" : ""}`} aria-pressed={mono}>Mono</button>
          <button type="button" onClick={() => update({ pinned: !active.pinned })} className={`btn-ghost btn-sm ${active.pinned ? "text-amber-500" : ""}`} aria-label={active.pinned ? "Unpin" : "Pin"} aria-pressed={!!active.pinned}><Pin className="h-4 w-4" /></button>
          <CopyButton text={active.body} label="" size="sm" className="btn-ghost" />
          <button type="button" onClick={() => downloadText(active.body, `${titleOf(active).replace(/[^\w\- ]+/g, "").trim() || "note"}.txt`)} className="btn-ghost btn-sm" aria-label="Download as .txt"><Download className="h-4 w-4" /></button>
          <button type="button" onClick={() => setFull((f) => !f)} className="btn-ghost btn-sm" aria-label={full ? "Exit full screen" : "Full screen"}>{full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
        </div>
      </div>
      <label htmlFor="note-body" className="sr-only">Note</label>
      <textarea
        id="note-body"
        ref={ta}
        value={active.body}
        onChange={(e) => update({ body: e.target.value })}
        placeholder="Start writing… your note saves automatically."
        style={{ fontSize }}
        className={`min-h-[420px] w-full flex-1 resize-none bg-transparent py-4 leading-relaxed text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-200 ${mono ? "font-mono" : "font-sans"}`}
      />
      <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span>{words} words · {active.body.length} characters</span>
        <span className="flex items-center gap-1">{savedTick && <Check className="h-3 w-3 text-emerald-500" />} Saved {ago(active.updated)}</span>
      </div>
    </div>
  );

  return (
    <div className="card grid overflow-hidden md:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="border-b border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60 md:border-b-0 md:border-r">
        <button type="button" onClick={add} className="btn-primary w-full"><Plus className="h-4 w-4" /> New note</button>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes" aria-label="Search notes" className="input py-2 pl-9" />
        </div>
        <ul className="mt-3 max-h-48 space-y-1 overflow-y-auto md:max-h-[460px]">
          {list.map((n) => (
            <li key={n.id} className="group relative">
              <button
                type="button"
                onClick={() => setActiveId(n.id)}
                className={`w-full rounded-xl px-3 py-2.5 pr-9 text-left transition ${n.id === activeId ? "bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700" : "hover:bg-white/70 dark:hover:bg-slate-800/60"}`}
              >
                <span className="flex items-center gap-1.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {n.pinned ? <Pin className="h-3 w-3 shrink-0 text-amber-500" /> : <FileText className="h-3 w-3 shrink-0 text-slate-400" />}
                  {titleOf(n)}
                </span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">{ago(n.updated)}</span>
              </button>
              <button type="button" onClick={() => remove(n.id)} className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 focus:opacity-100 group-hover:opacity-100 dark:hover:bg-rose-500/10" aria-label={`Delete ${titleOf(n)}`}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
          {!list.length && <li className="px-3 py-6 text-center text-sm text-slate-500">No notes match.</li>}
        </ul>
        <p className="mt-3 px-1 text-[11px] text-slate-400">{notes.length} note{notes.length === 1 ? "" : "s"} · stored in this browser</p>
      </aside>
      <div className="flex min-h-[520px] flex-col p-4 sm:p-6">{editor}</div>
    </div>
  );
}
