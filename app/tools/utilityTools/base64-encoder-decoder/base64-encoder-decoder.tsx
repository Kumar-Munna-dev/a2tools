"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp, Download, FileUp, Trash2 } from "lucide-react";
import { Alert, CopyButton, FileDrop, Panel, Segmented, Toggle, downloadBlob, downloadText, formatBytes } from "@/app/components/ui/tool-ui";

const enc = new TextEncoder();
const dec = new TextDecoder("utf-8", { fatal: true });

function bytesToB64(bytes: Uint8Array) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function b64ToBytes(b64: string) {
  let s = b64.replace(/^data:[^,]*,/, "").replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
const urlSafe = (s: string) => s.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function sniff(bytes: Uint8Array): { mime: string; ext: string } {
  const h = [...bytes.slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (h.startsWith("89504e47")) return { mime: "image/png", ext: "png" };
  if (h.startsWith("ffd8ff")) return { mime: "image/jpeg", ext: "jpg" };
  if (h.startsWith("47494638")) return { mime: "image/gif", ext: "gif" };
  if (h.startsWith("52494646") && h.slice(16, 24) === "57454250") return { mime: "image/webp", ext: "webp" };
  if (h.startsWith("25504446")) return { mime: "application/pdf", ext: "pdf" };
  if (h.startsWith("504b0304")) return { mime: "application/zip", ext: "zip" };
  return { mime: "application/octet-stream", ext: "bin" };
}

export default function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [safe, setSafe] = useState(false);
  const [wrap, setWrap] = useState(false);
  const [file, setFile] = useState<{ name: string; size: number; type: string; b64: string } | null>(null);
  const [dataUri, setDataUri] = useState(true);

  const result = useMemo(() => {
    if (mode === "encode") {
      if (!input) return { text: "" };
      let out = bytesToB64(enc.encode(input));
      if (safe) out = urlSafe(out);
      if (wrap) out = out.replace(/(.{76})/g, "$1\n");
      return { text: out };
    }
    if (!input.trim()) return { text: "" };
    try {
      const bytes = b64ToBytes(input);
      try {
        return { text: dec.decode(bytes), bytes };
      } catch {
        return { text: "", bytes, binary: sniff(bytes) };
      }
    } catch {
      return { error: "This is not valid Base64. Check for missing or extra characters." };
    }
  }, [input, mode, safe, wrap]);

  const onFile = async (files: File[]) => {
    const f = files[0];
    const buf = new Uint8Array(await f.arrayBuffer());
    setFile({ name: f.name, size: f.size, type: f.type || "application/octet-stream", b64: bytesToB64(buf) });
  };

  const fileOut = file ? (dataUri ? `data:${file.type};base64,${file.b64}` : safe ? urlSafe(file.b64) : file.b64) : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented ariaLabel="Mode" value={mode} onChange={(m) => { setMode(m); setInput(""); }} options={[{ value: "encode", label: "Encode" }, { value: "decode", label: "Decode" }]} />
        <div className="flex flex-wrap gap-x-6">
          <Toggle checked={safe} onChange={setSafe} label="URL-safe" />
          {mode === "encode" && <Toggle checked={wrap} onChange={setWrap} label="Wrap at 76 chars (MIME)" />}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={mode === "encode" ? "Text to encode" : "Base64 to decode"}
          actions={<button type="button" onClick={() => setInput("")} disabled={!input} className="btn-ghost btn-sm"><Trash2 className="h-4 w-4" /> Clear</button>}
        >
          <label htmlFor="b64-in" className="sr-only">Input</label>
          <textarea id="b64-in" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === "encode" ? "Type or paste text (UTF-8 supported: हिन्दी, emoji 🎉…)" : "Paste Base64 or a data: URI…"} className="textarea min-h-[280px]" spellCheck={false} />
          <p className="hint">{input.length.toLocaleString()} characters</p>
        </Panel>
        <Panel
          title={mode === "encode" ? "Base64 output" : "Decoded output"}
          actions={
            <>
              {result.text && (
                <button type="button" onClick={() => { setMode(mode === "encode" ? "decode" : "encode"); setInput(result.text!); }} className="btn-secondary btn-sm" title="Swap">
                  <ArrowDownUp className="h-4 w-4" />
                </button>
              )}
              <CopyButton text={result.text ?? ""} size="sm" />
              {"bytes" in result && result.bytes && (
                <button type="button" onClick={() => downloadBlob(new Blob([result.bytes as BlobPart], { type: result.binary?.mime ?? "text/plain" }), `decoded.${result.binary?.ext ?? "txt"}`)} className="btn-secondary btn-sm">
                  <Download className="h-4 w-4" /> File
                </button>
              )}
              {mode === "encode" && result.text && (
                <button type="button" onClick={() => downloadText(result.text!, "base64.txt")} className="btn-secondary btn-sm"><Download className="h-4 w-4" /></button>
              )}
            </>
          }
        >
          {"error" in result && result.error ? (
            <Alert kind="error">{result.error}</Alert>
          ) : "binary" in result && result.binary ? (
            <div className="space-y-3">
              <Alert kind="info">Decoded data is binary ({result.binary.mime}, {formatBytes(result.bytes!.length)}). Download it as a file.</Alert>
              {result.binary.mime.startsWith("image/") && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={URL.createObjectURL(new Blob([result.bytes as BlobPart], { type: result.binary.mime }))} alt="Decoded preview" className="checkerboard max-h-64 rounded-xl border border-slate-200 dark:border-slate-800" />
              )}
            </div>
          ) : (
            <>
              <label htmlFor="b64-out" className="sr-only">Output</label>
              <textarea id="b64-out" value={result.text ?? ""} readOnly className="textarea min-h-[280px] bg-slate-50 dark:bg-slate-900" placeholder="Result appears instantly." />
              <p className="hint">{(result.text ?? "").length.toLocaleString()} characters</p>
            </>
          )}
        </Panel>
      </div>

      <Panel title={<span className="flex items-center gap-2"><FileUp className="h-4 w-4" /> File to Base64</span>}>
        {!file ? (
          <FileDrop onFiles={onFile} title="Drop any file to convert it to Base64" hint="Images, PDFs, fonts… processed locally" compact />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-700 dark:text-slate-300">
                <strong>{file.name}</strong> · {formatBytes(file.size)} → {formatBytes(fileOut.length)} of Base64
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Toggle checked={dataUri} onChange={setDataUri} label="Data URI" />
                <CopyButton text={fileOut} size="sm" />
                <button type="button" onClick={() => setFile(null)} className="btn-ghost btn-sm">Remove</button>
              </div>
            </div>
            <textarea readOnly value={fileOut.length > 200000 ? fileOut.slice(0, 200000) + "…(truncated preview — use Copy)" : fileOut} className="textarea min-h-40 bg-slate-50 text-xs dark:bg-slate-900" aria-label="File Base64" />
          </div>
        )}
      </Panel>
    </div>
  );
}
