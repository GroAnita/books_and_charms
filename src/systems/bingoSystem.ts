import { cardThemes, themeIds, type ThemeId } from "../data/cardThemes";
import { challenges } from "../data/challenges";
import type { GameState } from "../types/GameState";
import { newChest, newSlots } from "./chestSystem";
import { REWARDS, addEnergy, fullEnergy } from "./energySystem";
import { startNextProject } from "./questSystem";
import { newZodiac } from "./zodiacSystem";

export interface Square {
  challengeId: string;
  read: boolean;
  /** The book the player read. Empty when they did not say. */
  title: string;
  /** The day it was marked as read. Books from older saves have none. */
  readOn?: string;
  /** What its Story Seed became. Missing until the seed is planted. */
  plant?: string;
  /** From 1 to 5, when the player gave one. */
  rating?: number;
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

export function newGame(
  board: GameState["board"],
  now = Date.now(),
): GameState {
  return {
    board,
    project: "shelf",
    completedQuests: [],
    completedTasks: [],
    card: newCard(),
    claimedRewards: [],
    finishedCards: [],
    cardThemes: ["mixed"],
    energy: fullEnergy(now),
    lastGiftDay: null,
    request: null,
    metShopkeeper: false,
    generators: {},
    chest: newChest(),
    openSlots: newSlots(),
    coins: 0,
    letters: null,
    zodiac: newZodiac(),
  };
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
  return LINES.filter((line) => isLineRead(card, line)).length;
}

function isLineRead(card: Card, line: number[]): boolean {
  return line.every((index) => index === FREE_SQUARE || card[index]?.read);
}

/**
 * Picks a challenge that fits the theme and is not on the card. Never the one
 * just shown.
 */
export function suggestChallenge(
  card: Card,
  previous: string | null = null,
  random: Random = Math.random,
  theme: ThemeId = "mixed",
): string {
  const fitting = cardThemes[theme].challenges;
  const used = new Set(card.map((square) => square?.challengeId));
  const choices = challenges.filter(
    ({ id }) =>
      !used.has(id) && id !== previous && (fitting?.includes(id) ?? true),
  );
  return pick(choices, random).id;
}

/**
 * Puts a challenge on a random locked square and starts the next project.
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
  return { state: { ...startNextProject(state), card }, square };
}

/** Marks a book as read today, or takes the mark away again. */
export function setRead(
  state: GameState,
  index: number,
  read: boolean,
  title: string,
  today: string,
): GameState {
  const card = state.card.map((square, i) => {
    if (!square || i !== index) return square;
    const next = { ...square, read, title: title.trim() };
    if (!read) delete next.readOn;
    else if (!square.read) next.readOn = today;
    return next;
  });
  return { ...state, card };
}

/**
 * Gives the energy earned on this card. Each square, line and full card pays
 * once, even when a book is unmarked and marked again.
 */
export function claimRewards(state: GameState): {
  state: GameState;
  gained: number;
} {
  const { card, claimedRewards } = state;
  const earned = new Map<string, number>();
  card.forEach((square, index) => {
    if (square?.read) earned.set(`square-${index}`, REWARDS.challenge);
  });
  LINES.forEach((line, index) => {
    if (isLineRead(card, line)) earned.set(`line-${index}`, REWARDS.line);
  });
  if (isCardDone(card)) earned.set("card", REWARDS.card);
  for (const reward of claimedRewards) earned.delete(reward);

  const gained = [...earned.values()].reduce((sum, value) => sum + value, 0);
  return {
    state: {
      ...state,
      claimedRewards: [...claimedRewards, ...earned.keys()],
      energy: addEnergy(state.energy, gained),
    },
    gained,
  };
}

/** The theme of a card. Without a number, of the one being played. */
export function themeOf(
  state: GameState,
  card = state.finishedCards.length,
): ThemeId {
  return state.cardThemes[card] ?? "mixed";
}

/** Themes with a finished card in the album. The mixed card is not counted. */
export function finishedThemes(state: GameState): ThemeId[] {
  const finished = state.finishedCards.map((_, card) => themeOf(state, card));
  return themeIds.filter((id) => id !== "mixed" && finished.includes(id));
}

/** True until the first book on the card is read. */
export function canChangeTheme({ card, claimedRewards }: GameState): boolean {
  return countRead(card) === 0 && claimedRewards.length === 0;
}

/**
 * Gives the card another theme. Open squares stay open, with new challenges.
 */
export function changeTheme(
  state: GameState,
  theme: ThemeId,
  random: Random = Math.random,
): GameState {
  if (!canChangeTheme(state) || themeOf(state) === theme) return state;
  const card = newCard();
  state.card.forEach((square, index) => {
    if (!square) return;
    const challengeId = suggestChallenge(card, null, random, theme);
    card[index] = { challengeId, read: false, title: "" };
  });
  return {
    ...state,
    card,
    cardThemes: state.finishedCards
      .map((_, index) => themeOf(state, index))
      .concat(theme),
  };
}

/** Keeps a finished card and starts an empty one. */
export function startNewCard(
  state: GameState,
  theme: ThemeId = "mixed",
): GameState {
  if (!isCardDone(state.card)) return state;
  return {
    ...state,
    card: newCard(),
    claimedRewards: [],
    finishedCards: [...state.finishedCards, state.card],
    cardThemes: [...state.finishedCards, state.card]
      .map((_, index) => themeOf(state, index))
      .concat(theme),
  };
}

function pick<T>(choices: T[], random: Random): T {
  return choices[Math.floor(random() * choices.length)];
}
