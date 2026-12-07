"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock } from "lucide-react";
import { Alert, CopyButton, Panel, Segmented } from "@/app/components/ui/tool-ui";

const pad = (n: number, l = 2) => String(n).padStart(l, "0");
const toLocalInput = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

function relative(ms: number) {
  const diff = ms - Date.now();
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units: [number, Intl.RelativeTimeFormatUnit][] = [[31536e6, "year"], [2592e6, "month"], [6048e5, "week"], [864e5, "day"], [36e5, "hour"], [6e4, "minute"], [1e3, "second"]];
  for (const [u, n] of units) if (abs >= u) return rtf.format(Math.round(diff / u), n);
  return "now";
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="shrink-0 text-sm text-slate-500 dark:text-slate-400">{k}</dt>
      <dd className="flex min-w-0 items-center gap-1">
        <span className="truncate font-mono text-sm font-medium text-slate-900 dark:text-white">{v}</span>
        <CopyButton text={v} label="" size="sm" className="btn-ghost" />
      </dd>
    </div>
  );
}

export default function EpochTimestampConverter() {
  const [now, setNow] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [ts, setTs] = useState("");
  const [dt, setDt] = useState("");
  const [zone, setZone] = useState<"local" | "utc">("local");

  useEffect(() => {
    setNow(Date.now());
    setTs(String(Math.floor(Date.now() / 1000)));
    setDt(toLocalInput(new Date()));
  }, []);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [paused]);

  const parsed = useMemo((): { error: string } | { d: Date; unit: string; ms: number } | null => {
    const s = ts.trim();
    if (!s) return null;
    if (!/^-?\d+(\.\d+)?$/.test(s)) return { error: "Enter digits only, e.g. 1735689600" };
    const n = Number(s);
    const digits = s.replace(/^-/, "").split(".")[0].length;
    let ms: number, unit: string;
    if (digits <= 11) { ms = n * 1000; unit = "seconds"; }
    else if (digits <= 14) { ms = n; unit = "milliseconds"; }
    else if (digits <= 17) { ms = n / 1000; unit = "microseconds"; }
    else { ms = n / 1e6; unit = "nanoseconds"; }
    const d = new Date(ms);
    if (isNaN(d.getTime())) return { error: "Timestamp is out of range." };
    return { d, unit, ms };
  }, [ts]);

  const fromDate = useMemo(() => {
    if (!dt) return null;
    const [date, time = "00:00:00"] = dt.split("T");
    const [y, m, d] = date.split("-").map(Number);
    const [hh, mm, ss = 0] = time.split(":").map(Number);
    const ms = zone === "utc" ? Date.UTC(y, m - 1, d, hh, mm, ss) : new Date(y, m - 1, d, hh, mm, ss).getTime();
    return isNaN(ms) ? null : ms;
  }, [dt, zone]);

  const tz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 p-6 text-white shadow-xl shadow-brand-600/20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-brand-100"><Clock className="h-4 w-4" /> Current Unix epoch time</p>
            <p className="mt-1 font-mono text-4xl font-bold tabular-nums sm:text-5xl">{now ? Math.floor(now / 1000) : "—"}</p>
            <p className="mt-1 font-mono text-sm text-brand-100">{now ?? "—"} ms</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPaused((p) => !p)} className="btn border border-white/30 text-white hover:bg-white/10">{paused ? "Resume" : "Pause"}</button>
            <CopyButton text={now ? String(Math.floor(now / 1000)) : ""} className="btn bg-white text-brand-700 hover:bg-brand-50" />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Timestamp → date">
          <label htmlFor="ts" className="label">Unix timestamp</label>
          <div className="flex gap-2">
            <input id="ts" value={ts} onChange={(e) => setTs(e.target.value)} inputMode="numeric" className="input font-mono text-base" placeholder="1735689600" />
            <button type="button" onClick={() => setTs(String(Math.floor(Date.now() / 1000)))} className="btn-secondary">Now</button>
          </div>
          {parsed && "error" in parsed && <div className="mt-4"><Alert kind="error">{parsed.error}</Alert></div>}
          {parsed && "d" in parsed && (
            <>
              <p className="hint">Detected as <strong>{parsed.unit}</strong> · {relative(parsed.ms)}</p>
              <dl className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                <Row k={`Local (${tz})`} v={parsed.d.toLocaleString(undefined, { dateStyle: "full", timeStyle: "long" })} />
                <Row k="UTC" v={parsed.d.toUTCString()} />
                <Row k="ISO 8601" v={parsed.d.toISOString()} />
                <Row k="Seconds" v={String(Math.floor(parsed.ms / 1000))} />
                <Row k="Milliseconds" v={String(Math.floor(parsed.ms))} />
                <Row k="Day of year" v={String(Math.floor((parsed.d.getTime() - new Date(parsed.d.getFullYear(), 0, 0).getTime()) / 864e5))} />
              </dl>
            </>
          )}
        </Panel>

        <Panel title="Date → timestamp" actions={<Segmented ariaLabel="Time zone" value={zone} onChange={setZone} options={[{ value: "local", label: "Local" }, { value: "utc", label: "UTC" }]} />}>
          <label htmlFor="dt" className="label">Date and time ({zone === "utc" ? "UTC" : tz})</label>
          <div className="flex gap-2">
            <input id="dt" type="datetime-local" step={1} value={dt} onChange={(e) => setDt(e.target.value)} className="input text-base" />
            <button type="button" onClick={() => setDt(toLocalInput(new Date()))} className="btn-secondary">Now</button>
          </div>
          {fromDate !== null && (
            <dl className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              <Row k="Seconds" v={String(Math.floor(fromDate / 1000))} />
              <Row k="Milliseconds" v={String(fromDate)} />
              <Row k="ISO 8601" v={new Date(fromDate).toISOString()} />
              <Row k="Relative" v={relative(fromDate)} />
            </dl>
          )}
          <div className="mt-5">
            <p className="label">Quick reference</p>
            <div className="flex flex-wrap gap-2">
              {[
                ["Start of today", () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }],
                ["Start of year", () => new Date(new Date().getFullYear(), 0, 1)],
                ["+1 hour", () => new Date(Date.now() + 36e5)],
                ["+1 day", () => new Date(Date.now() + 864e5)],
                ["+30 days", () => new Date(Date.now() + 30 * 864e5)],
              ].map(([l, f]) => (
                <button key={l as string} type="button" className="chip" onClick={() => { setZone("local"); setDt(toLocalInput((f as () => Date)())); }}>{l as string}</button>
              ))}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
