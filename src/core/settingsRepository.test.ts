import { test } from "node:test";
import * as assert from "node:assert/strict";
import { DEFAULT_SETTINGS, parseSettings } from "./settingsRepository.ts";

test("空やnullは既定値になる", () => {
  assert.deepEqual(parseSettings({}), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(parseSettings("x"), DEFAULT_SETTINGS);
});

test("正しい値はそのまま使われる", () => {
  assert.deepEqual(
    parseSettings({ character: "dog", showOnFullscreen: true, sizePercent: 150 }),
    { character: "dog", showOnFullscreen: true, sizePercent: 150 },
  );
});

test("昔の設定ファイル(characterだけ)でも、他の項目は既定値で埋まる", () => {
  assert.deepEqual(parseSettings({ character: "chinchilla" }), {
    character: "chinchilla",
    showOnFullscreen: false,
    sizePercent: 100,
  });
});

test("型が違う値は既定値になる", () => {
  assert.deepEqual(
    parseSettings({ character: "bird", showOnFullscreen: "yes", sizePercent: "big" }),
    DEFAULT_SETTINGS,
  );
});

test("sizePercent: 範囲外は端の値、小数は四捨五入", () => {
  assert.equal(parseSettings({ sizePercent: 300 }).sizePercent, 200);
  assert.equal(parseSettings({ sizePercent: 10 }).sizePercent, 50);
  assert.equal(parseSettings({ sizePercent: 75.6 }).sizePercent, 76);
});

test("sizePercent: NaN や Infinity は既定値になる", () => {
  assert.equal(parseSettings({ sizePercent: Number.NaN }).sizePercent, 100);
  assert.equal(parseSettings({ sizePercent: Number.POSITIVE_INFINITY }).sizePercent, 100);
});

test("知らない項目は捨てられる", () => {
  assert.deepEqual(parseSettings({ ...DEFAULT_SETTINGS, evil: 1 }), DEFAULT_SETTINGS);
});