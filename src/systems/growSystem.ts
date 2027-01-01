import { getItem, isItemId, renamed } from "../data/items";
import { materialsFor, stopsAtMedium, type Recipe } from "../data/recipes";
import type { GameState } from "../types/GameState";
import { chainOf } from "./chainSystem";

/** Small, medium and large. */
export type Size = 1 | 2 | 3;

/** How many pieces a generator of each size holds. */
export const HOLDS: Record<Size, number> = { 1: 25, 2: 40, 3: 100 };
/** One piece comes back every minute. Energy takes three, so it decides. */
export const REST_MS = 60 * 1000;

/** How far a generator has come. Kept when it leaves, for when it returns. */
export interface Growth {
  size: Size;
  /** The pieces built in so far, on the way to the next size. */
  parts: string[];
  /** How many pieces it can make before it has to rest. */
  left: number;
  /** When the wait for the next piece began, in ms since 1970. */
  since: number;
  /** How long it had waited when it was put in the chest, in ms. */
  paused?: number;
}

type WithGrowth = Pick<GameState, "generators">;

/** A generator as it is now. One that is new is small and full. */
export function growthOf(
  { generators }: WithGrowth,
  generatorId: string,
  now: number,
): Growth {
  const saved = generators[generatorId];
  if (!saved) return { size: 1, parts: [], left: HOLDS[1], since: now };
  if (saved.paused !== undefined) return saved;
  const { size, left, since } = saved;
  // The clock can move backwards, for example when it is corrected.
  if (left >= HOLDS[size] || now < since) return { ...saved, since: now };
  const rested = Math.floor((now - since) / REST_MS);
  if (left + rested >= HOLDS[size]) {
    return { ...saved, left: HOLDS[size], since: now };
  }
  return { ...saved, left: left + rested, since: since + rested * REST_MS };
}

/** Takes one piece out of a generator, or returns null while it is empty. */
export function takeOne(
  state: WithGrowth,
  generatorId: string,
  now: number,
): GameState["generators"] | null {
  const growth = growthOf(state, generatorId, now);
  if (growth.left <= 0) return null;
  return {
    ...state.generators,
    [generatorId]: { ...growth, left: growth.left - 1 },
  };
}

/** The name of the drawing of a piece. Some generators have one for each size. */
export function pictureOf(state: WithGrowth, id: string): string {
  const { grown } = getItem(id);
  const size = state.generators[id]?.size ?? 1;
  return (size > 1 && grown?.[size - 2]) || id;
}

export function largestSize(generatorId: string): Size {
  return stopsAtMedium.includes(generatorId) ? 2 : 3;
}

/** Everything it takes to grow from this size. Empty when it is full-grown. */
export function recipeFor(generatorId: string, size: Size): Recipe {
  if (size >= largestSize(generatorId)) return [];
  const { medium, large } = materialsFor(generatorId);
  if (size === 1) return medium;
  // A large one needs the fourth piece in its own chain, or the last.
  const chain = chainOf(getItem(generatorId).produces!);
  const own = chain[Math.min(4, chain.length) - 1].id;
  const isShared = large.some(([id]) => id === own);
  if (!isShared) return [...large, [own, 1]];
  return large.map(([id, count]) => [id, id === own ? count + 1 : count]);
}

export interface Part {
  itemId: string;
  have: number;
  count: number;
}

/** What a generator needs to grow, and what is built in already. */
export function partsFor(generatorId: string, growth: Growth): Part[] {
  return recipeFor(generatorId, growth.size).map(([itemId, count]) => ({
    itemId,
    count,
    have: growth.parts.filter((id) => id === itemId).length,
  }));
}

/** True when this generator still needs the piece to grow. */
export function needsPart(
  state: WithGrowth,
  generatorId: string | null | undefined,
  itemId: string | null | undefined,
): boolean {
  if (!generatorId || !itemId || !getItem(generatorId).produces) return false;
  const growth = growthOf(state, generatorId, Date.now());
  return partsFor(generatorId, growth).some(
    (part) => part.itemId === itemId && part.have < part.count,
  );
}

/**
 * Builds the piece in `from` into the generator in `to`. With the last piece
 * it grows, and is full again. Returns null when the piece is not needed.
 */
export function buildIn(
  state: GameState,
  from: number,
  to: number,
  now: number,
): { state: GameState; hasGrown: boolean } | null {
  const itemId = state.board[from];
  const generatorId = state.board[to];
  if (!itemId || !generatorId || !needsPart(state, generatorId, itemId)) {
    return null;
  }
  const board = [...state.board];
  board[from] = null;
  const before = growthOf(state, generatorId, now);
  let growth: Growth = { ...before, parts: [...before.parts, itemId] };
  const hasGrown = partsFor(generatorId, growth).every(
    ({ have, count }) => have >= count,
  );
  if (hasGrown) {
    const size = (before.size + 1) as Size;
    growth = { size, parts: [], left: HOLDS[size], since: now };
  }
  const generators = { ...state.generators, [generatorId]: growth };
  return { state: { ...state, board, generators }, hasGrown };
}

/** Reads what was saved, and leaves out anything that cannot be used. */
export function parseGenerators(saved: unknown): GameState["generators"] {
  if (typeof saved !== "object" || saved === null) return {};
  const found: GameState["generators"] = {};
  for (const [savedId, value] of Object.entries(saved)) {
    const id = renamed[savedId] ?? savedId;
    if (!isItemId(id) || !getItem(id).produces) continue;
    if (typeof value !== "object" || value === null) continue;
    const { size, parts, left, since, paused } = value as Partial<Growth>;
    if (size !== 1 && size !== 2 && size !== 3) continue;
    if (!Number.isInteger(left) || !Number.isFinite(since)) continue;
    // A recipe can change, and then only what still fits is kept.
    const fits = Math.min(size, largestSize(id)) as Size;
    const wanted = recipeFor(id, fits).flatMap(([itemId, count]) =>
      Array<string>(count).fill(itemId),
    );
    const kept = (Array.isArray(parts) ? parts : []).filter((part) => {
      const place = wanted.indexOf(part);
      if (place !== -1) wanted.splice(place, 1);
      return place !== -1;
    });
    // With every part built in already, nothing would be left to make it grow.
    const isStuck = kept.length > 0 && wanted.length === 0;
    found[id] = {
      size: fits,
      parts: isStuck ? kept.slice(1) : kept,
      left: Math.min(Math.max(0, left!), HOLDS[fits]),
      since: since!,
      ...(Number.isFinite(paused) && { paused: Math.max(0, paused!) }),
    };
  }
  return found;
}
