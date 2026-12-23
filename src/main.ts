import { app, ipcMain, screen } from "electron";
import * as path from "node:path";
import { JsonSettingsRepository } from "./app/jsonSettings.ts";
import { buildTray, type TrayController } from "./app/tray.ts";
import { createMainWindow, applyFullscreenVisibility, applyWindowSize } from "./app/window.ts";
import { createMotionState, isMotionEventType } from "./core/motion.ts";
import {
  notifySettingsChanged,
  openSettingsWindow,
} from "./app/settingsWindow.ts";
import { applySettingsPatch } from "./core/settingsRepository.ts";
import { switchCharacter } from "./core/switchCharacter.ts";

// Trayはガベージコレクションで消えないよう、モジュールスコープで保持する
let tray: TrayController | null = null;
let cursorFollowTimer: ReturnType<typeof setInterval> | null = null;

// トレイから操作するアプリなので、ウィンドウが閉じても終了しない
app.on("window-all-closed", () => {});

// 終了時にトレイを片付ける(変数を読むので、参照を持つ目的もそのまま果たせる)
app.on("will-quit", () => {
  if (cursorFollowTimer) clearInterval(cursorFollowTimer);
  tray?.tray.destroy();
});

void app.whenReady().then(async () => {
  app.dock?.hide();
  const repo = new JsonSettingsRepository(app.getPath("userData"));
  let settings = await repo.load();

  // 画面側が起動時に「今どのキャラか」を問い合わせるための窓口
  ipcMain.handle("character:get", () => settings.character);

  const win = createMainWindow(
    settings.characterSettings[settings.character].sizePercent,
  );

  applyFullscreenVisibility(win, settings.showOnFullscreen);
  // 設定の保存は1つずつ順番に行う(スライダーの連続更新で、書き込みが重ならないように)
  let saving: Promise<void> = Promise.resolve();
  const persist = (): Promise<void> => {
    saving = saving
      .then(() => repo.save(settings))
      .catch((err) => console.error("[settings] 保存に失敗:", err));
    return saving;
  };

  ipcMain.handle("settings:get", () => settings);

  const stopCursorFollow = (): void => {
    if (cursorFollowTimer) clearInterval(cursorFollowTimer);
    cursorFollowTimer = null;
  };

  let motion: ReturnType<typeof createMotionState> | null = null;
  const syncCursorFollow = (): void => {
    stopCursorFollow();
    if (
      motion?.current() !== "walk" ||
      settings.characterSettings[settings.character].walkMode !== "followCursor"
    ) return;

    let direction: "left" | "right" = "left";
    cursorFollowTimer = setInterval(() => {
      const cursor = screen.getCursorScreenPoint();
      const bounds = win.getBounds();
      const display = screen.getDisplayNearestPoint(cursor);
      const workArea = display.workArea;
      const targetX = Math.min(
        workArea.x + workArea.width - bounds.width,
        Math.max(workArea.x, cursor.x - bounds.width / 2),
      );
      const targetY = Math.min(
        workArea.y + workArea.height - bounds.height,
        Math.max(workArea.y, cursor.y - bounds.height / 2),
      );
      const deltaX = targetX - bounds.x;
      const nextX = Math.round(bounds.x + deltaX * 0.08);
      const nextY = Math.round(bounds.y + (targetY - bounds.y) * 0.08);

      if (deltaX > 2) direction = "right";
      if (deltaX < -2) direction = "left";
      win.webContents.send("window:direction", direction);
      if (nextX !== bounds.x || nextY !== bounds.y) {
        win.setPosition(nextX, nextY);
      }
    }, 16);
  };

  ipcMain.handle("settings:update", async (_e, patch: unknown) => {
    if (typeof patch !== "object" || patch === null) return;
    const previousCharacter = settings.character;
    settings = applySettingsPatch(settings, patch);
    // 先に画面へ反映し、保存は後から行う(操作の手応えを優先する)
    applyFullscreenVisibility(win, settings.showOnFullscreen);
    applyWindowSize(
      win,
      settings.characterSettings[settings.character].sizePercent,
    );
    win.webContents.send("settings:changed", settings);
    notifySettingsChanged(settings);
    if (settings.character !== previousCharacter) {
      win.webContents.send("character:changed", settings.character);
      tray?.setCharacter(settings.character);
    }
    syncCursorFollow();
    await persist();
  });

  motion = createMotionState((newMotion) => {
    win.webContents.send("motion:changed", newMotion);
    syncCursorFollow();
  });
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
      applyWindowSize(
        win,
        settings.characterSettings[settings.character].sizePercent,
      );
      win.webContents.send("settings:changed", settings);
      win.webContents.send("character:changed", character);
      notifySettingsChanged(settings);
      syncCursorFollow();
    },
    onOpenSettings: () => {
      // TODO: 設定ウィンドウ(public/settings.html)を開く
      openSettingsWindow();
    },
  });
});