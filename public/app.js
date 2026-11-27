(function () {
  const CHARACTERS = ["cat", "dog", "chinchilla"];

  // 本番素材のコマ数が決まったら、ここの数字だけ更新すればアニメーションになる
  // (今はどれも1コマ=静止画)
  const FRAME_COUNTS = {
    cat: { idle: 2, walk: 1, sit: 1, drag: 1 },
    dog: { idle: 1, walk: 1, sit: 1, drag: 1 },
    chinchilla: { idle: 1, walk: 1, sit: 1, drag: 1 },
  };

  const sprite = document.getElementById("sprite");
  let currentMotion = "idle";

  function render(character, motion) {
    const frameCount = FRAME_COUNTS[character]?.[motion] ?? 1;
    // file://で開くため、先頭に「/」を付けない相対パスにしている
    sprite.style.backgroundImage = `url(assets/${character}/${motion}.png)`;
    sprite.style.setProperty("--frame-count", frameCount);
    sprite.classList.toggle("playing", frameCount > 1); // 1コマなら止め絵のまま
  }

  function setCharacter(character) {
    if (!CHARACTERS.includes(character)) return;
    render(character, currentMotion);
  }

  // Electron経由でなく、index.htmlをブラウザで直接開いた時の確認用
  if (!window.mynPets) {
    setCharacter("cat");
    return;
  }

  // 起動時:今どのキャラかをメイン側に問い合わせる
  window.mynPets.getCharacter().then(setCharacter).catch(() => setCharacter("cat"));
  // 実行中:トレイで切り替えられたら呼ばれる
  window.mynPets.onCharacterChange(setCharacter);
})();
