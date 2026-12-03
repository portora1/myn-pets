(function () {
  const toggle = document.getElementById("show-on-fullscreen");
  const api = window.mynPets;
  if (!api) return; // ブラウザで直接開いた時は何もしない

  // 読み込めるまでは操作できないようにしておく(ONなのに一瞬OFFに見えるのを防ぐ)
  api
    .getSettings()
    .then((settings) => {
      toggle.checked = settings.showOnFullscreen;
      toggle.disabled = false;
    })
    .catch((err) => console.error("[settings] 設定の取得に失敗:", err));

  toggle.addEventListener("change", () => {
    api.updateSettings({ showOnFullscreen: toggle.checked });
  });
})();