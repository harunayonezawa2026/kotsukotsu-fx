import Link from "next/link";

const tools = [
  {
    href: "/calc/lot",
    title: "ロット計算機",
    desc: "口座残高・許容リスク%・損切りpipsから適正ロットを逆算。エントリー前の必須電卓。",
  },
  {
    href: "/calc/rr",
    title: "リスクリワード計算機",
    desc: "エントリー/SL/TPを入れると、RR比・pips差・損益額（円）を一瞬で算出。",
  },
  {
    href: "/calc/compound",
    title: "複利シミュレータ",
    desc: "月利○％を○ヶ月複利で回したらいくらになるか。コツコツ派の励みに。",
  },
  {
    href: "/calc/pip",
    title: "pip値計算機",
    desc: "通貨ペア×ロット数で、1pipの価値を円で表示。",
  },
];

export default function CalcIndex() {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {tools.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className="block p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--gold)] transition group"
        >
          <h3 className="text-lg font-semibold text-[var(--gold)] group-hover:text-[var(--gold-bright)] mb-2">
            {t.title}
          </h3>
          <p className="text-sm text-[var(--muted)]">{t.desc}</p>
        </Link>
      ))}
    </div>
  );
}
