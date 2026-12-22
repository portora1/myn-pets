import { BrowserWindow } from "electron";
import { windowSizeFor } from "../core/displaySize";
import * as path from "node:path";

export function createMainWindow(sizePercent: number): BrowserWindow {
  const { width, height } = windowSizeFor(sizePercent);
  const win = new BrowserWindow({
    width,
    height,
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

// 表示サイズ(倍率%)をウィンドウの大きさに反映する。中心を保ったまま変える
export function applyWindowSize(win: BrowserWindow, percent: number): void {
  const { width, height } = windowSizeFor(percent);
  const b = win.getBounds();
  if (b.width === width && b.height === height) return;
  win.setBounds({
    x: Math.round(b.x + (b.width - width) / 2),
    y: Math.round(b.y + (b.height - height) / 2),
    width,
    height,
  });
}