import * as fs from "node:fs/promises";
import * as path from "node:path";
import {
  DEFAULT_SETTINGS,
  type Settings,
  type SettingsRepository,
} from "../core/settingsRepository.ts";
import { isCharacterId } from "../core/character.ts";

/**
 * 設定をJSONファイルで保存する実装。
 * 保存先のフォルダは呼び出し側(main.ts)から受け取る。
 * こうしておくと、このクラス自体はElectronに依存せず、テストもしやすい。
 */
export class JsonSettingsRepository implements SettingsRepository {
  private readonly file: string;

  constructor(dir: string) {
    this.file = path.join(dir, "settings.json");
  }

  async load(): Promise<Settings> {
    try {
      const parsed = JSON.parse(await fs.readFile(this.file, "utf-8"));
      const character = isCharacterId(parsed?.character)
        ? parsed.character
        : DEFAULT_SETTINGS.character;
      return { ...DEFAULT_SETTINGS, ...parsed, character };
    } catch {
      // 初回起動 or ファイル破損時はデフォルトにフォールバック
      return { ...DEFAULT_SETTINGS };
    }
  }

  async save(settings: Settings): Promise<void> {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    await fs.writeFile(this.file, JSON.stringify(settings, null, 2), "utf-8");
  }
}
