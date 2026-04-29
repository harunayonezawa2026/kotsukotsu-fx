"use client";

import { useState, useMemo } from "react";
import { PAIRS, calcLot, type CurrencyPair } from "@/lib/fx";

export default function LotCalc() {
  const [balance, setBalance] = useState<string>("1000000");
  const [risk, setRisk] = useState<string>("1");
  const [stopPips, setStopPips] = useState<string>("20");
  const [pair, setPair] = useState<CurrencyPair>("USDJPY");
  const [usdJpy, setUsdJpy] = useState<string>("150");

  const result = useMemo(() => {
    const b = Number(balance) || 0;
    const r = Number(risk) || 0;
    const s = Number(stopPips) || 0;
    const u = Number(usdJpy) || 150;
    return calcLot({ balanceJPY: b, riskPercent: r, stopPips: s, pair, usdJpy: u });
  }, [balance, risk, stopPips, pair, usdJpy]);

  const isJpyPair = pair.endsWith("JPY");

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="space-y-4 p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
        <h2 className="text-xl font-semibold">入力</h2>
        <Field label="口座残高（円）">
          <input type="number" value={balance} onChange={(e) => setBalance(e.target.value)} className={inputCls} />
        </Field>
        <Field label="許容リスク（%）" hint="口座残高に対して1トレードで失う上限。1〜2%が目安">
          <input type="number" value={risk} onChange={(e) => setRisk(e.target.value)} step="0.1" className={inputCls} />
        </Field>
        <Field label="損切りpips" hint="エントリーからSLまでの距離（pips）">
          <input type="number" value={stopPips} onChange={(e) => setStopPips(e.target.value)} className={inputCls} />
        </Field>
        <Field label="通貨ペア">
          <select value={pair} onChange={(e) => setPair(e.target.value as CurrencyPair)} className={inputCls}>
            {PAIRS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </Field>
        {!isJpyPair && (
          <Field label="USD/JPYレート（概算用）" hint="ドルストレート・クロス円以外の概算に使用">
            <input type="number" value={usdJpy} onChange={(e) => setUsdJpy(e.target.value)} step="0.01" className={inputCls} />
          </Field>
        )}
      </section>

      <section className="space-y-4 p-5 rounded-lg border border-[var(--gold)] bg-[var(--surface-2)]">
        <h2 className="text-xl font-semibold text-[var(--gold)]">結果</h2>
        <Result label="適正ロット" value={`${result.lot.toFixed(2)} 万通貨`} highlight />
        <Result label="（≒ 通貨数）" value={`${Math.round(result.lot * 10000).toLocaleString()} 通貨`} />
        <Result label="許容リスク額" value={`${Math.round(result.riskJPY).toLocaleString()} 円`} />
        <Result label="1lot（1万通貨）あたりpip価値" value={`${result.pipValuePerLot.toFixed(2)} 円/pip`} />
        <p className="text-xs text-[var(--muted)] pt-3 border-t border-[var(--border)]">
          ※ クロス円・ドルストレート以外の通貨ペアは USD/JPY 経由の概算です。正確な値は各業者の証拠金計算機をご確認ください。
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
      <span className={highlight ? "text-2xl font-bold text-[var(--gold-bright)]" : "text-base"}>{value}</span>
    </div>
  );
}
