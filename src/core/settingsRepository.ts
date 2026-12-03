// core層: ここにはインターフェースと型だけを置く。
// 実際にどう保存するか(JSONファイル、将来的にSQLite等)はapp層の責務。

import type { CharacterId } from "./character.ts";
import {isCharacterId} from "./character.ts"

export interface Settings {
  character: CharacterId;
  showOnFullscreen: boolean;
  // 将来の拡張ポイント(今はまだ使わない):
  // windowX?: number;
  // windowY?: number;
  // windowSize?: "small" | "medium" | "large";
  // mode?: "default" | "sleep" | "focus";
}

export const DEFAULT_SETTINGS: Settings = {
  character: "cat",
  showOnFullscreen: false,
};

export interface SettingsRepository {
  load(): Promise<Settings>;
  save(settings: Settings): Promise<void>;
}

export function parseSettings( raw: unknown ): Settings {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  return {
    character:
      typeof r.character === "string" && isCharacterId(r.character)
        ? r.character : DEFAULT_SETTINGS.character,
    showOnFullscreen:
      typeof r.showOnFullscreen === "boolean"
        ? r.showOnFullscreen : DEFAULT_SETTINGS.showOnFullscreen,
  };
}