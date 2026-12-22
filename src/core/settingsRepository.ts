import type { CharacterId } from "./character.ts";
import { isCharacterId } from "./character.ts";
import { clampSizePercent, DEFAULT_SIZE_PERCENT } from "./displaySize.ts";

export type Settings = {
  character: CharacterId;
  // 全画面表示のアプリの上にも表示するか
  showOnFullscreen: boolean;
  // 表示サイズ(倍率%。50〜200)
  sizePercent: number;
};

export const DEFAULT_SETTINGS: Settings = {
  character: "cat",
  showOnFullscreen: false,
  sizePercent: DEFAULT_SIZE_PERCENT,
};

export interface SettingsRepository {
  load(): Promise<Settings>;
  save(settings: Settings): Promise<void>;
}

// 外から来た値(設定ファイル、画面からの更新)を、安全な Settings に直す。
// 不正な値や欠けた項目は既定値になる。知らない項目は捨てる。
export function parseSettings(raw: unknown): Settings {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  return {
    character:
      typeof r.character === "string" && isCharacterId(r.character)
        ? r.character
        : DEFAULT_SETTINGS.character,
    showOnFullscreen:
      typeof r.showOnFullscreen === "boolean"
        ? r.showOnFullscreen
        : DEFAULT_SETTINGS.showOnFullscreen,
    sizePercent:
      typeof r.sizePercent === "number" && Number.isFinite(r.sizePercent)
        ? clampSizePercent(r.sizePercent)
        : DEFAULT_SETTINGS.sizePercent,
  };
}