import { test } from "node:test";
import * as assert from "node:assert/strict";
import { clampSizePercent, windowSizeFor } from "./displaySize.ts";

test("範囲内の値はそのまま", () => {
  assert.equal(clampSizePercent(100), 100);
});

test("下限と上限で止まる", () => {
  assert.equal(clampSizePercent(10), 50);
  assert.equal(clampSizePercent(500), 200);
});

test("小数は四捨五入される", () => {
  assert.equal(clampSizePercent(75.6), 76);
});

test("100% のウィンドウは 100px", () => {
  assert.deepEqual(windowSizeFor(100), { width: 100, height: 100 });
});

test("50% と 200% のウィンドウの大きさ", () => {
  assert.deepEqual(windowSizeFor(50), { width: 50, height: 50 });
  assert.deepEqual(windowSizeFor(200), { width: 200, height: 200 });
});

test("範囲外の倍率でも、ウィンドウの大きさは範囲内に収まる", () => {
  assert.deepEqual(windowSizeFor(300), { width: 200, height: 200 });
});