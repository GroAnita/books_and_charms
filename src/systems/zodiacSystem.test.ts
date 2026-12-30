import { expect, it } from "vitest";
import { projects } from "../data/quests";
import { getItem } from "../data/items";
import { dreamOf, signs, wishes } from "../data/zodiac";
import { guardianGame } from "../services/devShortcuts";
import { bringGenerators, startNextProject } from "./questSystem";
import { newGame } from "./bingoSystem";
import {
  canWake,
  chooseSign,
  currentWish,
  grantWish,
  guardianOutside,
  hasStarQuests,
  invite,
  isStarReady,
  starGenerators,
  wake,
  hatchFirst,
  isEggWaiting,
  isWelcomeDue,
  newZodiac,
  parseZodiac,
} from "./zodiacSystem";

const shrineDone = {
  ...newGame([null]),
  project: "zodiac" as const,
  completedQuests: projects.zodiac.slice(0, 5).map(({ id }) => id),
};

it("welcomes the player once, and only in the sanctuary", () => {
  const zodiac = newZodiac();
  expect(isWelcomeDue({ project: "zodiac", zodiac })).toBe(true);
  expect(isWelcomeDue({ project: "shelf", zodiac })).toBe(false);
  const met = { ...zodiac, hasMet: true };
  expect(isWelcomeDue({ project: "zodiac", zodiac: met })).toBe(false);
});

it("hatches the egg of the chosen sign, once", () => {
  expect(isEggWaiting(shrineDone)).toBe(true);
  expect(hatchFirst(shrineDone)).toBeNull();
  const hatched = hatchFirst(chooseSign(shrineDone, "leo"))!;
  expect(hatched.zodiac.awake).toEqual(["leo"]);
  expect(hatched.zodiac.companion).toBe("leo");
  expect(isEggWaiting(hatched)).toBe(false);
  expect(hatchFirst(chooseSign(hatched, "virgo"))).toBeNull();
});

it("does not hatch anything before the shrine is restored", () => {
  const early = { ...shrineDone, completedQuests: [] };
  expect(hatchFirst(chooseSign(early, "leo"))).toBeNull();
});

it("changing the sign later does not move the guardian", () => {
  const hatched = hatchFirst(chooseSign(shrineDone, "leo"))!;
  expect(chooseSign(hatched, "pisces").zodiac.companion).toBe("leo");
});

it("keeps what can be used from a save", () => {
  expect(parseZodiac(null)).toEqual(newZodiac());
  expect(
    parseZodiac({ hasMet: true, sign: "dragon", awake: ["leo", 3, "aries"], companion: "libra" }),
  ).toEqual({ hasMet: true, sign: null, awake: ["leo", "aries"], companion: "leo", wishes: 0 });
  // Two guardians are too few for a wish.
  expect(parseZodiac({ awake: ["leo", "aries"], wishes: 2 }).wishes).toBe(0);
});

it("has all twelve signs", () => {
  expect(new Set(signs.map(({ id }) => id)).size).toBe(12);
});

const cost = (id: string) => 2 ** (getItem(id).level - 1);
const zodiacIds = projects.zodiac.map(({ id }) => id);

it("every egg dreams of four different pieces, worth 144 energy", () => {
  for (const { id } of signs) {
    expect(new Set(dreamOf(id)).size).toBe(4);
    expect(dreamOf(id).reduce((sum, item) => sum + cost(item), 0)).toBe(144);
  }
  expect(wishes.map(({ itemId }) => cost(itemId))).toEqual([512, 512, 512]);
});

it("wakes a guardian once, with its pieces", () => {
  const state = guardianGame(1);
  expect(canWake(state, "aries")).toBe(true);
  expect(canWake(state, "taurus")).toBe(false);
  const next = wake(state, "aries")!;
  expect(next.zodiac.awake).toEqual(["gemini", "aries"]);
  expect(next.zodiac.companion).toBe("gemini");
  expect(next.board.some((id) => id && dreamOf("aries").includes(id))).toBe(false);
  expect(wake({ ...next, board: state.board }, "aries")).toBeNull();
  expect(invite(next, "aries").zodiac.companion).toBe("aries");
  expect(invite(next, "leo")).toBe(next);
});

it("keeps the sanctuary's pieces for the star quests when leaving it", () => {
  const board = ["zodiac-fallen-star", "tea-tin", "zodiac-celestial-nest", null];
  const state = {
    ...newGame(board),
    project: "zodiac" as const,
    completedQuests: zodiacIds,
  };
  expect(startNextProject(state).board).toEqual([
    "zodiac-fallen-star",
    null,
    "zodiac-celestial-nest",
    null,
  ]);
  expect(starGenerators(state)).toHaveLength(6);
  const brought = bringGenerators({ ...state, board: Array(9).fill(null) });
  expect(brought?.cells).toHaveLength(6);
});

it("has a wish after four, eight and twelve guardians", () => {
  expect(currentWish(guardianGame(3))).toBeNull();
  expect(currentWish(guardianGame(4))).toBe(wishes[0]);
  expect(currentWish(guardianGame(7))).toBeNull();
  expect(currentWish(guardianGame(8))).toBe(wishes[1]);
  const granted = grantWish(guardianGame(4))!;
  expect(granted.zodiac.wishes).toBe(1);
  expect(granted.board).not.toContain("zodiac-eternal-starlight");
  expect(grantWish(granted)).toBeNull();
});

it("tidies the star pieces away after the last wish", () => {
  const state = guardianGame(12);
  expect(isStarReady(state)).toBe(true);
  const done = grantWish(state)!;
  expect(hasStarQuests(done)).toBe(false);
  expect(done.board.filter((id) => id !== null).sort()).toEqual([
    "inkwell",
    "toolbox",
    "twig-tree",
  ]);
  expect(bringGenerators(done)).toBeNull();
  expect(guardianOutside(done)).toBe("gemini");
});

it("can always be played to the end", () => {
  let state = guardianGame(1);
  for (const { id } of signs) {
    if (id === "gemini") continue;
    const board = [...state.board];
    dreamOf(id).forEach((item, index) => (board[index] = item));
    state = wake({ ...state, board }, id)!;
  }
  for (const { itemId } of wishes) {
    state = grantWish({ ...state, board: [itemId, ...state.board.slice(1)] })!;
  }
  expect(hasStarQuests(state)).toBe(false);
});
