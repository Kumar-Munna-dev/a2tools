"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Download } from "lucide-react";
import { CopyButton, Panel, Segmented, Slider, Toggle, downloadText } from "@/app/components/ui/tool-ui";

const SETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?/~",
};
const SIMILAR = /[il1Lo0OI|]/g;
const AMBIGUOUS = /[{}[\]()/\\'"`~,;:.<>]/g;
const WORDS =
  "apple river stone cloud tiger maple ocean amber pixel rocket garden silver forest candle orbit falcon lemon harbor violet canyon breeze coral ember frost meadow nectar onyx prism quartz raven saffron thunder velvet willow zephyr basil cedar dune echo fable glacier hazel iris jade koala lunar mango nova olive pepper quill rustic sierra tulip umber vortex walnut yonder zinc anchor bamboo cobalt dragon eagle fig granite honey igloo jungle kite lotus marble nimbus opal panda quest ripple sonic topaz unity vapor wombat yak".split(" ");

function rand(max: number) {
  const a = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  do crypto.getRandomValues(a);
  while (a[0] >= limit);
  return a[0] % max;
}

type Opts = { length: number; upper: boolean; lower: boolean; digits: boolean; symbols: boolean; noSimilar: boolean; noAmbiguous: boolean };

function makePassword(o: Opts) {
  const pools = (["upper", "lower", "digits", "symbols"] as const)
    .filter((k) => o[k])
    .map((k) => {
      let s = SETS[k];
      if (o.noSimilar) s = s.replace(SIMILAR, "");
      if (o.noAmbiguous) s = s.replace(AMBIGUOUS, "");
      return s;
    })
    .filter(Boolean);
  if (!pools.length) return { pw: "", pool: 0 };
  const all = pools.join("");
  // guarantee at least one char from each selected set
  const chars = pools.map((p) => p[rand(p.length)]);
  while (chars.length < o.length) chars.push(all[rand(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return { pw: chars.slice(0, o.length).join(""), pool: all.length };
}

function makePassphrase(words: number, sep: string, cap: boolean, num: boolean) {
  const list = Array.from({ length: words }, () => {
    const w = WORDS[rand(WORDS.length)];
    return cap ? w[0].toUpperCase() + w.slice(1) : w;
  });
  if (num) list.push(String(rand(100)));
  return list.join(sep);
}

function strength(bits: number) {
  if (bits < 40) return { label: "Weak", color: "bg-rose-500", text: "text-rose-600 dark:text-rose-400", pct: 20 };
  if (bits < 60) return { label: "Fair", color: "bg-amber-500", text: "text-amber-600 dark:text-amber-400", pct: 45 };
  if (bits < 80) return { label: "Strong", color: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400", pct: 75 };
  return { label: "Very strong", color: "bg-emerald-600", text: "text-emerald-600 dark:text-emerald-400", pct: 100 };
}

function crackTime(bits: number) {
  const seconds = Math.pow(2, bits) / 2 / 1e10; // 10 billion guesses / second
  const units: [number, string][] = [[3.15e7 * 1e9, "billion years"], [3.15e7 * 1e6, "million years"], [3.15e7 * 1000, "thousand years"], [3.15e7, "years"], [86400, "days"], [3600, "hours"], [60, "minutes"], [1, "seconds"]];
  for (const [s, l] of units) if (seconds >= s) return `${Math.round(seconds / s).toLocaleString()} ${l}`;
  return "instantly";
}

export default function PasswordGenerator() {
  const [mode, setMode] = useState<"password" | "passphrase">("password");
  const [o, setO] = useState<Opts>({ length: 16, upper: true, lower: true, digits: true, symbols: true, noSimilar: false, noAmbiguous: false });
  const [words, setWords] = useState(5);
  const [sep, setSep] = useState("-");
  const [cap, setCap] = useState(true);
  const [addNum, setAddNum] = useState(true);
  const [count, setCount] = useState(1);
  const [list, setList] = useState<string[]>([]);
  const [bits, setBits] = useState(0);

  const generate = useCallback(() => {
    if (mode === "password") {
      const out = Array.from({ length: count }, () => makePassword(o));
      setList(out.map((x) => x.pw));
      setBits(out[0]?.pool ? o.length * Math.log2(out[0].pool) : 0);
    } else {
      setList(Array.from({ length: count }, () => makePassphrase(words, sep, cap, addNum)));
      setBits(words * Math.log2(WORDS.length) + (addNum ? Math.log2(100) : 0));
    }
  }, [mode, o, words, sep, cap, addNum, count]);

  useEffect(() => {
    generate();
  }, [generate]);

  const set = <K extends keyof Opts>(k: K) => (v: Opts[K]) =>
    setO((p) => {
      const next = { ...p, [k]: v };
      if (!next.upper && !next.lower && !next.digits && !next.symbols) return p; // keep at least one set
      return next;
    });

  const s = strength(bits);
  const main = list[0] ?? "";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <Panel>
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-950">
            <output className="min-w-0 flex-1 break-all px-3 py-2 font-mono text-lg font-semibold text-slate-900 dark:text-white sm:text-2xl" aria-live="polite">
              {main || "Select at least one character type"}
            </output>
            <button type="button" onClick={generate} className="btn-ghost h-11 w-11 shrink-0 p-0" aria-label="Generate new password">
              <RefreshCw className="h-5 w-5" />
            </button>
            <CopyButton text={main} className="btn-primary shrink-0" />
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm">
              <span className={`font-semibold ${s.text}`}>{s.label}</span>
              <span className="text-slate-500 dark:text-slate-400">{Math.round(bits)} bits · cracked in ~{crackTime(bits)}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div className={`h-full rounded-full transition-all duration-500 ${s.color}`} style={{ width: `${s.pct}%` }} />
            </div>
          </div>
        </Panel>

        {count > 1 && (
          <Panel
            title={`${list.length} ${mode === "password" ? "passwords" : "passphrases"}`}
            actions={
              <>
                <CopyButton text={list.join("\n")} label="Copy all" size="sm" />
                <button type="button" onClick={() => downloadText(list.join("\n"), "passwords.txt")} className="btn-secondary btn-sm">
                  <Download className="h-4 w-4" /> .txt
                </button>
              </>
            }
          >
            <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
              {list.map((p, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2">
                  <code className="min-w-0 break-all font-mono text-sm text-slate-800 dark:text-slate-200">{p}</code>
                  <CopyButton text={p} label="" size="sm" className="btn-ghost" />
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>

      <Panel title="Options">
        <div className="space-y-5">
          <Segmented ariaLabel="Mode" value={mode} onChange={setMode} className="w-full [&>button]:flex-1" options={[{ value: "password", label: "Password" }, { value: "passphrase", label: "Passphrase" }]} />
          {mode === "password" ? (
            <>
              <Slider label="Length" value={o.length} onChange={set("length")} min={4} max={128} />
              <div className="flex flex-wrap gap-2">
                {[8, 12, 16, 20, 32, 64].map((n) => (
                  <button key={n} type="button" onClick={() => set("length")(n)} className={`chip ${o.length === n ? "chip-active" : ""}`}>{n}</button>
                ))}
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <Toggle checked={o.upper} onChange={set("upper")} label="Uppercase (A–Z)" />
                <Toggle checked={o.lower} onChange={set("lower")} label="Lowercase (a–z)" />
                <Toggle checked={o.digits} onChange={set("digits")} label="Numbers (0–9)" />
                <Toggle checked={o.symbols} onChange={set("symbols")} label="Symbols (!@#$…)" />
                <Toggle checked={o.noSimilar} onChange={set("noSimilar")} label="Exclude look-alikes" description="i, l, 1, L, o, 0, O" />
                <Toggle checked={o.noAmbiguous} onChange={set("noAmbiguous")} label="Exclude ambiguous symbols" description="{ } [ ] ( ) / \ ' &quot; ` ~ , ; : . < >" />
              </div>
            </>
          ) : (
            <>
              <Slider label="Words" value={words} onChange={setWords} min={3} max={10} />
              <div>
                <label htmlFor="sep" className="label">Separator</label>
                <div className="flex flex-wrap gap-2" id="sep">
                  {["-", "_", ".", " ", "+", ""].map((x) => (
                    <button key={x || "none"} type="button" onClick={() => setSep(x)} className={`chip min-w-12 font-mono ${sep === x ? "chip-active" : ""}`}>
                      {x === " " ? "space" : x === "" ? "none" : x}
                    </button>
                  ))}
                </div>
              </div>
              <Toggle checked={cap} onChange={setCap} label="Capitalise words" />
              <Toggle checked={addNum} onChange={setAddNum} label="Add a number" />
            </>
          )}
          <Slider label="How many" value={count} onChange={setCount} min={1} max={50} />
          <button type="button" onClick={generate} className="btn-primary w-full">
            <RefreshCw className="h-4 w-4" /> Generate
          </button>
          <p className="hint">Generated with your browser&apos;s cryptographically secure random number generator. Nothing is sent or stored.</p>
        </div>
      </Panel>
    </div>
  );
}
