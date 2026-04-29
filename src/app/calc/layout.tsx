import Link from "next/link";

const tools = [
  { href: "/calc/lot", label: "ロット計算" },
  { href: "/calc/rr", label: "リスクリワード" },
  { href: "/calc/compound", label: "複利シミュ" },
  { href: "/calc/pip", label: "pip値計算" },
];

export default function CalcLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--gold)] mb-2">資金計算ツール</h1>
      <p className="text-[var(--muted)] mb-6 text-sm">登録不要・無料。エントリー前のサクッと電卓に。</p>
      <div className="flex flex-wrap gap-2 mb-8 border-b border-[var(--border)] pb-4">
        {tools.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition text-sm"
          >
            {t.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
