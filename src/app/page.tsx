import Link from "next/link";

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
          コツコツ続ける<br className="sm:hidden" />
          <span className="text-[var(--gold)]">兼業トレーダー</span>のための<br />
          無料FX手帳
        </h1>
        <p className="text-lg text-[var(--muted)] mb-8 max-w-2xl mx-auto">
          トレード記録・検証・ルール遵守スコア・資金計算ツール。<br />
          爆益を競う場所じゃなく、<span className="text-[var(--foreground)]">ルールを守れた日</span>もちゃんと残せる場所。
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            href="/calc"
            className="px-6 py-3 rounded-md bg-[var(--gold)] text-[var(--background)] font-semibold hover:bg-[var(--gold-bright)] transition"
          >
            まず計算ツールを使ってみる（登録不要）
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 rounded-md border border-[var(--gold)] text-[var(--gold)] hover:bg-[var(--surface)] transition"
          >
            無料ではじめる
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold mb-8 text-center">できること</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Feature title="トレード記録" desc="エントリー・損切り・利確・スクショ・一行メモ。1分で残して、後でじっくり振り返る。" />
          <Feature title="PAパターンタグ" desc="ブルックス流の Breakout / Failed BO / H1H2 などのタグで分類。パターン別の勝率が見える。" />
          <Feature title="ルール遵守スコア" desc="自分のマイルールを登録。守れた日／破った日を記録して、月次の遵守率を可視化。" />
          <Feature title="資金計算ツール" desc="ロット計算・RR計算・複利シミュ・pip値計算の4種。エントリー前のサクッと電卓に。" />
          <Feature title="ダッシュボード" desc="月次PnL、パターン別勝率、ルール遵守率を一画面で。改善ポイントが一目で分かる。" />
          <Feature title="完全プライベート" desc="あなたのトレード記録は、あなた以外には絶対見えません（Row Level Security）。" />
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="p-8 rounded-lg border border-[var(--gold)] bg-[var(--surface)]">
          <h3 className="text-2xl font-semibold mb-3 text-[var(--gold)]">「ルールを守れた」も立派な成果</h3>
          <p className="text-[var(--muted)] mb-6">
            無駄なエントリーを我慢できた日、損切りが早かった日も、ちゃんと記録に残しましょう。
          </p>
          <Link
            href="/login"
            className="inline-block px-6 py-3 rounded-md bg-[var(--gold)] text-[var(--background)] font-semibold hover:bg-[var(--gold-bright)] transition"
          >
            無料アカウントを作る
          </Link>
        </div>
      </section>
    </div>
  );
}

function Feature({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
      <h3 className="font-semibold text-[var(--gold)] mb-2">{title}</h3>
      <p className="text-sm text-[var(--muted)] leading-relaxed">{desc}</p>
    </div>
  );
}
