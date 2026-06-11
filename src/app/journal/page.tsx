"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { useRequireAuth } from "@/lib/firebase/auth";
import { listTrades, type Trade } from "@/lib/firebase/data";

export default function JournalIndex() {
  const { user, loading } = useRequireAuth("/journal");
  const [trades, setTrades] = useState<Trade[] | null>(null);

  useEffect(() => {
    if (!user) return;
    listTrades(user.uid).then(setTrades).catch(() => setTrades([]));
  }, [user]);

  if (loading || !user || trades === null) {
    return <div className="max-w-5xl mx-auto px-4 py-12 text-center text-[var(--muted)]">読み込み中...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-[var(--gold)]">トレード日記</h1>
        <Link
          href="/journal/new"
          className="px-4 py-2 rounded-md bg-[var(--gold)] text-[var(--background)] font-semibold hover:bg-[var(--gold-bright)] transition"
        >
          + 新規記録
        </Link>
      </div>

      {trades.length === 0 ? (
        <div className="p-8 rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] text-center text-[var(--muted)]">
          まだトレード記録がありません。<br />
          <Link href="/journal/new" className="text-[var(--gold)] hover:underline">最初の1件を記録する</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {trades.map((t) => {
            const pnl = t.pnl_jpy;
            const isWin = pnl !== null && pnl > 0;
            const isLoss = pnl !== null && pnl < 0;
            return (
              <Link
                key={t.id}
                href={`/journal/${t.id}`}
                className="flex items-center gap-4 p-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--gold)] transition"
              >
                <div className="text-xs text-[var(--muted)] w-28 shrink-0">
                  {format(t.entry_at, "M/d HH:mm", { locale: ja })}
                </div>
                <div className="font-semibold w-20 shrink-0">{t.pair}</div>
                <div
                  className="w-14 shrink-0 text-sm font-medium"
                  style={{ color: t.side === "long" ? "var(--success)" : "var(--danger)" }}
                >
                  {t.side === "long" ? "ロング" : "ショート"}
                </div>
                <div className="text-sm text-[var(--muted)] flex-1 truncate">
                  {t.tags.slice(0, 3).join(" / ") || "—"}
                </div>
                <div
                  className="text-right font-mono font-semibold w-32"
                  style={{ color: isWin ? "var(--success)" : isLoss ? "var(--danger)" : "var(--muted)" }}
                >
                  {pnl === null ? "未決済" : `${pnl > 0 ? "+" : ""}${Math.round(pnl).toLocaleString()} 円`}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
