"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, X, Globe2 } from "lucide-react";
import { Panel, Segmented, Stat, Toggle, useLocalStorage } from "@/app/components/ui/tool-ui";

const DAY = 86400000;
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return y ? new Date(y, (m || 1) - 1, d || 1) : null;
};
const fmtDate = (d: Date) => d.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });

function diffYMD(a: Date, b: Date) {
  const [s, e] = a <= b ? [a, b] : [b, a];
  let y = e.getFullYear() - s.getFullYear();
  let m = e.getMonth() - s.getMonth();
  let d = e.getDate() - s.getDate();
  if (d < 0) {
    m--;
    d += new Date(e.getFullYear(), e.getMonth(), 0).getDate();
  }
  if (m < 0) {
    y--;
    m += 12;
  }
  return { y, m, d };
}

function businessDays(a: Date, b: Date, inclusive: boolean) {
  const [s, e] = a <= b ? [a, b] : [b, a];
  let n = 0;
  const cur = new Date(s);
  const end = new Date(e);
  if (!inclusive) end.setDate(end.getDate() - 1);
  while (cur <= end) {
    const w = cur.getDay();
    if (w !== 0 && w !== 6) n++;
    cur.setDate(cur.getDate() + 1);
  }
  return n;
}

function Difference() {
  const [a, setA] = useState(todayStr());
  const [b, setB] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 3);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const [inclusive, setInclusive] = useState(false);
  const A = parse(a), B = parse(b);
  const r = useMemo(() => {
    if (!A || !B) return null;
    const days = Math.round(Math.abs(Date.UTC(B.getFullYear(), B.getMonth(), B.getDate()) - Date.UTC(A.getFullYear(), A.getMonth(), A.getDate())) / DAY) + (inclusive ? 1 : 0);
    return { days, ymd: diffYMD(A, B), biz: businessDays(A, B, inclusive) };
  }, [a, b, inclusive]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Panel title="Days between two dates">
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">Start date</span><input type="date" value={a} onChange={(e) => setA(e.target.value)} className="input" /></label>
        <label><span className="label">End date</span><input type="date" value={b} onChange={(e) => setB(e.target.value)} className="input" /></label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className="chip" onClick={() => setA(todayStr())}>Start = today</button>
        <button type="button" className="chip" onClick={() => { setA(b); setB(a); }}>Swap</button>
        <Toggle checked={inclusive} onChange={setInclusive} label="Include end date" />
      </div>
      {r && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat accent label="Total days" value={r.days.toLocaleString()} />
          <Stat label="Years · months · days" value={`${r.ymd.y}y ${r.ymd.m}m ${r.ymd.d}d`} />
          <Stat label="Weeks" value={`${Math.floor(r.days / 7)} w ${r.days % 7} d`} />
          <Stat label="Working days (Mon–Fri)" value={r.biz.toLocaleString()} />
          <Stat label="Hours" value={(r.days * 24).toLocaleString()} />
          <Stat label="Minutes" value={(r.days * 1440).toLocaleString()} />
          <Stat label="Seconds" value={(r.days * 86400).toLocaleString()} />
          <Stat label="Weekend days" value={(r.days - r.biz).toLocaleString()} />
        </div>
      )}
    </Panel>
  );
}

function AddSubtract() {
  const [base, setBase] = useState(todayStr());
  const [op, setOp] = useState<"add" | "sub">("add");
  const [n, setN] = useState({ y: 0, m: 0, w: 0, d: 30 });
  const [bizOnly, setBizOnly] = useState(false);
  const B = parse(base);
  const result = useMemo(() => {
    if (!B) return null;
    const sign = op === "add" ? 1 : -1;
    const d = new Date(B);
    d.setFullYear(d.getFullYear() + sign * n.y);
    d.setMonth(d.getMonth() + sign * n.m);
    if (bizOnly) {
      let left = n.d + n.w * 5;
      while (left > 0) {
        d.setDate(d.getDate() + sign);
        if (d.getDay() !== 0 && d.getDay() !== 6) left--;
      }
    } else d.setDate(d.getDate() + sign * (n.d + n.w * 7));
    return d;
  }, [base, op, n, bizOnly]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Panel title="Add or subtract time">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <label><span className="label">Start date</span><input type="date" value={base} onChange={(e) => setBase(e.target.value)} className="input" /></label>
        <div><span className="label">Operation</span><Segmented ariaLabel="Operation" value={op} onChange={setOp} options={[{ value: "add", label: "Add +" }, { value: "sub", label: "Subtract −" }]} /></div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["y", "m", "w", "d"] as const).map((k) => (
          <label key={k}>
            <span className="label">{{ y: "Years", m: "Months", w: "Weeks", d: bizOnly ? "Working days" : "Days" }[k]}</span>
            <input type="number" min={0} value={n[k]} onChange={(e) => setN({ ...n, [k]: Math.max(0, parseInt(e.target.value) || 0) })} className="input tabular-nums" />
          </label>
        ))}
      </div>
      <div className="mt-4"><Toggle checked={bizOnly} onChange={setBizOnly} label="Count working days only" description="Skips Saturdays and Sundays for weeks and days." /></div>
      {result && (
        <div className="mt-6 rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 p-5 text-white">
          <p className="text-sm text-brand-100">Result</p>
          <p className="text-2xl font-bold sm:text-3xl">{fmtDate(result)}</p>
          <p className="mt-1 text-sm text-brand-100">Week {Math.ceil(((+result - +new Date(result.getFullYear(), 0, 1)) / DAY + new Date(result.getFullYear(), 0, 1).getDay() + 1) / 7)} · Day {Math.floor((+result - +new Date(result.getFullYear(), 0, 0)) / DAY)} of the year</p>
        </div>
      )}
    </Panel>
  );
}

