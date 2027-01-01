import { describe, expect, it } from "vitest";
import { startingBoard } from "../data/startingBoard";
import { newCard, newGame } from "../systems/bingoSystem";
import { parseGameState } from "./saveGame";

describe("parseGameState", () => {
  it("keeps a valid save as it was", () => {
    const card = newCard();
    card[0] = {
      challengeId: "cat",
      read: true,
      title: "Emma",
      readOn: "2026-12-29",
      plant: "midnight-lily",
      rating: 4,
    };
    const state = {
      board: startingBoard,
      project: "corner",
      completedQuests: ["a-quest"],
      completedTasks: ["a-task"],
      card,
      claimedRewards: ["square-0"],
      finishedCards: [card],
      cardThemes: ["autumn", "cat"],
      energy: { amount: 7, since: 1000 },
      lastGiftDay: "2026-12-27",
      request: { day: "2026-12-27", itemId: "booklet", done: true },
      metShopkeeper: true,
      generators: {
        toolbox: { size: 2, parts: ["tool-kit"], left: 9, since: 1000 },
      },
      chest: { pieces: ["book", "twig"], producers: ["feather-basket"] },
      openSlots: { pieces: 7, producers: 6 },
      coins: 42,
      letters: {
        sent: 4,
        day: "2026-12-30",
        hasLetter: true,
        isRead: true,
        answers: { 4: 1 },
      },
      zodiac: {
        hasMet: true,
        sign: "gemini",
        awake: ["gemini", "leo"],
        companion: "leo",
        wishes: 0,
      },
    };
    expect(parseGameState(state)).toEqual(state);
  });

  it("loads a save from before quests, bingo and energy existed", () => {
    expect(parseGameState({ board: startingBoard }, 5000)).toEqual(
      newGame(startingBoard, 5000),
    );
  });

  it.each([
    ["a piece that no longer exists", { day: "2026-12-27", itemId: "renamed" }],
    ["a day it cannot read", { day: "today", itemId: "booklet" }],
    ["something else", "booklet"],
  ])("forgets a request with %s", (_label, request) => {
    const saved = { board: startingBoard, request };
    expect(parseGameState(saved)?.request).toBeNull();
  });

  it("locks a square again when its challenge no longer exists", () => {
    const card = newCard();
    card[0] = { challengeId: "renamed", read: true, title: "" };
    const saved = { board: startingBoard, card };
    expect(parseGameState(saved)?.card).toEqual(newCard());
  });

  it("keeps each card's theme when a damaged card is left out", () => {
    const saved = {
      board: startingBoard,
      finishedCards: [newCard(), "damaged", newCard()],
      cardThemes: ["cozy", "world", "renamed", "dragon"],
    };
    const state = parseGameState(saved);
    expect(state?.finishedCards).toHaveLength(2);
    expect(state?.cardThemes).toEqual(["cozy", "mixed", "dragon"]);
  });

  it("leaves out book details it cannot use", () => {
    const card = newCard();
    const book = { challengeId: "cat", read: true, title: "Emma" };
    card[0] = { ...book, readOn: "yesterday", plant: "renamed", rating: 9 };
    expect(parseGameState({ board: startingBoard, card })?.card[0]).toEqual(
      book,
    );
  });

  it.each([
    ["negative", { amount: -5, since: 1000 }],
    ["not a number", { amount: "lots", since: 1000 }],
    ["without a time", { amount: 5 }],
  ])("starts with full energy when it is %s", (_label, energy) => {
    const saved = { board: startingBoard, energy };
    expect(parseGameState(saved, 5000)?.energy.amount).toBe(100);
  });

  it("moves a small, older board onto the bottom of the big one", () => {
    const old = Array(24).fill(null);
    old[0] = "twig";
    old[5] = "log";
    old[18] = "wood-basket";
    old[19] = "toolbox";
    old[23] = "inkwell";
    const board = parseGameState({ board: old })?.board;
    expect(board).toHaveLength(63);
    expect(board?.filter(Boolean)).toHaveLength(5);
    expect([board?.[35], board?.[40]]).toEqual(["twig", "log"]);
    expect([56, 57, 61].map((cell) => board?.[cell])).toEqual([
      "twig-tree",
      "toolbox",
      "inkwell",
    ]);
  });

  it("turns the wood basket of older saves into a tree of the same size", () => {
    const board = startingBoard.map((id) =>
      id === "twig-tree" ? "wood-basket" : id,
    );
    const growth = { size: 2, parts: ["plank"], left: 9, since: 1000 };
    const state = parseGameState({
      board,
      generators: { "wood-basket": growth },
    });
    expect(state?.board).toEqual(startingBoard);
    expect(state?.generators).toEqual({ "twig-tree": growth });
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
