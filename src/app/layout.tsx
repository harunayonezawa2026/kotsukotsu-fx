import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import NavBar from "./NavBar";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
            <NavBar />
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
