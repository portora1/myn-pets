(function () {
  const CHARACTERS = ["cat", "dog", "chinchilla"];
  const MOTIONS = ["idle", "walk", "drag"];

  // 画像(スプライトシート)ができている動きだけ、コマ数を書く。
  // 書いていない動きは idle の画像で代用する。
  // 新しい画像が届いたら、ここに「動き: コマ数」を足せば使われる。
  const FRAME_COUNTS = {
    cat: { idle: 2, walk: 2, drag: 1, wink: 1 },
    dog: { idle: 1 },
    chinchilla: { idle: 1 },
  };

  const WINK_MIN_INTERVAL_MS = 8000;
  const WINK_MAX_INTERVAL_MS = 20000;
  const WINK_DURATION_MS = 500;

  // この距離(px)以上動いたらクリックではなくドラッグとみなす
  const DRAG_THRESHOLD_PX = 4;

  const stage = document.querySelector(".stage");
  const sprite = document.getElementById("sprite");
  let currentCharacter = "cat";
  let currentMotion = "idle";
  let currentWalkMode = "stationary";
  let isWinking = false;
  let winkTimer = null;
  let winkEndTimer = null;

  function render() {
    const frames = FRAME_COUNTS[currentCharacter];
    // 画像がない動きは idle で代用する
    const drawMotion = isWinking && frames?.wink
      ? "wink"
      : frames?.[currentMotion] ? currentMotion : "idle";
    const frameCount = frames?.[drawMotion] ?? 1;
    // file://で開くため、先頭に「/」を付けない相対パスにしている
    sprite.style.backgroundImage = `url(assets/${currentCharacter}/${drawMotion}.png)`;
    sprite.style.setProperty("--frame-count", frameCount);
    sprite.classList.toggle("playing", frameCount > 1); // 1コマなら止め絵のまま
    // CSSから「今の動き」を参照できるようにする(確認用・演出用)
    document.body.dataset.motion = currentMotion;
  }

  function stopWink() {
    if (winkTimer) clearTimeout(winkTimer);
    if (winkEndTimer) clearTimeout(winkEndTimer);
    winkTimer = null;
    winkEndTimer = null;
    isWinking = false;
  }

  function scheduleWink() {
    if (winkTimer) clearTimeout(winkTimer);
    winkTimer = null;
    if (currentMotion !== "idle" || !FRAME_COUNTS[currentCharacter]?.wink) return;

    const interval = WINK_MIN_INTERVAL_MS + Math.random()
      * (WINK_MAX_INTERVAL_MS - WINK_MIN_INTERVAL_MS);
    winkTimer = setTimeout(() => {
      winkTimer = null;
      if (currentMotion !== "idle") return;
      isWinking = true;
      render();
      winkEndTimer = setTimeout(() => {
        winkEndTimer = null;
        isWinking = false;
        render();
        scheduleWink();
      }, WINK_DURATION_MS);
    }, interval);
  }

  function setCharacter(character) {
    if (!CHARACTERS.includes(character)) return;
    currentCharacter = character;
    stopWink();
    render();
    scheduleWink();
  }

  function setMotion(motion) {
    if (!MOTIONS.includes(motion)) return;
    currentMotion = motion;
    stopWink();
    if (motion === "drag" || currentWalkMode === "stationary") {
      setDirection("left");
    }
    render();
    scheduleWink();
  }

  function setWalkMode(walkMode) {
    if (walkMode !== "stationary" && walkMode !== "followCursor") return;
    currentWalkMode = walkMode;
    if (walkMode === "stationary") setDirection("left");
  }

  function setDirection(direction) {
    if (direction !== "left" && direction !== "right") return;
    sprite.style.transform = direction === "right" ? "scaleX(-1)" : "scaleX(1)";
  }

  // 表示サイズ(倍率%)。ウィンドウの大きさはmain側が変えるので、
  // ここでは中身を左上を基点に拡大・縮小して、ウィンドウいっぱいに合わせる
  function setSize(percent) {
    if (typeof percent !== "number" || !Number.isFinite(percent)) return;
    stage.style.transformOrigin = "0 0";
    stage.style.transform = `scale(${percent / 100})`;
  }

  // --- クリックとドラッグの判定 ---
  // CSSのdrag領域ではJSのマウスイベントが取れないため、ドラッグは自前で実装している。
  // 動かなければクリック、しきい値以上動けばドラッグ。判定結果はmainに送る。
  let press = null;

  stage.addEventListener("pointerdown", (e) => {
    stage.setPointerCapture(e.pointerId);
    press = {
      startX: e.screenX,
      startY: e.screenY,
      lastX: e.screenX,
      lastY: e.screenY,
      dragging: false,
    };
  });

  stage.addEventListener("pointermove", (e) => {
    if (!press) return;
    if (!press.dragging) {
      const moved = Math.hypot(e.screenX - press.startX, e.screenY - press.startY);
      if (moved < DRAG_THRESHOLD_PX) return;
      press.dragging = true;
      window.mynPets?.sendMotionEvent("dragStart");
    }
    window.mynPets?.moveWindowBy(e.screenX - press.lastX, e.screenY - press.lastY);
    press.lastX = e.screenX;
    press.lastY = e.screenY;
  });

  stage.addEventListener("pointerup", () => {
    if (!press) return;
    window.mynPets?.sendMotionEvent(press.dragging ? "dragEnd" : "click");
    press = null;
  });

  stage.addEventListener("pointercancel", () => {
    if (press?.dragging) window.mynPets?.sendMotionEvent("dragEnd");
    press = null;
  });

  // Electron経由でなく、index.htmlをブラウザで直接開いた時の確認用
  if (!window.mynPets) {
    render();
    scheduleWink();
    return;
  }

  // 起動時:今どのキャラ・どの動き・どのサイズかをメイン側に問い合わせる
  Promise.all([
    window.mynPets.getCharacter(),
    window.mynPets.getMotion(),
    window.mynPets.getSettings(),
  ])
    .then(([character, motion, settings]) => {
      if (CHARACTERS.includes(character)) currentCharacter = character;
      if (MOTIONS.includes(motion)) currentMotion = motion;
      const characterSettings = settings?.characterSettings?.[currentCharacter];
      setSize(characterSettings?.sizePercent);
      setWalkMode(characterSettings?.walkMode);
      render();
      scheduleWink();
    })
    .catch(() => {
      render();
      scheduleWink();
    });

  // 実行中:トレイで切り替えられたら、動きやサイズが変わったら呼ばれる
  window.mynPets.onCharacterChange(setCharacter);
  window.mynPets.onMotionChange(setMotion);
  window.mynPets.onDirectionChange(setDirection);
  window.mynPets.onSettingsChange((settings) => {
    const characterSettings = settings.characterSettings?.[settings.character];
    setSize(characterSettings?.sizePercent);
    setWalkMode(characterSettings?.walkMode);
  });
})();