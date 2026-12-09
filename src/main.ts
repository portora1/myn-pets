import { app, ipcMain, type Tray } from "electron";
import * as path from "node:path";
import { JsonSettingsRepository } from "./app/jsonSettings.ts";
import { buildTray } from "./app/tray.ts";
import { createMainWindow, applyFullscreenVisibility } from "./app/window.ts";
import { createMotionState, isMotionEventType } from "./core/motion.ts";
import { openSettingsWindow } from "./app/settingsWindow.ts";
import { parseSettings } from "./core/settingsRepository.ts";
import { switchCharacter } from "./core/switchCharacter.ts";

// Trayはガベージコレクションで消えないよう、モジュールスコープで保持する
let tray: Tray | null = null;

// トレイから操作するアプリなので、ウィンドウが閉じても終了しない
app.on("window-all-closed", () => {});

// 終了時にトレイを片付ける(変数を読むので、参照を持つ目的もそのまま果たせる)
app.on("will-quit", () => {
  tray?.destroy();
});

void app.whenReady().then(async () => {
  app.dock?.hide();
  const repo = new JsonSettingsRepository(app.getPath("userData"));
  let settings = await repo.load();

  // 画面側が起動時に「今どのキャラか」を問い合わせるための窓口
  ipcMain.handle("character:get", () => settings.character);

  const win = createMainWindow();

  applyFullscreenVisibility(win, settings.showOnFullscreen);

  ipcMain.handle("settings:get", () => settings);

ipcMain.handle("settings:update", async (__filename, patch: unknown) => {
  if (typeof patch !== "object" || patch === null) return;
  settings = parseSettings({ ...settings, ...patch});
  await repo.save(settings);
  applyFullscreenVisibility(win, settings.showOnFullscreen);
})

  const motion = createMotionState((newMotion) => 
    win.webContents.send("motion:changed", newMotion),
  );
  ipcMain.handle("motion:get", () => motion.current());

  ipcMain.on("motion:event", (_e, type: unknown) => {
    if (isMotionEventType(type)) motion.dispatch({ type });
  });

  ipcMain.on("window:moveBy", (_e, dx: unknown, dy: unknown) => {
    if (typeof dx !== "number" || typeof dy !== "number") return;
    if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
    const [x, y] = win.getPosition();
    win.setPosition(x + Math.round(dx), y + Math.round(dy));
  });

  tray = buildTray({
    iconPath: path.join(__dirname, "..", "public", "assets", "tray-icon.png"),
    initial: settings,
    onSwitch: async (character) => {
      settings = await switchCharacter(repo, settings, character);
      // 既に開いている画面に、切り替えを即反映する
      win.webContents.send("character:changed", character);
    },
    onOpenSettings: () => {
      // TODO: 設定ウィンドウ(public/settings.html)を開く
      openSettingsWindow();
    },
  });
});