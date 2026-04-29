"use client";

import { useState, useMemo } from "react";
import { compound } from "@/lib/fx";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function CompoundCalc() {
  const [initial, setInitial] = useState("1000000");
  const [monthly, setMonthly] = useState("3");
  const [months, setMonths] = useState("36");

  const result = useMemo(() => {
    return compound({
      initial: Number(initial) || 0,
      monthlyPct: Number(monthly) || 0,
      months: Math.min(Math.max(Number(months) || 0, 1), 240),
    });
  }, [initial, monthly, months]);

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <section className="space-y-4 p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          <h2 className="text-xl font-semibold">入力</h2>
          <Field label="初期残高（円）">
            <input type="number" value={initial} onChange={(e) => setInitial(e.target.value)} className={inputCls} />
          </Field>
          <Field label="月利（%）" hint="無理のない目標として 1〜3%/月 が現実的">
            <input type="number" value={monthly} onChange={(e) => setMonthly(e.target.value)} step="0.1" className={inputCls} />
          </Field>
          <Field label="期間（ヶ月）">
            <input type="number" value={months} onChange={(e) => setMonths(e.target.value)} min="1" max="240" className={inputCls} />
          </Field>
        </section>

        <section className="space-y-4 p-5 rounded-lg border border-[var(--gold)] bg-[var(--surface-2)]">
          <h2 className="text-xl font-semibold text-[var(--gold)]">結果</h2>
          <Result label="最終残高" value={`${Math.round(result.final).toLocaleString()} 円`} highlight />
          <Result label="累計利益" value={`+${Math.round(result.profit).toLocaleString()} 円`} color="var(--success)" />
          <Result label="増加倍率" value={`${(result.final / Number(initial || 1)).toFixed(2)} 倍`} />
          <p className="text-xs text-[var(--muted)] pt-3 border-t border-[var(--border)]">
            ※ 税引前。実際は利益に対して所得税・住民税がかかります。
          </p>
        </section>
      </div>

      <section className="p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
        <h3 className="text-lg font-semibold mb-4">残高推移</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={result.series}>
              <CartesianGrid stroke="#2a3f5f" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#8a9bb0" tick={{ fontSize: 12 }} />
              <YAxis stroke="#8a9bb0" tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`} />
              <Tooltip
                contentStyle={{ background: "#112340", border: "1px solid #d4a857", borderRadius: 6 }}
                formatter={(v: number) => [`${Math.round(v).toLocaleString()} 円`, "残高"]}
                labelFormatter={(l) => `${l}ヶ月後`}
              />
              <Line type="monotone" dataKey="balance" stroke="#d4a857" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

const inputCls = "w-full px-3 py-2 rounded-md bg-[var(--background)] border border-[var(--border)] focus:border-[var(--gold)] outline-none";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-sm mb-1">{label}</div>
      {hint && <div className="text-xs text-[var(--muted)] mb-1">{hint}</div>}
      {children}
    </label>
  );
}

function Result({ label, value, highlight, color }: { label: string; value: string; highlight?: boolean; color?: string }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-sm text-[var(--muted)]">{label}</span>
      <span
        className={highlight ? "text-2xl font-bold" : "text-base font-medium"}
        style={{ color: color || (highlight ? "var(--gold-bright)" : undefined) }}
      >
        {value}
      </span>
    </div>
  );
}
