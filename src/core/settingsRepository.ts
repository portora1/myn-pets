import { CHARACTER_ORDER, type CharacterId } from "./character.ts";
import { isCharacterId } from "./character.ts";
import { clampSizePercent, DEFAULT_SIZE_PERCENT } from "./displaySize.ts";

export type WalkMode = "stationary" | "followCursor";

export type CharacterSettings = {
  // 表示サイズ(倍率%。50〜200)
  sizePercent: number;
  // その場で足踏みするか、カーソルを追うか
  walkMode: WalkMode;
};

export type Settings = {
  character: CharacterId;
  // 全画面表示のアプリの上にも表示するか
  showOnFullscreen: boolean;
  characterSettings: Record<CharacterId, CharacterSettings>;
};

const DEFAULT_CHARACTER_SETTINGS: CharacterSettings = {
  sizePercent: DEFAULT_SIZE_PERCENT,
  walkMode: "stationary",
};

export const DEFAULT_SETTINGS: Settings = {
  character: "cat",
  showOnFullscreen: false,
  characterSettings: {
    cat: { ...DEFAULT_CHARACTER_SETTINGS },
    dog: { ...DEFAULT_CHARACTER_SETTINGS },
    chinchilla: { ...DEFAULT_CHARACTER_SETTINGS },
  },
};

export interface SettingsRepository {
  load(): Promise<Settings>;
  save(settings: Settings): Promise<void>;
}

function parseCharacterSettings(raw: unknown, legacySizePercent: number): CharacterSettings {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  return {
    sizePercent:
      typeof r.sizePercent === "number" && Number.isFinite(r.sizePercent)
        ? clampSizePercent(r.sizePercent)
        : legacySizePercent,
    walkMode:
      r.walkMode === "stationary" || r.walkMode === "followCursor"
        ? r.walkMode
        : DEFAULT_CHARACTER_SETTINGS.walkMode,
  };
}

// 外から来た値(設定ファイル、画面からの更新)を、安全な Settings に直す。
// 不正な値や欠けた項目は既定値になる。知らない項目は捨てる。
export function parseSettings(raw: unknown): Settings {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const legacySizePercent =
    typeof r.sizePercent === "number" && Number.isFinite(r.sizePercent)
      ? clampSizePercent(r.sizePercent)
      : DEFAULT_SIZE_PERCENT;
  const rawCharacterSettings =
    typeof r.characterSettings === "object" && r.characterSettings !== null
      ? r.characterSettings as Record<string, unknown>
      : {};

  const characterSettings = {} as Record<CharacterId, CharacterSettings>;
  for (const character of CHARACTER_ORDER) {
    characterSettings[character] = parseCharacterSettings(
      rawCharacterSettings[character],
      legacySizePercent,
    );
  }

  return {
    character:
      typeof r.character === "string" && isCharacterId(r.character)
        ? r.character
        : DEFAULT_SETTINGS.character,
    showOnFullscreen:
      typeof r.showOnFullscreen === "boolean"
        ? r.showOnFullscreen
        : DEFAULT_SETTINGS.showOnFullscreen,
    characterSettings,
  };
}

export function applySettingsPatch(current: Settings, raw: unknown): Settings {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const character = isCharacterId(r.character) ? r.character : current.character;
  const currentCharacterSettings = current.characterSettings[character];
  const characterSettings = {
    ...current.characterSettings,
    [character]: {
      sizePercent:
        typeof r.sizePercent === "number" && Number.isFinite(r.sizePercent)
          ? clampSizePercent(r.sizePercent)
          : currentCharacterSettings.sizePercent,
      walkMode:
        r.walkMode === "stationary" || r.walkMode === "followCursor"
          ? r.walkMode
          : currentCharacterSettings.walkMode,
    },
  };

  return parseSettings({
    ...current,
    character,
    showOnFullscreen:
      typeof r.showOnFullscreen === "boolean"
        ? r.showOnFullscreen
        : current.showOnFullscreen,
    characterSettings,
  });
}