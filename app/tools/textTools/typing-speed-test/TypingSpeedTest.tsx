"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Trophy, Keyboard, Trash2 } from "lucide-react";
import { Panel, Segmented, Stat, Toggle, useLocalStorage } from "@/app/components/ui/tool-ui";

type Lang = "en" | "hi";
type Level = "easy" | "medium" | "hard";
type Result = { wpm: number; raw: number; acc: number; errors: number; secs: number; lang: Lang; level: Level; at: number };

const WORDS: Record<Lang, Record<Level, string[]>> = {
  en: {
    easy: "the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is was are has had".split(" "),
    medium: "between important example different following without program problem however against number general company system question during service around reason million family student group country public business information development several possible together market almost history because hospital office education within available another although increase research toward provide continue national position actually brought natural process".split(" "),
    hard: "acknowledgement bureaucracy conscientious entrepreneur hypothetical idiosyncrasy juxtaposition kaleidoscope labyrinthine mischievous necessarily occurrence onomatopoeia perseverance phenomenon questionnaire rhythmically surveillance thoroughly unprecedented vulnerability whereabouts xylophone accommodation archaeology circumstantial deterioration electromagnetic fluorescent guarantee".split(" "),
  },
  hi: {
    easy: "और का एक में की है यह को के से कि भी पर हम आप वह था थी जो कर हो गया तो ही सब कुछ नहीं अब घर दिन रात पानी काम नाम बात लोग देश समय".split(" "),
    medium: "भारत सरकार विकास शिक्षा समाज परिवार विद्यालय अध्यापक विद्यार्थी पुस्तक समाचार व्यवसाय स्वास्थ्य जानकारी अनुभव प्रयोग इतिहास संस्कृति त्योहार किसान बाज़ार मौसम यात्रा कहानी".split(" "),
    hard: "प्रौद्योगिकी अंतर्राष्ट्रीय प्रतिस्पर्धा उत्तरदायित्व स्वतंत्रता संविधान अर्थव्यवस्था पर्यावरण वैज्ञानिक प्रधानमंत्री महत्त्वपूर्ण आत्मनिर्भर क्षेत्रीय राष्ट्रीयता परिश्रम".split(" "),
  },
};
WORDS.en.medium = [...WORDS.en.easy, ...WORDS.en.medium];
WORDS.en.hard = [...WORDS.en.medium, ...WORDS.en.hard];
WORDS.hi.medium = [...WORDS.hi.easy, ...WORDS.hi.medium];
WORDS.hi.hard = [...WORDS.hi.medium, ...WORDS.hi.hard];

const DURATIONS = [15, 30, 60, 120, 180, 300];

