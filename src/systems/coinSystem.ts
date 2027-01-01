import { getItem } from "../data/items";
import type { GameState } from "../types/GameState";
import { ALL_SLOTS, FIRST_SLOTS, type Tab } from "./chestSystem";

/** What the padlocks in the keepsake chest cost, in the order they open. */
export const LOCK_PRICES = [100, 200, 300];

/** A piece that was just sold, so it can be brought back. */
export interface Sale {
  itemId: string;
  cell: number;
  price: number;
}

/**
 * What a piece is worth: as much as the taps it takes to make. Generators and
 * energy pieces are not for sale. Coins never buy energy, or a piece could be
 * turned back into the taps it came from.
 */
export function priceOf(itemId: string): number | null {
  const { produces, energy, level } = getItem(itemId);
  return produces || energy ? null : 2 ** (level - 1);
}

/** Sells the piece in this cell. Returns null when it is not for sale. */
export function sell(
  state: GameState,
  cell: number,
): { state: GameState; sale: Sale } | null {
  const itemId = state.board[cell];
  const price = itemId ? priceOf(itemId) : null;
  if (!itemId || price === null) return null;
  const board = [...state.board];
  board[cell] = null;
  return {
    state: { ...state, board, coins: state.coins + price },
    sale: { itemId, cell, price },
  };
}

/** Brings a sold piece back. Returns null when its cell or the coins are gone. */
export function undoSale(
  state: GameState,
  { itemId, cell, price }: Sale,
): GameState | null {
  if (state.board[cell] !== null || state.coins < price) return null;
  const board = [...state.board];
  board[cell] = itemId;
  return { ...state, board, coins: state.coins - price };
}

/** What the next padlock in this tab costs, or null when all are open. */
export function lockPrice(
  { openSlots }: Pick<GameState, "openSlots">,
  tab: Tab,
): number | null {
  if (openSlots[tab] >= ALL_SLOTS) return null;
  return LOCK_PRICES[openSlots[tab] - FIRST_SLOTS];
}

/** Opens the next padlock. Returns null when there is none, or too few coins. */
export function openLock(state: GameState, tab: Tab): GameState | null {
  const price = lockPrice(state, tab);
  if (price === null || state.coins < price) return null;
  const openSlots = { ...state.openSlots, [tab]: state.openSlots[tab] + 1 };
  return { ...state, coins: state.coins - price, openSlots };
}
