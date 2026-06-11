"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { fbAuth } from "@/lib/firebase/client";
import { useAuthUser } from "@/lib/firebase/auth";

export default function NavBar() {
  const { user } = useAuthUser();
  const router = useRouter();

  async function logout() {
    await signOut(fbAuth());
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-4 text-sm">
      <Link href="/calc" className="hover:text-[var(--gold)] transition">資金計算</Link>
      {user && (
        <>
          <Link href="/journal" className="hover:text-[var(--gold)] transition">トレード日記</Link>
          <Link href="/dashboard" className="hover:text-[var(--gold)] transition">ダッシュボード</Link>
          <Link href="/rules" className="hover:text-[var(--gold)] transition">マイルール</Link>
          <button
            onClick={logout}
            className="px-3 py-1.5 rounded-md border border-[var(--border)] hover:border-[var(--gold)] transition text-xs"
          >
            ログアウト
          </button>
        </>
      )}
      {!user && (
        <Link
          href="/login"
          className="px-3 py-1.5 rounded-md bg-[var(--gold)] text-[var(--background)] font-medium hover:bg-[var(--gold-bright)] transition"
        >
          ログイン
        </Link>
      )}
    </div>
  );
}