function makeText(lang: Lang, level: Level, punct: boolean, nums: boolean, count = 320) {
  const list = WORDS[lang][level];
  const out: string[] = [];
  let capNext = punct;
  for (let i = 0; i < count; i++) {
    let w = nums && Math.random() < 0.08 ? String(Math.floor(Math.random() * 1000)) : list[Math.floor(Math.random() * list.length)];
    if (punct && lang === "en") {
      if (capNext) w = w[0].toUpperCase() + w.slice(1);
      capNext = false;
      const r = Math.random();
      if (r < 0.08) { w += "."; capNext = true; }
      else if (r < 0.14) w += ",";
      else if (r < 0.16) { w += "?"; capNext = true; }
    } else if (punct && lang === "hi" && Math.random() < 0.08) w += "।";
    out.push(w);
  }
  return out.join(" ");
}

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function TypingSpeedTest() {
  const [duration, setDuration] = useLocalStorage("a2-type-dur", 60);
  const [lang, setLang] = useLocalStorage<Lang>("a2-type-lang", "en");
  const [level, setLevel] = useLocalStorage<Level>("a2-type-level", "easy");
  const [punct, setPunct] = useLocalStorage("a2-type-punct", false);
  const [nums, setNums] = useLocalStorage("a2-type-nums", false);
  const [custom, setCustom] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [best, setBest] = useLocalStorage<Record<string, number>>("a2-type-best", {});
  const [history, setHistory] = useLocalStorage<Result[]>("a2-type-history", []);

  const [target, setTarget] = useState("");
  const [typed, setTyped] = useState("");
  const [startAt, setStartAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [keys, setKeys] = useState({ total: 0, wrong: 0 });
  const [result, setResult] = useState<Result | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  const reset = useCallback(() => {
    const t = useCustom && custom.trim() ? custom.trim().replace(/\s+/g, " ") : makeText(lang, level, punct, nums);
    setTarget(t);
    setTyped("");
    setStartAt(null);
    setKeys({ total: 0, wrong: 0 });
    setResult(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [lang, level, punct, nums, useCustom, custom]);

  useEffect(() => {
    reset();
  }, [lang, level, punct, nums, duration, useCustom]); // eslint-disable-line react-hooks/exhaustive-deps

  const elapsed = startAt ? Math.min(duration, (now - startAt) / 1000) : 0;
  const correct = useMemo(() => {
    let c = 0;
    for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) c++;
    return c;
  }, [typed, target]);
  const liveWpm = elapsed > 1 ? Math.round(correct / 5 / (elapsed / 60)) : 0;
  const liveAcc = keys.total ? Math.round(((keys.total - keys.wrong) / keys.total) * 100) : 100;

  const finish = useCallback(
    (secs: number) => {
      const mins = Math.max(secs, 1) / 60;
      const r: Result = {
        wpm: Math.round(correct / 5 / mins),
        raw: Math.round(typed.length / 5 / mins),
        acc: keys.total ? Math.round(((keys.total - keys.wrong) / keys.total) * 1000) / 10 : 100,
        errors: typed.length - correct,
        secs: Math.round(secs),
        lang,
        level,
        at: Date.now(),
      };
      setResult(r);
      setStartAt(null);
      const key = `${lang}-${useCustom ? "custom" : duration}`;
      if (r.wpm > (best[key] ?? 0)) setBest({ ...best, [key]: r.wpm });
      setHistory((h) => [r, ...h].slice(0, 20));
    },
    [correct, typed.length, keys, lang, level, duration, useCustom, best, setBest, setHistory],
  );

  // timer
  useEffect(() => {
    if (!startAt || result) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if ((t - startAt) / 1000 >= duration) finish(duration);
    }, 100);
    return () => clearInterval(id);
  }, [startAt, result, duration, finish]);

  // keep the caret visible
  useEffect(() => {
    caretRef.current?.scrollIntoView({ block: "nearest" });
  }, [typed.length]);

  const onType = (v: string) => {
    if (result) return;
    if (v.length > target.length) v = v.slice(0, target.length);
    if (!startAt && v.length) {
      setStartAt(Date.now());
      setNow(Date.now());
    }
    if (v.length > typed.length) {
      const added = v.slice(typed.length);
      let wrong = 0;
      for (let i = 0; i < added.length; i++) if (added[i] !== target[typed.length + i]) wrong++;
      setKeys((k) => ({ total: k.total + added.length, wrong: k.wrong + wrong }));
    }
    setTyped(v);
    if (v.length === target.length) finish(startAt ? (Date.now() - startAt) / 1000 : 1);
  };

  const bestKey = `${lang}-${useCustom ? "custom" : duration}`;
  const running = !!startAt && !result;

  return (
    <div className="space-y-6">
      <Panel>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented ariaLabel="Duration" value={duration} onChange={setDuration} options={DURATIONS.map((d) => ({ value: d, label: d < 60 ? `${d}s` : `${d / 60}m` }))} />
          <Segmented ariaLabel="Language" value={lang} onChange={setLang} options={[{ value: "en", label: "English" }, { value: "hi", label: "हिंदी" }]} />
          {!useCustom && <Segmented ariaLabel="Difficulty" value={level} onChange={setLevel} options={[{ value: "easy", label: "Easy" }, { value: "medium", label: "Medium" }, { value: "hard", label: "Hard" }]} />}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          {!useCustom && <Toggle checked={punct} onChange={setPunct} label="Punctuation" />}
          {!useCustom && lang === "en" && <Toggle checked={nums} onChange={setNums} label="Numbers" />}
          <Toggle checked={useCustom} onChange={setUseCustom} label="Custom text" />
        </div>
        {useCustom && (
          <div className="mt-4">
            <label htmlFor="custom-text" className="label">Your practice text</label>
            <textarea id="custom-text" value={custom} onChange={(e) => setCustom(e.target.value)} rows={3} maxLength={5000} className="textarea" placeholder="Paste or type any text to practise with…" />
            <button type="button" className="btn-secondary btn-sm mt-2" onClick={reset} disabled={!custom.trim()}>Use this text</button>
          </div>
        )}
      </Panel>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat accent label="Time left" value={fmtTime(Math.max(0, duration - elapsed))} />
        <Stat label="WPM" value={result ? result.wpm : liveWpm} />
        <Stat label="Accuracy" value={`${result ? result.acc : liveAcc}%`} />
        <Stat label="Best" value={best[bestKey] ?? "—"} sub={`${lang === "en" ? "English" : "Hindi"} · ${useCustom ? "custom" : duration < 60 ? `${duration}s` : `${duration / 60} min`}`} />
      </div>

      {result ? (
        <Panel>
          <div className="text-center">
            <Trophy className="mx-auto h-10 w-10 text-amber-500" />
            <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Your result</p>
            <p className="text-6xl font-extrabold tabular-nums text-slate-900 dark:text-white">{result.wpm} <span className="text-2xl font-bold text-slate-500">WPM</span></p>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              {result.acc}% accuracy · {result.errors} mistake{result.errors === 1 ? "" : "s"} left · raw {result.raw} WPM · {result.secs}s
            </p>
            {result.wpm >= (best[bestKey] ?? 0) && result.wpm > 0 && <p className="mt-2 font-semibold text-emerald-600 dark:text-emerald-400">🎉 New personal best!</p>}
            <p className="mt-1 text-sm text-slate-500">{result.wpm < 30 ? "Keep practising — accuracy first, speed follows." : result.wpm < 50 ? "Nice — that's around average." : result.wpm < 80 ? "Great speed — above average!" : "Outstanding — professional level!"}</p>
            <button type="button" onClick={reset} className="btn-primary btn-lg mt-6"><RotateCcw className="h-5 w-5" /> Try again</button>
          </div>
        </Panel>
      ) : (
        <div className="card relative p-4 sm:p-6" onClick={() => inputRef.current?.focus()}>
          <div className={`max-h-48 overflow-hidden font-mono text-xl leading-relaxed tracking-wide sm:text-2xl ${lang === "hi" ? "font-sans" : ""}`} aria-hidden="true">
            {target.split("").map((ch, i) => {
              const t = typed[i];
              const cls = t === undefined ? "text-slate-400 dark:text-slate-500" : t === ch ? "text-slate-900 dark:text-white" : ch === " " ? "bg-rose-200 dark:bg-rose-500/40" : "text-rose-600 underline decoration-rose-400 dark:text-rose-400";
              return (
                <span key={i} ref={i === typed.length ? caretRef : undefined} className={`${cls} ${i === typed.length ? "border-l-2 border-brand-500 animate-pulse" : ""}`}>
                  {ch}
                </span>
              );
            })}
          </div>
          <label htmlFor="typing-input" className="sr-only">Type the text shown above</label>
          <textarea
            id="typing-input"
            ref={inputRef}
            value={typed}
            onChange={(e) => onType(e.target.value)}
            onPaste={(e) => e.preventDefault()}
            onDrop={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if (e.key === "Escape") { e.preventDefault(); reset(); }
              if (e.key === "Enter") e.preventDefault();
            }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="mt-4 h-20 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-base outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 dark:border-slate-700 dark:bg-slate-900"
            placeholder={running ? "" : "Start typing here — the timer starts with your first key"}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5"><Keyboard className="h-4 w-4" /> <kbd>Esc</kbd> restart · paste is disabled for a fair test</span>
            <button type="button" onClick={reset} className="btn-ghost btn-sm"><RotateCcw className="h-4 w-4" /> New text</button>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <Panel title="Recent results" actions={<button type="button" className="btn-ghost btn-sm" onClick={() => { setHistory([]); setBest({}); }}><Trash2 className="h-4 w-4" /> Clear</button>}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm tabular-nums">
              <thead className="text-xs uppercase text-slate-500 dark:text-slate-400"><tr><th scope="col" className="py-2">When</th><th scope="col">WPM</th><th scope="col">Accuracy</th><th scope="col">Time</th><th scope="col">Test</th></tr></thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.slice(0, 10).map((h) => (
                  <tr key={h.at}><td className="py-2">{new Date(h.at).toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" })}</td><td className="font-semibold text-slate-900 dark:text-white">{h.wpm}</td><td>{h.acc}%</td><td>{h.secs}s</td><td>{h.lang === "en" ? "EN" : "HI"} · {h.level}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
