import { projects } from "../data/quests";
import type { GameState } from "../types/GameState";
import type { Square } from "./bingoSystem";

export const MAX_RATING = 5;

/** A read book, and where it is among the finished cards and the current one. */
export interface Book {
  card: number;
  square: number;
  details: Square;
}

type Place = Pick<Book, "card" | "square">;

/** Story Seeds can be planted once the magical garden is restored. */
export function isGardenOpen({
  completedQuests,
}: Pick<GameState, "completedQuests">): boolean {
  return projects.garden.every(({ id }) => completedQuests.includes(id));
}

/** Every read book, oldest card first. Each one has a seed or a plant. */
export function readBooks({ finishedCards, card }: GameState): Book[] {
  return [...finishedCards, card].flatMap((squares, index) =>
    squares.flatMap((details, square) =>
      details?.read ? [{ card: index, square, details }] : [],
    ),
  );
}

/** Books whose seed has not been planted yet. */
export function waitingSeeds(state: GameState): Book[] {
  return readBooks(state).filter(({ details }) => !details.plant);
}

/** Plants a book's seed, or changes what it grew into. */
export function plantSeed(
  state: GameState,
  place: Place,
  plant: string,
): GameState {
  return changeBook(state, place, { plant });
}

/** Rates a book from 1 to 5. The same rating again takes it away. */
export function rateBook(
  state: GameState,
  place: Place,
  rating: number,
): GameState {
  const book = findBook(state, place);
  const next = book?.details.rating === rating ? undefined : rating;
  return changeBook(state, place, { rating: next });
}

export function findBook(state: GameState, place: Place): Book | undefined {
  return readBooks(state).find(
    ({ card, square }) => card === place.card && square === place.square,
  );
}

function changeBook(
  state: GameState,
  place: Place,
  change: Partial<Square>,
): GameState {
  if (!findBook(state, place)) return state;
  const cards = [...state.finishedCards, state.card].map((card, index) =>
    index === place.card
      ? card.map((square, i) =>
          square && i === place.square ? { ...square, ...change } : square,
        )
      : card,
  );
  return {
    ...state,
    finishedCards: cards.slice(0, -1),
    card: cards[cards.length - 1],
  };
}
