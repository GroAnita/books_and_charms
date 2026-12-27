import { describe, expect, it } from "vitest";
import { getItem, items } from "../data/items";
import { startingBoard } from "../data/startingBoard";
import { COLUMNS, ROWS, dropPiece, mergeItems, type Board } from "./mergeSystem";

describe("mergeItems", () => {
  it.each([
    ["twig", "twig", "log"],
    ["log", "log", "plank"],
    ["plank", "plank", "plank-stack"],
    ["plank-stack", "plank-stack", "bookshelf"],
    ["mallet", "mallet", "hammer"],
    ["twig", "plank", null],
    ["bookshelf", "bookshelf", null],
  ])("%s + %s gives %s", (first, second, expected) => {
    expect(mergeItems(getItem(first), getItem(second))).toBe(expected);
  });
});

describe("dropPiece", () => {
  const board: Board = ["twig", "twig", "plank", null];

  it("empties the source and upgrades the target on a merge", () => {
    expect(dropPiece(board, 0, 1)).toEqual({
      kind: "merged",
      board: [null, "log", "plank", null],
      itemId: "log",
    });
  });

  it("moves a piece to an empty cell", () => {
    expect(dropPiece(board, 0, 3)).toEqual({
      kind: "moved",
      board: [null, "twig", "plank", "twig"],
    });
  });

  it.each([
    ["the same cell", 0, 0],
    ["a different item", 0, 2],
    ["a cell outside the board", 0, 99],
    ["an empty source cell", 3, 0],
  ])("rejects %s", (_label, from, to) => {
    expect(dropPiece(board, from, to)).toEqual({ kind: "rejected" });
  });

  it("rejects two final-level items", () => {
    expect(dropPiece(["bookshelf", "bookshelf"], 0, 1)).toEqual({
      kind: "rejected",
    });
  });
});

describe("game data", () => {
  it("has unique item IDs", () => {
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
  });

  it("starts with a full-size board of known items", () => {
    expect(startingBoard).toHaveLength(COLUMNS * ROWS);
    for (const id of startingBoard) if (id) expect(() => getItem(id)).not.toThrow();
  });
});
