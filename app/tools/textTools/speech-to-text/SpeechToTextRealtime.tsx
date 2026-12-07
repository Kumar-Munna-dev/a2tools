"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Trash2, Download } from "lucide-react";
import { Alert, CopyButton, Panel, Toggle, downloadText } from "@/app/components/ui/tool-ui";

const LANGS: [string, string][] = [
  ["en-US", "English (US)"], ["en-GB", "English (UK)"], ["en-IN", "English (India)"], ["hi-IN", "हिन्दी – Hindi"],
  ["bn-IN", "বাংলা – Bengali"], ["ta-IN", "தமிழ் – Tamil"], ["te-IN", "తెలుగు – Telugu"], ["mr-IN", "मराठी – Marathi"],
  ["gu-IN", "ગુજરાતી – Gujarati"], ["kn-IN", "ಕನ್ನಡ – Kannada"], ["ml-IN", "മലയാളം – Malayalam"], ["pa-IN", "ਪੰਜਾਬੀ – Punjabi"],
  ["ur-PK", "اردو – Urdu"], ["es-ES", "Español"], ["fr-FR", "Français"], ["de-DE", "Deutsch"], ["it-IT", "Italiano"],
  ["pt-BR", "Português (Brasil)"], ["ru-RU", "Русский"], ["ar-SA", "العربية"], ["ja-JP", "日本語"], ["ko-KR", "한국어"],
  ["zh-CN", "中文 (普通话)"], ["tr-TR", "Türkçe"], ["id-ID", "Bahasa Indonesia"], ["nl-NL", "Nederlands"],
];

type Rec = {
  lang: string; continuous: boolean; interimResults: boolean;
  start: () => void; stop: () => void; abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

const ERRORS: Record<string, string> = {
  "not-allowed": "Microphone access was blocked. Allow the microphone in your browser's site settings and try again.",
  "no-speech": "No speech was detected. Check your microphone and try again.",
  "audio-capture": "No microphone was found on this device.",
  network: "A network error occurred. Speech recognition needs an internet connection in most browsers.",
};

export default function SpeechToTextRealtime() {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [text, setText] = useState("");
  const [interim, setInterim] = useState("");
  const [lang, setLang] = useState("en-US");
  const [autoPunct, setAutoPunct] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const recRef = useRef<Rec | null>(null);
  const wantRef = useRef(false);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    if (!w.SpeechRecognition && !w.webkitSpeechRecognition) setSupported(false);
    const saved = navigator.language;
    if (LANGS.some(([c]) => c === saved)) setLang(saved);
    return () => {
      wantRef.current = false;
      recRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!listening) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [listening]);

  const format = (t: string) => {
    let s = t.trim();
    if (!s) return "";
    if (autoPunct) {
      s = s.charAt(0).toUpperCase() + s.slice(1);
      if (!/[.!?।,]$/.test(s)) s += lang.startsWith("hi") ? "।" : ".";
    }
    return s;
  };

  const start = () => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;
    setError(null);
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let interimText = "";
      let finalText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interimText += r[0].transcript;
      }
      if (finalText) setText((prev) => (prev ? prev.replace(/\s*$/, " ") : "") + format(finalText));
      setInterim(interimText);
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      setError(ERRORS[e.error] ?? `Speech recognition error: ${e.error}`);
      wantRef.current = false;
    };
    rec.onend = () => {
      setInterim("");
      // Browsers stop after silence; restart automatically while the user wants to dictate.
      if (wantRef.current) {
        try {
          rec.start();
          return;
        } catch {}
      }
      setListening(false);
    };
    recRef.current = rec;
    wantRef.current = true;
    try {
      rec.start();
      setListening(true);
      setSeconds(0);
    } catch {
      setError("Could not start the microphone. Please try again.");
    }
  };

  const stop = () => {
    wantRef.current = false;
    recRef.current?.stop();
    setListening(false);
  };

  if (!supported)
    return (
      <Alert kind="warn">
        Speech recognition isn&apos;t supported in this browser. Please open this page in <strong>Google Chrome</strong> or{" "}
        <strong>Microsoft Edge</strong> (desktop or Android).
      </Alert>
    );

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <Panel title="Dictation">
        <div className="space-y-5">
          <div>
            <label htmlFor="stt-lang" className="label">Language</label>
            <select id="stt-lang" value={lang} onChange={(e) => setLang(e.target.value)} disabled={listening} className="input">
              {LANGS.map(([c, n]) => (
                <option key={c} value={c}>{n}</option>
              ))}
            </select>
          </div>
          <Toggle checked={autoPunct} onChange={setAutoPunct} label="Auto capitalise & full stop" description="Adds a capital letter and full stop to each phrase" />

          <div className="flex flex-col items-center gap-3 py-4">
            <button
              type="button"
              onClick={listening ? stop : start}
              aria-pressed={listening}
              aria-label={listening ? "Stop dictation" : "Start dictation"}
              className={`relative flex h-24 w-24 items-center justify-center rounded-full text-white shadow-xl transition-transform active:scale-95 ${
                listening ? "bg-rose-600 shadow-rose-600/30" : "bg-brand-600 shadow-brand-600/30 hover:bg-brand-700"
              }`}
            >
              {listening && <span className="absolute inset-0 animate-ping rounded-full bg-rose-500/40" />}
              {listening ? <MicOff className="relative h-9 w-9" /> : <Mic className="relative h-9 w-9" />}
            </button>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300" aria-live="polite">
              {listening ? `Listening… ${mm}:${ss}` : "Tap to start speaking"}
            </p>
          </div>
          {error && <Alert kind="error">{error}</Alert>}
        </div>
      </Panel>

      <Panel
        title="Transcript"
        actions={
          <>
            <CopyButton text={text} size="sm" />
            <button type="button" onClick={() => downloadText(text, "transcript.txt")} disabled={!text} className="btn-secondary btn-sm">
              <Download className="h-4 w-4" /> .txt
            </button>
            <button type="button" onClick={() => setText("")} disabled={!text} className="btn-ghost btn-sm text-rose-600 dark:text-rose-400">
              <Trash2 className="h-4 w-4" /> Clear
            </button>
          </>
        }
      >
        <label htmlFor="stt-text" className="sr-only">Transcript</label>
        <textarea
          id="stt-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Your words will appear here. You can edit the text at any time."
          className="input min-h-[320px] resize-y font-sans text-base leading-relaxed"
        />
        {interim && (
          <p className="mt-2 rounded-lg bg-brand-50 px-3 py-2 text-sm italic text-brand-700 dark:bg-brand-500/10 dark:text-brand-300" aria-live="polite">
            {interim}…
          </p>
        )}
        <p className="hint">{words} words · {text.length} characters</p>
      </Panel>
    </div>
  );
}
