import { Menu, nativeImage, Tray } from "electron";
import { CHARACTER_ORDER, type CharacterId } from "../core/character.ts";
import type { Settings } from "../core/settingsRepository.ts";

const LABELS: Record<CharacterId, string> = {
  cat: "Cat",
  dog: "Dog",
  chinchilla: "Chinchilla",
};

export interface TrayOptions {
  iconPath: string;
  // 起動時にどのキャラを選択済みにするかだけに使う
  initial: Settings;
  // 設定の保存は呼び出し側(main)の責任。トレイは「選ばれた」ことを伝えるだけ
  onSwitch: (character: CharacterId) => void | Promise<void>;
  onOpenSettings: () => void;
}

export interface TrayController {
  tray: Tray;
  setCharacter(character: CharacterId): void;
}

export function buildTray(
  { iconPath, initial, onSwitch, onOpenSettings }: TrayOptions,
): TrayController {
  const source = nativeImage.createFromPath(iconPath);
  let tray: Tray;
  if (source.isEmpty()) {
    // アイコン画像が見つからない場合でも、メニューバーに文字で出して操作できるようにする
    console.warn(`[tray] アイコンが見つかりません: ${iconPath}`);
    tray = new Tray(nativeImage.createEmpty());
    tray.setTitle("MYN");
  } else {
    // Retina向けに2倍サイズ(36px)で作り、18ptとして表示する
    const scaled = source.resize({ width: 36, height: 36, quality: "best" });
    tray = new Tray(
      nativeImage.createFromBuffer(scaled.toPNG(), { scaleFactor: 2.0 }),
    );
  }
  tray.setToolTip("MYN Pets");

  const setCharacter = (character: CharacterId): void => {
    tray.setContextMenu(
      Menu.buildFromTemplate([
        ...CHARACTER_ORDER.map((id) => ({
          label: LABELS[id],
          type: "radio" as const,
          checked: id === character,
          click: async () => {
            try {
              await onSwitch(id);
            } catch (err) {
              console.error("[tray] キャラクターの切り替えに失敗しました:", err);
            }
          },
        })),
        { type: "separator" as const },
        { label: "設定...", click: onOpenSettings },
        { label: "終了", role: "quit" as const },
      ]),
    );
  };

  setCharacter(initial.character);
  return { tray, setCharacter };
}