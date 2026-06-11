"use client";

import { useCallback, useEffect, useState } from "react";
import { useRequireAuth } from "@/lib/firebase/auth";
import {
  listRules,
  createRule,
  toggleRule,
  deleteRule,
  type Rule,
} from "@/lib/firebase/data";

export default function RulesPage() {
  const { user, loading } = useRequireAuth("/rules");
  const [rules, setRules] = useState<Rule[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async (uid: string) => {
    setRules(await listRules(uid));
  }, []);

  useEffect(() => {
    if (!user) return;
    refresh(user.uid).catch(() => setRules([]));
  }, [user, refresh]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t || !user) return;
    setBusy(true);
    try {
      await createRule(user.uid, t);
      setText("");
      await refresh(user.uid);
    } finally {
      setBusy(false);
    }
  }

  async function onToggle(id: string, active: boolean) {
    if (!user) return;
    await toggleRule(user.uid, id, active);
    await refresh(user.uid);
  }

  async function onDelete(id: string) {
    if (!user) return;
    await deleteRule(user.uid, id);
    await refresh(user.uid);
  }

  if (loading || !user || rules === null) {
    return <div className="max-w-2xl mx-auto px-4 py-12 text-center text-[var(--muted)]">読み込み中...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--gold)] mb-2">マイルール</h1>
      <p className="text-[var(--muted)] text-sm mb-6">
        トレード前に守るべき自分のルールを登録。各トレード記録の時にチェックして、月次の遵守率を可視化できます。
      </p>

      <form onSubmit={add} className="flex gap-2 mb-6">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
          placeholder="例：根拠のないエントリーをしない"
          className="flex-1 px-3 py-2 rounded-md bg-[var(--background)] border border-[var(--border)] focus:border-[var(--gold)] outline-none"
        />
        <button
          disabled={busy}
          className="px-4 py-2 rounded-md bg-[var(--gold)] text-[var(--background)] font-semibold hover:bg-[var(--gold-bright)] transition disabled:opacity-50"
        >
          + 追加
        </button>
      </form>

      {rules.length === 0 ? (
        <div className="p-8 rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] text-center text-[var(--muted)]">
          まだルールがありません。<br />
          上のフォームから1つ追加してみましょう。
        </div>
      ) : (
        <ul className="space-y-2">
          {rules.map((r) => (
            <li
              key={r.id}
              className={`flex items-center gap-3 p-3 rounded-lg border bg-[var(--surface)] ${
                r.active ? "border-[var(--border)]" : "border-[var(--border)] opacity-50"
              }`}
            >
              <button
                onClick={() => onToggle(r.id, !r.active)}
                className="px-2 py-1 text-xs rounded border"
                style={{
                  background: r.active ? "var(--success)" : "var(--background)",
                  color: r.active ? "var(--background)" : undefined,
                  borderColor: r.active ? "transparent" : "var(--border)",
                }}
              >
                {r.active ? "有効" : "無効"}
              </button>
              <span className="flex-1 text-sm">{r.text}</span>
              <button
                onClick={() => onDelete(r.id)}
                className="px-2 py-1 text-xs rounded border border-[var(--danger)] text-[var(--danger)] hover:bg-[var(--danger)]/10 transition"
              >
                削除
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
