import { expect, test } from "vitest";
import { fitScreen } from "./screen";

test("a screen of the usual shape shows just the game", () => {
  const screen = fitScreen({ width: 360, height: 640, top: 0, bottom: 0 });
  expect(screen).toEqual({ width: 720, height: 1280, left: 0, above: 0 });
});

test("a tall phone shows more above and below, clear of the notch", () => {
  const screen = fitScreen({ width: 428, height: 926, top: 47, bottom: 34 });
  expect(screen.width).toBe(720);
  expect(screen.height).toBe(1558);
  const units = 720 / 428;
  expect(screen.above).toBeGreaterThan(47 * units);
  expect(1558 - 1280 - screen.above).toBeGreaterThan(34 * units);
});

test("a short phone shows more at the sides, also clear of the clock", () => {
  const screen = fitScreen({ width: 375, height: 667, top: 20, bottom: 0 });
  expect(screen.width).toBeGreaterThan(720);
  expect(screen.above).toBeGreaterThanOrEqual(39);
});

test("it never shows more than the backgrounds cover", () => {
  const wide = fitScreen({ width: 1600, height: 900, top: 0, bottom: 0 });
  expect(wide).toEqual({ width: 840, height: 1280, left: 60, above: 0 });
  const tall = fitScreen({ width: 300, height: 900, top: 0, bottom: 0 });
  expect(tall).toEqual({ width: 720, height: 1730, left: 0, above: 225 });
});
