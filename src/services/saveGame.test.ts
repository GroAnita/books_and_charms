import { describe, expect, it } from "vitest";
import { startingBoard } from "../data/startingBoard";
import { parseGameState } from "./saveGame";

describe("parseGameState", () => {
  it("keeps a valid board as it was", () => {
    expect(parseGameState({ board: startingBoard })).toEqual({
      board: startingBoard,
    });
  });

  it("empties cells whose item no longer exists", () => {
    const board = [...startingBoard];
    board[0] = "renamed-item";
    const expected = [...startingBoard];
    expected[0] = null;
    expect(parseGameState({ board })).toEqual({ board: expected });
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
