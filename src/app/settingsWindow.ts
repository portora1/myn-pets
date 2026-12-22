import { BrowserWindow, nativeTheme } from "electron";
import * as path from "node:path";
import type { Settings } from "../core/settingsRepository.ts";

let win: BrowserWindow | null = null;

// settings.css の背景色と揃える(ここがずれると、開閉時に色が浮く)
const BACKGROUND_LIGHT = "#ffffff";
const BACKGROUND_DARK = "#1e1e1e";

function backgroundColor(): string {
  return nativeTheme.shouldUseDarkColors ? BACKGROUND_DARK : BACKGROUND_LIGHT;
}

export function notifySettingsChanged(settings: Settings): void {
  if (win && !win.isDestroyed()) {
    win.webContents.send("settings:changed", settings);
  }
}

// 設定ウィンドウは同時に1つだけ。開いていれば前面に出すだけにする
export function openSettingsWindow(): void {
  if (win && !win.isDestroyed()) {
    win.show();
    win.focus();
    return;
  }

  win = new BrowserWindow({
    width: 420,
    height: 360,
    title: "MYN Pets 設定",
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    show: false, // 描画の準備ができてから表示する(白飛び防止)
    backgroundColor: backgroundColor(),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.once("ready-to-show", () => win?.show());

  // 開いている間にOSのライト/ダークが切り替わっても、下地の色を追従させる
  const onThemeUpdated = () => win?.setBackgroundColor(backgroundColor());
  nativeTheme.on("updated", onThemeUpdated);

  win.on("closed", () => {
    nativeTheme.off("updated", onThemeUpdated);
    win = null;
  });

  win
    .loadFile(path.join(__dirname, "..", "public", "settings.html"))
    .catch((err) => console.error("[settings] settings.htmlの読み込みに失敗:", err));
}