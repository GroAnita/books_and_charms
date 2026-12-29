import { getItem } from "../data/items";
import type { Board } from "./mergeSystem";

/** Generators have to stay, and energy pieces can always be used instead. */
export function canPutAway(id: string | null | undefined): id is string {
  if (!id) return false;
  const { produces, energy } = getItem(id);
  return !produces && !energy;
}

/** Takes a piece off the board. Returns null when it has to stay. */
export function putAway(
  board: Board,
  from: number,
): { board: Board; itemId: string } | null {
  const itemId = board[from];
  if (!canPutAway(itemId)) return null;
  const next = [...board];
  next[from] = null;
  return { board: next, itemId };
}

/** Puts a piece back in the empty cell nearest the basket, if there is one. */
export function takeBack(
  board: Board,
  itemId: string,
): { board: Board; cell: number } | null {
  const cell = board.lastIndexOf(null);
  if (cell === -1) return null;
  const next = [...board];
  next[cell] = itemId;
  return { board: next, cell };
}
