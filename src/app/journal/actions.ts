"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type TradeInput = {
  pair: string;
  side: "long" | "short";
  entry_at: string;
  entry_price: number;
  stop_price?: number | null;
  tp_price?: number | null;
  exit_at?: string | null;
  exit_price?: number | null;
  lot: number;
  pnl_jpy?: number | null;
  pnl_pips?: number | null;
  tags: string[];
  rule_check: Record<string, boolean>;
  memo?: string | null;
  screenshot_url?: string | null;
};

export async function createTrade(input: TradeInput) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("trades").insert({
    ...input,
    user_id: user.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/journal");
  revalidatePath("/dashboard");
}

export async function updateTrade(id: string, input: Partial<TradeInput>) {
  const supabase = await createClient();
  const { error } = await supabase.from("trades").update(input).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/journal");
  revalidatePath(`/journal/${id}`);
  revalidatePath("/dashboard");
}

export async function deleteTrade(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("trades").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/journal");
  revalidatePath("/dashboard");
}

export async function createRule(text: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("rules").insert({ user_id: user.id, text });
  if (error) throw new Error(error.message);
  revalidatePath("/rules");
  revalidatePath("/journal/new");
}

export async function toggleRule(id: string, active: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("rules").update({ active }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/rules");
}

export async function deleteRule(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("rules").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/rules");
}
