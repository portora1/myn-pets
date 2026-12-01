import { test } from "node:test";
import * as assert from "node:assert/strict";
import { nextMotion } from "./motion.ts";

test("click: idle → walk", () => {
  assert.equal(nextMotion("idle", { type: "click" }), "walk");
});
test("click: walk → idle", () => {
  assert.equal(nextMotion("walk", { type: "click" }), "idle");
});
test("click: drag 中は無視", () => {
  assert.equal(nextMotion("drag", { type: "click" }), "drag");
});
test("dragStart: どの状態からでも drag", () => {
  assert.equal(nextMotion("idle", { type: "dragStart" }), "drag");
  assert.equal(nextMotion("walk", { type: "dragStart" }), "drag");
});
test("dragEnd: drag → idle", () => {
  assert.equal(nextMotion("drag", { type: "dragEnd" }), "idle");
});
test("dragEnd: drag 以外は変わらない", () => {
  assert.equal(nextMotion("idle", { type: "dragEnd" }), "idle");
  assert.equal(nextMotion("walk", { type: "dragEnd" }), "walk");
});