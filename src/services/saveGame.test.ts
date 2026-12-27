import { describe, expect, it } from "vitest";
import { startingBoard } from "../data/startingBoard";
import { newCard, newGame } from "../systems/bingoSystem";
import { parseGameState } from "./saveGame";

describe("parseGameState", () => {
  it("keeps a valid save as it was", () => {
    const card = newCard();
    card[0] = { challengeId: "cat", read: true, title: "Emma" };
    const state = {
      board: startingBoard,
      completedQuests: ["a-quest"],
      card,
      finishedCards: [card],
    };
    expect(parseGameState(state)).toEqual(state);
  });

  it("loads a save from before quests and bingo existed", () => {
    expect(parseGameState({ board: startingBoard })).toEqual(
      newGame(startingBoard),
    );
  });

  it("locks a square again when its challenge no longer exists", () => {
    const card = newCard();
    card[0] = { challengeId: "renamed", read: true, title: "" };
    const saved = { board: startingBoard, card };
    expect(parseGameState(saved)?.card).toEqual(newCard());
  });

  it("empties cells whose item no longer exists", () => {
    const board = [...startingBoard];
    board[0] = "renamed-item";
    const expected = [...startingBoard];
    expected[0] = null;
    expect(parseGameState({ board })?.board).toEqual(expected);
  });

  it("adds a generator that is newer than the save", () => {
    const board = startingBoard.map((id) => (id === "inkwell" ? null : id));
    expect(parseGameState({ board })?.board).toEqual(startingBoard);
  });

  it("keeps a full board as it was when a generator is missing", () => {
    const board = Array(startingBoard.length).fill("twig");
    expect(parseGameState({ board })?.board).toEqual(board);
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
