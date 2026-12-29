import { expect, test } from "vitest";
import { isGardenOpen, waitingSeeds } from "../systems/storyGarden";
import { restoredGame } from "./devShortcuts";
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
