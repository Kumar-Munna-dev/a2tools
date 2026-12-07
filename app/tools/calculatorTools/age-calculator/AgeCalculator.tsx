"use client";

import { useEffect, useMemo, useState } from "react";
import { Cake, CalendarHeart } from "lucide-react";
import { Panel, Stat } from "@/app/components/ui/tool-ui";

const DAY = 86400000;
const pad = (n: number) => String(n).padStart(2, "0");
const toInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Parse "yyyy-mm-dd" as a LOCAL date (new Date("yyyy-mm-dd") is UTC and can be off by a day). */
const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  if (!y || !m || !d) return null;
  const dt = new Date(y, m - 1, d);
  return isNaN(dt.getTime()) ? null : dt;
};
const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

const ZODIAC: [string, number, number][] = [
  ["Capricorn ♑", 1, 19], ["Aquarius ♒", 2, 18], ["Pisces ♓", 3, 20], ["Aries ♈", 4, 19], ["Taurus ♉", 5, 20], ["Gemini ♊", 6, 20],
  ["Cancer ♋", 7, 22], ["Leo ♌", 8, 22], ["Virgo ♍", 9, 22], ["Libra ♎", 10, 22], ["Scorpio ♏", 11, 21], ["Sagittarius ♐", 12, 21], ["Capricorn ♑", 12, 31],
];
const zodiac = (d: Date) => {
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return ZODIAC.find(([, zm, zd]) => m < zm || (m === zm && day <= zd))![0];
};
const CHINESE = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];

function diff(from: Date, to: Date) {
  let y = to.getFullYear() - from.getFullYear();
  let m = to.getMonth() - from.getMonth();
  let d = to.getDate() - from.getDate();
  if (d < 0) {
    m--;
    d += daysInMonth(to.getFullYear(), to.getMonth() - 1);
  }
  if (m < 0) {
    y--;
    m += 12;
  }
  return { y, m, d };
}

export default function AgeCalculator() {
  const [dob, setDob] = useState("");
  const [on, setOn] = useState("");

  useEffect(() => setOn(toInput(new Date())), []);

  const r = useMemo(() => {
    const b = parse(dob);
    const t = parse(on);
    if (!b || !t) return null;
    if (b > t) return { error: "The date of birth must be before the ‘age on’ date." as const };
    const { y, m, d } = diff(b, t);
    const totalDays = Math.round((t.getTime() - b.getTime()) / DAY);
    let next = new Date(t.getFullYear(), b.getMonth(), b.getDate());
    if (next.getMonth() !== b.getMonth()) next = new Date(t.getFullYear(), 2, 1); // Feb 29 → Mar 1
    if (next < t) next = new Date(t.getFullYear() + 1, b.getMonth(), b.getDate());
    const toNext = Math.round((next.getTime() - t.getTime()) / DAY);
    const nd = diff(t, next);
    return {
      y, m, d, totalDays,
      totalMonths: y * 12 + m,
      totalWeeks: Math.floor(totalDays / 7),
      totalHours: totalDays * 24,
      totalMinutes: totalDays * 1440,
      bornOn: b.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
      next, toNext, nd,
      nextAge: next.getFullYear() - b.getFullYear(),
      nextDay: next.toLocaleDateString(undefined, { weekday: "long" }),
      zodiac: zodiac(b),
      chinese: CHINESE[(((b.getFullYear() - 4) % 12) + 12) % 12],
      isBirthday: toNext === 0,
    };
  }, [dob, on]);

  // "today" is only known in the browser; pages are pre-rendered at build time
  const [today, setToday] = useState("");
  useEffect(() => setToday(toInput(new Date())), []);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <Panel title="Dates">
        <div className="space-y-5">
          <div>
            <label htmlFor="dob" className="label">Date of birth</label>
            <input id="dob" type="date" value={dob} max={today || undefined} onChange={(e) => setDob(e.target.value)} className="input text-base" />
          </div>
          <div>
            <label htmlFor="on" className="label">Age on</label>
            <input id="on" type="date" value={on} onChange={(e) => setOn(e.target.value)} className="input text-base" />
            <div className="mt-2 flex gap-2">
              <button type="button" className="chip" onClick={() => setOn(today)}>Today</button>
              <button type="button" className="chip" onClick={() => setOn(`${new Date().getFullYear()}-12-31`)}>End of this year</button>
            </div>
          </div>
        </div>
      </Panel>

      <div className="space-y-6">
        {!r && (
          <Panel>
            <div className="flex flex-col items-center py-10 text-center">
              <Cake className="h-12 w-12 text-brand-400" aria-hidden="true" />
              <p className="mt-3 text-slate-600 dark:text-slate-400">Enter your date of birth to see your exact age.</p>
            </div>
          </Panel>
        )}
        {r && "error" in r && (
          <Panel><p className="text-sm text-rose-600 dark:text-rose-400">{r.error}</p></Panel>
        )}
        {r && !("error" in r) && (
          <>
            <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 p-6 text-white shadow-xl shadow-brand-600/20">
              <p className="text-sm font-medium text-brand-100">Your age</p>
              <p className="mt-1 text-3xl font-extrabold sm:text-4xl">
                {r.y} <span className="text-lg font-semibold text-brand-100">years</span> {r.m}{" "}
                <span className="text-lg font-semibold text-brand-100">months</span> {r.d}{" "}
                <span className="text-lg font-semibold text-brand-100">days</span>
              </p>
              <p className="mt-2 text-sm text-brand-100">Born on a {r.bornOn}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat label="Total months" value={r.totalMonths.toLocaleString()} />
              <Stat label="Total weeks" value={r.totalWeeks.toLocaleString()} />
              <Stat label="Total days" value={r.totalDays.toLocaleString()} />
              <Stat label="Total hours" value={r.totalHours.toLocaleString()} />
              <Stat label="Total minutes" value={r.totalMinutes.toLocaleString()} />
              <Stat label="Zodiac / Chinese" value={<span className="text-lg">{r.zodiac}</span>} sub={`Year of the ${r.chinese}`} />
            </div>
            <Panel>
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pink-100 text-pink-600 dark:bg-pink-500/15 dark:text-pink-300">
                  <CalendarHeart className="h-6 w-6" aria-hidden="true" />
                </span>
                {r.isBirthday ? (
                  <p className="text-lg font-bold text-slate-900 dark:text-white">🎉 Happy birthday! You turn {r.nextAge} today.</p>
                ) : (
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Next birthday in {r.nd.m ? `${r.nd.m} months ` : ""}{r.nd.d} days ({r.toNext} days)
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      You&apos;ll turn {r.nextAge} on a {r.nextDay}, {r.next.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}.
                    </p>
                  </div>
                )}
              </div>
            </Panel>
          </>
        )}
      </div>
    </div>
  );
}
