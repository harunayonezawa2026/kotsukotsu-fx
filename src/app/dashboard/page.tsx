"use client";

import { useEffect, useState } from "react";
import DashboardCharts from "./DashboardCharts";
import { useRequireAuth } from "@/lib/firebase/auth";
import { listTradesAsc, type Trade } from "@/lib/firebase/data";

export default function DashboardPage() {
  const { user, loading } = useRequireAuth("/dashboard");
  const [all, setAll] = useState<Trade[] | null>(null);

  useEffect(() => {
    if (!user) return;
    listTradesAsc(user.uid).then(setAll).catch(() => setAll([]));
  }, [user]);

  if (loading || !user || all === null) {
    return <div className="max-w-6xl mx-auto px-4 py-12 text-center text-[var(--muted)]">読み込み中...</div>;
  }

  const closed = all.filter((t) => t.pnl_jpy !== null);

  // 全体集計
  const totalPnL = closed.reduce((s, t) => s + Number(t.pnl_jpy || 0), 0);
  const wins = closed.filter((t) => Number(t.pnl_jpy) > 0).length;
  const losses = closed.filter((t) => Number(t.pnl_jpy) < 0).length;
  const winRate = closed.length > 0 ? (wins / closed.length) * 100 : 0;
  const avgWin = wins > 0 ? closed.filter((t) => Number(t.pnl_jpy) > 0).reduce((s, t) => s + Number(t.pnl_jpy), 0) / wins : 0;
  const avgLoss = losses > 0 ? closed.filter((t) => Number(t.pnl_jpy) < 0).reduce((s, t) => s + Number(t.pnl_jpy), 0) / losses : 0;
  const profitFactor = avgLoss !== 0 ? Math.abs((avgWin * wins) / (avgLoss * losses)) : 0;

  // 月次PnL
  const monthlyMap = new Map<string, number>();
  closed.forEach((t) => {
    const d = t.entry_at;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthlyMap.set(key, (monthlyMap.get(key) || 0) + Number(t.pnl_jpy));
  });
  const monthly = Array.from(monthlyMap.entries()).map(([month, pnl]) => ({ month, pnl })).sort((a, b) => a.month.localeCompare(b.month));

  // タグ別勝率
  const tagStats = new Map<string, { wins: number; losses: number; pnl: number }>();
  closed.forEach((t) => {
    (t.tags || []).forEach((tag) => {
      const s = tagStats.get(tag) || { wins: 0, losses: 0, pnl: 0 };
      if (Number(t.pnl_jpy) > 0) s.wins++; else if (Number(t.pnl_jpy) < 0) s.losses++;
      s.pnl += Number(t.pnl_jpy);
      tagStats.set(tag, s);
    });
  });
  const tagRows = Array.from(tagStats.entries())
    .map(([tag, s]) => ({
      tag,
      total: s.wins + s.losses,
      winRate: (s.wins + s.losses) > 0 ? (s.wins / (s.wins + s.losses)) * 100 : 0,
      pnl: s.pnl,
    }))
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total);

  // ルール遵守率（チェックされたruleが存在するtradeの中で、true比率）
  const ruleCheckedTrades = all.filter((t) => Object.keys(t.rule_check || {}).length > 0);
  const ruleAdherence = ruleCheckedTrades.length > 0
    ? ruleCheckedTrades.reduce((sum, t) => {
        const rc = t.rule_check;
        const keys = Object.keys(rc);
        const trueCount = keys.filter((k) => rc[k]).length;
        return sum + (keys.length > 0 ? trueCount / keys.length : 0);
      }, 0) / ruleCheckedTrades.length * 100
    : 0;

  // エクイティカーブ
  let cum = 0;
  const equity = closed.map((t) => {
    cum += Number(t.pnl_jpy);
    return { date: t.entry_at.toISOString().slice(5, 10), balance: cum };
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--gold)] mb-6">ダッシュボード</h1>

      {closed.length === 0 ? (
        <div className="p-12 rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] text-center text-[var(--muted)]">
          まだ確定したトレードがありません。<br />
          まず<a href="/journal/new" className="text-[var(--gold)] hover:underline">トレード記録</a>を入れてみましょう。
        </div>
      ) : (
        <>
          {/* KPIカード */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Kpi label="累計損益" value={`${totalPnL >= 0 ? "+" : ""}${Math.round(totalPnL).toLocaleString()} 円`}
              color={totalPnL >= 0 ? "var(--success)" : "var(--danger)"} />
            <Kpi label="勝率" value={`${winRate.toFixed(1)}%`} sub={`${wins}勝 ${losses}敗`} />
            <Kpi label="プロフィットファクター" value={profitFactor.toFixed(2)}
              sub={profitFactor >= 1.5 ? "良好" : profitFactor >= 1 ? "微益" : "改善余地"} />
            <Kpi label="ルール遵守率" value={`${ruleAdherence.toFixed(0)}%`}
              sub={`${ruleCheckedTrades.length}件で計測`} color="var(--gold)" />
          </div>

          <DashboardCharts monthly={monthly} equity={equity} />

          {/* タグ別勝率 */}
          <section className="mt-8 p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
            <h2 className="text-lg font-semibold mb-4">PAパターン別 勝率</h2>
            {tagRows.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">タグ付きトレードがまだありません。</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[var(--muted)] border-b border-[var(--border)]">
                      <th className="py-2">タグ</th>
                      <th className="py-2 text-right">件数</th>
                      <th className="py-2 text-right">勝率</th>
                      <th className="py-2 text-right">合計損益</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tagRows.map((r) => (
                      <tr key={r.tag} className="border-b border-[var(--border)]/50">
                        <td className="py-2 font-medium">{r.tag}</td>
                        <td className="py-2 text-right font-mono">{r.total}</td>
                        <td className="py-2 text-right font-mono"
                          style={{ color: r.winRate >= 50 ? "var(--success)" : "var(--danger)" }}>
                          {r.winRate.toFixed(1)}%
                        </td>
                        <td className="py-2 text-right font-mono"
                          style={{ color: r.pnl >= 0 ? "var(--success)" : "var(--danger)" }}>
                          {r.pnl >= 0 ? "+" : ""}{Math.round(r.pnl).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function Kpi({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="p-4 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
      <div className="text-xs text-[var(--muted)] mb-1">{label}</div>
      <div className="text-2xl font-bold" style={{ color }}>{value}</div>
      {sub && <div className="text-xs text-[var(--muted)] mt-1">{sub}</div>}
    </div>
  );
}
