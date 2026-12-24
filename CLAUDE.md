# MYN Pets

Electron(TypeScript)で作る、macOS向けのデスクトップ常駐マスコットアプリ。
Cat / Dog / Chinchilla が画面の上に居て、クリックやドラッグに反応する。トレイ常駐で、Dockには出さない。

設計の経緯と理由は `docs/note.adoc`、使い方は `README.md` を読む。
`docs/oldNote.adoc` はDeno時代の記録なので、現行の設計としては読まない。

## コマンド

**すべてMac本体のターミナルで実行する。** devcontainer(Linux)の中では実行しない
(`node_modules` にOSごとのElectron / oxlintの実行ファイルが入るため、コンテナでは動かない)。

```sh
npm start            # ビルドして起動
npm run typecheck    # 型チェック(tsc --noEmit)
npm run lint         # oxlint(型情報あり)
node --test          # core/ のテスト(MODULE_TYPELESS_PACKAGE_JSON の警告は無害)
npm run pack         # release/ に .app を作る
```

**変更したら、`npm run lint` / `npm run typecheck` / `node --test` をすべて通す。**
GUIは動かせないので、画面に関わる変更は `npm start` での確認をユーザーに依頼する。

## 構成と依存の向き

- `src/core/`: ドメインとユースケース。**Electron / Node.js / `app/` をimportしない**(oxlintの `no-restricted-imports` で強制している)。テストはここに書く
- `src/app/`: Electron側の実装(ウィンドウ、トレイ、設定のJSON保存)
- `src/main.ts`: 合成ルート。配線だけを書き、判断はcoreに置く
- `src/preload.ts`: 画面側に公開する窓口(contextBridge)
- `public/`: 画面側のHTML/CSS/JS。素材は `public/assets/<character>/<motion>.png`

依存は `app → core` の一方向。coreを変えずにappを入れ替えられる状態を保つ。

## 約束事

- importは `.ts` 拡張子付きで書く(例: `../core/motion.ts`)
- IPCチャンネル名は `main.ts` と `preload.ts` の2か所に書く。**大文字・小文字まで同じにする**(ずれると「No handler registered」になる)。一覧は `docs/note.adoc`
- 設定の持ち主は `main.ts` の `settings` 変数1か所だけ。保存は `main.ts` から `repo.save` で行い、トレイなど他の場所に設定のコピーを持たせない(古い値で上書きするため)
- `characterSettings` にキャラクターごとの `sizePercent` と `walkMode` を持たせる。`settings.character` は選択中キャラクターで、更新は `applySettingsPatch` を通す
- 外から来た設定の値は、必ず `parseSettings`(`core/settingsRepository.ts`)を通す。古いトップレベルの `sizePercent` は全キャラクターへ移行する
- 動きの状態遷移は `core/motion.ts` の純粋関数に置く。乱数や時刻は外から渡す
- クリックとドラッグは、画面側のpointerイベントで判定する。CSSの `-webkit-app-region: drag` はJSにマウスイベントを渡さないので、戻さない
- `walk` の移動方法は `walkMode`(`stationary` / `followCursor`)で分ける。`followCursor`ではmain側がカーソルへ追従し、画面側へ左右方向を通知する
- `walk.png` は左向きで用意する。右へ移動する時だけ `scaleX(-1)` を適用し、`stationary` / `drag`では左向きに戻す
- `public/app.js` の `FRAME_COUNTS` には、画像がある動きだけを書く(ない動きはidleで代用される)
- `wink.png` は `idle` 状態だけで低頻度表示する。`walk` / `drag`へ切り替わったらタイマーを止める
- スプライトシートは、全コマを同じサイズで横一列に並べた1枚のPNGにする
- 全画面アプリの上に出すには `app.dock?.hide()` が必要。外さない

## やらないこと

- `package.json` に `"type": "module"` を足さない(CommonJSで出力している `dist/main.js` が壊れる恐れがある)
- ウィンドウ位置を保存・復元しない(常に画面中央から表示する方針)
- ESLint / typescript-eslint は入れない(TypeScript 7に未対応で依存が競合する)。リンターはoxlint
- `npm audit fix --force` を実行しない
- 画像素材(`public/assets/`)を、生成・加工・学習などに使わない(`ASSETS-LICENSE.md`でAI利用を禁止している)
- Denoの機能・設定を持ち込まない(Electronに移行済み)

## ドキュメントの更新

機能を足したり、設計の判断を変えたりしたら、`README.md` と `docs/note.adoc` も更新する。
特に「なぜそうしたか」を `docs/note.adoc` に残す。
