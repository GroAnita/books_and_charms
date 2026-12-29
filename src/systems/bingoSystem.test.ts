import { describe, expect, it } from "vitest";
import { projects } from "../data/quests";
import { cardThemes, themeIds } from "../data/cardThemes";
import { challenges, findChallenge } from "../data/challenges";
import {
  FREE_SQUARE,
  acceptChallenge,
  canChangeTheme,
  changeTheme,
  claimRewards,
  countBingos,
  finishedThemes,
  hasLockedSquare,
  isCardDone,
  newCard,
  newGame,
  setRead,
  startNewCard,
  suggestChallenge,
  themeOf,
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

describe("themes", () => {
  it.each(themeIds.filter((id) => id !== "mixed"))(
    "%s has enough challenges, and all of them exist",
    (id) => {
      const ids = cardThemes[id].challenges!;
      expect(new Set(ids).size).toBe(ids.length);
      // Eight squares, the one just shown, and some to choose from.
      expect(ids.length).toBeGreaterThanOrEqual(12);
      expect(ids.filter((challenge) => !findChallenge(challenge))).toEqual([]);
    },
  );

  it("only suggest challenges that fit", () => {
    const card = newCard();
    for (const square of allSquares) {
      const challengeId = suggestChallenge(card, null, Math.random, "dragon");
      expect(cardThemes.dragon.challenges).toContain(challengeId);
      card[square] = { challengeId, read: false, title: "" };
    }
  });

  it("give open squares new challenges and keep the rest locked", () => {
    const card = cardWithRead(0, 5).map((square) =>
      square ? { ...square, read: false } : null,
    );
    const next = changeTheme({ ...newGame([]), card }, "world");
    expect(themeOf(next)).toBe("world");
    expect(next.card.map(Boolean)).toEqual(card.map(Boolean));
    for (const square of [0, 5]) {
      expect(cardThemes.world.challenges).toContain(
        next.card[square]?.challengeId,
      );
    }
  });

  it("cannot be changed once a book is read, also when it is unmarked", () => {
    const state = claimRewards({ ...newGame([]), card: cardWithRead(0) }).state;
    expect(changeTheme(state, "cat")).toBe(state);
    expect(canChangeTheme(setRead(state, 0, false, "", TODAY))).toBe(false);
  });

  it("stay with their card in the album", () => {
    const card = cardWithRead(...allSquares);
    const first = startNewCard({ ...newGame([]), card }, "autumn");
    expect(finishedThemes(first)).toEqual([]);
    const second = startNewCard({ ...first, card }, "cozy");
    expect(second.cardThemes).toEqual(["mixed", "autumn", "cozy"]);
    expect(finishedThemes(second)).toEqual(["autumn"]);
    expect(themeOf(second)).toBe("cozy");
  });
});
