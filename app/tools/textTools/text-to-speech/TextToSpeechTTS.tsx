"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, Square, RotateCcw, Volume2 } from "lucide-react";
import { Alert, Panel, Slider } from "@/app/components/ui/tool-ui";

const SAMPLE =
  "Welcome to A2Tool! This free text to speech tool reads any text aloud using the voices available in your browser. Try changing the voice, speed and pitch.";

export default function TextToSpeechTTS() {
  const [supported, setSupported] = useState(true);
  const [text, setText] = useState(SAMPLE);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState("");
  const [lang, setLang] = useState("all");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [status, setStatus] = useState<"idle" | "speaking" | "paused">("idle");
  const [range, setRange] = useState<[number, number] | null>(null);
  const textRef = useRef(text);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    const load = () => {
      const v = window.speechSynthesis.getVoices();
      if (!v.length) return;
      setVoices(v);
      setVoiceURI((cur) => cur || (v.find((x) => x.default) ?? v.find((x) => x.lang.startsWith("en")) ?? v[0]).voiceURI);
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);

  const languages = useMemo(() => {
    const map = new Map<string, string>();
    voices.forEach((v) => {
      const code = v.lang.split(/[-_]/)[0];
      if (!map.has(code)) {
        let name = code;
        try {
          name = new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code;
        } catch {}
        map.set(code, name);
      }
    });
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [voices]);

  const shownVoices = lang === "all" ? voices : voices.filter((v) => v.lang.startsWith(lang));

  const speak = () => {
    const synth = window.speechSynthesis;
    if (!text.trim()) return;
    if (status === "paused") {
      synth.resume();
      setStatus("speaking");
      return;
    }
    synth.cancel();
    textRef.current = text;
    const u = new SpeechSynthesisUtterance(text);
    const v = voices.find((x) => x.voiceURI === voiceURI);
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    }
    u.rate = rate;
    u.pitch = pitch;
    u.volume = volume;
    u.onboundary = (e) => {
      if (e.name !== "word" && e.name !== undefined) return;
      const start = e.charIndex;
      const len = e.charLength || (textRef.current.slice(start).match(/^\S+/)?.[0].length ?? 0);
      setRange([start, start + len]);
    };
    u.onend = () => {
      setStatus("idle");
      setRange(null);
    };
    u.onerror = () => {
      setStatus("idle");
      setRange(null);
    };
    synth.speak(u);
    setStatus("speaking");
  };

  const pause = () => {
    window.speechSynthesis.pause();
    setStatus("paused");
  };
  const stop = () => {
    window.speechSynthesis.cancel();
    setStatus("idle");
    setRange(null);
  };

  if (!supported) return <Alert kind="error">Your browser does not support speech synthesis. Please try Chrome, Edge or Safari.</Alert>;

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const estSeconds = Math.round((words / 150) * 60 / rate);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <Panel title="Text" actions={<span className="text-xs text-slate-500 dark:text-slate-400">{words} words · ~{estSeconds}s</span>}>
        {status === "idle" ? (
          <>
            <label htmlFor="tts-text" className="sr-only">Text to read aloud</label>
            <textarea
              id="tts-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type or paste text to read aloud…"
              className="input min-h-[300px] resize-y font-sans text-base leading-relaxed"
            />
          </>
        ) : (
          <div className="card-muted min-h-[300px] whitespace-pre-wrap p-4 text-base leading-relaxed text-slate-700 dark:text-slate-300" aria-live="off">
            {range ? (
              <>
                {textRef.current.slice(0, range[0])}
                <mark className="rounded bg-brand-200 px-0.5 text-slate-900 dark:bg-brand-500/40 dark:text-white">{textRef.current.slice(range[0], range[1])}</mark>
                {textRef.current.slice(range[1])}
              </>
            ) : (
              textRef.current
            )}
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {status !== "speaking" ? (
            <button type="button" onClick={speak} disabled={!text.trim() || !voices.length} className="btn-primary">
              <Play className="h-4 w-4" /> {status === "paused" ? "Resume" : "Play"}
            </button>
          ) : (
            <button type="button" onClick={pause} className="btn-primary">
              <Pause className="h-4 w-4" /> Pause
            </button>
          )}
          <button type="button" onClick={stop} disabled={status === "idle"} className="btn-secondary">
            <Square className="h-4 w-4" /> Stop
          </button>
          <button type="button" onClick={() => setText("")} disabled={status !== "idle" || !text} className="btn-ghost">
            Clear
          </button>
        </div>
      </Panel>

      <Panel title="Voice settings" actions={<button type="button" onClick={() => { setRate(1); setPitch(1); setVolume(1); }} className="btn-ghost btn-sm"><RotateCcw className="h-4 w-4" /> Reset</button>}>
        <div className="space-y-5">
          <div>
            <label htmlFor="tts-lang" className="label">Language</label>
            <select id="tts-lang" value={lang} onChange={(e) => setLang(e.target.value)} className="input">
              <option value="all">All languages ({voices.length} voices)</option>
              {languages.map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tts-voice" className="label">Voice</label>
            <select id="tts-voice" value={voiceURI} onChange={(e) => setVoiceURI(e.target.value)} className="input">
              {shownVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang}){v.localService ? "" : " · online"}
                </option>
              ))}
            </select>
            {!voices.length && <p className="hint">Loading voices…</p>}
          </div>
          <Slider label="Speed" value={rate} onChange={setRate} min={0.5} max={2} step={0.1} format={(v) => `${v.toFixed(1)}×`} />
          <Slider label="Pitch" value={pitch} onChange={setPitch} min={0} max={2} step={0.1} format={(v) => v.toFixed(1)} />
          <Slider label={<span className="flex items-center gap-1"><Volume2 className="h-4 w-4" /> Volume</span>} value={volume} onChange={setVolume} min={0} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} />
          <p className="hint">Changes apply the next time you press Play.</p>
        </div>
      </Panel>
    </div>
  );
}
