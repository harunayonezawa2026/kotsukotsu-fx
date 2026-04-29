"use client";

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";

type Props = {
  monthly: { month: string; pnl: number }[];
  equity: { date: string; balance: number }[];
};

export default function DashboardCharts({ monthly, equity }: Props) {
  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <section className="p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
        <h2 className="text-lg font-semibold mb-4">月次損益</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly}>
              <CartesianGrid stroke="#2a3f5f" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#8a9bb0" tick={{ fontSize: 11 }} />
              <YAxis stroke="#8a9bb0" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`} />
              <Tooltip
                contentStyle={{ background: "#112340", border: "1px solid #d4a857", borderRadius: 6 }}
                formatter={(v: number) => [`${Math.round(v).toLocaleString()} 円`, "損益"]}
              />
              <Bar dataKey="pnl">
                {monthly.map((m, i) => (
                  <Cell key={i} fill={m.pnl >= 0 ? "#4ade80" : "#f87171"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
        <h2 className="text-lg font-semibold mb-4">エクイティカーブ（累積損益）</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={equity}>
              <CartesianGrid stroke="#2a3f5f" strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke="#8a9bb0" tick={{ fontSize: 11 }} />
              <YAxis stroke="#8a9bb0" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`} />
              <Tooltip
                contentStyle={{ background: "#112340", border: "1px solid #d4a857", borderRadius: 6 }}
                formatter={(v: number) => [`${Math.round(v).toLocaleString()} 円`, "累積"]}
              />
              <Line type="monotone" dataKey="balance" stroke="#d4a857" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
