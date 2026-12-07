"use client";

import { useState } from "react";
import JSZip from "jszip";
import { Archive, Download, Trash2, File as FileIcon, Loader2, FolderOpen, FileArchive } from "lucide-react";
import { Alert, FileDrop, Panel, Segmented, Slider, Stat, Toggle, downloadBlob, formatBytes } from "@/app/components/ui/tool-ui";

type Entry = { name: string; size: number; dir: boolean; get: () => Promise<Blob> };

function Create() {
  const [files, setFiles] = useState<File[]>([]);
  const [level, setLevel] = useState(6);
  const [name, setName] = useState("archive");
  const [keepPaths, setKeepPaths] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ blob: Blob; before: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const add = (fs: File[]) => {
    setFiles((cur) => {
      const seen = new Set(cur.map((f) => (f.webkitRelativePath || f.name) + f.size));
      return [...cur, ...fs.filter((f) => !seen.has((f.webkitRelativePath || f.name) + f.size))];
    });
    setResult(null);
  };
  const total = files.reduce((s, f) => s + f.size, 0);

  const create = async () => {
    setBusy(true);
    setError(null);
    setProgress(0);
    try {
      const zip = new JSZip();
      const used = new Set<string>();
      for (const f of files) {
        let p = keepPaths && f.webkitRelativePath ? f.webkitRelativePath : f.name;
        let i = 1;
        while (used.has(p)) p = p.replace(/(\.[^.]*)?$/, (ext) => ` (${i++})${ext}`);
        used.add(p);
        zip.file(p, f, { date: new Date(f.lastModified) });
      }
      const blob = await zip.generateAsync(
        { type: "blob", compression: level === 0 ? "STORE" : "DEFLATE", compressionOptions: { level: Math.max(1, level) } },
        (m) => setProgress(m.percent),
      );
      setResult({ blob, before: total });
    } catch {
      setError("Could not create the ZIP. Very large files may exceed your browser's memory.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <FileDrop multiple onFiles={add} title="Drop files here or click to browse" hint="Any file type · add as many as you like" icon={<Archive className="h-8 w-8" />} />
        <label className="btn-secondary btn-sm cursor-pointer">
          <FolderOpen className="h-4 w-4" /> Add a whole folder
          <input type="file" className="sr-only" multiple {...({ webkitdirectory: "" } as Record<string, string>)} onChange={(e) => e.target.files && add(Array.from(e.target.files))} />
        </label>
        {files.length > 0 && (
          <Panel title={`${files.length} file${files.length > 1 ? "s" : ""} · ${formatBytes(total)}`} actions={<button type="button" className="btn-ghost btn-sm" onClick={() => { setFiles([]); setResult(null); }}><Trash2 className="h-4 w-4" /> Clear</button>}>
            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto text-sm dark:divide-slate-800">
              {files.map((f, i) => (
                <li key={i} className="flex items-center gap-3 py-2">
                  <FileIcon className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="min-w-0 flex-1 truncate text-slate-800 dark:text-slate-200" title={f.webkitRelativePath || f.name}>{f.webkitRelativePath || f.name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-slate-500">{formatBytes(f.size)}</span>
                  <button type="button" onClick={() => { setFiles(files.filter((_, j) => j !== i)); setResult(null); }} className="btn-ghost btn-sm" aria-label={`Remove ${f.name}`}><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
      <div className="space-y-4">
        <Panel title="ZIP options">
          <div className="space-y-4">
            <label className="block"><span className="label">File name</span>
              <div className="flex items-center gap-2"><input value={name} onChange={(e) => setName(e.target.value)} className="input" /><span className="text-sm text-slate-500">.zip</span></div>
            </label>
            <Slider label="Compression level" value={level} onChange={(v) => { setLevel(v); setResult(null); }} min={0} max={9} format={(v) => (v === 0 ? "0 · store only" : v <= 3 ? `${v} · fast` : v >= 8 ? `${v} · smallest` : `${v} · balanced`)} />
            <Toggle checked={keepPaths} onChange={setKeepPaths} label="Keep folder structure" description="When adding folders, keep their sub-folders inside the ZIP." />
            <button type="button" onClick={create} disabled={!files.length || busy} className="btn-primary w-full">
              {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> {Math.round(progress)}%</> : <><Archive className="h-4 w-4" /> Create ZIP</>}
            </button>
            {busy && <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full bg-brand-500 transition-all" style={{ width: `${progress}%` }} /></div>}
          </div>
        </Panel>
        {error && <Alert kind="error">{error}</Alert>}
        {result && (
          <Panel title="Your ZIP is ready">
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Original" value={formatBytes(result.before)} />
              <Stat accent label="ZIP size" value={formatBytes(result.blob.size)} sub={result.before ? `${Math.max(0, Math.round((1 - result.blob.size / result.before) * 100))}% smaller` : undefined} />
            </div>
            <button type="button" onClick={() => downloadBlob(result.blob, `${name.trim() || "archive"}.zip`)} className="btn-primary mt-4 w-full"><Download className="h-4 w-4" /> Download ZIP</button>
            <p className="hint">Photos, videos and PDFs are already compressed, so they shrink very little.</p>
          </Panel>
        )}
      </div>
    </div>
  );
}

function Extract() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [zipName, setZipName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const open = async (fs: File[]) => {
    const f = fs[0];
    if (!f) return;
    setError(null);
    setBusy(true);
    try {
      const zip = await JSZip.loadAsync(f);
      const list: Entry[] = [];
      zip.forEach((path, obj) => {
        const size = (obj as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0;
        list.push({ name: path, size, dir: obj.dir, get: () => obj.async("blob") });
      });
      setEntries(list.filter((e) => !e.dir));
      setZipName(f.name);
    } catch {
      setError("This file is not a valid ZIP archive (or it is encrypted).");
      setEntries([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDrop accept=".zip,application/zip" onFiles={open} title="Drop a .zip file to open it" hint="See what's inside and extract single files" icon={<FileArchive className="h-8 w-8" />} />
      {busy && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Reading archive…</p>}
      {error && <Alert kind="error">{error}</Alert>}
      {entries.length > 0 && (
        <Panel title={`${zipName} · ${entries.length} files · ${formatBytes(entries.reduce((s, e) => s + e.size, 0))} unpacked`}>
          <ul className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto text-sm dark:divide-slate-800">
            {entries.map((e) => (
              <li key={e.name} className="flex items-center gap-3 py-2">
                <FileIcon className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="min-w-0 flex-1 truncate" title={e.name}>{e.name}</span>
                <span className="shrink-0 text-xs tabular-nums text-slate-500">{formatBytes(e.size)}</span>
                <button type="button" className="btn-ghost btn-sm" onClick={async () => downloadBlob(await e.get(), e.name.split("/").pop() || "file")} aria-label={`Download ${e.name}`}><Download className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

export default function FileCompressor() {
  const [mode, setMode] = useState<"create" | "extract">("create");
  return (
    <div className="space-y-6">
      <Segmented ariaLabel="Mode" value={mode} onChange={setMode} options={[{ value: "create", label: "Create ZIP" }, { value: "extract", label: "Open / extract ZIP" }]} />
      {mode === "create" ? <Create /> : <Extract />}
    </div>
  );
}
