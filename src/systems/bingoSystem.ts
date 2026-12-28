import { challenges } from "../data/challenges";
import type { GameState } from "../types/GameState";

export interface Square {
  challengeId: string;
  read: boolean;
  /** The book the player read. Empty when they did not say. */
  title: string;
}

/** Nine squares, left to right and top to bottom. Null is still locked. */
export type Card = (Square | null)[];

/** The middle square is free, and always stays null in the card. */
export const FREE_SQUARE = 4;
const SIZE = 3;

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

type Random = () => number;

export function newCard(): Card {
  return Array(SIZE * SIZE).fill(null);
}

export function newGame(board: GameState["board"]): GameState {
  return { board, completedQuests: [], card: newCard(), finishedCards: [] };
}

function lockedSquares(card: Card): number[] {
  return card.flatMap((square, index) =>
    square || index === FREE_SQUARE ? [] : [index],
  );
}

export function hasLockedSquare(card: Card): boolean {
  return lockedSquares(card).length > 0;
}

export function countRead(card: Card): number {
  return card.filter((square) => square?.read).length;
}

/** True when every book on the card has been read. */
export function isCardDone(card: Card): boolean {
  return countRead(card) === SIZE * SIZE - 1;
}

/** How many rows, columns and diagonals are complete. */
export function countBingos(card: Card): number {
  return LINES.filter((line) =>
    line.every((index) => index === FREE_SQUARE || card[index]?.read),
  ).length;
}

/** Picks a challenge that is not on the card, and not the one just shown. */
export function suggestChallenge(
  card: Card,
  previous: string | null = null,
  random: Random = Math.random,
): string {
  const used = new Set(card.map((square) => square?.challengeId));
  const choices = challenges.filter(
    ({ id }) => !used.has(id) && id !== previous,
  );
  return pick(choices, random).id;
}

/**
 * Puts a challenge on a random locked square and brings in a new broken shelf.
 * Returns null when the card has no locked squares left.
 */
export function acceptChallenge(
  state: GameState,
  challengeId: string,
  random: Random = Math.random,
): { state: GameState; square: number } | null {
  const locked = lockedSquares(state.card);
  if (locked.length === 0) return null;
  const square = pick(locked, random);
  const card = [...state.card];
  card[square] = { challengeId, read: false, title: "" };
  return { state: { ...startNewShelf(state), card }, square };
}

export function startNewShelf(state: GameState): GameState {
  return { ...state, completedQuests: [] };
}

/** Marks a book as read, or takes the mark away again. */
export function setRead(
  state: GameState,
  index: number,
  read: boolean,
  title: string,
): GameState {
  const card = state.card.map((square, i) =>
    square && i === index ? { ...square, read, title: title.trim() } : square,
  );
  return { ...state, card };
}

/** Keeps a finished card and starts an empty one. */
export function startNewCard(state: GameState): GameState {
  if (!isCardDone(state.card)) return state;
  return {
    ...state,
    card: newCard(),
    finishedCards: [...state.finishedCards, state.card],
  };
}

function pick<T>(choices: T[], random: Random): T {
  return choices[Math.floor(random() * choices.length)];
}
