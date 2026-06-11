"use client";

import { useEffect, useState } from "react";
import TradeForm from "../TradeForm";
import { useRequireAuth } from "@/lib/firebase/auth";
import { listRules, type Rule } from "@/lib/firebase/data";

export default function NewTradePage() {
  const { user, loading } = useRequireAuth("/journal/new");
  const [rules, setRules] = useState<Rule[] | null>(null);

  useEffect(() => {
    if (!user) return;
    listRules(user.uid)
      .then((rs) => setRules(rs.filter((r) => r.active)))
      .catch(() => setRules([]));
  }, [user]);

  if (loading || !user || rules === null) {
    return <div className="max-w-3xl mx-auto px-4 py-12 text-center text-[var(--muted)]">読み込み中...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--gold)] mb-6">新しいトレード記録</h1>
      <TradeForm rules={rules} />
    </div>
  );
}
