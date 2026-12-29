import { findPlant, storyPlants } from "../data/storyPlants";
import {
  findBook,
  plantSeed,
  rateBook,
  readBooks,
  type Book,
} from "../systems/storyGarden";
import type { GameState } from "../types/GameState";
import {
  bookName,
  createBookFacts,
  createStars,
  starSelector,
} from "./bookDetails";
import { button, element, type Parchment } from "./Parchment";

interface Options {
  parchment: Parchment;
  getState: () => GameState;
  setState: (state: GameState) => void;
  /** Goes back to the bingo card. */
  onShowCard: () => void;
}

const SEED = "story-seed";

/** The plants that grow from books the player has read. */
export class StoryGarden {
  private options: Options;

  constructor(options: Options) {
    this.options = options;
  }

  /** Every plant, and the seeds that are still waiting. */
  show(message?: string, newest?: Book) {
    const books = readBooks(this.options.getState());
    const beds = element("div", { className: "story-beds" });
    for (const book of books) {
      const bed = this.createBed(book);
      if (book.card === newest?.card && book.square === newest.square) {
        bed.classList.add("new");
      }
      beds.append(bed);
    }
    this.options.parchment.show(
      "My Story Garden",
      element("p", {}, message ?? gardenMessage(books)),
      ...(books.length > 0 ? [beds] : [picture(SEED)]),
      button("My bingo card", () => this.options.onShowCard(), "quiet"),
    );
  }

  /** Asks how a book felt, which decides what its seed becomes. */
  askFeeling(book: Book, message = "") {
    const planted = book.details.plant;
    this.options.parchment.show(
      planted ? "Another plant" : "A Story Seed!",
      ...(message ? [element("p", {}, message)] : []),
      ...(planted ? [] : [picture(SEED)]),
      element("p", {}, `How did “${bookName(book)}” make you feel?`),
      ...storyPlants.map(({ id, name, feeling }) => {
        const choice = button("", () => this.plant(book, id), "feeling");
        choice.append(
          picture(id),
          element("span", {}, feeling, element("small", {}, name)),
        );
        return choice;
      }),
      planted
        ? button("Keep it as it is", () => this.showPlant(book), "quiet")
        : button("Plant it later", () => this.show(), "quiet"),
    );
  }

  private plant(book: Book, id: string) {
    const { getState, setState, parchment } = this.options;
    setState(plantSeed(getState(), book, id));
    this.show(`${findPlant(id)?.name} is growing in your garden!`, book);
    parchment.sparkle();
  }

  private createBed(book: Book) {
    const plant = findPlant(book.details.plant);
    const name = bookName(book);
    const bed = button(
      "",
      () => (plant ? this.showPlant(book) : this.askFeeling(book)),
      plant ? "story-bed" : "story-bed seed",
    );
    bed.append(
      picture(plant?.id ?? SEED),
      element("span", {}, plant ? name : "Plant me!"),
    );
    bed.setAttribute(
      "aria-label",
      plant ? `${plant.name}, ${name}` : `Plant the seed from ${name}`,
    );
    return bed;
  }

  /** The story behind one plant. */
  private showPlant({ card, square }: Book) {
    const book = findBook(this.options.getState(), { card, square });
    const plant = findPlant(book?.details.plant);
    if (!book || !plant) return;
    this.options.parchment.show(
      plant.name,
      picture(plant.id),
      ...createBookFacts(book),
      element("p", { className: "felt" }, `“${plant.feeling}”`),
      createStars(book, (value) => {
        const { getState, setState, parchment } = this.options;
        setState(rateBook(getState(), book, value));
        this.showPlant(book);
        parchment.focus(starSelector(value));
      }),
      button("Back to my garden", () => this.show()),
      button("Choose another plant", () => this.askFeeling(book), "quiet"),
    );
  }
}

function gardenMessage(books: Book[]): string {
  if (books.length === 0) {
    return "Every book you read for your bingo card gives you a Story Seed to plant here.";
  }
  const seeds = books.filter(({ details }) => !details.plant).length;
  if (seeds === 0) return "Tap a plant to remember its story.";
  return seeds === 1
    ? "A Story Seed is waiting to be planted."
    : `${seeds} Story Seeds are waiting to be planted.`;
}

function picture(id: string) {
  return element("img", {
    className: "plant",
    src: `assets/plants/${id}.webp`,
    alt: "",
  });
}
