import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TradeForm from "../TradeForm";

export default async function EditTradePage(props: PageProps<"/journal/[id]">) {
  const { id } = await props.params;
  const supabase = await createClient();
  const { data: trade } = await supabase.from("trades").select("*").eq("id", id).single();
  if (!trade) notFound();

  const { data: rules } = await supabase
    .from("rules")
    .select("id, text, active")
    .order("sort_order");

  // Show all active rules + any rules referenced in this trade's rule_check
  const ruleIds = new Set(Object.keys((trade.rule_check as Record<string, boolean>) || {}));
  const visibleRules = (rules || []).filter(r => r.active || ruleIds.has(r.id));

  let signedScreenshotUrl: string | null = null;
  if (trade.screenshot_url) {
    const { data } = await supabase.storage.from("screenshots").createSignedUrl(trade.screenshot_url, 3600);
    signedScreenshotUrl = data?.signedUrl || null;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--gold)] mb-6">トレード記録の編集</h1>
      {signedScreenshotUrl && (
        <div className="mb-6 p-3 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          <p className="text-sm text-[var(--muted)] mb-2">現在のチャート画像</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={signedScreenshotUrl} alt="chart" className="rounded-md w-full" />
        </div>
      )}
      <TradeForm
        rules={visibleRules}
        initial={{
          id: trade.id,
          pair: trade.pair,
          side: trade.side,
          entry_at: trade.entry_at,
          entry_price: trade.entry_price,
          stop_price: trade.stop_price,
          tp_price: trade.tp_price,
          exit_at: trade.exit_at,
          exit_price: trade.exit_price,
          lot: trade.lot,
          tags: trade.tags || [],
          rule_check: trade.rule_check || {},
          memo: trade.memo,
          screenshot_url: trade.screenshot_url,
        }}
      />
    </div>
  );
}
