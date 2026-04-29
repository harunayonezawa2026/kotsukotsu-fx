// ブルックス流 Price Action パターンタグの初期セット
// ユーザーは自由に追加・除外できる前提

export const BROOKS_TAGS = [
  // ブレイクアウト系
  "BO",            // Breakout
  "Failed BO",     // Failed Breakout / 騙し
  "BO Pullback",   // Breakout Pullback

  // H/L パターン (Brooks 2nd entry)
  "H1",            // High 1
  "H2",            // High 2
  "L1",            // Low 1
  "L2",            // Low 2

  // メジャーパターン
  "MTR",           // Major Trend Reversal
  "Wedge",         // Wedge Reversal
  "Double Top",
  "Double Bottom",

  // トレンド系
  "Trend Bar",
  "Pullback",
  "Channel",
  "Trading Range",

  // ピンバー・反転バー
  "Pin Bar",
  "Reversal Bar",
] as const;

export const ALL_PAIRS = [
  "USDJPY", "EURJPY", "GBPJPY", "AUDJPY", "NZDJPY", "CADJPY", "CHFJPY",
  "EURUSD", "GBPUSD", "AUDUSD", "NZDUSD", "USDCAD", "USDCHF",
  "EURGBP", "EURAUD", "GBPAUD",
] as const;
