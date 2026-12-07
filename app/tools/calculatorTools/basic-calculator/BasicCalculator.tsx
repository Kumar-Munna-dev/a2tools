"use client";

import { useCallback, useEffect, useState } from "react";
import { Delete, History, Trash2 } from "lucide-react";
import { evaluateMath } from "@/app/utils/calculators";
import { Panel } from "@/app/components/ui/tool-ui";

type Entry = { expr: string; result: string };
const OPS = "+−×÷";
const toMath = (s: string) => s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

export default function BasicCalculator() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<Entry[]>([]);
  const [memory, setMemory] = useState(0);

  const preview = expr && !result ? evaluateMath(toMath(expr.replace(/[+−×÷.]$/, ""))) : "";

  const press = useCallback(
    (k: string) => {
      setExpr((prev) => {
        let cur = prev;
        if (result !== null) {
          // continue from the last result when an operator is pressed, otherwise start fresh
          cur = OPS.includes(k) || k === "%" ? result : "";
          setResult(null);
        }
        const last = cur.slice(-1);
        if (OPS.includes(k)) {
          if (!cur) return k === "−" ? "−" : "";
          if (OPS.includes(last)) return cur.slice(0, -1) + k;
          return cur + k;
        }
        if (k === ".") {
          const seg = cur.split(/[+−×÷]/).pop() ?? "";
          if (seg.includes(".")) return cur;
          return cur + (seg === "" ? "0." : ".");
        }
        if (k === "%") return /\d$/.test(cur) ? cur + "%" : cur;
        if (cur === "0") return k;
        return cur + k;
      });
    },
    [result]
  );

  const equals = useCallback(() => {
    if (!expr) return;
    const clean = expr.replace(/[+−×÷.]$/, "");
    const r = evaluateMath(toMath(clean));
    if (!r || r.startsWith("Error")) {
      setResult("Error");
      return;
    }
    setHistory((h) => [{ expr: clean, result: r }, ...h].slice(0, 30));
    setResult(r);
    setExpr(clean);
  }, [expr]);

  const back = useCallback(() => {
    if (result !== null) {
      setResult(null);
      return;
    }
    setExpr((p) => p.slice(0, -1));
  }, [result]);

  const clear = useCallback(() => {
    setExpr("");
    setResult(null);
  }, []);

  const toggleSign = () => {
    const base = result ?? expr;
    const m = base.match(/^(.*?)(−?)(\d+\.?\d*%?)$/);
    if (!m) return;
    setResult(null);
    setExpr(m[1] + (m[2] ? "" : "−") + m[3]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA") return;
      const map: Record<string, string> = { "*": "×", "/": "÷", "-": "−", "+": "+", x: "×" };
      if (/^[0-9.%]$/.test(e.key)) press(e.key);
      else if (map[e.key]) {
        e.preventDefault();
        press(map[e.key]);
      } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        equals();
      } else if (e.key === "Backspace") back();
      else if (e.key === "Escape" || e.key.toLowerCase() === "c") clear();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, equals, back, clear]);

  const current = Number(result && result !== "Error" ? result : preview && !preview.startsWith("Error") ? preview : NaN);

  const keys: { k: string; label?: React.ReactNode; cls?: string; on?: () => void; aria?: string }[] = [
    { k: "C", on: clear, cls: "text-rose-600 dark:text-rose-400" },
    { k: "±", on: toggleSign },
    { k: "%", on: () => press("%") },
    { k: "÷", cls: "op" },
    { k: "7" }, { k: "8" }, { k: "9" }, { k: "×", cls: "op" },
    { k: "4" }, { k: "5" }, { k: "6" }, { k: "−", cls: "op" },
    { k: "1" }, { k: "2" }, { k: "3" }, { k: "+", cls: "op" },
    { k: "back", label: <Delete className="mx-auto h-5 w-5" />, on: back, aria: "Backspace" },
    { k: "0" }, { k: "." },
    { k: "=", on: equals, cls: "eq" },
  ];

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[minmax(0,1fr)_280px]">
      <div className="card overflow-hidden p-4 sm:p-6">
        <div className="mb-4 rounded-2xl bg-slate-900 px-5 py-5 text-right dark:bg-slate-950" aria-live="polite">
          <div className="min-h-6 truncate font-mono text-sm text-slate-400">{result !== null ? `${expr} =` : preview && !preview.startsWith("Error") && /[+−×÷%]/.test(expr) ? `= ${preview}` : " "}</div>
          <div className="mt-1 truncate font-mono text-4xl font-semibold tabular-nums text-white sm:text-5xl">{result ?? (expr || "0")}</div>
          <div className="mt-2 flex justify-between text-[11px] text-slate-500">
            <span>{memory ? `M = ${memory}` : ""}</span>
            <span>Keyboard supported</span>
          </div>
        </div>
        <div className="mb-3 grid grid-cols-4 gap-2">
          {[
            ["MC", () => setMemory(0)],
            ["MR", () => memory && (setResult(null), setExpr((p) => (p && !OPS.includes(p.slice(-1)) ? p : p + String(memory))))],
            ["M+", () => Number.isFinite(current) && setMemory((m) => +(m + current).toPrecision(14))],
            ["M−", () => Number.isFinite(current) && setMemory((m) => +(m - current).toPrecision(14))],
          ].map(([l, fn]) => (
            <button key={l as string} type="button" onClick={fn as () => void} className="btn-ghost btn-sm rounded-lg font-mono">{l as string}</button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {keys.map(({ k, label, cls, on, aria }) => (
            <button
              key={k}
              type="button"
              aria-label={aria ?? k}
              onClick={on ?? (() => press(k))}
              className={`h-14 rounded-2xl text-xl font-semibold transition active:scale-95 sm:h-16 ${
                cls === "op"
                  ? "bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
                  : cls === "eq"
                    ? "bg-brand-600 text-white shadow-lg shadow-brand-600/25 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400"
                    : `bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 ${cls ?? ""}`
              }`}
            >
              {label ?? k}
            </button>
          ))}
        </div>
      </div>

      <Panel
        title={<span className="flex items-center gap-2"><History className="h-4 w-4" /> History</span>}
        actions={history.length > 0 && <button type="button" onClick={() => setHistory([])} className="btn-ghost btn-sm" aria-label="Clear history"><Trash2 className="h-4 w-4" /></button>}
      >
        {history.length ? (
          <ul className="max-h-[420px] space-y-1 overflow-y-auto">
            {history.map((h, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => {
                    setExpr(h.result);
                    setResult(null);
                  }}
                  className="w-full rounded-lg px-3 py-2 text-right hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Use this result"
                >
                  <span className="block truncate font-mono text-xs text-slate-500 dark:text-slate-400">{h.expr} =</span>
                  <span className="block truncate font-mono text-lg font-semibold text-slate-900 dark:text-white">{h.result}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">Your calculations will appear here. Click one to reuse the result.</p>
        )}
      </Panel>
    </div>
  );
}
