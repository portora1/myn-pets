import { contextBridge, ipcRenderer } from "electron";

type CharacterSettingsView = {
  sizePercent: number;
  walkMode: "stationary" | "followCursor";
};

type SettingsView = {
  character: string;
  showOnFullscreen: boolean;
  characterSettings: Record<string, CharacterSettingsView>;
};

// 画面側(public/app.js)に公開するAPI。
// Node.jsの機能そのものは渡さず、必要な操作だけを窓口として公開する。
contextBridge.exposeInMainWorld("mynPets", {
  getCharacter: (): Promise<string> => ipcRenderer.invoke("character:get"),
  onCharacterChange: (callback: (character: string) => void): void => {
    ipcRenderer.on(
      "character:changed",
      (_event, character: string) => callback(character),
    );
  },

  getMotion: (): Promise<string> => ipcRenderer.invoke("motion:get"),
  onMotionChange: (callback: (motion: string) => void): void => {
    ipcRenderer.on(
      "motion:changed",
      (_event, motion: string) => callback(motion),
    );
  },

  // 画面側で判定した click / dragStart / dragEnd を main に伝える
  sendMotionEvent: (type: "click" | "dragStart" | "dragEnd"): void => {
    ipcRenderer.send("motion:event", type);
  },

  // ドラッグ量(差分)だけウィンドウを動かしてもらう
  moveWindowBy: (dx: number, dy: number): void => {
    ipcRenderer.send("window:moveBy", dx, dy);
  },
  onDirectionChange: (callback: (direction: "left" | "right") => void): void => {
    ipcRenderer.on(
      "window:direction",
      (_event, direction: "left" | "right") => callback(direction),
    );
  },

  getSettings: (): Promise<SettingsView> => ipcRenderer.invoke("settings:get"),
  updateSettings: (
    patch: {
      character?: string;
      showOnFullscreen?: boolean;
      sizePercent?: number;
      walkMode?: "stationary" | "followCursor";
    },
  ): Promise<void> => ipcRenderer.invoke("settings:update", patch),
  onSettingsChange: (callback: (settings: SettingsView) => void): void => {
    ipcRenderer.on(
      "settings:changed",
      (_event, settings: SettingsView) => callback(settings),
    );
  },
});