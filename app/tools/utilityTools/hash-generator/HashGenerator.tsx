"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, FileKey, Loader2, Trash2, XCircle } from "lucide-react";
import { Alert, CopyButton, FileDrop, Panel, Segmented, formatBytes } from "@/app/components/ui/tool-ui";
import { md5, hmacMd5 } from "./md5";

const ALGOS = ["MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
type Algo = (typeof ALGOS)[number];
type Enc = "hex" | "HEX" | "base64";
const MAX_FILE = 1024 * 1024 * 1024; // 1 GB — larger files may exhaust browser memory

const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
const toB64 = (b: Uint8Array) => {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};
const encode = (b: Uint8Array, e: Enc) => (e === "base64" ? toB64(b) : e === "HEX" ? toHex(b).toUpperCase() : toHex(b));

async function digest(algo: Algo, data: Uint8Array, key?: Uint8Array): Promise<Uint8Array> {
  if (algo === "MD5") return key ? hmacMd5(key, data) : md5(data);
  const buf = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
  if (key) {
    const k = await crypto.subtle.importKey("raw", (key.length ? key : new Uint8Array(1)).slice().buffer as ArrayBuffer, { name: "HMAC", hash: algo }, false, ["sign"]);
    return new Uint8Array(await crypto.subtle.sign("HMAC", k, buf));
  }
  return new Uint8Array(await crypto.subtle.digest(algo, buf));
}

export default function HashGenerator() {
  const [source, setSource] = useState<"text" | "file">("text");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [reading, setReading] = useState(false);
  const [useHmac, setUseHmac] = useState(false);
  const [secret, setSecret] = useState("");
  const [enc, setEnc] = useState<Enc>("hex");
  const [hashes, setHashes] = useState<Partial<Record<Algo, Uint8Array>>>({});
  const [busy, setBusy] = useState(false);
  const [compare, setCompare] = useState("");
  const [error, setError] = useState<string | null>(null);

  const data = useMemo(() => (source === "text" ? new TextEncoder().encode(text) : fileBytes), [source, text, fileBytes]);

  useEffect(() => {
    let cancelled = false;
    if (!data || (source === "text" && !text)) {
      setHashes({});
      return;
    }
    setBusy(true);
    const key = useHmac ? new TextEncoder().encode(secret) : undefined;
    // small debounce for typing
    const t = setTimeout(async () => {
      try {
        const out: Partial<Record<Algo, Uint8Array>> = {};
        for (const a of ALGOS) out[a] = await digest(a, data, key);
        if (!cancelled) setHashes(out);
      } catch {
        if (!cancelled) setError("Hashing failed in this browser.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, source === "text" ? 120 : 0);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [data, useHmac, secret, source, text]);

  const onFile = async (fs: File[]) => {
    const f = fs[0];
    if (!f) return;
    setError(null);
    if (f.size > MAX_FILE) return setError(`This file is ${formatBytes(f.size)}. Files over 1 GB can't be hashed in the browser.`);
    setFile(f);
    setReading(true);
    try {
      setFileBytes(new Uint8Array(await f.arrayBuffer()));
    } catch {
      setError("Could not read the file.");
    } finally {
      setReading(false);
    }
  };

  const cmp = compare.trim().replace(/\s+/g, "");
  const match = cmp ? ALGOS.find((a) => hashes[a] && (toHex(hashes[a]!) === cmp.toLowerCase() || toB64(hashes[a]!) === cmp)) : undefined;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="min-w-0 space-y-4">
        <Panel title="Input" actions={<Segmented ariaLabel="Input type" value={source} onChange={setSource} options={[{ value: "text", label: "Text" }, { value: "file", label: "File" }]} />}>
          {source === "text" ? (
            <>
              <label htmlFor="hash-text" className="sr-only">Text to hash</label>
              <textarea id="hash-text" value={text} onChange={(e) => setText(e.target.value)} rows={8} className="textarea font-mono text-sm" placeholder="Type or paste text…" spellCheck={false} />
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{new TextEncoder().encode(text).length.toLocaleString()} bytes (UTF-8)</span>
                {text && <button type="button" onClick={() => setText("")} className="btn-ghost btn-sm"><Trash2 className="h-4 w-4" /> Clear</button>}
              </div>
            </>
          ) : file ? (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <FileKey className="h-8 w-8 shrink-0 text-brand-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900 dark:text-white">{file.name}</p>
                <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
              </div>
              {reading && <Loader2 className="h-4 w-4 animate-spin" />}
              <button type="button" onClick={() => { setFile(null); setFileBytes(null); }} className="btn-ghost btn-sm" aria-label="Remove file"><Trash2 className="h-4 w-4" /></button>
            </div>
          ) : (
            <FileDrop onFiles={onFile} title="Drop any file to get its checksum" hint="Any type, up to 1 GB · never uploaded" icon={<FileKey className="h-8 w-8" />} />
          )}
        </Panel>
        <Panel title="Options">
          <div className="space-y-4">
            <div><span className="label">Output format</span><Segmented ariaLabel="Output format" value={enc} onChange={setEnc} options={[{ value: "hex", label: "hex" }, { value: "HEX", label: "HEX" }, { value: "base64", label: "Base64" }]} /></div>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={useHmac} onChange={(e) => setUseHmac(e.target.checked)} className="h-4 w-4 rounded accent-brand-600" /> HMAC with a secret key
            </label>
            {useHmac && (
              <div>
                <label htmlFor="hmac-key" className="label">Secret key</label>
                <input id="hmac-key" type="text" value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="off" spellCheck={false} className="input font-mono" placeholder="Your HMAC key" />
              </div>
            )}
          </div>
        </Panel>
        {error && <Alert kind="error">{error}</Alert>}
      </div>

      <div className="min-w-0 space-y-4">
        <Panel title={useHmac ? "HMAC values" : "Hashes"} actions={busy && <Loader2 className="h-4 w-4 animate-spin text-brand-500" />}>
          <ul className="space-y-3">
            {ALGOS.map((a) => {
              const v = hashes[a] ? encode(hashes[a]!, enc) : "";
              return (
                <li key={a} className={`rounded-xl border p-3 transition ${match === a ? "border-emerald-400 bg-emerald-50 dark:border-emerald-500/50 dark:bg-emerald-500/10" : "border-slate-200 dark:border-slate-700"}`}>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{useHmac ? `HMAC-${a}` : a}{(a === "MD5" || a === "SHA-1") && <span className="ml-2 font-medium normal-case text-amber-600 dark:text-amber-400">not for security</span>}</span>
                    <CopyButton text={v} label="" size="sm" className="btn-ghost" disabled={!v} />
                  </div>
                  <code className="block break-all font-mono text-sm text-slate-900 dark:text-slate-100">{v || <span className="text-slate-400">—</span>}</code>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Verify a checksum">
          <label htmlFor="hash-compare" className="sr-only">Expected checksum</label>
          <input id="hash-compare" value={compare} onChange={(e) => setCompare(e.target.value)} className="input font-mono text-sm" placeholder="Paste the expected hash (hex or Base64)" spellCheck={false} />
          {cmp && Object.keys(hashes).length > 0 && (
            match ? (
              <p className="mt-3 flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400"><CheckCircle2 className="h-5 w-5" /> Match — {match} is identical.</p>
            ) : (
              <p className="mt-3 flex items-center gap-2 font-semibold text-rose-600 dark:text-rose-400"><XCircle className="h-5 w-5" /> No match with any hash above.</p>
            )
          )}
        </Panel>
      </div>
    </div>
  );
}
