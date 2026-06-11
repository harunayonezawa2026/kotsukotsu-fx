"use client";

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  orderBy,
  limit as fbLimit,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { fbDb } from "./client";

// ---- Types -----------------------------------------------------------------

/** Input shape from the form (dates as ISO strings, same as before). */
export type TradeInput = {
  pair: string;
  side: "long" | "short";
  entry_at: string;
  exit_at: string | null;
  entry_price: number;
  stop_price: number | null;
  tp_price: number | null;
  exit_price: number | null;
  lot: number;
  pnl_jpy: number | null;
  pnl_pips: number | null;
  tags: string[];
  rule_check: Record<string, boolean>;
  memo: string | null;
  screenshot_url: string | null;
};

/** Normalized trade as read back (Timestamps converted to Date). */
export type Trade = {
  id: string;
  pair: string;
  side: "long" | "short";
  entry_at: Date;
  exit_at: Date | null;
  entry_price: number;
  exit_price: number | null;
  stop_price: number | null;
  tp_price: number | null;
  lot: number;
  pnl_jpy: number | null;
  pnl_pips: number | null;
  tags: string[];
  rule_check: Record<string, boolean>;
  memo: string | null;
  screenshot_url: string | null;
};

export type Rule = { id: string; text: string; active: boolean; sort_order: number };

// ---- Helpers ---------------------------------------------------------------

function tsToDate(v: unknown): Date | null {
  if (!v) return null;
  if (v instanceof Timestamp) return v.toDate();
  return new Date(v as string);
}

/** Convert ISO date fields in a (partial) input into Firestore Timestamps. */
function toTradeDoc(input: Partial<TradeInput>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...input };
  if (input.entry_at !== undefined) {
    out.entry_at = Timestamp.fromDate(new Date(input.entry_at));
  }
  if (input.exit_at !== undefined) {
    out.exit_at = input.exit_at ? Timestamp.fromDate(new Date(input.exit_at)) : null;
  }
  return out;
}

function mapTrade(id: string, d: Record<string, unknown>): Trade {
  return {
    id,
    pair: (d.pair as string) ?? "",
    side: (d.side as "long" | "short") ?? "long",
    entry_at: tsToDate(d.entry_at) ?? new Date(0),
    exit_at: tsToDate(d.exit_at),
    entry_price: (d.entry_price as number) ?? 0,
    exit_price: (d.exit_price as number) ?? null,
    stop_price: (d.stop_price as number) ?? null,
    tp_price: (d.tp_price as number) ?? null,
    lot: (d.lot as number) ?? 0,
    pnl_jpy: (d.pnl_jpy as number) ?? null,
    pnl_pips: (d.pnl_pips as number) ?? null,
    tags: (d.tags as string[]) ?? [],
    rule_check: (d.rule_check as Record<string, boolean>) ?? {},
    memo: (d.memo as string) ?? null,
    screenshot_url: (d.screenshot_url as string) ?? null,
  };
}

// ---- Trades ----------------------------------------------------------------

export async function listTrades(uid: string, max = 100): Promise<Trade[]> {
  const db = fbDb();
  const snap = await getDocs(
    query(collection(db, "users", uid, "trades"), orderBy("entry_at", "desc"), fbLimit(max))
  );
  return snap.docs.map((d) => mapTrade(d.id, d.data()));
}

export async function listTradesAsc(uid: string): Promise<Trade[]> {
  const db = fbDb();
  const snap = await getDocs(
    query(collection(db, "users", uid, "trades"), orderBy("entry_at", "asc"))
  );
  return snap.docs.map((d) => mapTrade(d.id, d.data()));
}

export async function getTrade(uid: string, id: string): Promise<Trade | null> {
  const db = fbDb();
  const s = await getDoc(doc(db, "users", uid, "trades", id));
  return s.exists() ? mapTrade(s.id, s.data() as Record<string, unknown>) : null;
}

export async function createTrade(uid: string, input: TradeInput): Promise<void> {
  const db = fbDb();
  await addDoc(collection(db, "users", uid, "trades"), {
    ...toTradeDoc(input),
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
}

export async function updateTrade(
  uid: string,
  id: string,
  input: Partial<TradeInput>
): Promise<void> {
  const db = fbDb();
  await updateDoc(doc(db, "users", uid, "trades", id), {
    ...toTradeDoc(input),
    updated_at: serverTimestamp(),
  });
}

export async function deleteTrade(uid: string, id: string): Promise<void> {
  const db = fbDb();
  await deleteDoc(doc(db, "users", uid, "trades", id));
}

// ---- Rules -----------------------------------------------------------------

export async function listRules(uid: string): Promise<Rule[]> {
  const db = fbDb();
  const snap = await getDocs(
    query(collection(db, "users", uid, "rules"), orderBy("sort_order", "asc"))
  );
  return snap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      id: d.id,
      text: (data.text as string) ?? "",
      active: (data.active as boolean) ?? true,
      sort_order: (data.sort_order as number) ?? 0,
    };
  });
}

export async function createRule(uid: string, text: string): Promise<void> {
  const db = fbDb();
  await addDoc(collection(db, "users", uid, "rules"), {
    text,
    active: true,
    sort_order: Date.now(),
    created_at: serverTimestamp(),
  });
}

export async function toggleRule(uid: string, id: string, active: boolean): Promise<void> {
  const db = fbDb();
  await updateDoc(doc(db, "users", uid, "rules", id), { active });
}

export async function deleteRule(uid: string, id: string): Promise<void> {
  const db = fbDb();
  await deleteDoc(doc(db, "users", uid, "rules", id));
}
