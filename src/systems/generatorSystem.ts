import { getItem } from "../data/items";
import type { GameState } from "../types/GameState";
import { COLUMNS, type Board } from "./mergeSystem";
import { currentTasks } from "./questSystem";

/** How often a generator makes its surprise while a task needs one. */
const SURPRISE_CHANCE = 0.25;

export interface Produced {
  board: Board;
  /** The cell the new item lands in. */
  cell: number;
  itemId: string;
}

/**
 * What the generator makes next. Surprises come only while a task needs them,
 * and every time once the tasks need nothing else from this generator.
 */
export function chooseProduct(
  state: GameState,
  generatorId: string,
  random: () => number = Math.random,
): string | undefined {
  const { produces, surprise } = getItem(generatorId);
  if (!produces || !surprise) return produces;
  if (tapsNeeded(state, surprise) <= 0) return produces;
  const onlySurprise = tapsNeeded(state, produces) <= 0;
  return onlySurprise || random() < SURPRISE_CHANCE ? surprise : produces;
}

/** Taps left before the board holds enough of a chain for the open tasks. */
function tapsNeeded(state: GameState, firstId: string): number {
  const taps = new Map<string, number>();
  for (let id: string | null = firstId, cost = 1; id; cost *= 2) {
    taps.set(id, cost);
    id = getItem(id).mergesInto;
  }
  const total = (ids: (string | null)[]) =>
    ids.reduce((sum, id) => sum + ((id && taps.get(id)) || 0), 0);
  const needed = currentTasks(state).flatMap(({ needs }) =>
    needs.flatMap(({ itemId, count }) => Array<string>(count).fill(itemId)),
  );
  return total(needed) - total(state.board);
}

/**
 * Taps the piece in `from`. Its new item lands in the nearest empty cell.
 * Returns null when the piece makes nothing or the board is full.
 */
export function produceItem(
  board: Board,
  from: number,
  choose = (id: string) => getItem(id).produces,
): Produced | null {
  const id = board[from];
  const itemId = id ? choose(id) : undefined;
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