const ZONES = typeof Intl !== "undefined" && "supportedValuesOf" in Intl
  ? (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf("timeZone")
  : ["UTC", "Asia/Kolkata", "America/New_York", "Europe/London", "Asia/Tokyo", "Australia/Sydney"];

function offsetOf(tz: string, at: Date) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" }).formatToParts(at).find((x) => x.type === "timeZoneName");
  return p?.value.replace("GMT", "UTC") || "UTC";
}

function WorldClock() {
  const [now, setNow] = useState<Date | null>(null);
  const [zones, setZones] = useLocalStorage<string[]>("a2-world-clock", ["Asia/Kolkata", "Europe/London", "America/New_York", "Asia/Tokyo"]);
  const [pick, setPick] = useState("Asia/Dubai");
  const [h24, setH24] = useLocalStorage("a2-clock-24h", false);
  const [planner, setPlanner] = useState("");
  const local = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const at = planner ? new Date(planner) : now;

  return (
    <Panel title="World clock & time zone converter" actions={<Toggle checked={h24} onChange={setH24} label="24-hour" />}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex-1"><span className="label">Add a city / time zone</span>
          <select value={pick} onChange={(e) => setPick(e.target.value)} className="input">{ZONES.map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}</select>
        </label>
        <button type="button" className="btn-primary" onClick={() => !zones.includes(pick) && setZones([...zones, pick])}><Plus className="h-4 w-4" /> Add</button>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="flex-1"><span className="label">Convert a specific time (your local time, {local.replace(/_/g, " ")})</span>
          <input type="datetime-local" value={planner} onChange={(e) => setPlanner(e.target.value)} className="input" />
        </label>
        {planner && <button type="button" className="btn-ghost sm:mt-6" onClick={() => setPlanner("")}>Back to live time</button>}
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {[local, ...zones.filter((z) => z !== local)].map((z) => (
          <li key={z} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
            <Globe2 className="h-5 w-5 shrink-0 text-brand-500" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{z.split("/").pop()?.replace(/_/g, " ")} {z === local && <span className="badge ml-1">You</span>}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{at ? `${at.toLocaleDateString(undefined, { timeZone: z, weekday: "short", month: "short", day: "numeric" })} · ${offsetOf(z, at)}` : " "}</p>
            </div>
            <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white" suppressHydrationWarning>
              {at ? at.toLocaleTimeString(undefined, { timeZone: z, hour: "2-digit", minute: "2-digit", second: planner ? undefined : "2-digit", hour12: !h24 }) : "--:--"}
            </span>
            {z !== local && <button type="button" onClick={() => setZones(zones.filter((x) => x !== z))} className="btn-ghost btn-sm" aria-label={`Remove ${z}`}><X className="h-4 w-4" /></button>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export default function DateTimeTool() {
  const [tab, setTab] = useState<"diff" | "add" | "clock">("diff");
  // dates default to "today", which only the browser knows (pages are pre-rendered at build time)
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="card h-96 animate-pulse" aria-busy="true" />;
  return (
    <div className="space-y-6">
      <Segmented ariaLabel="Tool" value={tab} onChange={setTab} options={[{ value: "diff", label: "Date difference" }, { value: "add", label: "Add / subtract" }, { value: "clock", label: "World clock" }]} />
      {tab === "diff" ? <Difference /> : tab === "add" ? <AddSubtract /> : <WorldClock />}
    </div>
  );
}
