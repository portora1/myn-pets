import { app, ipcMain, type Tray } from "electron";
import * as path from "node:path";
import { JsonSettingsRepository } from "./app/jsonSettings.ts";
import { buildTray } from "./app/tray.ts";
import { createMainWindow } from "./app/window.ts";

// Trayはガベージコレクションで消えないよう、モジュールスコープで保持する
let tray: Tray | null = null;

// トレイから操作するアプリなので、ウィンドウが閉じても終了しない
app.on("window-all-closed", () => {});

void app.whenReady().then(async () => {
  const repo = new JsonSettingsRepository(app.getPath("userData"));
  let settings = await repo.load();

  // 画面側が起動時に「今どのキャラか」を問い合わせるための窓口
  ipcMain.handle("character:get", () => settings.character);

  const win = createMainWindow();

  tray = buildTray({
    iconPath: path.join(__dirname, "..", "public", "assets", "tray-icon.png"),
    repo,
    initial: settings,
    onSwitch: (character) => {
      settings = { ...settings, character };
      // 既に開いている画面に、切り替えを即反映する
      win.webContents.send("character:changed", character);
    },
    onOpenSettings: () => {
      // TODO: 設定ウィンドウ(public/settings.html)を開く
      console.log("[tray] 設定画面は未実装です");
    },
  });
});
