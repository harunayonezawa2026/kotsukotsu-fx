"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import TradeForm from "../TradeForm";
import { useRequireAuth } from "@/lib/firebase/auth";
import { getTrade, listRules, type Trade, type Rule } from "@/lib/firebase/data";

export default function EditTradePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { user, loading } = useRequireAuth(`/journal/${id}`);

  const [trade, setTrade] = useState<Trade | null>(null);
  const [rules, setRules] = useState<Rule[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [t, rs] = await Promise.all([getTrade(user.uid, id), listRules(user.uid)]);
      setTrade(t);
      setRules(rs);
      setReady(true);
    })().catch(() => setReady(true));
  }, [user, id]);

  if (loading || !user || !ready) {
    return <div className="max-w-3xl mx-auto px-4 py-12 text-center text-[var(--muted)]">読み込み中...</div>;
  }

  if (!trade) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center text-[var(--muted)]">
        トレード記録が見つかりません。
      </div>
    );
  }

  // Show all active rules + any rules referenced in this trade's rule_check
  const ruleIds = new Set(Object.keys(trade.rule_check || {}));
  const visibleRules = rules.filter((r) => r.active || ruleIds.has(r.id));

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--gold)] mb-6">トレード記録の編集</h1>
      {trade.screenshot_url && (
        <div className="mb-6 p-3 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          <p className="text-sm text-[var(--muted)] mb-2">現在のチャート画像</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={trade.screenshot_url} alt="chart" className="rounded-md w-full" />
        </div>
      )}
      <TradeForm
        rules={visibleRules.map((r) => ({ id: r.id, text: r.text, active: r.active }))}
        initial={{
          id: trade.id,
          pair: trade.pair,
          side: trade.side,
          entry_at: trade.entry_at.toISOString(),
          entry_price: trade.entry_price,
          stop_price: trade.stop_price,
          tp_price: trade.tp_price,
          exit_at: trade.exit_at ? trade.exit_at.toISOString() : null,
          exit_price: trade.exit_price,
          lot: trade.lot,
          tags: trade.tags || [],
          rule_check: trade.rule_check || {},
          memo: trade.memo,
          screenshot_url: trade.screenshot_url,
        }}
      />
    </div>
  );
}
