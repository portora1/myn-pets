import { test } from "node:test";
import * as assert from "node:assert/strict";
import { DEFAULT_SETTINGS, parseSettings } from "./settingsRepository.ts";

test("空やnullは既定値になる", () => {
  assert.deepEqual(parseSettings({}), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings("x"), DEFAULT_SETTINGS);
});

test("正しい値はそのまま使われる", () => {
  assert.deepEqual(parseSettings({ character: "dog", showOnFullscreen: true }), {
    character: "dog",
    showOnFullscreen: true,
  });
});

test("昔の設定ファイル(characterだけ)でも showOnFullscreen は既定値で埋まる", () => {
  assert.deepEqual(parseSettings({ character: "chinchilla" }), {
    character: "chinchilla",
    showOnFullscreen: false,
  });
});

test("型が違う値は既定値になる", () => {
  assert.deepEqual(parseSettings({ character: "bird", showOnFullscreen: "yes" }), DEFAULT_SETTINGS);
});

test("知らない項目は捨てられる", () => {
  assert.deepEqual(parseSettings({ ...DEFAULT_SETTINGS, evil: 1 }), DEFAULT_SETTINGS);
});