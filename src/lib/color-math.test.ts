import test from "node:test";
import assert from "node:assert/strict";
import { contrastRatio, hexToHsv, hsvToHex, normalizeHexInput, readableOn } from "./color-math.ts";

test("hex vstup přijme zkrácený i plný zápis, jinak null", () => {
  assert.equal(normalizeHexInput("#ABC"), "#aabbcc");
  assert.equal(normalizeHexInput("a1b2c3"), "#a1b2c3");
  assert.equal(normalizeHexInput(" #FFD24D "), "#ffd24d");
  assert.equal(normalizeHexInput("#12"), null);
  assert.equal(normalizeHexInput("#12345g"), null);
  assert.equal(normalizeHexInput(""), null);
});

test("HSV a zpět dává stejnou barvu pro paletu avatarů", () => {
  for (const hex of ["#ff5d73", "#ffd24d", "#3ddc97", "#3fc1ff", "#a87bff", "#16132b", "#ffffff", "#000000", "#9aa4b8"]) {
    const hsv = hexToHsv(hex);
    assert.ok(hsv, hex);
    assert.equal(hsvToHex(hsv), hex);
  }
});

test("základní odstíny mají správný úhel", () => {
  assert.equal(Math.round(hexToHsv("#ff0000")!.h), 0);
  assert.equal(Math.round(hexToHsv("#00ff00")!.h), 120);
  assert.equal(Math.round(hexToHsv("#0000ff")!.h), 240);
  assert.equal(hexToHsv("nope"), null);
});

test("hsvToHex ošetří přetečení úhlu a krajní hodnoty", () => {
  assert.equal(hsvToHex({ h: 360, s: 1, v: 1 }), "#ff0000");
  assert.equal(hsvToHex({ h: -120, s: 1, v: 1 }), "#0000ff");
  assert.equal(hsvToHex({ h: 0, s: 5, v: 9 }), "#ff0000");
});

test("kontrast a čitelný text", () => {
  assert.ok(contrastRatio("#000000", "#ffffff") > 20.9);
  assert.equal(readableOn("#ffd24d"), "#0b0818");
  assert.equal(readableOn("#2e3a9e"), "#ffffff");
});
