import { getItem } from "../data/items";
import type { GameState } from "../types/GameState";
import { chainOf } from "./chainSystem";
import { courtyardPlaces } from "./courtyardSystem";
import { addEnergy } from "./energySystem";
import { dayOf } from "./giftSystem";

/** What Mons wants today. */
export interface DailyRequest {
  /** The player's own date, for example "2026-12-30". */
  day: string;
  itemId: string;
  done: boolean;
}

/** He asks for something that takes from 2 to 8 taps to make. */
const LEVELS = { min: 2, max: 4 };
/** Energy on top of what the piece costs. The daily gift gives about 20. */
const THANKS = 6;

/** The energy Mons gives for a piece. */
export function requestReward(itemId: string): number {
  return 2 ** (getItem(itemId).level - 1) + THANKS;
}

/** Everything he could ask for, in a list for each generator. */
function wishes(state: GameState): string[][] {
  return [...state.board, ...state.chest.producers]
    .flatMap((id) => (id && getItem(id).produces) || [])
    .map((first) =>
      chainOf(first)
        .filter(({ level }) => level >= LEVELS.min && level <= LEVELS.max)
        .map(({ id }) => id),
    )
    .filter((ids) => ids.length > 0);
}

/**
 * Writes today's request, once the noticeboard is there. Yesterday's makes way
 * for it, done or not. Returns null when the request is still right.
 */
export function newRequest(
  state: GameState,
  now: number,
  random: () => number = Math.random,
): GameState | null {
  if (!courtyardPlaces(state).includes("noticeboard")) return null;
  const day = dayOf(now);
  const old = state.request;
  const possible = wishes(state);
  if (old?.day === day) {
    if (old.done || canGive(state)) return null;
    // The generator can leave with its room, and then he wants something else.
    if (possible.flat().includes(old.itemId)) return null;
  }
  const others = possible
    .map((ids) => ids.filter((id) => id !== old?.itemId))
    .filter((ids) => ids.length > 0);
  if (others.length === 0) return null;
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];
  return { ...state, request: { day, itemId: pick(pick(others)), done: false } };
}

/** True while Mons is waiting for something. */
export function isRequestOpen({ request }: Pick<GameState, "request">) {
  return request !== null && !request.done;
}

/** True when the piece that he is waiting for is on the board. */
export function canGive({
  board,
  request,
}: Pick<GameState, "board" | "request">): boolean {
  return request !== null && !request.done && board.includes(request.itemId);
}

/** Gives Mons one piece from the board, once. Returns null when it is not there. */
export function giveToMons(state: GameState): GameState | null {
  const { request } = state;
  if (!request || !canGive(state)) return null;
  const board = [...state.board];
  board[board.indexOf(request.itemId)] = null;
  return {
    ...state,
    board,
    request: { ...request, done: true },
    energy: addEnergy(state.energy, requestReward(request.itemId)),
  };
}
