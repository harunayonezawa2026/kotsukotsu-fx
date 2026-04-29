"use client";

import { useState, useMemo } from "react";
import { PAIRS, pipValueJPY, pipSize, type CurrencyPair } from "@/lib/fx";

export default function PipCalc() {
  const [pair, setPair] = useState<CurrencyPair>("USDJPY");
  const [lot, setLot] = useState("1");
  const [usdJpy, setUsdJpy] = useState("150");

  const result = useMemo(() => {
    const l = Number(lot) || 0;
    const u = Number(usdJpy) || 150;
    return {
      pipValue: pipValueJPY(pair, l, u),
      pipSize: pipSize(pair),
      units: l * 10000,
    };
  }, [pair, lot, usdJpy]);

  const isJpyPair = pair.endsWith("JPY");

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="space-y-4 p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
        <h2 className="text-xl font-semibold">入力</h2>
        <Field label="通貨ペア">
          <select value={pair} onChange={(e) => setPair(e.target.value as CurrencyPair)} className={inputCls}>
            {PAIRS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="ロット数（万通貨）" hint="0.1 = 1000通貨, 1 = 1万通貨, 10 = 10万通貨">
          <input type="number" value={lot} onChange={(e) => setLot(e.target.value)} step="0.1" className={inputCls} />
        </Field>
        {!isJpyPair && (
          <Field label="USD/JPYレート" hint="円換算用の概算">
            <input type="number" value={usdJpy} onChange={(e) => setUsdJpy(e.target.value)} step="0.01" className={inputCls} />
          </Field>
        )}
      </section>

      <section className="space-y-4 p-5 rounded-lg border border-[var(--gold)] bg-[var(--surface-2)]">
        <h2 className="text-xl font-semibold text-[var(--gold)]">結果</h2>
        <Result label="1pipあたりの価値" value={`${result.pipValue.toFixed(2)} 円`} highlight />
        <Result label="10pips変動時" value={`${(result.pipValue * 10).toFixed(2)} 円`} />
        <Result label="50pips変動時" value={`${(result.pipValue * 50).toFixed(2)} 円`} />
        <Result label="100pips変動時" value={`${(result.pipValue * 100).toFixed(2)} 円`} />
        <Result label="1pipのサイズ" value={result.pipSize.toString()} />
        <Result label="通貨数" value={`${result.units.toLocaleString()} 通貨`} />
        <p className="text-xs text-[var(--muted)] pt-3 border-t border-[var(--border)]">
          ※ 円ペアは0.01が1pip、それ以外は0.0001が1pip。クロス・ストレートはUSD/JPY経由の概算です。
        </p>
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

function Result({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-sm text-[var(--muted)]">{label}</span>
      <span className={highlight ? "text-2xl font-bold text-[var(--gold-bright)]" : "text-base font-medium"}>{value}</span>
    </div>
  );
}
