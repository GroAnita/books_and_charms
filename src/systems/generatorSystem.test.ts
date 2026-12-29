import { describe, expect, it } from "vitest";
import { getItem, items } from "../data/items";
import { mendFloor, rollOutRug } from "../data/quests";
import { newGame } from "./bingoSystem";
import { chooseProduct, produceItem } from "./generatorSystem";
import { COLUMNS, ROWS, type Board } from "./mergeSystem";

const emptyBoard = (): Board => Array(COLUMNS * ROWS).fill(null);

describe("produceItem", () => {
  it("puts a mallet in the nearest empty cell", () => {
    const board: Board = emptyBoard().fill("twig");
    board[COLUMNS + 1] = "toolbox";
    board[0] = null; // diagonal neighbour
    board[2 * COLUMNS + 1] = null; // directly below, so closer
    const before = [...board];

    const result = produceItem(board, COLUMNS + 1);

    expect(result?.cell).toBe(2 * COLUMNS + 1);
    expect(result?.itemId).toBe("mallet");
    expect(result?.board[2 * COLUMNS + 1]).toBe("mallet");
    expect(result?.board[COLUMNS + 1]).toBe("toolbox");
    expect(board).toEqual(before);
  });

  it("does not treat the end of one row as next to the start of another", () => {
    const board: Board = emptyBoard().fill("twig");
    board[COLUMNS - 1] = "toolbox";
    board[COLUMNS] = null; // next in the list, but on the far side of the board
    board[COLUMNS - 3] = null;
    expect(produceItem(board, COLUMNS - 1)?.cell).toBe(COLUMNS - 3);
  });

  it("makes nothing when the board is full", () => {
    const board: Board = emptyBoard().fill("twig");
    board[COLUMNS + 1] = "toolbox";
    expect(produceItem(board, COLUMNS + 1)).toBeNull();
  });

  it("makes nothing from an ordinary item or an empty cell", () => {
    const board = emptyBoard();
    board[0] = "twig";
    expect(produceItem(board, 0)).toBeNull();
    expect(produceItem(board, 1)).toBeNull();
  });

  it("only has generators that produce known items", () => {
    for (const { produces, surprise } of items) {
      if (produces) expect(() => getItem(produces)).not.toThrow();
      if (surprise) expect(() => getItem(surprise)).not.toThrow();
    }
  });
});

describe("chooseProduct", () => {
  const rug = (board: Board) => ({
    ...newGame(board),
    project: "corner" as const,
    completedQuests: [mendFloor.id],
  });
  const basket = "sewing-basket";
  const low = () => 0.1;
  const high = () => 0.9;

  it("makes a button now and then while a task needs one", () => {
    expect(chooseProduct(rug([]), basket, low)).toBe("button");
    expect(chooseProduct(rug([]), basket, high)).toBe("needle");
  });

  it("stops when there are enough buttons on the board", () => {
    expect(chooseProduct(rug(["button", "button"]), basket, low)).toBe(
      "needle",
    );
    expect(chooseProduct(rug(["button-pile"]), basket, low)).toBe("needle");
    expect(chooseProduct(rug(["button"]), basket, low)).toBe("button");
  });

  it("makes only buttons when nothing else is needed", () => {
    const sewn = ["cushion", "cushion", "cushion"];
    expect(chooseProduct(rug(sewn), basket, high)).toBe("button");
  });

  it("has no surprises when no task needs them", () => {
    expect(chooseProduct(newGame([]), basket, low)).toBe("needle");
    expect(chooseProduct(newGame([]), "toolbox", low)).toBe("mallet");
    const done = { ...rug([]), completedQuests: [mendFloor.id, rollOutRug.id] };
    expect(chooseProduct(done, basket, low)).toBe("button");
  });
});
