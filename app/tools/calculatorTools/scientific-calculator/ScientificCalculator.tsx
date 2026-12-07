"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// mathjs is big (~650 KB), so it loads in the background after the page is shown.
type MathJs = typeof import("mathjs");
let M: MathJs | null = null;
let loading: Promise<MathJs> | null = null;
const loadMath = () => (loading ??= import("mathjs").then((m) => (M = m)));
import { History, Trash2 } from "lucide-react";
import { Panel, Segmented } from "@/app/components/ui/tool-ui";

type Angle = "deg" | "rad";
const D = Math.PI / 180;

function degScope(angle: Angle) {
  if (angle === "rad") return {};
  return {
    sin: (x: number) => Math.sin(x * D),
    cos: (x: number) => Math.cos(x * D),
    tan: (x: number) => (Math.abs(((x % 180) + 180) % 180 - 90) < 1e-12 ? Infinity : Math.tan(x * D)),
    asin: (x: number) => Math.asin(x) / D,
    acos: (x: number) => Math.acos(x) / D,
    atan: (x: number) => Math.atan(x) / D,
  };
}

function calc(input: string, angle: Angle, ans: string) {
  if (!input.trim() || !M) return "";
  try {
    let s = input
      .replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "pi").replace(/√\(/g, "sqrt(")
      // "log" = base 10, "ln" = natural log (mathjs calls it log)
      .replace(/\bln\(/g, "LNX(").replace(/\blog\(/g, "log10(").replace(/LNX\(/g, "log(")
      .replace(/Ans/g, ans ? `(${ans})` : "0");
    // auto-close open brackets
    const open = (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length;
    if (open > 0) s += ")".repeat(open);
    const r = M.evaluate(s, degScope(angle));
    if (typeof r !== "number" || !Number.isFinite(r)) return typeof r === "number" ? (Number.isNaN(r) ? "Error" : "∞") : "Error";
    const cleaned = Math.abs(r) < 1e-13 ? 0 : r;
    return M.format(cleaned, { precision: 12, lowerExp: -9, upperExp: 15 });
  } catch {
    return "Error";
  }
}

export default function ScientificCalculator() {
  const [expr, setExpr] = useState("");
  const [angle, setAngle] = useState<Angle>("deg");
  const [ans, setAns] = useState("");
  const [done, setDone] = useState(false);
  const [shift, setShift] = useState(false);
  const [history, setHistory] = useState<{ e: string; r: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(!!M);

  useEffect(() => {
    let alive = true;
    loadMath().then(() => alive && setReady(true)).catch(() => {});
    return () => { alive = false; };
  }, []);

  // ln( must not be turned into log10(; handle by marking first
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const live = useMemo(() => calc(expr, angle, ans).replace(/^Error$/, ""), [expr, angle, ans, ready]);

  const insert = useCallback(
    (t: string) => {
      setExpr((p) => {
        const startFresh = done && !/^[+\-−×÷^!%)]/.test(t);
        return (startFresh ? "" : done ? ans : p) + t;
      });
      setDone(false);
      setShift(false);
      inputRef.current?.focus();
    },
    [done, ans]
  );

  const equals = useCallback(() => {
    if (!M) {
      loadMath().then(() => setReady(true));
      return;
    }
    const r = calc(expr, angle, ans);
    if (!expr || !r) return;
    if (r !== "Error") {
      setHistory((h) => [{ e: expr, r }, ...h].slice(0, 40));
      setAns(r);
    }
    setDone(true);
  }, [expr, angle, ans]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== inputRef.current) return;
      if (e.key === "Enter") {
        e.preventDefault();
        equals();
      } else if (e.key === "Escape") {
        setExpr("");
        setDone(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [equals]);

  const fn = (a: string, b: string, labelA: React.ReactNode, labelB: React.ReactNode) =>
    shift ? { t: b, l: labelB } : { t: a, l: labelA };

  const rows: { t: string; l: React.ReactNode; kind?: "fn" | "num" | "op" | "eq" | "act"; on?: () => void }[][] = [
    [
      { t: "shift", l: "2nd", kind: "act", on: () => setShift((s) => !s) },
      { ...fn("sin(", "asin(", "sin", <>sin⁻¹</>), kind: "fn" },
      { ...fn("cos(", "acos(", "cos", <>cos⁻¹</>), kind: "fn" },
      { ...fn("tan(", "atan(", "tan", <>tan⁻¹</>), kind: "fn" },
      { t: "pi", l: "π", kind: "fn" },
      { t: "e", l: "e", kind: "fn" },
    ],
    [
      { ...fn("^2", "^3", <>x²</>, <>x³</>), kind: "fn" },
      { ...fn("^", "^(1/", <>xʸ</>, <>ʸ√x</>), kind: "fn" },
      { ...fn("sqrt(", "cbrt(", "√", "∛"), kind: "fn" },
      { ...fn("log(", "10^", "log", <>10ˣ</>), kind: "fn" },
      { ...fn("ln(", "e^", "ln", <>eˣ</>), kind: "fn" },
      { t: "!", l: "n!", kind: "fn" },
    ],
    [
      { t: "(", l: "(", kind: "fn" }, { t: ")", l: ")", kind: "fn" }, { t: "%", l: "%", kind: "fn" },
      { t: "abs(", l: "|x|", kind: "fn" }, { t: "1/", l: "1/x", kind: "fn" },
      { t: "C", l: "AC", kind: "act", on: () => { setExpr(""); setDone(false); } },
    ],
    [{ t: "7", l: "7" }, { t: "8", l: "8" }, { t: "9", l: "9" }, { t: "÷", l: "÷", kind: "op" }, { t: "DEL", l: "⌫", kind: "act", on: () => { setDone(false); setExpr((p) => p.slice(0, -1)); } }, { t: "Ans", l: "Ans", kind: "fn" }],
    [{ t: "4", l: "4" }, { t: "5", l: "5" }, { t: "6", l: "6" }, { t: "×", l: "×", kind: "op" }, { t: "E", l: "EXP", kind: "fn" }, { t: "mod", l: "mod", kind: "fn" }],
    [{ t: "1", l: "1" }, { t: "2", l: "2" }, { t: "3", l: "3" }, { t: "−", l: "−", kind: "op" }, { t: "=", l: "=", kind: "eq", on: equals }],
    [{ t: "0", l: "0" }, { t: ".", l: "." }, { t: "neg", l: "(−)", on: () => insert("(-") }, { t: "+", l: "+", kind: "op" }],
  ];

  const result = done ? calc(expr, angle, ans) : "";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="card p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Segmented ariaLabel="Angle unit" value={angle} onChange={setAngle} options={[{ value: "deg", label: "DEG" }, { value: "rad", label: "RAD" }]} />
          {shift && <span className="badge">2nd functions</span>}
        </div>
        <div className="mb-4 rounded-2xl bg-slate-900 p-4 dark:bg-slate-950">
          <label htmlFor="sci-expr" className="sr-only">Expression</label>
          <input
            id="sci-expr"
            ref={inputRef}
            value={expr}
            onChange={(e) => { setExpr(e.target.value); setDone(false); }}
            placeholder="0"
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent text-right font-mono text-xl text-slate-200 outline-none placeholder:text-slate-600"
          />
          <p className="mt-2 min-h-10 truncate text-right font-mono text-3xl font-semibold tabular-nums text-white sm:text-4xl" aria-live="polite">
            {done ? result : live ? <span className="text-slate-500">{live}</span> : " "}
          </p>
        </div>
        <div className="space-y-2">
          {rows.map((row, i) => (
            <div key={i} className="grid grid-cols-6 gap-2">
              {row.map((b) => (
                <button
                  key={b.t}
                  type="button"
                  onClick={b.on ?? (() => insert(b.t === "E" ? "*10^" : b.t === "mod" ? " mod " : b.t))}
                  className={`h-11 rounded-xl text-sm font-semibold transition active:scale-95 sm:h-12 sm:text-base ${
                    b.t === "=" ? "col-span-2 " : b.t === "+" ? "col-span-3 " : ""
                  }${
                    b.kind === "eq"
                      ? "bg-brand-600 text-white shadow-lg shadow-brand-600/25 hover:bg-brand-700 dark:bg-brand-500"
                      : b.kind === "op"
                        ? "bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300"
                        : b.kind === "fn"
                          ? "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-700"
                          : b.kind === "act"
                            ? `${b.t === "shift" && shift ? "bg-amber-500 text-white" : "bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600"}`
                            : "bg-white text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-white dark:ring-slate-700 dark:hover:bg-slate-800"
                  }`}
                >
                  {b.l}
                </button>
              ))}
            </div>
          ))}
        </div>
        <p className="hint mt-4">Tip: type directly in the display — e.g. <code>sin(30)+log(100)</code>, then press Enter.</p>
      </div>

      <Panel
        title={<span className="flex items-center gap-2"><History className="h-4 w-4" /> History</span>}
        actions={history.length > 0 && <button type="button" onClick={() => setHistory([])} className="btn-ghost btn-sm" aria-label="Clear history"><Trash2 className="h-4 w-4" /></button>}
      >
        {history.length ? (
          <ul className="max-h-[520px] space-y-1 overflow-y-auto">
            {history.map((h, i) => (
              <li key={i}>
                <button type="button" onClick={() => { setExpr(h.e); setDone(false); }} className="w-full rounded-lg px-3 py-2 text-right hover:bg-slate-100 dark:hover:bg-slate-800">
                  <span className="block truncate font-mono text-xs text-slate-500 dark:text-slate-400">{h.e} =</span>
                  <span className="block truncate font-mono text-lg font-semibold text-slate-900 dark:text-white">{h.r}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">Results you calculate are listed here. Click one to edit it again.</p>
        )}
      </Panel>
    </div>
  );
}
