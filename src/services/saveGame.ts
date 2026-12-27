import { generatorIds, isItemId } from "../data/items";
import { COLUMNS, ROWS, type Board } from "../systems/mergeSystem";
import type { GameState } from "../types/GameState";

const DATABASE = "chapters-and-charms";
const STORE = "saves";
const SLOT = "current";

let database: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}

/** Runs one request and waits until its transaction is safely stored. */
async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
  });
}

/** Saves in the background. If it fails, the game stays playable. */
export async function saveGame(state: GameState): Promise<void> {
  try {
    await run("readwrite", (store) => store.put(state, SLOT));
  } catch (error) {
    console.warn("Could not save the game.", error);
  }
}

/** Returns the saved game, or null when there is none that can be used. */
export async function loadGame(): Promise<GameState | null> {
  try {
    return parseGameState(await run("readonly", (store) => store.get(SLOT)));
  } catch (error) {
    console.warn("Could not load the saved game.", error);
    return null;
  }
}

export async function clearGame(): Promise<void> {
  try {
    await run("readwrite", (store) => store.delete(SLOT));
  } catch (error) {
    console.warn("Could not clear the saved game.", error);
  }
}

/**
 * Checks data read from storage. Items that no longer exist, for example after
 * a rename in items.ts, become empty cells so the rest of the board survives.
 */
export function parseGameState(saved: unknown): GameState | null {
  if (typeof saved !== "object" || saved === null) return null;
  const board = "board" in saved ? saved.board : null;
  if (!Array.isArray(board) || board.length !== COLUMNS * ROWS) return null;
  // Saves made before quests existed have no list.
  const quests = "completedQuests" in saved ? saved.completedQuests : [];
  return {
    board: addMissingGenerators(
      board.map((id) => (isItemId(id) ? id : null)),
    ),
    completedQuests: Array.isArray(quests)
      ? quests.filter((id) => typeof id === "string")
      : [],
  };
}

/**
 * Gives older saves any generator added to the game since. When the board is
 * full it waits until a later visit finds room.
 */
function addMissingGenerators(board: Board): Board {
  const next = [...board];
  for (const id of generatorIds) {
    const cell = next.lastIndexOf(null);
    if (!next.includes(id) && cell !== -1) next[cell] = id;
  }
  return next;
}
