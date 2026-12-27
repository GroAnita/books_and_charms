import { describe, expect, it } from "vitest";
import { startingBoard } from "../data/startingBoard";
import { parseGameState } from "./saveGame";

describe("parseGameState", () => {
  it("keeps a valid save as it was", () => {
    const state = { board: startingBoard, completedQuests: ["a-quest"] };
    expect(parseGameState(state)).toEqual(state);
  });

  it("loads a save from before quests existed", () => {
    expect(parseGameState({ board: startingBoard })).toEqual({
      board: startingBoard,
      completedQuests: [],
    });
  });

  it("empties cells whose item no longer exists", () => {
    const board = [...startingBoard];
    board[0] = "renamed-item";
    const expected = [...startingBoard];
    expected[0] = null;
    expect(parseGameState({ board })?.board).toEqual(expected);
  });

  it.each([
    ["no save", undefined],
    ["a missing board", {}],
    ["a board of the wrong size", { board: ["twig"] }],
    ["something that is not a save", "twig"],
  ])("ignores %s", (_label, saved) => {
    expect(parseGameState(saved)).toBeNull();
  });
});
