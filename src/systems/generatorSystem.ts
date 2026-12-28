import { getItem } from "../data/items";
import { COLUMNS, type Board } from "./mergeSystem";

export interface Produced {
  board: Board;
  /** The cell the new item lands in. */
  cell: number;
  itemId: string;
}

/**
 * Taps the piece in `from`. Its new item lands in the nearest empty cell.
 * Returns null when the piece makes nothing or the board is full.
 */
export function produceItem(board: Board, from: number): Produced | null {
  const id = board[from];
  const itemId = id ? getItem(id).produces : undefined;
  if (!itemId) return null;

  const cell = nearestEmptyCell(board, from);
  if (cell === null) return null;

  const next = [...board];
  next[cell] = itemId;
  return { board: next, cell, itemId };
}

function nearestEmptyCell(board: Board, from: number): number | null {
  let nearest: number | null = null;
  let shortest = Infinity;
  board.forEach((id, cell) => {
    if (id !== null) return;
    const columns = (cell % COLUMNS) - (from % COLUMNS);
    const rows = Math.floor(cell / COLUMNS) - Math.floor(from / COLUMNS);
    const distance = Math.hypot(columns, rows);
    if (distance < shortest) {
      shortest = distance;
      nearest = cell;
    }
  });
  return nearest;
}
