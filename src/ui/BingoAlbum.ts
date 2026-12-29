import { findChallenge } from "../data/challenges";
import { findPlant } from "../data/storyPlants";
import { finishedOn } from "../systems/albumSystem";
import { FREE_SQUARE, type Card } from "../systems/bingoSystem";
import { findBook, rateBook, type Book } from "../systems/storyGarden";
import type { GameState } from "../types/GameState";
import {
  bookName,
  createBookFacts,
  createStars,
  formatDay,
  starSelector,
} from "./bookDetails";
import { button, element, icon, type Parchment } from "./Parchment";

interface Options {
  parchment: Parchment;
  getState: () => GameState;
  setState: (state: GameState) => void;
  /** Goes back to the bingo card. */
  onShowCard: () => void;
}

/** The finished bingo cards, and the books that were read for them. */
export class BingoAlbum {
  private options: Options;

  constructor(options: Options) {
    this.options = options;
  }

  /** Every finished card, newest first. */
  show() {
    const { finishedCards } = this.options.getState();
    const album = element("div", { className: "album" });
    finishedCards.forEach((card, index) => {
      album.prepend(this.createCard(card, index));
    });
    const books = finishedCards.length * 8;
    this.options.parchment.show(
      "My Album",
      element(
        "p",
        {},
        finishedCards.length === 0
          ? "Read all eight books on a card, and it is kept here."
          : `${books} books read. Tap a card to remember them.`,
      ),
      album,
      button("My bingo card", () => this.options.onShowCard(), "quiet"),
    );
  }

  private createCard(card: Card, index: number) {
    const small = element("span", { className: "small-card" });
    small.setAttribute("aria-hidden", "true");
    card.forEach((_, square) => {
      small.append(element("span", {}, symbolOf(card, square)));
    });
    const day = finishedOn(card);
    const page = button("", () => this.showCard(index), "album-card");
    page.append(
      small,
      element("strong", {}, `Card ${index + 1}`),
      ...(day ? [element("small", {}, formatDay(day))] : []),
    );
    return page;
  }

  /** One finished card with the names of its books. */
  private showCard(index: number) {
    const state = this.options.getState();
    const card = state.finishedCards[index];
    const day = finishedOn(card);
    const grid = element("div", { className: "bingo-grid" });
    card.forEach((_, square) => {
      const symbol = icon(symbolOf(card, square));
      const book = findBook(state, { card: index, square });
      if (!book) {
        const text = square === FREE_SQUARE ? "Free space" : "";
        grid.append(
          element("div", { className: "square free" }, symbol, text),
        );
        return;
      }
      const cell = button("", () => this.showBook(book), "square read");
      cell.append(
        symbol,
        element("span", { className: "short-name" }, bookName(book)),
      );
      grid.append(cell);
    });
    this.options.parchment.show(
      `Card ${index + 1}`,
      element(
        "p",
        {},
        day ? `Finished on ${formatDay(day)}` : "You read the whole card!",
      ),
      grid,
      button("Back to my album", () => this.show(), "quiet"),
    );
  }

  private showBook({ card, square }: Book) {
    const { getState, setState, parchment } = this.options;
    const book = findBook(getState(), { card, square });
    if (!book) return;
    const plant = findPlant(book.details.plant);
    parchment.show(
      "My reading",
      plant
        ? element("img", {
            className: "plant",
            src: `assets/plants/${plant.id}.webp`,
            alt: plant.name,
          })
        : icon(symbolOf(getState().finishedCards[card], square)),
      ...createBookFacts(book),
      ...(plant
        ? [element("p", { className: "felt" }, `“${plant.feeling}”`)]
        : []),
      createStars(book, (value) => {
        setState(rateBook(getState(), book, value));
        this.showBook(book);
        parchment.focus(starSelector(value));
      }),
      button(`Back to card ${card + 1}`, () => this.showCard(card), "quiet"),
    );
  }
}

/** A square's drawing. Challenges that no longer exist get a plain book. */
function symbolOf(card: Card, square: number): string {
  if (square === FREE_SQUARE) return "🌙";
  return findChallenge(card[square]?.challengeId ?? "")?.icon ?? "📖";
}
