import { describe, expect, it } from "vitest";
import { projects } from "../data/quests";
import { newCard, newGame, setRead, startNewCard } from "./bingoSystem";
import {
  findBook,
  isGardenOpen,
  plantSeed,
  rateBook,
  readBooks,
  waitingSeeds,
} from "./storyGarden";

const book = (title: string, read = true) => ({
  challengeId: "cat",
  read,
  title,
});
const cardWith = (...squares: ReturnType<typeof book>[]) =>
  newCard().map((_, index) => squares[index] ?? null);

const state = {
  ...newGame([]),
  finishedCards: [cardWith(book("Emma"))],
  card: cardWith(book("Dracula"), book("Unread", false), book("Matilda")),
};
const DRACULA = { card: 1, square: 0 };

describe("isGardenOpen", () => {
  it("needs every garden stage", () => {
    const stages = projects.garden.map(({ id }) => id);
    expect(isGardenOpen({ completedQuests: stages })).toBe(true);
    expect(isGardenOpen({ completedQuests: stages.slice(1) })).toBe(false);
  });
});

describe("readBooks", () => {
  it("lists read books from every card, oldest card first", () => {
    const titles = readBooks(state).map(({ details }) => details.title);
    expect(titles).toEqual(["Emma", "Dracula", "Matilda"]);
  });
});

describe("plantSeed", () => {
  it("plants one book's seed", () => {
    const next = plantSeed(state, DRACULA, "midnight-lily");
    expect(findBook(next, DRACULA)?.details.plant).toBe("midnight-lily");
    const waiting = waitingSeeds(next).map(({ details }) => details.title);
    expect(waiting).toEqual(["Emma", "Matilda"]);
    expect(waitingSeeds(state)).toHaveLength(3);
  });

  it("works on a finished card and leaves the current one alone", () => {
    const next = plantSeed(state, { card: 0, square: 0 }, "weeping-rose");
    expect(next.finishedCards[0][0]?.plant).toBe("weeping-rose");
    expect(next.card).toEqual(state.card);
  });

  it("does nothing for a book that is not read", () => {
    expect(plantSeed(state, { card: 1, square: 1 }, "weeping-rose")).toBe(state);
    expect(plantSeed(state, { card: 1, square: 8 }, "weeping-rose")).toBe(state);
  });

  it("keeps the plant when a book is unmarked and marked again", () => {
    let next = plantSeed(state, DRACULA, "midnight-lily");
    next = setRead(next, 0, false, "Dracula", "2026-12-29");
    expect(readBooks(next)).toHaveLength(2);
    next = setRead(next, 0, true, "Dracula", "2026-12-29");
    expect(findBook(next, DRACULA)?.details.plant).toBe("midnight-lily");
  });

  it("finds a plant in the same place after a new card is started", () => {
    const full = newCard().map((_, index) =>
      index === 4 ? null : book(`Book ${index}`),
    );
    const planted = plantSeed({ ...state, card: full }, DRACULA, "weeping-rose");
    const next = startNewCard(planted);
    expect(findBook(next, DRACULA)?.details.plant).toBe("weeping-rose");
  });
});

describe("rateBook", () => {
  it("sets a rating, and the same one again takes it away", () => {
    const rated = rateBook(state, DRACULA, 4);
    expect(findBook(rated, DRACULA)?.details.rating).toBe(4);
    const cleared = rateBook(rated, DRACULA, 4);
    expect(findBook(cleared, DRACULA)?.details.rating).toBeUndefined();
  });
});
