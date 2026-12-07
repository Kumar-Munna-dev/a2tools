"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Download, CheckCircle2, XCircle } from "lucide-react";
import { CopyButton, Panel, Segmented, Slider, Toggle, downloadText } from "@/app/components/ui/tool-ui";

const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

function v4() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = hex(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

let clockSeq = -1;
let lastT = 0;
let nodeId: string | null = null;
function v1() {
  // 100-ns intervals since 1582-10-15
  let t = BigInt(Date.now()) * 10000n + 122192928000000000n;
  if (t <= BigInt(lastT)) t = BigInt(lastT) + 1n;
  lastT = Number(t);
  if (clockSeq < 0) clockSeq = crypto.getRandomValues(new Uint16Array(1))[0] & 0x3fff;
  if (!nodeId) {
    const n = crypto.getRandomValues(new Uint8Array(6));
    n[0] |= 0x01; // multicast bit = random node
    nodeId = hex(n);
  }
  const low = (t & 0xffffffffn).toString(16).padStart(8, "0");
  const mid = ((t >> 32n) & 0xffffn).toString(16).padStart(4, "0");
  const hi = (((t >> 48n) & 0x0fffn) | 0x1000n).toString(16).padStart(4, "0");
  const seq = ((clockSeq & 0x3fff) | 0x8000).toString(16).padStart(4, "0");
  return `${low}-${mid}-${hi}-${seq}-${nodeId}`;
}

function v7() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  const ts = BigInt(Date.now());
  for (let i = 0; i < 6; i++) b[i] = Number((ts >> BigInt(8 * (5 - i))) & 0xffn);
  b[6] = (b[6] & 0x0f) | 0x70;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = hex(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

const RE = /^[{(]?([0-9a-f]{8})-?([0-9a-f]{4})-?([0-9a-f]{4})-?([0-9a-f]{4})-?([0-9a-f]{12})[})]?$/i;

export default function UuidGenerator() {
  const [version, setVersion] = useState<"v4" | "v7" | "v1">("v4");
  const [count, setCount] = useState(10);
  const [upper, setUpper] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [braces, setBraces] = useState(false);
  const [quotes, setQuotes] = useState(false);
  const [raw, setRaw] = useState<string[]>([]);
  const [check, setCheck] = useState("");

  const generate = useCallback(() => {
    const fn = version === "v1" ? v1 : version === "v7" ? v7 : v4;
    setRaw(Array.from({ length: count }, fn));
  }, [version, count]);

  useEffect(() => generate(), [generate]);

  const list = useMemo(
    () =>
      raw.map((u) => {
        let s = hyphens ? u : u.replace(/-/g, "");
        if (upper) s = s.toUpperCase();
        if (braces) s = `{${s}}`;
        if (quotes) s = `"${s}"`;
        return s;
      }),
    [raw, upper, hyphens, braces, quotes]
  );

  const validation = useMemo(() => {
    const m = check.trim().match(RE);
    if (!check.trim()) return null;
    if (!m) return { ok: false as const };
    const ver = parseInt(m[3][0], 16);
    const variant = parseInt(m[4][0], 16);
    return { ok: true as const, ver, variant: variant >= 8 && variant <= 11 ? "RFC 4122 / 9562" : variant >= 12 ? "Microsoft" : "NCS (reserved)" };
  }, [check]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <Panel
        title={`${list.length} UUID${list.length > 1 ? "s" : ""}`}
        actions={
          <>
            <button type="button" onClick={generate} className="btn-secondary btn-sm"><RefreshCw className="h-4 w-4" /> New</button>
            <CopyButton text={list.join("\n")} label="Copy all" size="sm" />
            <button type="button" onClick={() => downloadText(list.join("\n"), `uuids-${version}.txt`)} className="btn-secondary btn-sm"><Download className="h-4 w-4" /> .txt</button>
          </>
        }
      >
        <ul className="max-h-[480px] divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {list.map((u, i) => (
            <li key={i} className="flex items-center justify-between gap-3 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <code className="min-w-0 break-all font-mono text-sm text-slate-800 dark:text-slate-200">{u}</code>
              <CopyButton text={u} label="" size="sm" className="btn-ghost" />
            </li>
          ))}
        </ul>
      </Panel>

      <div className="space-y-6">
        <Panel title="Options">
          <div className="space-y-5">
            <div>
              <span className="label">Version</span>
              <Segmented ariaLabel="UUID version" value={version} onChange={setVersion} className="w-full [&>button]:flex-1" options={[{ value: "v4", label: "v4 random" }, { value: "v7", label: "v7 time-sorted" }, { value: "v1", label: "v1 time" }]} />
            </div>
            <Slider label="How many" value={count} onChange={setCount} min={1} max={1000} />
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <Toggle checked={upper} onChange={setUpper} label="Uppercase" />
              <Toggle checked={hyphens} onChange={setHyphens} label="Hyphens" />
              <Toggle checked={braces} onChange={setBraces} label="Wrap in { braces }" />
              <Toggle checked={quotes} onChange={setQuotes} label="Wrap in &quot;quotes&quot;" />
            </div>
          </div>
        </Panel>
        <Panel title="Validate a UUID">
          <label htmlFor="uuid-check" className="sr-only">UUID to validate</label>
          <input id="uuid-check" value={check} onChange={(e) => setCheck(e.target.value)} placeholder="Paste a UUID…" className="input font-mono" />
          {validation && (
            <p className={`mt-3 flex items-center gap-2 text-sm font-medium ${validation.ok ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
              {validation.ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              {validation.ok ? `Valid UUID · version ${validation.ver} · ${validation.variant}` : "Not a valid UUID"}
            </p>
          )}
        </Panel>
      </div>
    </div>
  );
}
