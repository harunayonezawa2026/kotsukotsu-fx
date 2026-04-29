import { createClient } from "@/lib/supabase/server";
import { createRule, deleteRule, toggleRule } from "../journal/actions";

export default async function RulesPage() {
  const supabase = await createClient();
  const { data: rules } = await supabase
    .from("rules")
    .select("*")
    .order("sort_order");

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--gold)] mb-2">マイルール</h1>
      <p className="text-[var(--muted)] text-sm mb-6">
        トレード前に守るべき自分のルールを登録。各トレード記録の時にチェックして、月次の遵守率を可視化できます。
      </p>

      <form
        action={async (formData: FormData) => {
          "use server";
          const text = String(formData.get("text") || "").trim();
          if (text) await createRule(text);
        }}
        className="flex gap-2 mb-6"
      >
        <input
          type="text"
          name="text"
          required
          placeholder="例：根拠のないエントリーをしない"
          className="flex-1 px-3 py-2 rounded-md bg-[var(--background)] border border-[var(--border)] focus:border-[var(--gold)] outline-none"
        />
        <button className="px-4 py-2 rounded-md bg-[var(--gold)] text-[var(--background)] font-semibold hover:bg-[var(--gold-bright)] transition">
          + 追加
        </button>
      </form>

      {!rules || rules.length === 0 ? (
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
              <form action={async () => { "use server"; await toggleRule(r.id, !r.active); }}>
                <button
                  className="px-2 py-1 text-xs rounded border"
                  style={{
                    background: r.active ? "var(--success)" : "var(--background)",
                    color: r.active ? "var(--background)" : undefined,
                    borderColor: r.active ? "transparent" : "var(--border)",
                  }}
                >
                  {r.active ? "有効" : "無効"}
                </button>
              </form>
              <span className="flex-1 text-sm">{r.text}</span>
              <form action={async () => { "use server"; await deleteRule(r.id); }}>
                <button className="px-2 py-1 text-xs rounded border border-[var(--danger)] text-[var(--danger)] hover:bg-[var(--danger)]/10 transition">
                  削除
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
