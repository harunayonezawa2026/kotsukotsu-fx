"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import { ALL_PAIRS, BROOKS_TAGS } from "@/lib/tags";
import { pipValueJPY, type CurrencyPair } from "@/lib/fx";
import { fbAuth } from "@/lib/firebase/client";
import { createTrade, updateTrade, deleteTrade } from "@/lib/firebase/data";

type Rule = { id: string; text: string; active: boolean };

type Props = {
  rules: Rule[];
  initial?: {
    id: string;
    pair: string;
    side: "long" | "short";
    entry_at: string;
    entry_price: number;
    stop_price: number | null;
    tp_price: number | null;
    exit_at: string | null;
    exit_price: number | null;
    lot: number;
    tags: string[];
    rule_check: Record<string, boolean>;
    memo: string | null;
    screenshot_url: string | null;
  };
};

export default function TradeForm({ rules, initial }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pair, setPair] = useState<string>(initial?.pair || "USDJPY");
  const [side, setSide] = useState<"long" | "short">(initial?.side || "long");
  const [entryAt, setEntryAt] = useState(initial?.entry_at?.slice(0, 16) || toLocalInput(new Date()));
  const [exitAt, setExitAt] = useState(initial?.exit_at?.slice(0, 16) || "");
  const [entryPrice, setEntryPrice] = useState(initial?.entry_price?.toString() || "");
  const [stopPrice, setStopPrice] = useState(initial?.stop_price?.toString() || "");
  const [tpPrice, setTpPrice] = useState(initial?.tp_price?.toString() || "");
  const [exitPrice, setExitPrice] = useState(initial?.exit_price?.toString() || "");
  const [lot, setLot] = useState(initial?.lot?.toString() || "1");
  const [tags, setTags] = useState<string[]>(initial?.tags || []);
  const [customTag, setCustomTag] = useState("");
  const [ruleCheck, setRuleCheck] = useState<Record<string, boolean>>(initial?.rule_check || {});
  const [memo, setMemo] = useState(initial?.memo || "");
  const [screenshotUrl, setScreenshotUrl] = useState(initial?.screenshot_url || "");

  // 損益自動計算
  const computed = (() => {
    const ep = Number(entryPrice), xp = Number(exitPrice), l = Number(lot);
    if (!ep || !xp || !l) return null;
    const pips = (side === "long" ? xp - ep : ep - xp) / pipSize(pair as CurrencyPair);
    const pipVal = pipValueJPY(pair as CurrencyPair, l);
    return { pips, jpy: pips * pipVal };
  })();

  function toggleTag(t: string) {
    setTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
  }
  function addCustom() {
    const t = customTag.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setCustomTag("");
  }

  async function handleScreenshot(file: File) {
    setError(null);
    setUploading(true);
    try {
      // 圧縮してから data URL（base64）に変換し、Firestore のドキュメントに直接保存する。
      // 1MB のドキュメント上限に収めるため強めに圧縮する。
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.4,
        maxWidthOrHeight: 1280,
        useWebWorker: true,
        fileType: "image/webp",
      });
      const dataUrl = await blobToDataUrl(compressed);
      setScreenshotUrl(dataUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "アップロード失敗");
    } finally {
      setUploading(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const payload = {
      pair, side,
      entry_at: new Date(entryAt).toISOString(),
      exit_at: exitAt ? new Date(exitAt).toISOString() : null,
      entry_price: Number(entryPrice),
      stop_price: stopPrice ? Number(stopPrice) : null,
      tp_price: tpPrice ? Number(tpPrice) : null,
      exit_price: exitPrice ? Number(exitPrice) : null,
      lot: Number(lot),
      pnl_jpy: computed?.jpy ?? null,
      pnl_pips: computed?.pips ?? null,
      tags,
      rule_check: ruleCheck,
      memo: memo || null,
      screenshot_url: screenshotUrl || null,
    };
    startTransition(async () => {
      try {
        const uid = fbAuth().currentUser?.uid;
        if (!uid) throw new Error("ログインが切れました");
        if (initial) {
          await updateTrade(uid, initial.id, payload);
          router.push(`/journal/${initial.id}`);
        } else {
          await createTrade(uid, payload);
          router.push("/journal");
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "保存失敗");
      }
    });
  }

  function handleDelete() {
    if (!initial) return;
    if (!confirm("このトレード記録を削除しますか？")) return;
    startTransition(async () => {
      try {
        const uid = fbAuth().currentUser?.uid;
        if (!uid) throw new Error("ログインが切れました");
        await deleteTrade(uid, initial.id);
        router.push("/journal");
      } catch (e) {
        setError(e instanceof Error ? e.message : "削除失敗");
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {/* 基本情報 */}
      <Card title="基本情報">
        <Row>
          <Field label="通貨ペア">
            <select value={pair} onChange={(e) => setPair(e.target.value)} className={input}>
              {ALL_PAIRS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="方向">
            <div className="flex gap-2">
              {(["long", "short"] as const).map(s => (
                <button key={s} type="button" onClick={() => setSide(s)}
                  className="flex-1 py-2 rounded-md border font-medium transition"
                  style={{
                    background: side === s ? (s === "long" ? "var(--success)" : "var(--danger)") : "var(--background)",
                    color: side === s ? "var(--background)" : undefined,
                    borderColor: side === s ? "transparent" : "var(--border)",
                  }}
                >{s === "long" ? "ロング" : "ショート"}</button>
              ))}
            </div>
          </Field>
          <Field label="ロット数（万通貨）">
            <input type="number" step="0.01" value={lot} onChange={(e) => setLot(e.target.value)} className={input} />
          </Field>
        </Row>
      </Card>

      {/* エントリー */}
      <Card title="エントリー">
        <Row>
          <Field label="エントリー時刻">
            <div className="flex gap-2">
              <input type="datetime-local" value={entryAt} onChange={(e) => setEntryAt(e.target.value)} required className={`${input} flex-1`} />
              <button type="button" onClick={() => setEntryAt(toLocalInput(new Date()))}
                className="px-3 rounded-md border border-[var(--border)] hover:border-[var(--gold)] transition text-sm whitespace-nowrap">今</button>
            </div>
          </Field>
          <Field label="エントリー価格">
            <input type="number" step="0.001" value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} required className={input} />
          </Field>
          <Field label="損切り（SL）">
            <input type="number" step="0.001" value={stopPrice} onChange={(e) => setStopPrice(e.target.value)} className={input} />
          </Field>
          <Field label="利確（TP）">
            <input type="number" step="0.001" value={tpPrice} onChange={(e) => setTpPrice(e.target.value)} className={input} />
          </Field>
        </Row>
      </Card>

      {/* エグジット */}
      <Card title="エグジット（決済済みなら入力）">
        <Row>
          <Field label="エグジット時刻">
            <div className="flex gap-2">
              <input type="datetime-local" value={exitAt} onChange={(e) => setExitAt(e.target.value)} className={`${input} flex-1`} />
              <button type="button" onClick={() => setExitAt(toLocalInput(new Date()))}
                className="px-3 rounded-md border border-[var(--border)] hover:border-[var(--gold)] transition text-sm whitespace-nowrap">今</button>
              <button type="button" onClick={() => setExitAt("")}
                className="px-3 rounded-md border border-[var(--border)] hover:border-[var(--gold)] transition text-sm whitespace-nowrap">クリア</button>
            </div>
          </Field>
          <Field label="エグジット価格">
            <input type="number" step="0.001" value={exitPrice} onChange={(e) => setExitPrice(e.target.value)} className={input} />
          </Field>
        </Row>
        {computed && (
          <div className="mt-3 p-3 rounded-md bg-[var(--surface-2)] text-sm flex justify-between">
            <span className="text-[var(--muted)]">自動計算</span>
            <span className="font-mono" style={{ color: computed.jpy >= 0 ? "var(--success)" : "var(--danger)" }}>
              {computed.pips >= 0 ? "+" : ""}{computed.pips.toFixed(1)} pips / {computed.jpy >= 0 ? "+" : ""}{Math.round(computed.jpy).toLocaleString()} 円
            </span>
          </div>
        )}
      </Card>

      {/* PAパターンタグ */}
      <Card title="PAパターンタグ（任意）">
        <div className="flex flex-wrap gap-2 mb-3">
          {BROOKS_TAGS.map(t => (
            <button key={t} type="button" onClick={() => toggleTag(t)}
              className="px-3 py-1.5 rounded-full text-xs border transition"
              style={{
                background: tags.includes(t) ? "var(--gold)" : "var(--background)",
                color: tags.includes(t) ? "var(--background)" : undefined,
                borderColor: tags.includes(t) ? "transparent" : "var(--border)",
              }}>{t}</button>
          ))}
          {tags.filter(t => !(BROOKS_TAGS as readonly string[]).includes(t)).map(t => (
            <button key={t} type="button" onClick={() => toggleTag(t)}
              className="px-3 py-1.5 rounded-full text-xs border bg-[var(--gold)] text-[var(--background)] border-transparent">{t} ✕</button>
          ))}
        </div>
        <div className="flex gap-2">
          <input type="text" placeholder="カスタムタグを追加" value={customTag}
            onChange={(e) => setCustomTag(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustom(); } }}
            className={`${input} flex-1`} />
          <button type="button" onClick={addCustom} className="px-4 py-2 rounded-md border border-[var(--border)] hover:border-[var(--gold)] transition">追加</button>
        </div>
      </Card>

      {/* マイルール遵守 */}
      {rules.length > 0 && (
        <Card title="マイルール遵守チェック">
          <div className="space-y-2">
            {rules.map(r => (
              <label key={r.id} className="flex items-start gap-3 p-2 rounded hover:bg-[var(--surface-2)] cursor-pointer">
                <input type="checkbox" checked={ruleCheck[r.id] || false}
                  onChange={(e) => setRuleCheck(prev => ({ ...prev, [r.id]: e.target.checked }))}
                  className="mt-1 w-4 h-4 accent-[var(--gold)]" />
                <span className="text-sm">{r.text}</span>
              </label>
            ))}
          </div>
        </Card>
      )}

      {/* スクショ */}
      <Card title="チャート画像（任意）">
        <input type="file" accept="image/*"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleScreenshot(f); }}
          disabled={uploading}
          className="block w-full text-sm text-[var(--muted)] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-[var(--gold)] file:text-[var(--background)] file:font-medium hover:file:bg-[var(--gold-bright)]" />
        {uploading && <p className="text-xs text-[var(--muted)] mt-2">画像を処理中...</p>}
        {screenshotUrl && (
          <div className="mt-3">
            <p className="text-xs text-[var(--success)] mb-2">✓ 画像を添付しました</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={screenshotUrl} alt="preview" className="rounded-md max-h-48 border border-[var(--border)]" />
          </div>
        )}
      </Card>

      {/* メモ */}
      <Card title="一行メモ">
        <textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={3}
          placeholder="気づき・反省・次に活かしたいこと..." className={input} />
      </Card>

      {error && <div className="p-3 rounded-md bg-[var(--danger)]/10 border border-[var(--danger)] text-sm">{error}</div>}

      <div className="flex gap-3">
        <button type="submit" disabled={pending}
          className="flex-1 px-6 py-3 rounded-md bg-[var(--gold)] text-[var(--background)] font-semibold hover:bg-[var(--gold-bright)] transition disabled:opacity-50">
          {pending ? "保存中..." : initial ? "更新" : "保存"}
        </button>
        {initial && (
          <button type="button" onClick={handleDelete} disabled={pending}
            className="px-6 py-3 rounded-md border border-[var(--danger)] text-[var(--danger)] hover:bg-[var(--danger)]/10 transition">
            削除
          </button>
        )}
      </div>
    </form>
  );
}

const input = "w-full px-3 py-2 rounded-md bg-[var(--background)] border border-[var(--border)] focus:border-[var(--gold)] outline-none";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="p-5 rounded-lg border border-[var(--border)] bg-[var(--surface)]">
      <h2 className="text-lg font-semibold mb-4">{title}</h2>
      {children}
    </section>
  );
}
function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-4">{children}</div>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><div className="text-sm mb-1">{label}</div>{children}</label>;
}

function pipSize(pair: CurrencyPair): number {
  return pair.endsWith("JPY") ? 0.01 : 0.0001;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("画像の読み込みに失敗しました"));
    reader.readAsDataURL(blob);
  });
}

function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
