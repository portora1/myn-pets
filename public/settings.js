(function () {
  const api = window.mynPets;
  if (!api) return; // ブラウザで直接開いた時は何もしない

  // core/displaySize.ts と同じ値(画面側はcoreをimportできないので、ここにも書く)
  const MIN = 50;
  const MAX = 200;
  const CHARACTER_NAMES = {
    cat: "猫",
    dog: "犬",
    chinchilla: "チンチラ",
  };

  const toggle = document.getElementById("show-on-fullscreen");
  const walkToggle = document.getElementById("walk-mode");
  const slider = document.getElementById("size-slider");
  const number = document.getElementById("size-number");
  const sizeDescription = document.getElementById("size-description");
  const settingsPanel = document.getElementById("settings-panel");
  const tabs = [...document.querySelectorAll("[data-character]")];

  const clamp = (v) => Math.min(MAX, Math.max(MIN, Math.round(v)));
  let lastValid = 100;

  function selectCharacter(character) {
    if (!Object.hasOwn(CHARACTER_NAMES, character)) return;
    tabs.forEach((tab) => {
      const selected = tab.dataset.character === character;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    settingsPanel.setAttribute("aria-labelledby", `${character}-tab`);
    sizeDescription.textContent = `${CHARACTER_NAMES[character]}の大きさを、50% から 200% の範囲で変えられます。`;
  }

  // スライダーと数字欄の表示をそろえる
  function showSize(value) {
    lastValid = value;
    slider.value = String(value);
    number.value = String(value);
    slider.style.setProperty("--fill", `${((value - MIN) / (MAX - MIN)) * 100}%`);
  }

  function applySettings(settings) {
    const characterSettings = settings.characterSettings?.[settings.character];
    toggle.checked = settings.showOnFullscreen;
    showSize(characterSettings?.sizePercent ?? 100);
    walkToggle.checked = characterSettings?.walkMode === "followCursor";
    selectCharacter(settings.character);
    toggle.disabled = false;
    walkToggle.disabled = false;
    slider.disabled = false;
    number.disabled = false;
    tabs.forEach((tab) => { tab.disabled = false; });
  }

  // スライダーの連続操作でも、送る回数を減らす(最後の値は必ず送る)
  let pending = null;
  let timer = null;
  function requestSize(value) {
    pending = value;
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      const v = pending;
      pending = null;
      api.updateSettings({ sizePercent: v });
    }, 50);
  }

  // 読み込めるまでは操作できないようにしておく(ONなのに一瞬OFFに見えるのを防ぐ)
  api
    .getSettings()
    .then(applySettings)
    .catch((err) => console.error("[settings] 設定の取得に失敗:", err));

  api.onSettingsChange(applySettings);

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      const character = tab.dataset.character;
      selectCharacter(character);
      api.updateSettings({ character });
    });

    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(index + direction + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });
  });

  toggle.addEventListener("change", () => {
    api.updateSettings({ showOnFullscreen: toggle.checked });
  });

  walkToggle.addEventListener("change", () => {
    api.updateSettings({
      walkMode: walkToggle.checked ? "followCursor" : "stationary",
    });
  });

  // スライダー: 動かしている間もリアルタイムに反映する
  slider.addEventListener("input", () => {
    const v = clamp(Number(slider.value));
    showSize(v);
    requestSize(v);
  });

  // 数字欄: 入力が確定したとき(Enter、フォーカスが外れる、上下ボタン・上下キー)に反映する
  number.addEventListener("change", () => {
    const raw = Number(number.value);
    if (number.value === "" || !Number.isFinite(raw)) {
      showSize(lastValid); // 空欄や数字以外は、直前の値に戻す
      return;
    }
    const v = clamp(raw);
    showSize(v);
    requestSize(v);
  });
})();