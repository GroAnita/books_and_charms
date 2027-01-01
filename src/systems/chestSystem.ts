import { getItem, isItemId, renamed } from "../data/items";
import type { GameState } from "../types/GameState";
import { growthOf } from "./growSystem";
import type { Board } from "./mergeSystem";

/** The two tabs in the keepsake chest. Each has compartments of its own. */
export type Tab = "pieces" | "producers";

/** What is kept in the chest, in the order it was put there. */
export type Chest = Record<Tab, string[]>;

/** How many compartments of each tab are open at first, and how many there are. */
export const FIRST_SLOTS = 6;
export const ALL_SLOTS = 9;

type WithChest = Pick<
  GameState,
  "board" | "chest" | "generators" | "openSlots"
>;

export function newChest(): Chest {
  return { pieces: [], producers: [] };
}

export function tabOf(itemId: string): Tab {
  return getItem(itemId).produces ? "producers" : "pieces";
}

export function newSlots(): GameState["openSlots"] {
  return { pieces: FIRST_SLOTS, producers: FIRST_SLOTS };
}

export function isChestFull(
  { chest, openSlots }: Pick<GameState, "chest" | "openSlots">,
  tab: Tab,
) {
  return chest[tab].length >= openSlots[tab];
}

/**
 * Moves a piece from the board to the chest. A generator is paused there, with
 * everything it had. Returns null when there is no piece or no room for it.
 */
export function store<T extends WithChest>(
  state: T,
  from: number,
  now: number,
): T | null {
  const itemId = state.board[from];
  if (!itemId) return null;
  const tab = tabOf(itemId);
  if (isChestFull(state, tab)) return null;
  const board = [...state.board];
  board[from] = null;
  const chest = { ...state.chest, [tab]: [...state.chest[tab], itemId] };
  if (tab === "pieces") return { ...state, board, chest };
  const growth = growthOf(state, itemId, now);
  const paused = { ...growth, paused: now - growth.since };
  const generators = { ...state.generators, [itemId]: paused };
  return { ...state, board, chest, generators };
}

/**
 * Moves a piece from the chest to the empty cell nearest to it. A generator
 * goes on from where it was. Returns null when the board is full.
 */
export function takeOut<T extends WithChest>(
  state: T,
  tab: Tab,
  slot: number,
  now: number,
): { state: T; cell: number } | null {
  const itemId = state.chest[tab][slot];
  const cell = state.board.lastIndexOf(null);
  if (!itemId || cell === -1) return null;
  const board = [...state.board];
  board[cell] = itemId;
  const chest = {
    ...state.chest,
    [tab]: state.chest[tab].filter((_, index) => index !== slot),
  };
  const generators = resume(state.generators, chest, now);
  return { state: { ...state, board, chest, generators }, cell };
}

/**
 * Takes every piece that is no longer used off the board and out of the chest,
 * when a room, a stage or a letter is over.
 */
export function tidy<T extends WithChest>(
  state: T,
  isOver: (itemId: string) => boolean,
  now = Date.now(),
): T {
  const isKept = (id: string) => !isOver(id);
  const board = state.board.map((id) => (id && isOver(id) ? null : id));
  const chest: Chest = {
    pieces: state.chest.pieces.filter(isKept),
    producers: state.chest.producers.filter(isKept),
  };
  const generators = resume(state.generators, chest, now);
  return { ...state, board, chest, generators };
}

/** Lets every generator that is not in the chest go on from where it was. */
export function resume(
  generators: GameState["generators"],
  { producers }: Chest,
  now: number,
): GameState["generators"] {
  const next = { ...generators };
  for (const [id, growth] of Object.entries(generators)) {
    const { paused, ...rest } = growth;
    if (paused === undefined || producers.includes(id)) continue;
    next[id] = { ...rest, since: now - paused };
  }
  return next;
}

/** Reads how many compartments are open. None that was opened is lost. */
export function parseSlots(saved: unknown): GameState["openSlots"] {
  const slots = newSlots();
  if (typeof saved !== "object" || saved === null) return slots;
  for (const tab of ["pieces", "producers"] as const) {
    const open = (saved as Partial<Record<Tab, unknown>>)[tab];
    if (typeof open !== "number" || !Number.isInteger(open)) continue;
    slots[tab] = Math.min(Math.max(FIRST_SLOTS, open), ALL_SLOTS);
  }
  return slots;
}

/** Reads what was saved, and leaves out anything that cannot be used. */
export function parseChest(saved: unknown, board: Board): Chest {
  const chest = newChest();
  if (typeof saved !== "object" || saved === null) return chest;
  const { pieces, producers } = saved as Partial<Record<Tab, unknown>>;
  for (const savedId of [pieces, producers].flatMap((list) =>
    Array.isArray(list) ? list : [],
  )) {
    const id = renamed[savedId] ?? savedId;
    if (!isItemId(id)) continue;
    const tab = tabOf(id);
    // There is only one of each generator.
    const isTwice =
      tab === "producers" && (board.includes(id) || chest.producers.includes(id));
    if (!isTwice) chest[tab].push(id);
  }
  return chest;
}
