"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { fbAuth } from "@/lib/firebase/client";

function LoginInner() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/journal";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signInWithEmailAndPassword(fbAuth(), email, password);
      router.push(next);
      router.refresh();
    } catch {
      setError("メールアドレスまたはパスワードが正しくありません");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[var(--gold)] mb-2 text-center">ログイン</h1>
      <p className="text-[var(--muted)] text-sm text-center mb-8">
        アカウントにログインして続きを始める
      </p>

      <form onSubmit={submit} className="space-y-4 p-6 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
        <label className="block">
          <div className="text-sm mb-1">メールアドレス</div>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="w-full px-3 py-2 rounded-md bg-[var(--background)] border border-[var(--border)] focus:border-[var(--gold)] outline-none"
          />
        </label>
        <label className="block">
          <div className="text-sm mb-1">パスワード</div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="w-full px-3 py-2 rounded-md bg-[var(--background)] border border-[var(--border)] focus:border-[var(--gold)] outline-none"
          />
        </label>

        {error && <div className="p-3 rounded-md bg-[var(--danger)]/10 border border-[var(--danger)] text-sm">{error}</div>}

        <button
          type="submit"
          disabled={busy}
          className="w-full px-4 py-3 rounded-md bg-[var(--gold)] text-[var(--background)] font-semibold hover:bg-[var(--gold-bright)] transition disabled:opacity-50"
        >
          {busy ? "処理中..." : "ログイン"}
        </button>
      </form>

      <p className="text-center text-xs text-[var(--muted)] mt-6">
        登録なしで使える <Link href="/calc" className="text-[var(--gold)] hover:underline">資金計算ツール</Link> もどうぞ
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="max-w-md mx-auto px-4 py-12 text-center text-[var(--muted)]">読み込み中...</div>}>
      <LoginInner />
    </Suspense>
  );
}
