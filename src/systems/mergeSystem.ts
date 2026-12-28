import { getItem } from "../data/items";
import type { MergeItem } from "../types/MergeItem";

export const COLUMNS = 7;
export const ROWS = 9;

/** Item IDs, left to right and top to bottom. Null is an empty cell. */
export type Board = (string | null)[];

export type DropResult =
  | { kind: "rejected" }
  | { kind: "moved"; board: Board }
  | { kind: "merged"; board: Board; itemId: string };

/** Returns the ID of the upgraded item, or null when no merge is possible. */
export function mergeItems(first: MergeItem, second: MergeItem): string | null {
  if (first.id !== second.id) return null;
  return first.mergesInto;
}

/** Works out what happens when a piece is dropped. Never changes `board`. */
export function dropPiece(board: Board, from: number, to: number): DropResult {
  const source = board[from];
  const target = board[to];
  if (from === to || !source || target === undefined) {
    return { kind: "rejected" };
  }

  const next = [...board];
  next[from] = null;

  if (target === null) {
    next[to] = source;
    return { kind: "moved", board: next };
  }

  const itemId = mergeItems(getItem(source), getItem(target));
  if (!itemId) return { kind: "rejected" };
  next[to] = itemId;
  return { kind: "merged", board: next, itemId };
}
