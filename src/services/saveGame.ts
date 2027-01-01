import { isThemeId, type ThemeId } from "../data/cardThemes";
import { findChallenge } from "../data/challenges";
import { generatorIds, isItemId, renamed } from "../data/items";
import { findPlant } from "../data/storyPlants";
import { projects, type ProjectId } from "../data/quests";
import { newCard, type Card, type Square } from "../systems/bingoSystem";
import { parseChest, parseSlots, resume } from "../systems/chestSystem";
import { fullEnergy, type Energy } from "../systems/energySystem";
import { parseGenerators } from "../systems/growSystem";
import { parsePost } from "../systems/letterSystem";
import { MAX_RATING } from "../systems/storyGarden";
import { COLUMNS, ROWS, type Board } from "../systems/mergeSystem";
import type { DailyRequest } from "../systems/requestSystem";
import { parseZodiac } from "../systems/zodiacSystem";
import type { GameState } from "../types/GameState";

const DATABASE = "chapters-and-charms";
const STORE = "saves";
let slot = "current";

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

/** Saves and loads another game from now on. */
export function useSaveSlot(name: string) {
  slot = name;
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
    await run("readwrite", (store) => store.put(state, slot));
  } catch (error) {
    console.warn("Could not save the game.", error);
  }
}

/** Returns the saved game, or null when there is none that can be used. */
export async function loadGame(): Promise<GameState | null> {
  try {
    return parseGameState(await run("readonly", (store) => store.get(slot)));
  } catch (error) {
    console.warn("Could not load the saved game.", error);
    return null;
  }
}

export async function clearGame(): Promise<void> {
  try {
    await run("readwrite", (store) => store.delete(slot));
  } catch (error) {
    console.warn("Could not clear the saved game.", error);
  }
}

/**
 * Checks data read from storage. Items that no longer exist, for example after
 * a rename in items.ts, become empty cells so the rest of the board survives.
 */
export function parseGameState(
  saved: unknown,
  now = Date.now(),
): GameState | null {
  if (typeof saved !== "object" || saved === null) return null;
  const board = "board" in saved ? parseBoard(saved.board) : null;
  if (!board) return null;
  // Older saves were made before some of these existed.
  const quests = "completedQuests" in saved ? saved.completedQuests : [];
  const project = "project" in saved ? saved.project : null;
  const tasks = "completedTasks" in saved ? saved.completedTasks : [];
  const card = "card" in saved ? parseCard(saved.card) : null;
  const claimed = "claimedRewards" in saved ? saved.claimedRewards : [];
  const giftDay = "lastGiftDay" in saved ? saved.lastGiftDay : null;
  const energy = "energy" in saved ? parseEnergy(saved.energy) : null;
  const finished = "finishedCards" in saved ? saved.finishedCards : [];
  const themes = "cardThemes" in saved ? saved.cardThemes : [];
  const chest = parseChest("chest" in saved ? saved.chest : null, board);
  const coins = "coins" in saved ? saved.coins : 0;
  const generators =
    "generators" in saved ? parseGenerators(saved.generators) : {};
  return {
    board: addMissingGenerators(board, chest.producers),
    chest,
    openSlots: parseSlots("openSlots" in saved ? saved.openSlots : null),
    coins: Number.isInteger(coins) ? Math.max(0, coins as number) : 0,
    project: isProjectId(project) ? project : "shelf",
    completedQuests: stringsIn(quests),
    completedTasks: stringsIn(tasks),
    claimedRewards: stringsIn(claimed),
    card: card ?? newCard(),
    ...parseFinishedCards(finished, themes),
    energy: energy ?? fullEnergy(now),
    lastGiftDay: typeof giftDay === "string" ? giftDay : null,
    request: "request" in saved ? parseRequest(saved.request) : null,
    metShopkeeper: "metShopkeeper" in saved && saved.metShopkeeper === true,
    generators: resume(generators, chest, now),
    letters: "letters" in saved ? parsePost(saved.letters) : null,
    zodiac: parseZodiac("zodiac" in saved ? saved.zodiac : null),
  };
}

