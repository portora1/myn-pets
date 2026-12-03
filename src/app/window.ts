import { BrowserWindow } from "electron";
import * as path from "node:path";

export function createMainWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 100,
    height: 100,
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    hasShadow: false,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false, // 準備ができてから、フォーカスを奪わずに表示する
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
    // x, y は指定しない、起動時は画面中央に表示される。
  });

  win.once("ready-to-show", () => win.showInactive());

  win
    .loadFile(path.join(__dirname, "..", "public", "index.html"))
    .catch((err) => console.error("[window] index.htmlの読み込みに失敗:", err));

  return win;
}

export function applyFullscreenVisibility(win: BrowserWindow, enabled: boolean): void {
  if (enabled) {
    win.setAlwaysOnTop(true, "screen-saver");
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  } else {
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: false });
    win.setAlwaysOnTop(true, "floating");
  }
}