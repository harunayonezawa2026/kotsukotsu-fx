"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

function LoginInner() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/journal";
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    const supabase = createClient();
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(next);
        router.refresh();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${location.origin}${next}` },
        });
        if (error) throw error;
        setInfo("確認メールを送りました。メールのリンクをクリックしてアカウントを有効化してください。");
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-[var(--gold)] mb-2 text-center">
        {mode === "login" ? "ログイン" : "新規登録"}
      </h1>
      <p className="text-[var(--muted)] text-sm text-center mb-8">
        {mode === "login" ? "アカウントにログインして続きを始める" : "メールアドレスとパスワードだけで5秒"}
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
          <div className="text-sm mb-1">パスワード（6文字以上）</div>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className="w-full px-3 py-2 rounded-md bg-[var(--background)] border border-[var(--border)] focus:border-[var(--gold)] outline-none"
          />
        </label>

        {error && <div className="p-3 rounded-md bg-[var(--danger)]/10 border border-[var(--danger)] text-sm">{error}</div>}
        {info && <div className="p-3 rounded-md bg-[var(--success)]/10 border border-[var(--success)] text-sm">{info}</div>}

        <button
          type="submit"
          disabled={busy}
          className="w-full px-4 py-3 rounded-md bg-[var(--gold)] text-[var(--background)] font-semibold hover:bg-[var(--gold-bright)] transition disabled:opacity-50"
        >
          {busy ? "処理中..." : mode === "login" ? "ログイン" : "アカウント作成"}
        </button>

        <div className="text-center text-sm text-[var(--muted)]">
          {mode === "login" ? (
            <>
              アカウントがありませんか？{" "}
              <button type="button" onClick={() => setMode("signup")} className="text-[var(--gold)] hover:underline">
                新規登録
              </button>
            </>
          ) : (
            <>
              すでにアカウントをお持ちですか？{" "}
              <button type="button" onClick={() => setMode("login")} className="text-[var(--gold)] hover:underline">
                ログイン
              </button>
            </>
          )}
        </div>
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
