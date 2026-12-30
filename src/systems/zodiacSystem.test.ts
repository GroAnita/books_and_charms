import { expect, it } from "vitest";
import { projects } from "../data/quests";
import { signs } from "../data/zodiac";
import { newGame } from "./bingoSystem";
import {
  chooseSign,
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
  ).toEqual({ hasMet: true, sign: null, awake: ["leo", "aries"], companion: "leo" });
});

it("has all twelve signs", () => {
  expect(new Set(signs.map(({ id }) => id)).size).toBe(12);
});
