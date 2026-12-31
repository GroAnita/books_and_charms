import { expect, test } from "vitest";
import { isGardenOpen, waitingSeeds } from "../systems/storyGarden";
import { currentQuest } from "../systems/questSystem";
import { projects } from "../data/quests";
import { canChangeTheme, isCardDone } from "../systems/bingoSystem";
import { getItem } from "../data/items";
import { growthOf } from "../systems/growSystem";
import {
  finishedCardGame,
  growingGame,
  restoredGame,
  roomGame,
} from "./devShortcuts";
import { parseGameState } from "./saveGame";

test("the test game has an open garden and one waiting seed", () => {
  const state = restoredGame();
  expect(isGardenOpen(state)).toBe(true);
  expect(waitingSeeds(state)).toHaveLength(1);
  expect(state.card.filter((square) => square && !square.read)).toHaveLength(3);
});

test("the test game can be saved and loaded", () => {
  const state = restoredGame();
  expect(parseGameState(state)).toEqual(state);
});

test("the yard test game starts at the chosen stage", () => {
  expect(currentQuest(roomGame("yard", 1))).toBe(projects.yard[0]);
  expect(currentQuest(roomGame("yard", 5))).toBe(projects.yard[4]);
  expect(roomGame("yard", 5).board).toContain("rope-crate");
  expect(roomGame("yard", 5).board).toContain("fruit-basket");
});

test("the bingo test game has a finished card that cannot pay twice", () => {
  const state = finishedCardGame();
  expect(isCardDone(state.card)).toBe(true);
  expect(canChangeTheme(state)).toBe(false);
  expect(state.claimedRewards).toContain("card");
});

test("the conservatory test game starts at the chosen stage", () => {
  const state = roomGame("conservatory", 10);
  expect(currentQuest(state)).toBe(projects.conservatory[9]);
  expect(state.completedQuests).toContain("academy-familiars");
  expect(state.board).toContain("silk-nest");
  expect(parseGameState(state)).toEqual(state);
});

test("the observatory test game starts at the chosen stage", () => {
  const state = roomGame("observatory", 10);
  expect(currentQuest(state)).toBe(projects.observatory[9]);
  expect(state.completedQuests).toContain("conservatory-book");
  expect(state.board).toContain("planet-chest");
  expect(parseGameState(state)).toEqual(state);
});

test("the archives test game starts at the chosen stage", () => {
  const state = roomGame("archives", 10);
  expect(currentQuest(state)).toBe(projects.archives[9]);
  expect(state.completedQuests).toContain("observatory-book");
  expect(state.board).toContain("relic-suitcase");
  expect(parseGameState(state)).toEqual(state);
});

test("the story test game starts at the chosen stage, without who has left", () => {
  const state = roomGame("story", 10);
  expect(currentQuest(state)).toBe(projects.story[9]);
  expect(state.completedQuests).toContain("archives-book");
  expect(state.board).toContain("feather-basket");
  expect(state.board).not.toContain("star-bucket");
  expect(state.metShopkeeper).toBe(true);
  expect(roomGame("story", 1).metShopkeeper).toBe(false);
  expect(parseGameState(state)).toEqual(state);
});

test("the zodiac test game has an egg that hatched before the last stage", () => {
  const state = roomGame("zodiac", 6);
  expect(currentQuest(state)).toBe(projects.zodiac[5]);
  expect(state.board).toContain("zodiac-celestial-nest");
  expect(state.zodiac.companion).toBe("gemini");
  expect(roomGame("zodiac", 1).zodiac.hasMet).toBe(false);
  expect(parseGameState(state)).toEqual(state);
});

test("the academy test game comes after every other room", () => {
  const state = roomGame("academy", 9);
  expect(currentQuest(state)).toBe(projects.academy[8]);
  expect(state.completedQuests).toContain("yard-dragons");
  expect(state.board).toContain("velvet-pouch");
  expect(parseGameState(state)).toEqual(state);
});

test("the generators test game has every size, and one that rests", () => {
  const state = growingGame();
  const found = state.board
    .filter((id) => id !== null && getItem(id).produces)
    .map((id) => growthOf(state, id!, Date.now()));
  expect(new Set(found.map(({ size }) => size))).toEqual(new Set([1, 2, 3]));
  expect(found.some(({ left }) => left === 0)).toBe(true);
  expect(parseGameState(state)).toEqual(state);
});

test("generators in the room test games are as large as they get", () => {
  const state = roomGame("academy", 1);
  expect(growthOf(state, "vial-crate", Date.now()).size).toBe(3);
  expect(growthOf(state, "rope-crate", Date.now()).size).toBe(2);
});
