import { describe, expect, it } from "vitest";
import { projects } from "../data/quests";
import { challenges } from "../data/challenges";
import {
  FREE_SQUARE,
  acceptChallenge,
  claimRewards,
  countBingos,
  hasLockedSquare,
  isCardDone,
  newCard,
  newGame,
  setRead,
  startNewCard,
  suggestChallenge,
  type Card,
} from "./bingoSystem";

/** A card where the given squares are read, and the rest are locked. */
const cardWithRead = (...indexes: number[]): Card =>
  newCard().map((_, index) =>
    indexes.includes(index)
      ? { challengeId: challenges[index].id, read: true, title: "" }
      : null,
  );
const TODAY = "2026-12-29";
const allSquares = [0, 1, 2, 3, 5, 6, 7, 8];

describe("challenges", () => {
  it("have unique IDs", () => {
    const ids = challenges.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("suggestChallenge", () => {
  it("never repeats one on the card or the one just shown", () => {
    const card = cardWithRead(0, 1);
    const previous = challenges[2].id;
    expect(suggestChallenge(card, previous, () => 0)).toBe(challenges[3].id);
  });
});

describe("acceptChallenge", () => {
  it("opens one square and starts the next project", () => {
    const shelfDone = projects.shelf.map(({ id }) => id);
    const state = { ...newGame(["twig"]), completedQuests: shelfDone };
    const result = acceptChallenge(state, "cat", () => 0);
    expect(result?.square).toBe(0);
    expect(result?.state.card[0]).toEqual({
      challengeId: "cat",
      read: false,
      title: "",
    });
    expect(result?.state.completedQuests).toEqual([]);
    expect(result?.state.project).toBe("corner");
    expect(result?.state.board).toEqual(["twig"]);
    expect(state.card).toEqual(newCard());
  });

  it("opens every square except the free one, then stops", () => {
    let state = newGame([]);
    for (let i = 0; i < 8; i++) {
      const result = acceptChallenge(state, challenges[i].id, () => 0.99);
      if (!result) throw new Error("The card filled up too early");
      state = result.state;
    }
    expect(state.card[FREE_SQUARE]).toBeNull();
    expect(hasLockedSquare(state.card)).toBe(false);
    expect(acceptChallenge(state, "cat")).toBeNull();
  });
});

describe("countBingos", () => {
  it.each([
    ["nothing read", [], 0],
    ["a row", [0, 1, 2], 1],
    ["a column", [2, 5, 8], 1],
    ["a line through the free square", [0, 8], 1],
    ["two of three", [0, 1], 0],
    ["the whole card", allSquares, 8],
  ])("%s", (_label, read, expected) => {
    expect(countBingos(cardWithRead(...read))).toBe(expected);
  });

  it("ignores books that are not read yet", () => {
    const state = { ...newGame([]), card: cardWithRead(0, 1, 2) };
    expect(countBingos(setRead(state, 1, false, "", TODAY).card)).toBe(0);
  });
});

describe("setRead", () => {
  it("saves the title and leaves locked squares alone", () => {
    const state = { ...newGame([]), card: cardWithRead(0) };
    expect(setRead(state, 0, true, "  Emma ", TODAY).card[0]?.title).toBe("Emma");
    expect(setRead(state, 1, true, "Emma", TODAY).card[1]).toBeNull();
  });
});

describe("the day a book was read", () => {
  it("is kept until the mark is taken away", () => {
    const card = newCard();
    card[0] = { challengeId: "cat", read: false, title: "" };
    const read = setRead({ ...newGame([]), card }, 0, true, "", TODAY);
    expect(read.card[0]?.readOn).toBe(TODAY);
    const later = setRead(read, 0, true, "Emma", "2027-01-05");
    expect(later.card[0]?.readOn).toBe(TODAY);
    expect(setRead(later, 0, false, "", TODAY).card[0]?.readOn).toBeUndefined();
  });

  it("stays unknown for a book from an older save", () => {
    const state = { ...newGame([]), card: cardWithRead(0) };
    expect(setRead(state, 0, true, "Emma", TODAY).card[0]?.readOn).toBeUndefined();
  });
});

describe("claimRewards", () => {
  const stateWith = (card: Card) => ({ ...newGame([]), card });

  it("pays for the books and the line", () => {
    const { state, gained } = claimRewards(stateWith(cardWithRead(0, 1, 2)));
    expect(gained).toBe(3 * 20 + 50);
    expect(state.energy.amount).toBe(100 + gained);
  });

  it("pays nothing again after unmarking and marking a book", () => {
    let { state } = claimRewards(stateWith(cardWithRead(0, 1, 2)));
    state = claimRewards(setRead(state, 1, false, "", TODAY)).state;
    expect(claimRewards(setRead(state, 1, true, "", TODAY)).gained).toBe(0);
  });

  it("pays for the full card", () => {
    const card = cardWithRead(...allSquares);
    expect(claimRewards(stateWith(card)).gained).toBe(8 * 20 + 8 * 50 + 100);
  });

  it("pays again on a new card", () => {
    const done = claimRewards(stateWith(cardWithRead(...allSquares))).state;
    const next = { ...startNewCard(done), card: cardWithRead(0) };
    expect(claimRewards(next).gained).toBe(20);
  });
});

describe("startNewCard", () => {
  it("keeps a finished card and starts an empty one", () => {
    const card = cardWithRead(...allSquares);
    expect(isCardDone(card)).toBe(true);
    const next = startNewCard({ ...newGame([]), card });
    expect(next.card).toEqual(newCard());
    expect(next.finishedCards).toEqual([card]);
  });

  it("does nothing while there are books left to read", () => {
    const state = { ...newGame([]), card: cardWithRead(0) };
    expect(startNewCard(state)).toBe(state);
  });
});
