import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const css = fs.readFileSync(
  new URL("../app/globals.css", import.meta.url),
  "utf8",
);
function property(selector: string, name: string) {
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]+)\}/g)];
  const rule = rules.find((r) => r[1].trim() === selector);
  assert.ok(rule, `Missing ${selector}`);
  const value = rule[2]
    .match(new RegExp(`(?:^|;)\\s*${name}:\\s*([^;]+)`))?.[1]
    .trim();
  assert.ok(value, `Missing ${name} for ${selector}`);
  return value;
}
function luminance(hex: string) {
  assert.match(hex, /^#[a-f0-9]{6}$/i);
  const rgb = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
test("Core small-text palettes meet 4.5:1 contrast on their known surfaces", () => {
  const pairs = [
    ["muted", property(":root", "--muted"), property(":root", "--bg")],
    ["navigation labels", property(".nav-label", "color"), "#ffffff"],
    ["sidebar footer", property(".sidebar-footer", "color"), "#ffffff"],
    ["topbar", property(".topbar-title", "color"), property(":root", "--bg")],
    [
      "notices",
      property(".notice p", "color"),
      property(".notice", "background"),
    ],
    [
      "beta badge",
      property(".release-pill", "color"),
      property(".release-pill", "background"),
    ],
  ];
  for (const [label, foreground, background] of pairs)
    assert.ok(
      contrast(foreground, background) >= 4.5,
      `${label} contrast is ${contrast(foreground, background).toFixed(2)}`,
    );
});
