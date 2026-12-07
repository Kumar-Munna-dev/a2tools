"use client";

import { useState } from "react";
import { Panel, Segmented, Stat } from "@/app/components/ui/tool-ui";
import { NumberField, num } from "../shared";

const CATS = [
  { max: 16, label: "Severe thinness", color: "text-sky-700 dark:text-sky-300", bar: "bg-sky-600" },
  { max: 18.5, label: "Underweight", color: "text-sky-600 dark:text-sky-400", bar: "bg-sky-400" },
  { max: 25, label: "Normal weight", color: "text-emerald-600 dark:text-emerald-400", bar: "bg-emerald-500" },
  { max: 30, label: "Overweight", color: "text-amber-600 dark:text-amber-400", bar: "bg-amber-500" },
  { max: 35, label: "Obese (Class I)", color: "text-orange-600 dark:text-orange-400", bar: "bg-orange-500" },
  { max: 40, label: "Obese (Class II)", color: "text-rose-600 dark:text-rose-400", bar: "bg-rose-500" },
  { max: Infinity, label: "Obese (Class III)", color: "text-rose-700 dark:text-rose-300", bar: "bg-rose-700" },
];

export default function BMICalculator() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [cm, setCm] = useState("170");
  const [kg, setKg] = useState("65");
  const [ft, setFt] = useState("5");
  const [inch, setInch] = useState("7");
  const [lb, setLb] = useState("143");

  const hM = unit === "metric" ? num(cm) / 100 : ((num(ft) || 0) * 12 + (num(inch) || 0)) * 0.0254;
  const wKg = unit === "metric" ? num(kg) : num(lb) * 0.45359237;
  const valid = hM > 0.5 && hM < 2.8 && wKg > 2 && wKg < 650;
  const bmi = valid ? wKg / (hM * hM) : NaN;
  const cat = valid ? CATS.find((c) => bmi < c.max)! : null;
  const minW = 18.5 * hM * hM;
  const maxW = 24.9 * hM * hM;
  const showW = (k: number) => (unit === "metric" ? `${k.toFixed(1)} kg` : `${(k / 0.45359237).toFixed(1)} lb`);
  const toHealthy = valid ? (wKg < minW ? minW - wKg : wKg > maxW ? wKg - maxW : 0) : 0;
  // Gauge from BMI 12 to 42
  const pos = valid ? Math.min(100, Math.max(0, ((bmi - 12) / 30) * 100)) : 0;

  const switchUnit = (u: "metric" | "imperial") => {
    if (u === unit) return;
    if (u === "imperial" && valid) {
      const totalIn = hM / 0.0254;
      setFt(String(Math.floor(totalIn / 12)));
      setInch(String(Math.round(totalIn % 12)));
      setLb(String(Math.round(wKg / 0.45359237)));
    } else if (u === "metric" && valid) {
      setCm(String(Math.round(hM * 100)));
      setKg(String(Math.round(wKg * 10) / 10));
    }
    setUnit(u);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Your measurements" actions={<Segmented ariaLabel="Units" value={unit} onChange={switchUnit} options={[{ value: "metric", label: "Metric" }, { value: "imperial", label: "Imperial" }]} />}>
        <div className="space-y-5">
          {unit === "metric" ? (
            <>
              <NumberField label="Height" value={cm} onChange={setCm} suffix="cm" min={50} max={280} />
              <NumberField label="Weight" value={kg} onChange={setKg} suffix="kg" min={2} max={650} />
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <NumberField label="Height (feet)" value={ft} onChange={setFt} suffix="ft" min={1} max={9} />
                <NumberField label="Height (inches)" value={inch} onChange={setInch} suffix="in" min={0} max={11.99} />
              </div>
              <NumberField label="Weight" value={lb} onChange={setLb} suffix="lb" min={5} max={1400} />
            </>
          )}
          <p className="hint">BMI is a screening measure for adults aged 20+. It is not a diagnosis — talk to a doctor for medical advice.</p>
        </div>
      </Panel>

      <div className="space-y-6">
        {valid && cat ? (
          <>
            <Panel>
              <div className="text-center">
                <p className="stat-label">Your BMI</p>
                <p className={`mt-1 text-5xl font-extrabold tabular-nums ${cat.color}`} aria-live="polite">{bmi.toFixed(1)}</p>
                <p className={`mt-1 text-lg font-semibold ${cat.color}`}>{cat.label}</p>
              </div>
              <div className="mt-6">
                <div className="relative">
                  <div className="flex h-3 overflow-hidden rounded-full">
                    <div className="bg-sky-400" style={{ width: `${(6.5 / 30) * 100}%` }} />
                    <div className="bg-emerald-500" style={{ width: `${(6.5 / 30) * 100}%` }} />
                    <div className="bg-amber-500" style={{ width: `${(5 / 30) * 100}%` }} />
                    <div className="bg-orange-500" style={{ width: `${(5 / 30) * 100}%` }} />
                    <div className="flex-1 bg-rose-600" />
                  </div>
                  <div className="absolute -top-1.5 h-6 w-1.5 -translate-x-1/2 rounded-full bg-slate-900 ring-2 ring-white transition-all duration-500 dark:bg-white dark:ring-slate-900" style={{ left: `${pos}%` }} />
                </div>
                <div className="mt-2 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>12</span><span>18.5</span><span>25</span><span>30</span><span>35</span><span>42</span>
                </div>
              </div>
            </Panel>
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="Healthy weight for your height" value={<span className="text-lg">{showW(minW)} – {showW(maxW)}</span>} />
              <Stat
                label={toHealthy === 0 ? "Status" : wKg < minW ? "To reach healthy range" : "To reach healthy range"}
                value={<span className="text-lg">{toHealthy === 0 ? "In healthy range ✓" : `${wKg < minW ? "Gain" : "Lose"} ${showW(toHealthy)}`}</span>}
              />
              <Stat label="BMI Prime" value={(bmi / 25).toFixed(2)} sub="BMI ÷ 25 (1.0 = upper healthy limit)" />
              <Stat label="Ponderal index" value={(wKg / Math.pow(hM, 3)).toFixed(1)} sub="kg/m³" />
            </div>
            <Panel title="BMI categories (WHO)">
              <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                {CATS.map((c, i) => (
                  <li key={c.label} className={`flex justify-between py-2 ${c === cat ? "font-bold" : ""}`}>
                    <span className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${c.bar}`} /> {c.label}</span>
                    <span className="tabular-nums text-slate-500 dark:text-slate-400">
                      {i === 0 ? `< ${c.max}` : c.max === Infinity ? `≥ ${CATS[i - 1].max}` : `${CATS[i - 1].max} – ${(c.max - 0.1).toFixed(1)}`}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          </>
        ) : (
          <Panel><p className="text-sm text-slate-500 dark:text-slate-400">Enter a realistic height and weight to see your BMI.</p></Panel>
        )}
      </div>
    </div>
  );
}
