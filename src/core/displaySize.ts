// 猫の表示サイズ(倍率%)に関する、Electron非依存のルール
export const BASE_WINDOW_SIZE = 100; // 100%のときのウィンドウの一辺(px)
export const MIN_SIZE_PERCENT = 50;
export const MAX_SIZE_PERCENT = 200;
export const DEFAULT_SIZE_PERCENT = 100;

// 小数は四捨五入し、範囲外は端の値にする
export function clampSizePercent(value: number): number {
  return Math.min(MAX_SIZE_PERCENT, Math.max(MIN_SIZE_PERCENT, Math.round(value)));
}

export function windowSizeFor(percent: number): { width: number; height: number } {
  const px = Math.round((BASE_WINDOW_SIZE * clampSizePercent(percent)) / 100);
  return { width: px, height: px };
}