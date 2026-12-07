"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Flag, Bell, BellOff, Maximize2, Minimize2, Download } from "lucide-react";
import { Panel, Segmented, downloadText, useLocalStorage } from "@/app/components/ui/tool-ui";

const pad = (n: number, l = 2) => String(Math.floor(n)).padStart(l, "0");
function fmtMs(ms: number, showMs = true) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${h ? `${pad(h)}:` : ""}${pad(m)}:${pad(s)}${showMs ? `.${pad(cs)}` : ""}`;
}

function beep(times = 3) {
  try {
    const ctx = new AudioContext();
    for (let i = 0; i < times; i++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = 880;
      o.connect(g);
      g.connect(ctx.destination);
      const t = ctx.currentTime + i * 0.45;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.start(t);
      o.stop(t + 0.4);
    }
    setTimeout(() => ctx.close(), times * 450 + 500);
  } catch {}
}

function useFullscreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const f = () => setOn(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);
  const toggle = () => (document.fullscreenElement ? document.exitFullscreen() : ref.current?.requestFullscreen?.());
  return { ref, on, toggle };
}

function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef(0);
  const baseRef = useRef(0);
  const fs = useFullscreen();

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const tick = () => {
      setElapsed(baseRef.current + performance.now() - startRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const toggle = useCallback(() => {
    setRunning((r) => {
      if (r) baseRef.current += performance.now() - startRef.current;
      else startRef.current = performance.now();
      return !r;
    });
  }, []);
  const reset = useCallback(() => {
    setRunning(false);
    baseRef.current = 0;
    setElapsed(0);
    setLaps([]);
  }, []);
  const lap = useCallback(() => setLaps((l) => [...l, baseRef.current + (startRef.current ? performance.now() - startRef.current : 0)]), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,select")) return;
      if (e.code === "Space") { e.preventDefault(); toggle(); }
      else if (e.key.toLowerCase() === "l" && running) lap();
      else if (e.key.toLowerCase() === "r") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, lap, reset, running]);

  useEffect(() => {
    if (running || elapsed) document.title = `⏱ ${fmtMs(elapsed, false)}`;
  }, [elapsed, running]);

  const splits = laps.map((t, i) => t - (laps[i - 1] ?? 0));
  const best = splits.length > 1 ? Math.min(...splits) : -1;
  const worst = splits.length > 1 ? Math.max(...splits) : -1;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div ref={fs.ref} className={`card flex flex-col items-center justify-center p-6 sm:p-10 ${fs.on ? "bg-white dark:bg-slate-950" : ""}`}>
        <div className={`font-mono font-bold tabular-nums tracking-tight text-slate-900 dark:text-white ${fs.on ? "text-[18vw]" : "text-5xl sm:text-7xl"}`} aria-live="off">
          {fmtMs(elapsed)}
        </div>
        {laps.length > 0 && <p className="mt-2 font-mono text-slate-500">Lap {laps.length + 1} · {fmtMs(elapsed - (laps.at(-1) ?? 0))}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={toggle} className={`btn-lg min-w-32 ${running ? "btn-secondary" : "btn-primary"}`}>
            {running ? <><Pause className="h-5 w-5" /> Pause</> : <><Play className="h-5 w-5" /> {elapsed ? "Resume" : "Start"}</>}
          </button>
          <button type="button" onClick={lap} disabled={!running} className="btn-secondary btn-lg"><Flag className="h-5 w-5" /> Lap</button>
          <button type="button" onClick={reset} disabled={!elapsed} className="btn-ghost btn-lg"><RotateCcw className="h-5 w-5" /> Reset</button>
          <button type="button" onClick={fs.toggle} className="btn-ghost btn-lg" aria-label="Toggle full screen">{fs.on ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}</button>
        </div>
        <p className="hint mt-4">Shortcuts: <kbd>Space</kbd> start/pause · <kbd>L</kbd> lap · <kbd>R</kbd> reset</p>
      </div>
      <Panel
        title={`Laps (${laps.length})`}
        actions={laps.length > 0 && (
          <button type="button" className="btn-ghost btn-sm" onClick={() => downloadText(["Lap,Split,Total", ...laps.map((t, i) => `${i + 1},${fmtMs(splits[i])},${fmtMs(t)}`)].join("\n"), "laps.csv", "text/csv")}>
            <Download className="h-4 w-4" /> CSV
          </button>
        )}
      >
        {laps.length ? (
          <ol className="max-h-96 divide-y divide-slate-100 overflow-y-auto font-mono text-sm dark:divide-slate-800">
            {[...laps].map((t, i) => ({ t, i })).reverse().map(({ t, i }) => (
              <li key={i} className="flex items-center justify-between py-2">
                <span className="text-slate-500">#{i + 1}</span>
                <span className={splits[i] === best ? "text-emerald-600 dark:text-emerald-400" : splits[i] === worst ? "text-rose-600 dark:text-rose-400" : "text-slate-900 dark:text-white"}>{fmtMs(splits[i])}</span>
                <span className="text-slate-500">{fmtMs(t)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">Press Lap while running to record split times. Fastest lap shows in green, slowest in red.</p>
        )}
      </Panel>
    </div>
  );
}

const PRESETS = [60, 180, 300, 600, 900, 1500, 1800, 3600];

function Countdown() {
  const [h, setH] = useState(0);
  const [m, setM] = useState(5);
  const [s, setS] = useState(0);
  const [total, setTotal] = useState(0);
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [sound, setSound] = useLocalStorage("a2-timer-sound", true);
  const endRef = useRef(0);
  const fs = useFullscreen();

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const l = Math.max(0, endRef.current - Date.now());
      setLeft(l);
      if (l <= 0) {
        setRunning(false);
        setDone(true);
        if (sound) beep(4);
        if ("Notification" in window && Notification.permission === "granted") new Notification("Time's up!", { body: "Your A2Tool timer has finished." });
      }
    }, 100);
    return () => clearInterval(id);
  }, [running, sound]);

  useEffect(() => {
    if (running || left) document.title = `⏳ ${fmtMs(left, false)}`;
    if (done) document.title = "⏰ Time's up!";
  }, [left, running, done]);

  const start = (secs?: number) => {
    const t = (secs ?? h * 3600 + m * 60 + s) * 1000;
    if (t <= 0) return;
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
    setTotal(t);
    setLeft(t);
    endRef.current = Date.now() + t;
    setDone(false);
    setRunning(true);
  };
  const pause = () => setRunning(false);
  const resume = () => { endRef.current = Date.now() + left; setRunning(true); };
  const reset = () => { setRunning(false); setLeft(0); setTotal(0); setDone(false); };
  const add = (sec: number) => { endRef.current += sec * 1000; setLeft((l) => l + sec * 1000); setTotal((t) => t + sec * 1000); };

  const active = total > 0;
  const pct = active ? (left / total) * 100 : 100;
  const R = 120, C = 2 * Math.PI * R;

  return (
    <div ref={fs.ref} className={`card p-6 sm:p-10 ${fs.on ? "flex flex-col justify-center bg-white dark:bg-slate-950" : ""} ${done ? "animate-pulse ring-4 ring-rose-400" : ""}`}>
      {!active ? (
        <div className="mx-auto max-w-xl space-y-6">
          <div className="grid grid-cols-3 gap-3">
            {([["Hours", h, setH, 99], ["Minutes", m, setM, 59], ["Seconds", s, setS, 59]] as const).map(([label, val, set, max]) => (
              <label key={label} className="text-center">
                <span className="label">{label}</span>
                <input type="number" min={0} max={max} value={val} onChange={(e) => set(Math.min(max, Math.max(0, parseInt(e.target.value) || 0)))} className="input h-16 text-center font-mono text-3xl font-bold tabular-nums" />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {PRESETS.map((p) => (
              <button key={p} type="button" onClick={() => start(p)} className="chip">{p >= 3600 ? `${p / 3600} h` : `${p / 60} min`}</button>
            ))}
          </div>
          <button type="button" onClick={() => start()} disabled={h * 3600 + m * 60 + s <= 0} className="btn-primary btn-lg w-full"><Play className="h-5 w-5" /> Start timer</button>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <div className="relative">
            <svg viewBox="0 0 280 280" className={fs.on ? "h-[60vh] w-[60vh]" : "h-64 w-64 sm:h-72 sm:w-72"} aria-hidden>
              <circle cx="140" cy="140" r={R} className="fill-none stroke-slate-200 dark:stroke-slate-800" strokeWidth="14" />
              <circle cx="140" cy="140" r={R} className={`fill-none transition-[stroke-dashoffset] duration-100 ${done ? "stroke-rose-500" : "stroke-brand-500"}`} strokeWidth="14" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} transform="rotate(-90 140 140)" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`font-mono font-bold tabular-nums text-slate-900 dark:text-white ${fs.on ? "text-[8vw]" : "text-4xl sm:text-5xl"}`}>{done ? "00:00" : fmtMs(left + 999, false)}</span>
              {done && <span className="mt-1 font-semibold text-rose-600">Time&apos;s up!</span>}
            </div>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {!done && (running
              ? <button type="button" onClick={pause} className="btn-secondary btn-lg min-w-32"><Pause className="h-5 w-5" /> Pause</button>
              : <button type="button" onClick={resume} className="btn-primary btn-lg min-w-32"><Play className="h-5 w-5" /> Resume</button>)}
            {!done && <button type="button" onClick={() => add(60)} className="btn-ghost btn-lg">+1 min</button>}
            <button type="button" onClick={reset} className="btn-ghost btn-lg"><RotateCcw className="h-5 w-5" /> {done ? "New timer" : "Reset"}</button>
          </div>
        </div>
      )}
      <div className="mt-6 flex justify-center gap-2">
        <button type="button" onClick={() => setSound((x) => !x)} className="btn-ghost btn-sm" aria-pressed={sound}>{sound ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />} Alarm {sound ? "on" : "off"}</button>
        <button type="button" onClick={() => beep(1)} className="btn-ghost btn-sm">Test sound</button>
        <button type="button" onClick={fs.toggle} className="btn-ghost btn-sm">{fs.on ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />} Full screen</button>
      </div>
    </div>
  );
}

export default function StopwatchTimer() {
  const [mode, setMode] = useState<"stopwatch" | "timer">("stopwatch");
  useEffect(() => {
    const t = document.title;
    return () => { document.title = t; };
  }, []);
  return (
    <div className="space-y-6">
      <Segmented ariaLabel="Mode" value={mode} onChange={setMode} options={[{ value: "stopwatch", label: "Stopwatch" }, { value: "timer", label: "Countdown timer" }]} />
      {mode === "stopwatch" ? <Stopwatch /> : <Countdown />}
    </div>
  );
}
