import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "コツコツFX手帳 — 兼業トレーダーのための無料トレード日記",
  description: "FXトレードの記録・検証・ルール遵守スコア・資金計算ツールを無料で。Price Action派にも対応。",
  openGraph: {
    title: "コツコツFX手帳",
    description: "兼業トレーダーのための無料トレード日記＋資金計算ツール",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-[var(--border)] bg-[var(--surface)]">
          <nav className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between flex-wrap gap-y-2">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-[var(--gold)] text-xl font-bold tracking-tight">コツコツFX手帳</span>
            </Link>
            <div className="flex items-center gap-4 text-sm">
              <Link href="/calc" className="hover:text-[var(--gold)] transition">資金計算</Link>
              {user && (
                <>
                  <Link href="/journal" className="hover:text-[var(--gold)] transition">トレード日記</Link>
                  <Link href="/dashboard" className="hover:text-[var(--gold)] transition">ダッシュボード</Link>
                  <Link href="/rules" className="hover:text-[var(--gold)] transition">マイルール</Link>
                  <form action="/auth/signout" method="post">
                    <button className="px-3 py-1.5 rounded-md border border-[var(--border)] hover:border-[var(--gold)] transition text-xs">
                      ログアウト
                    </button>
                  </form>
                </>
              )}
              {!user && (
                <Link href="/login" className="px-3 py-1.5 rounded-md bg-[var(--gold)] text-[var(--background)] font-medium hover:bg-[var(--gold-bright)] transition">ログイン</Link>
              )}
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[var(--border)] bg-[var(--surface)] mt-12">
          <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-[var(--muted)] flex justify-between flex-wrap gap-2">
            <span>コツコツFX手帳 — 兼業トレーダーの無料ツール</span>
            <span>無料・登録なしで使える計算ツールあり</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
