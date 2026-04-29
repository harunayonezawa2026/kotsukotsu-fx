import { createClient } from "@/lib/supabase/server";
import TradeForm from "../TradeForm";

export default async function NewTradePage() {
  const supabase = await createClient();
  const { data: rules } = await supabase
    .from("rules")
    .select("id, text, active")
    .eq("active", true)
    .order("sort_order");

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--gold)] mb-6">新しいトレード記録</h1>
      <TradeForm rules={rules || []} />
    </div>
  );
}
