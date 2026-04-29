// FX計算ユーティリティ — 通貨ペア別のpip値計算とサイジング
// 注意：簡易計算。クロス円とドルストレートで pip 単位が違う点だけ吸収

export type CurrencyPair =
  | "USDJPY" | "EURJPY" | "GBPJPY" | "AUDJPY" | "NZDJPY" | "CADJPY" | "CHFJPY"
  | "EURUSD" | "GBPUSD" | "AUDUSD" | "NZDUSD" | "USDCAD" | "USDCHF"
  | "EURGBP" | "EURAUD" | "GBPAUD";

export const PAIRS: CurrencyPair[] = [
  "USDJPY", "EURJPY", "GBPJPY", "AUDJPY", "NZDJPY", "CADJPY", "CHFJPY",
  "EURUSD", "GBPUSD", "AUDUSD", "NZDUSD", "USDCAD", "USDCHF",
  "EURGBP", "EURAUD", "GBPAUD",
];

// 1pipのサイズ（小数点位置）
// 円ペアは0.01、それ以外は0.0001
export function pipSize(pair: CurrencyPair): number {
  return pair.endsWith("JPY") ? 0.01 : 0.0001;
}

// 1pipあたりの口座通貨（円）建て価値
// JPYアカウント想定
//   - 円ペア（XXXJPY）：lot * 1000 円/pip （1万通貨で100円/pip）
//   - ドルストレート（XXXUSD）：lot * 1000 * USDJPYレート 円/pip
//   - その他クロス：lot * 1000 * (見積通貨/JPYレート) 円/pip
// lot は「万通貨」単位（1=1万通貨, 0.1=1000通貨）
export function pipValueJPY(
  pair: CurrencyPair,
  lot: number,
  usdJpy: number = 150,
  rates: Partial<Record<string, number>> = {}
): number {
  // pipの円換算は「決済通貨/JPY」で評価
  // pair = BASE/QUOTE のとき、pip価値 = 1pip × lot通貨数 を QUOTE → JPY 変換
  const units = lot * 10000; // 1lot=1万通貨換算
  const pip = pipSize(pair);
  const quote = pair.slice(3); // 後ろ3文字 = 決済通貨

  if (quote === "JPY") return units * pip; // そのまま円
  if (quote === "USD") return units * pip * usdJpy;

  // EUR, GBP, AUD, NZD, CHF, CAD などの場合は外部レートが必要
  const quoteJpy = rates[`${quote}JPY`];
  if (quoteJpy && quoteJpy > 0) return units * pip * quoteJpy;

  // フォールバック：USD経由の概算（粗いので注意）
  return units * pip * usdJpy;
}

// 適正ロット = (口座残高 × リスク%) / (損切りpips × 1pipあたり円価値[1lot=1万通貨ベース])
export function calcLot(opts: {
  balanceJPY: number;
  riskPercent: number;
  stopPips: number;
  pair: CurrencyPair;
  usdJpy?: number;
  rates?: Partial<Record<string, number>>;
}): { lot: number; riskJPY: number; pipValuePerLot: number } {
  const { balanceJPY, riskPercent, stopPips, pair, usdJpy = 150, rates = {} } = opts;
  const riskJPY = balanceJPY * (riskPercent / 100);
  const pipValuePerLot = pipValueJPY(pair, 1, usdJpy, rates); // 1lot=1万通貨あたりpip価値
  if (stopPips <= 0 || pipValuePerLot <= 0) return { lot: 0, riskJPY, pipValuePerLot };
  const lot = riskJPY / (stopPips * pipValuePerLot);
  return { lot, riskJPY, pipValuePerLot };
}

// pips差（絶対値）
export function pipsBetween(pair: CurrencyPair, a: number, b: number): number {
  return Math.abs(a - b) / pipSize(pair);
}

// RR比とpnl
export function calcRR(opts: {
  pair: CurrencyPair;
  side: "long" | "short";
  entry: number;
  sl: number;
  tp: number;
  lot: number;
  usdJpy?: number;
  rates?: Partial<Record<string, number>>;
}) {
  const { pair, side, entry, sl, tp, lot, usdJpy = 150, rates = {} } = opts;
  const lossPips = pipsBetween(pair, entry, sl);
  const gainPips = pipsBetween(pair, entry, tp);
  // 方向妥当性
  const slValid = side === "long" ? sl < entry : sl > entry;
  const tpValid = side === "long" ? tp > entry : tp < entry;
  const rr = lossPips > 0 ? gainPips / lossPips : 0;
  const pipVal = pipValueJPY(pair, lot, usdJpy, rates);
  const lossJPY = lossPips * pipVal;
  const gainJPY = gainPips * pipVal;
  return { lossPips, gainPips, rr, lossJPY, gainJPY, slValid, tpValid };
}

// 複利シミュレータ：月利pct を months ヶ月複利
export function compound(opts: { initial: number; monthlyPct: number; months: number }) {
  const { initial, monthlyPct, months } = opts;
  const r = monthlyPct / 100;
  const series: { month: number; balance: number }[] = [];
  let bal = initial;
  series.push({ month: 0, balance: bal });
  for (let m = 1; m <= months; m++) {
    bal = bal * (1 + r);
    series.push({ month: m, balance: bal });
  }
  return { final: bal, profit: bal - initial, series };
}
