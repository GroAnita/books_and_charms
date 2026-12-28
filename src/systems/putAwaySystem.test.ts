import { describe, expect, it } from "vitest";
import { putAway, takeBack } from "./putAwaySystem";

describe("putAway", () => {
  it("takes one piece off the board", () => {
    const board = ["twig", "twig", null];
    expect(putAway(board, 1)).toEqual({
      board: ["twig", null, null],
      itemId: "twig",
    });
    expect(board).toEqual(["twig", "twig", null]);
  });

  it.each(["toolbox", "sewing-basket", "magic-spark"])("keeps a %s", (id) => {
    expect(putAway([id], 0)).toBeNull();
  });

  it("does nothing for an empty cell or outside the board", () => {
    expect(putAway([null], 0)).toBeNull();
    expect(putAway(["twig"], -1)).toBeNull();
  });
});

describe("takeBack", () => {
  it("uses the last empty cell", () => {
    expect(takeBack([null, null, "log"], "twig")).toEqual({
      board: [null, "twig", "log"],
      cell: 1,
    });
  });

  it("waits when the board is full", () => {
    expect(takeBack(["log"], "twig")).toBeNull();
  });
});
