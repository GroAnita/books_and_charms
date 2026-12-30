import { describe, expect, it } from "vitest";
import { getItem, items } from "../data/items";
import { stopsAtMedium } from "../data/recipes";
import { projects, rooms } from "../data/quests";
import { newGame } from "./bingoSystem";
import { REFILL_MS } from "./energySystem";
import {
  HOLDS,
  REST_MS,
  buildIn,
  growthOf,
  largestSize,
  needsPart,
  parseGenerators,
  recipeFor,
  takeOne,
} from "./growSystem";

const NOW = 1_000_000;
const generators = items.filter(({ produces }) => produces).map(({ id }) => id);

describe("what is left in a generator", () => {
  it("is small and full at first, and empties one tap at a time", () => {
    let state = newGame(["toolbox"], NOW);
    for (let tap = 0; tap < HOLDS[1]; tap++) {
      const next = takeOne(state, "toolbox", NOW);
      expect(next).not.toBeNull();
      state = { ...state, generators: next! };
    }
    expect(growthOf(state, "toolbox", NOW).left).toBe(0);
    expect(takeOne(state, "toolbox", NOW)).toBeNull();
    expect(growthOf(state, "inkwell", NOW).left).toBe(HOLDS[1]);
  });

  it("comes back one a minute, also while away, and stops when full", () => {
    const empty = { size: 1, parts: [], left: 0, since: NOW } as const;
    const state = { generators: { toolbox: { ...empty, parts: [] } } };
    expect(growthOf(state, "toolbox", NOW + REST_MS - 1).left).toBe(0);
    const later = growthOf(state, "toolbox", NOW + REST_MS * 2.5);
    expect(later.left).toBe(2);
    expect(later.since).toBe(NOW + REST_MS * 2);
    expect(growthOf(state, "toolbox", NOW + REST_MS * 999).left).toBe(HOLDS[1]);
    expect(growthOf(state, "toolbox", NOW - 5000).left).toBe(0);
  });

  it("comes back faster than energy, so energy is what decides", () => {
    expect(REST_MS).toBeLessThan(REFILL_MS);
  });
});

describe("recipes", () => {
  it("fit in every generator, and stop at its largest size", () => {
    expect(generators).toHaveLength(44);
    for (const id of generators) {
      expect(recipeFor(id, 1).length).toBeGreaterThan(0);
      const large = recipeFor(id, 2);
      expect(large.length > 0, id).toBe(largestSize(id) === 3);
      for (const [itemId] of [...recipeFor(id, 1), ...large]) {
        expect(getItem(itemId).produces).toBeUndefined();
      }
    }
  });

  it("ask for one piece of its own to become large", () => {
    expect(recipeFor("tea-cupboard", 2)).toContainEqual(["round-teapot", 1]);
    expect(recipeFor("toolbox", 2)).toContainEqual(["tool-kit", 2]);
    expect(recipeFor("inkwell", 2)).toContainEqual(["book-stack", 2]);
  });

  it("stop at medium only when the first three rooms are the last ones", () => {
    const later = rooms
      .slice(3)
      .flatMap((room) => projects[room].flatMap(({ brings = [] }) => brings));
    const early = rooms
      .slice(0, 3)
      .flatMap((room) => projects[room].flatMap(({ brings = [] }) => brings));
    const ends = [...new Set(early)].filter((id) => !later.includes(id));
    expect([...stopsAtMedium].sort()).toEqual(ends.sort());
  });
});

describe("building", () => {
  it("takes pieces one at a time, in any order, and then grows and is full", () => {
    let state = newGame(["hammer", "log", "log", "wood-basket", "log"], NOW);
    state = { ...state, generators: takeOne(state, "wood-basket", NOW)! };
    const first = buildIn(state, 0, 3, NOW)!;
    expect(first.hasGrown).toBe(false);
    expect(first.state.board[0]).toBeNull();
    const second = buildIn(first.state, 1, 3, NOW)!;
    expect(second.hasGrown).toBe(false);
    const third = buildIn(second.state, 2, 3, NOW)!;
    expect(third.hasGrown).toBe(true);
    expect(growthOf(third.state, "wood-basket", NOW)).toEqual({
      size: 2,
      parts: [],
      left: HOLDS[2],
      since: NOW,
    });
    expect(third.state.board).toEqual([null, null, null, "wood-basket", "log"]);
  });

  it("refuses what is not needed", () => {
    const state = newGame(["hammer", "hammer", "toolbox", "twig", "plank"], NOW);
    expect(buildIn(state, 3, 2, NOW)).toBeNull();
    expect(buildIn(state, 0, 1, NOW)).toBeNull();
    expect(buildIn(state, 0, 5, NOW)).toBeNull();
    const once = buildIn(state, 0, 2, NOW)!.state;
    expect(buildIn(once, 1, 2, NOW)).toBeNull();
    expect(needsPart(once, "toolbox", "plank")).toBe(true);
    expect(needsPart(once, "toolbox", "hammer")).toBe(false);
  });
});

describe("saved generators", () => {
  it("leave out what cannot be used", () => {
    const good = { size: 1, parts: ["hammer"], left: 3, since: 5 };
    const saved = {
      toolbox: good,
      twig: good,
      renamed: good,
      inkwell: { ...good, size: 7 },
      "wood-basket": { ...good, left: "many" },
      "furniture-crate": { ...good, size: 3, left: 999 },
      "tea-cupboard": { ...good, parts: ["hammer", "hammer", "twig"] },
    };
    expect(parseGenerators(saved)).toEqual({
      toolbox: good,
      "furniture-crate": { size: 2, parts: [], left: HOLDS[2], since: 5 },
      "tea-cupboard": good,
    });
    expect(parseGenerators("nothing")).toEqual({});
  });
});
