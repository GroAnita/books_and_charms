import { getItem } from "../data/items";
import type { GameState } from "../types/GameState";
import { addEnergy } from "./energySystem";

/** Every gift gives 19 to 22 energy as it is, or 28 when merged all the way. */
export const GIFTS = [
  ["magic-spark", "magic-spark", ...Array(3).fill("small-energy-potion")],
  ["energy-flask", "small-energy-potion", "small-energy-potion"],
  ["energy-flask", "small-energy-potion", "magic-spark", "magic-spark"],
] as const satisfies readonly (readonly string[])[];

/** Free cells needed, so that any gift fits. */
export const GIFT_SPACE = Math.max(...GIFTS.map((gift) => gift.length));

/** The player's own date, for example "2026-12-27". */
export function dayOf(time: number): string {
  const date = new Date(time);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isGiftReady(state: GameState, now: number): boolean {
  return state.lastGiftDay !== dayOf(now);
}

export function hasRoomForGift(state: GameState): boolean {
  return state.board.filter((id) => id === null).length >= GIFT_SPACE;
}

/**
 * Puts today's gift on the board. Returns null when it was already opened or
 * does not fit, so nothing is lost.
 */
export function openGift(
  state: GameState,
  now: number,
  random: () => number = Math.random,
): { state: GameState; cells: number[] } | null {
  if (!isGiftReady(state, now) || !hasRoomForGift(state)) return null;
  const gift = GIFTS[Math.floor(random() * GIFTS.length)];
  const board = [...state.board];
  const cells = gift.map((itemId) => {
    const cell = board.indexOf(null);
    board[cell] = itemId;
    return cell;
  });
  return { state: { ...state, board, lastGiftDay: dayOf(now) }, cells };
}

/** Uses the energy piece in a cell. Returns null when it holds none. */
export function useEnergyItem(state: GameState, cell: number): GameState | null {
  const id = state.board[cell];
  const energy = id ? getItem(id).energy : undefined;
  if (!energy) return null;
  const board = [...state.board];
  board[cell] = null;
  return { ...state, board, energy: addEnergy(state.energy, energy) };
}
