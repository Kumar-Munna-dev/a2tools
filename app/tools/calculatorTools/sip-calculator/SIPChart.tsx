"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Row = { year: number; value: number; invested: number };

/** Loaded on demand (next/dynamic) so recharts doesn't slow down the first paint. */
export default function SIPChart({ rows, money, axis }: { rows: Row[]; money: (v: number) => string; axis: (v: number) => string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={rows} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="sipV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6366f1" stopOpacity={0.45} /><stop offset="1" stopColor="#6366f1" stopOpacity={0.02} /></linearGradient>
          <linearGradient id="sipI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10b981" stopOpacity={0.4} /><stop offset="1" stopColor="#10b981" stopOpacity={0.02} /></linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
        <XAxis dataKey="year" tick={{ fontSize: 12 }} stroke="#94a3b8" tickFormatter={(v) => `Y${v}`} />
        <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" width={64} tickFormatter={(v) => axis(Number(v))} />
        <Tooltip formatter={(v) => money(Number(v))} labelFormatter={(l) => `Year ${l}`} contentStyle={{ borderRadius: 12 }} />
        <Area type="monotone" dataKey="value" name="Estimated value" stroke="#6366f1" strokeWidth={2} fill="url(#sipV)" />
        <Area type="monotone" dataKey="invested" name="Invested" stroke="#10b981" strokeWidth={2} fill="url(#sipI)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
