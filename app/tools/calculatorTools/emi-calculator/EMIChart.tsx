"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

/** Loaded on demand (next/dynamic) so recharts doesn't slow down the first paint. */
export default function EMIChart({ data, money }: { data: { name: string; value: number }[]; money: (v: number) => string }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
          <Cell fill="#6366f1" />
          <Cell fill="#f59e0b" />
        </Pie>
        <Tooltip formatter={(v) => money(Number(v))} />
      </PieChart>
    </ResponsiveContainer>
  );
}
