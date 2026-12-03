import * as fs from "node:fs/promises";
import * as path from "node:path";
import {
  parseSettings,
  type Settings,
  type SettingsRepository,
} from "../core/settingsRepository.ts";

export class JsonSettingsRepository implements SettingsRepository {
  private readonly file: string;

  constructor(dir: string) {
    this.file = path.join(dir, "settings.json");
  }

  async load(): Promise<Settings> {
    try {
      return parseSettings(JSON.parse(await fs.readFile(this.file, "utf-8")));
    } catch {
      return parseSettings({});
    }
  }

  async save(settings: Settings): Promise<void> {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    await fs.writeFile(this.file, JSON.stringify(settings, null, 2), "utf-8");
  }
}