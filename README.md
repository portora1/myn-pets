# MYN Pets

> お気に入りの空間を、もっと心地よく。

Electron(TypeScript)で作る、デスクトップ常駐マスコットアプリ。
Cat / Dog / Chinchilla が画面の上に居て、クリックやドラッグに反応する。

- トレイメニューでキャラクターを切り替えられる(Cat → Dog → Chinchilla)
- クリックで待機(idle)⇄ 歩く(walk)、ドラッグで移動(drag)
- トレイの「設定...」から設定画面を開ける(全画面のアプリの上にも表示するか、など)
- Dock には出ない、トレイ常駐アプリ(終了・設定はトレイから)

## 必要なもの

- Node.js(LTS)
- **コマンドはMac本体のターミナルで実行する**(devcontainerの中ではなく)。
  `node_modules` にはOSごとのElectron本体が入るため、コンテナ(Linux)で
  `npm install` するとMacでは動かなくなる。
- 現状のビルド対象はmacOSのみ。

## 開発

初回だけ、依存パッケージを入れる(その時点の最新版が `package.json` に記録される)。

```sh
npm install --save-dev electron esbuild typescript @types/node electron-builder
```

2回目以降は `npm install` だけでよい。

```sh
npm start            # ビルドして起動
npm run typecheck    # 型チェック
node --test          # core/ のテスト(*.test.ts)
```

`node --test` では `MODULE_TYPELESS_PACKAGE_JSON` の警告が出るが、動作には影響しない。
`package.json` に `"type": "module"` を足すと、CommonJS形式で出力している
`dist/main.js` が壊れる可能性があるので足さない。

## ビルド

```sh
npm run pack         # release/ 配下に .app を作る(動作確認用)
npm run dist         # release/ 配下に .dmg を作る
```

`npm run pack` でできるアプリは `release/mac-arm64/MYN Pets.app`。

## 設定ファイルの場所

`settings.json` は、アプリのユーザーデータフォルダに保存される。

| 起動のしかた | 保存先 |
| --- | --- |
| `npm start` | `~/Library/Application Support/myn-pets/settings.json` |
| `.app`(`npm run pack`) | `~/Library/Application Support/MYN Pets/settings.json` |

## フォルダ構成

```
src/
├── core/            # ドメイン+ユースケース(Electron / Node.js非依存。テストあり)
│   ├── character.ts          # キャラクターの種類と順番
│   ├── settingsRepository.ts # 設定の型・既定値・検証(parseSettings)
│   ├── switchCharacter.ts    # キャラクター切り替えのユースケース
│   └── motion.ts             # 動き(idle / walk / drag)の状態遷移
├── app/             # Electron側の実装
│   ├── window.ts             # 猫のウィンドウ、全画面アプリの上に出す設定
│   ├── settingsWindow.ts     # 設定ウィンドウ
│   ├── tray.ts               # トレイメニュー
│   └── jsonSettings.ts       # 設定のJSONファイル保存
├── main.ts          # 合成ルート。各モジュールを配線するだけ
└── preload.ts       # 画面側に公開する窓口(contextBridge)
public/              # 画面側(HTML/CSS/JS)
├── index.html / app.css / app.js        # 猫の画面
├── settings.html / settings.css / settings.js  # 設定画面
└── assets/          # キャラクター素材
```

`core/` は Electron / Node.js のAPIを一切importしない。
外側(app層)を入れ替えても、中身はそのまま使える。

## 画像素材の置き方

`public/assets/<character>/<motion>.png`(例: `public/assets/cat/idle.png`)。
複数コマの場合は、全コマを同じサイズで横一列に並べた1枚にする。
そのうえで `public/app.js` の `FRAME_COUNTS` に「動き: コマ数」を足す。
`FRAME_COUNTS` に書いていない動き(画像がまだない動き)は、idle の画像で代用される。

## やることリスト

- [x] 透過・ドラッグ・トレイでのキャラクター切り替え
- [x] 動きの状態管理(idle / walk / drag)
- [x] 設定ウィンドウ(表示サイズ、全画面のアプリの上にも表示するか)
- [x] 設定画面のキャラクタータブ(Cat / Dog / Chinchilla)
- [ ] 本番素材(dog / chinchilla、cat の walk / drag など)
- [ ] 設定項目の追加(ログイン時の自動起動)
- [ ] walk の動き、放置したときの自動遷移(sit など)
- [ ] 二重起動の防止
- [ ] クリックスルー(猫の上だけクリックを受ける)
- [ ] アプリアイコン(.icns)
- [ ] バンドルサイズ・メモリ消費の調査
- [ ] GitHub Actionsでのビルド・リリース自動化
- [ ] コード署名・公証(配布を広げる段階で)

ウィンドウ位置の保存と復元は、やらないことにした(常に画面中央から表示する)。

## ライセンス

- コード: [LICENSE](./LICENSE)(MIT)
- 画像素材: [ASSETS-LICENSE.md](./ASSETS-LICENSE.md)(使い回し・AI利用禁止)