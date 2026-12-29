import { expect, test } from "vitest";
import { isGardenOpen, waitingSeeds } from "../systems/storyGarden";
import { currentQuest } from "../systems/questSystem";
import { projects } from "../data/quests";
import { restoredGame, yardGame } from "./devShortcuts";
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
  expect(currentQuest(yardGame(1))).toBe(projects.yard[0]);
  expect(currentQuest(yardGame(5))).toBe(projects.yard[4]);
  expect(yardGame(5).board).toContain("rope-crate");
  expect(yardGame(5).board).toContain("fruit-basket");
});
