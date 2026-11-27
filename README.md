# MYN Pets

> お気に入りの空間を、もっと心地よく。

Electron(TypeScript)で作る、デスクトップ常駐マスコットアプリ。
Cat / Dog / Chinchilla をトレイメニューから切り替えられる。

## 必要なもの

- Node.js(LTS)
- **コマンドはMac本体のターミナルで実行する**(devcontainerの中ではなく)。
  `node_modules` にはOSごとのElectron本体が入るため、コンテナ(Linux)で
  `npm install` するとMacでは動かなくなる。

## 開発

初回だけ、依存パッケージを入れる(その時点の最新版が `package.json` に記録される)。

```sh
npm install --save-dev electron esbuild typescript @types/node electron-builder
```

2回目以降は `npm install` だけでよい。

```sh
npm start            # ビルドして起動
npm run typecheck    # 型チェック
```

## ビルド

```sh
npm run pack         # release/ 配下に .app を作る(動作確認用)
npm run dist         # release/ 配下に .dmg を作る
```

## フォルダ構成

```
src/
├── core/            # ドメイン+ユースケース(Electron非依存。Deno時代から変更なし)
├── app/             # Electron側の実装(ウィンドウ・トレイ・設定の保存)
├── main.ts          # 合成ルート。各モジュールを配線するだけ
└── preload.ts       # 画面側に公開する窓口(contextBridge)
public/              # 画面側(HTML/CSS/JS)。assets/ にキャラクター素材
```

`core/` は Electron / Node.js のAPIを一切importしない。
外側(app層)を入れ替えても、中身はそのまま使える。

## 画像素材の置き方

`public/assets/<character>/<motion>.png`(例: `public/assets/cat/idle.png`)。
複数コマの場合は、全コマを同じサイズで横一列に並べた1枚にして、
`public/app.js` の `FRAME_COUNTS` の数字をコマ数に変える。

## やることリスト

- [ ] 本番素材(dog / chinchilla、cat の walk / sit / drag)
- [ ] 設定ウィンドウ(トレイの「設定...」から開く)
- [ ] ウィンドウ位置の保存と復元(初回は画面中央)
- [ ] クリックスルー(猫の上だけクリックを受ける)
- [ ] GitHub Actionsでのビルド・リリース自動化
- [ ] コード署名・公証(配布を広げる段階で)

## ライセンス

- コード: [LICENSE](./LICENSE)(MIT)
- 画像素材: [ASSETS-LICENSE.md](./ASSETS-LICENSE.md)(使い回し・AI利用禁止)
