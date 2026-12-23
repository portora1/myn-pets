import { test } from "node:test";
import * as assert from "node:assert/strict";
import {
  applySettingsPatch,
  DEFAULT_SETTINGS,
  parseSettings,
} from "./settingsRepository.ts";

test("空やnullは既定値になる", () => {
  assert.deepEqual(parseSettings({}), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings("x"), DEFAULT_SETTINGS);
});

test("キャラクター別の設定を読み込む", () => {
  assert.deepEqual(
    parseSettings({
      character: "dog",
      showOnFullscreen: true,
      characterSettings: {
        cat: { sizePercent: 120, walkMode: "followCursor" },
        dog: { sizePercent: 150, walkMode: "stationary" },
        chinchilla: { sizePercent: 80, walkMode: "followCursor" },
      },
    }),
    {
      character: "dog",
      showOnFullscreen: true,
      characterSettings: {
        cat: { sizePercent: 120, walkMode: "followCursor" },
        dog: { sizePercent: 150, walkMode: "stationary" },
        chinchilla: { sizePercent: 80, walkMode: "followCursor" },
      },
    },
  );
});

test("昔の設定ファイルの sizePercent を全キャラクターへ移行する", () => {
  const settings = parseSettings({ character: "chinchilla", sizePercent: 150 });
  assert.equal(settings.character, "chinchilla");
  assert.equal(settings.characterSettings.cat.sizePercent, 150);
  assert.equal(settings.characterSettings.dog.sizePercent, 150);
  assert.equal(settings.characterSettings.chinchilla.sizePercent, 150);
  assert.equal(settings.characterSettings.cat.walkMode, "stationary");
});

test("型が違う値は既定値になる", () => {
  assert.deepEqual(
    parseSettings({ character: "bird", showOnFullscreen: "yes", sizePercent: "big" }),
    DEFAULT_SETTINGS,
  );
});

test("sizePercent: 範囲外は端の値、小数は四捨五入", () => {
  const settings = parseSettings({
    characterSettings: {
      cat: { sizePercent: 300 },
      dog: { sizePercent: 10 },
      chinchilla: { sizePercent: 75.6 },
    },
  });
  assert.equal(settings.characterSettings.cat.sizePercent, 200);
  assert.equal(settings.characterSettings.dog.sizePercent, 50);
  assert.equal(settings.characterSettings.chinchilla.sizePercent, 76);
});

test("sizePercent: NaN や Infinity は既定値になる", () => {
  const settings = parseSettings({
    characterSettings: {
      cat: { sizePercent: Number.NaN },
      dog: { sizePercent: Number.POSITIVE_INFINITY },
    },
  });
  assert.equal(settings.characterSettings.cat.sizePercent, 100);
  assert.equal(settings.characterSettings.dog.sizePercent, 100);
});

test("キャラクター別の設定だけを更新する", () => {
  const settings = applySettingsPatch(DEFAULT_SETTINGS, {
    character: "dog",
    sizePercent: 150,
    walkMode: "followCursor",
  });
  assert.equal(settings.character, "dog");
  assert.deepEqual(settings.characterSettings.dog, {
    sizePercent: 150,
    walkMode: "followCursor",
  });
  assert.deepEqual(settings.characterSettings.cat, DEFAULT_SETTINGS.characterSettings.cat);
});

test("知らない項目は捨てられる", () => {
  assert.deepEqual(parseSettings({ ...DEFAULT_SETTINGS, evil: 1 }), DEFAULT_SETTINGS);
});