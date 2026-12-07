"use client";

import { useMemo, useState } from "react";
import { Eye, EyeOff, Check, X, ShieldAlert } from "lucide-react";
import { Panel, Stat } from "@/app/components/ui/tool-ui";

const COMMON = new Set(
  "123456 password 123456789 12345678 12345 qwerty 1234567 111111 123123 abc123 password1 1234 iloveyou 000000 qwerty123 1q2w3e4r admin letmein welcome monkey dragon sunshine princess football baseball master shadow superman 654321 michael 123321 qwertyuiop passw0rd trustno1 zaq12wsx starwars login hello freedom whatever india@123 india123 pass@123 password@123 admin@123 asdfgh asdfghjkl 987654321".split(" ")
);

function analyse(pw: string) {
  const checks = [
    { ok: pw.length >= 12, label: "At least 12 characters" },
    { ok: /[a-z]/.test(pw), label: "Lowercase letter" },
    { ok: /[A-Z]/.test(pw), label: "Uppercase letter" },
    { ok: /\d/.test(pw), label: "Number" },
    { ok: /[^A-Za-z0-9]/.test(pw), label: "Symbol" },
    { ok: !/(.)\1{2,}/.test(pw), label: "No character repeated 3+ times" },
    { ok: !/(?:abc|bcd|cde|def|efg|123|234|345|456|567|678|789|890|qwe|wer|ert|asd|sdf|zxc)/i.test(pw), label: "No obvious sequences (abc, 123, qwe)" },
    { ok: !COMMON.has(pw.toLowerCase()), label: "Not a commonly used password" },
  ];
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
  if (/[^\x00-\x7F]/.test(pw)) pool += 100;
  let bits = pw.length * Math.log2(pool || 1);
  const penalties = checks.slice(5).filter((c) => !c.ok).length;
  bits = Math.max(0, bits - penalties * 12);
  if (COMMON.has(pw.toLowerCase())) bits = Math.min(bits, 5);
  const score = bits < 28 ? 0 : bits < 36 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  return { checks, bits, score, pool };
}

const LEVELS = [
  { label: "Very weak", color: "bg-rose-600", text: "text-rose-600 dark:text-rose-400" },
  { label: "Weak", color: "bg-orange-500", text: "text-orange-600 dark:text-orange-400" },
  { label: "Fair", color: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
  { label: "Strong", color: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400" },
  { label: "Very strong", color: "bg-emerald-600", text: "text-emerald-600 dark:text-emerald-400" },
];

function crack(bits: number, perSec: number) {
  const s = Math.pow(2, bits) / 2 / perSec;
  const u: [number, string][] = [[3.15e16, "billion years"], [3.15e13, "million years"], [3.15e10, "thousand years"], [3.15e7, "years"], [2.6e6, "months"], [86400, "days"], [3600, "hours"], [60, "minutes"], [1, "seconds"]];
  for (const [d, l] of u) if (s >= d) return `${Math.round(s / d).toLocaleString()} ${l}`;
  return "instantly";
}

export default function PasswordStrengthChecker() {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const r = useMemo(() => analyse(pw), [pw]);
  const lvl = LEVELS[r.score];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <Panel title="Test a password">
          <label htmlFor="pw" className="sr-only">Password</label>
          <div className="relative">
            <input
              id="pw"
              type={show ? "text" : "password"}
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              placeholder="Type a password…"
              className="input pr-12 font-mono text-lg"
            />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {pw && (
            <div className="mt-4">
              <div className="flex justify-between text-sm">
                <span className={`font-bold ${lvl.text}`}>{lvl.label}</span>
                <span className="text-slate-500 dark:text-slate-400">{pw.length} characters</span>
              </div>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {LEVELS.map((_, i) => (
                  <div key={i} className={`h-2 rounded-full transition-colors ${i <= r.score ? lvl.color : "bg-slate-200 dark:bg-slate-800"}`} />
                ))}
              </div>
            </div>
          )}
          <p className="hint mt-4 flex items-start gap-1.5">
            <ShieldAlert className="h-4 w-4 shrink-0" /> Checked locally in your browser — your password is never sent anywhere.
          </p>
        </Panel>
        {pw && (
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Entropy" value={`${Math.round(r.bits)} bits`} />
            <Stat label="Online attack" value={<span className="text-base">{crack(r.bits, 1000)}</span>} sub="1,000 guesses/s" />
            <Stat label="Offline GPU attack" value={<span className="text-base">{crack(r.bits, 1e10)}</span>} sub="10 billion guesses/s" />
          </div>
        )}
      </div>

      <Panel title="Checklist">
        <ul className="space-y-2.5">
          {r.checks.map((c) => (
            <li key={c.label} className="flex items-center gap-3 text-sm">
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${!pw ? "bg-slate-100 text-slate-400 dark:bg-slate-800" : c.ok ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" : "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"}`}>
                {pw && !c.ok ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
              </span>
              <span className={pw && !c.ok ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400"}>{c.label}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 rounded-xl bg-brand-50 p-4 text-sm text-brand-800 dark:bg-brand-500/10 dark:text-brand-200">
          <p className="font-semibold">Tips for a strong password</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Use 16+ characters or a 5-word passphrase.</li>
            <li>Never reuse passwords across sites — use a password manager.</li>
            <li>Turn on two-factor authentication wherever possible.</li>
          </ul>
        </div>
      </Panel>
    </div>
  );
}
