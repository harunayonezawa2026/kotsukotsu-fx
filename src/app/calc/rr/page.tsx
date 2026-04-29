"use client";

import { useState, useMemo } from "react";
import { PAIRS, calcRR, type CurrencyPair } from "@/lib/fx";

export default function RRCalc() {
  const [pair, setPair] = useState<CurrencyPair>("USDJPY");
  const [side, setSide] = useState<"long" | "short">("long");
  const [entry, setEntry] = useState("150.00");
  const [sl, setSl] = useState("149.80");
  const [tp, setTp] = useState("150.40");
  const [lot, setLot] = useState("1");
  const [usdJpy, setUsdJpy] = useState("150");

  const result = useMemo(() => {
    return calcRR({
      pair, side,
      entry: Number(entry) || 0,
      sl: Number(sl) || 0,
      tp: Number(tp) || 0,
      lot: Number(lot) || 0,
      usdJpy: Number(usdJpy) || 150,
    });
  }, [pair, side, entry, sl, tp, lot, usdJpy]);

  const isJpyPair = pair.endsWith("JPY");
  const valid = result.slValid && result.tpValid;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <section className="space-y-4 p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
        <h2 className="text-xl font-semibold">入力</h2>
        <Field label="通貨ペア">
          <select value={pair} onChange={(e) => setPair(e.target.value as CurrencyPair)} className={inputCls}>
            {PAIRS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="方向">
          <div className="flex gap-2">
            <button
              onClick={() => setSide("long")}
              className="flex-1 px-3 py-2 rounded-md border transition font-medium"
              style={{
                background: side === "long" ? "var(--success)" : "var(--background)",
                color: side === "long" ? "var(--background)" : undefined,
                borderColor: side === "long" ? "transparent" : "var(--border)",
              }}
            >ロング</button>
            <button
              onClick={() => setSide("short")}
              className="flex-1 px-3 py-2 rounded-md border transition font-medium"
              style={{
                background: side === "short" ? "var(--danger)" : "var(--background)",
                color: side === "short" ? "var(--background)" : undefined,
                borderColor: side === "short" ? "transparent" : "var(--border)",
              }}
            >ショート</button>
          </div>
        </Field>
        <Field label="エントリー価格">
          <input type="number" value={entry} onChange={(e) => setEntry(e.target.value)} step="0.001" className={inputCls} />
        </Field>
        <Field label="損切り（SL）">
          <input type="number" value={sl} onChange={(e) => setSl(e.target.value)} step="0.001" className={inputCls} />
        </Field>
        <Field label="利確（TP）">
          <input type="number" value={tp} onChange={(e) => setTp(e.target.value)} step="0.001" className={inputCls} />
        </Field>
        <Field label="ロット数（万通貨）">
          <input type="number" value={lot} onChange={(e) => setLot(e.target.value)} step="0.1" className={inputCls} />
        </Field>
        {!isJpyPair && (
          <Field label="USD/JPYレート">
            <input type="number" value={usdJpy} onChange={(e) => setUsdJpy(e.target.value)} step="0.01" className={inputCls} />
          </Field>
        )}
      </section>

      <section className="space-y-4 p-5 rounded-lg border border-[var(--gold)] bg-[var(--surface-2)]">
        <h2 className="text-xl font-semibold text-[var(--gold)]">結果</h2>
        {!valid && (
          <div className="p-3 rounded-md bg-[var(--danger)]/10 border border-[var(--danger)] text-sm">
            {!result.slValid && <div>※ SLの位置が方向と矛盾しています</div>}
            {!result.tpValid && <div>※ TPの位置が方向と矛盾しています</div>}
          </div>
        )}
        <Result label="リスクリワード比" value={`1 : ${result.rr.toFixed(2)}`} highlight />
        <Result label="想定損失" value={`-${Math.round(result.lossJPY).toLocaleString()} 円`} color="var(--danger)" />
        <Result label="想定利益" value={`+${Math.round(result.gainJPY).toLocaleString()} 円`} color="var(--success)" />
        <Result label="損切りpips" value={`${result.lossPips.toFixed(1)} pips`} />
        <Result label="利確pips" value={`${result.gainPips.toFixed(1)} pips`} />
        <p className="text-xs text-[var(--muted)] pt-3 border-t border-[var(--border)]">
          目安：RR比 1:1.5以上 が長期的に勝ちやすい設計と言われます。
        </p>
      </section>
    </div>
  );
}

const inputCls = "w-full px-3 py-2 rounded-md bg-[var(--background)] border border-[var(--border)] focus:border-[var(--gold)] outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-sm mb-1">{label}</div>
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
