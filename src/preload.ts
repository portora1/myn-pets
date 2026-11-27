import { contextBridge, ipcRenderer } from "electron";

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
});