/** The board had six columns and four rows before it grew. */
const OLD_COLUMNS = 6;
const OLD_ROWS = 4;

/** Returns null when it is not a board. A small, older one is moved over. */
function parseBoard(saved: unknown): Board | null {
  if (!Array.isArray(saved)) return null;
  const cells: Board = saved.map((saved) => {
    const id = renamed[saved] ?? saved;
    return isItemId(id) ? id : null;
  });
  if (cells.length === COLUMNS * ROWS) return cells;
  if (cells.length !== OLD_COLUMNS * OLD_ROWS) return null;
  const board: Board = Array(COLUMNS * ROWS).fill(null);
  cells.forEach((id, cell) => {
    const row = Math.floor(cell / OLD_COLUMNS) + ROWS - OLD_ROWS;
    board[row * COLUMNS + (cell % OLD_COLUMNS)] = id;
  });
  return board;
}

function isProjectId(value: unknown): value is ProjectId {
  return typeof value === "string" && Object.hasOwn(projects, value);
}

function stringsIn(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((entry) => typeof entry === "string")
    : [];
}

function parseEnergy(saved: unknown): Energy | null {
  if (typeof saved !== "object" || saved === null) return null;
  const { amount, since } = saved as Partial<Energy>;
  const valid = Number.isInteger(amount) && Number.isFinite(since);
  if (!valid || amount! < 0) return null;
  return { amount: amount!, since: since! };
}

/** Mons writes a new one when this cannot be used. */
function parseRequest(saved: unknown): DailyRequest | null {
  if (typeof saved !== "object" || saved === null) return null;
  const { day, itemId, done } = saved as Partial<DailyRequest>;
  if (!isDay(day) || !isItemId(itemId)) return null;
  return { day, itemId, done: done === true };
}

/** Keeps each card with its theme, also when a damaged card is left out. */
function parseFinishedCards(
  saved: unknown,
  savedThemes: unknown,
): Pick<GameState, "finishedCards" | "cardThemes"> {
  const cards: unknown[] = Array.isArray(saved) ? saved : [];
  const themes: unknown[] = Array.isArray(savedThemes) ? savedThemes : [];
  const themeAt = (index: number): ThemeId => {
    const theme = themes[index];
    return isThemeId(theme) ? theme : "mixed";
  };
  const finished = cards.flatMap((entry, index) => {
    const card = parseCard(entry);
    return card ? [{ card, theme: themeAt(index) }] : [];
  });
  return {
    finishedCards: finished.map(({ card }) => card),
    cardThemes: [...finished.map(({ theme }) => theme), themeAt(cards.length)],
  };
}

/** Returns null for anything that is not a card. */
function parseCard(saved: unknown): Card | null {
  if (!Array.isArray(saved) || saved.length !== newCard().length) return null;
  return saved.map(parseSquare);
}

/** A square whose challenge no longer exists is locked again. */
function parseSquare(saved: unknown): Square | null {
  if (typeof saved !== "object" || saved === null) return null;
  const { challengeId, read, title, readOn, plant, rating } =
    saved as Partial<Square>;
  if (typeof challengeId !== "string" || !findChallenge(challengeId)) {
    return null;
  }
  return {
    challengeId,
    read: read === true,
    title: typeof title === "string" ? title : "",
    ...(isDay(readOn) && { readOn }),
    // A plant that no longer exists is a seed again.
    ...(findPlant(plant) && { plant }),
    ...(isRating(rating) && { rating }),
  };
}

/** A date such as 2026-12-29. */
function isDay(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value);
}

function isRating(value: unknown): value is number {
  if (typeof value !== "number" || !Number.isInteger(value)) return false;
  return value >= 1 && value <= MAX_RATING;
}

/**
 * Gives older saves any generator added to the game since. When the board is
 * full it waits until a later visit finds room.
 */
function addMissingGenerators(board: Board, stored: string[]): Board {
  const next = [...board];
  for (const id of generatorIds) {
    const cell = next.lastIndexOf(null);
    if (![...next, ...stored].includes(id) && cell !== -1) next[cell] = id;
  }
  return next;
}
