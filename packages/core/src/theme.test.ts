import assert from "node:assert/strict";
import { test } from "node:test";
import { colorsIn, contrast, darkTheme, lightTheme, suggestThemes } from "./index.ts";

/** A picture made of so many pixels of each color. */
const picture = (parts: [hex: string, count: number, alpha?: number][]) =>
  parts.flatMap(([hex, count, alpha = 255]) => {
    const rgb = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
    return Array.from({ length: count }, () => [...rgb, alpha]).flat();
  });

test("finds the exact colors of a logo, most used first", () => {
  const logo = picture([
    ["#FFFFFF", 5000],
    ["#D62828", 2000],
    ["#D52727", 50], // The same red to the eye.
    ["#F77F00", 1200],
    ["#003049", 900],
    ["#EB9494", 90], // The soft edge between the red and the white.
    ["#00FF00", 800, 100], // See-through.
  ]);
  assert.deepEqual(colorsIn(logo), ["#D62828", "#F77F00", "#003049"]);
  assert.deepEqual(colorsIn(picture([["#FFFFFF", 100]])), []);
  assert.deepEqual(colorsIn([]), []);
});

test("suggests three different themes, even for a logo with one color", () => {
  for (const colors of [
    ["#D62828", "#F77F00", "#003049"],
    ["#000000", "#D62828"],
    ["#1E3A8A"],
    ["#000000"],
    ["#F2B632"],
    ["#808080", "#111111"],
    ["#1F4E5F", "#F6E7CB", "#E2703A"],
    ["#FFE9B0"],
  ]) {
    const themes = suggestThemes(colors);
    assert.equal(new Set(themes.map(({ main }) => main)).size, 3, colors.join());
    for (const { main, second } of themes) assert.notEqual(main, second);
  }
  assert.equal(suggestThemes(["#000000", "#D62828"])[0]?.main, "#D62828");
  // Cream is only ever the highlight.
  const cafe = suggestThemes(["#F6E7CB", "#1F4E5F"]);
  assert.equal(cafe[0]?.main, "#1F4E5F");
  assert.ok(cafe.every(({ main }) => main !== "#F6E7CB"));
  assert.deepEqual(suggestThemes([]), []);
});

test("text stays readable in any theme", () => {
  const steps = ["00", "33", "66", "99", "CC", "FF"];
  const colors = steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)));
  for (const [index, main] of colors.entries()) {
    const second = colors[(index * 7 + 5) % colors.length] ?? main;
    const light = lightTheme({ main, second });
    const dark = darkTheme({ main, second });
    const pairs = [
      [light["--accent"], light["--on-accent"], 4],
      [light["--second"], light["--on-second"], 4],
      [light["--mark"], light["--on-mark"], 4],
      [light["--mark"], light["--accent"], 3],
      [light["--ink"], light["--ground"], 7],
      [light["--soft"], light["--ground"], 4.5],
      [light["--accent"], "#ffffff", 1.2],
      [dark["--accent"], dark["--on-accent"], 4],
      [dark["--accent"], dark["--surface"], 4],
      [dark["--ink"], dark["--surface"], 7],
      [dark["--soft"], dark["--surface"], 4.5],
    ] as const;
    for (const [one, other, least] of pairs) {
      const actual = contrast(one, other);
      assert.ok(actual >= least, `${main} + ${second}: ${one} on ${other} is ${actual}`);
    }
  }
});
