import { everythingFrom } from "../data/items";
import { projects, wakeGuardian } from "../data/quests";
import {
  dreamOf,
  findSign,
  guardianOf,
  medallionOf,
  signs,
  wishes,
  type SignId,
} from "../data/zodiac";
import type { GameState } from "../types/GameState";

/** What the player has chosen and found in the zodiac sanctuary. */
export interface Zodiac {
  /** True once Selene has said hello and asked for a sign. */
  hasMet: boolean;
  /** Only for fun, so it can be empty and can always be changed. */
  sign: SignId | null;
  /** The guardians that have hatched, in the order they did. */
  awake: SignId[];
  /** The guardian on the cushion. */
  companion: SignId | null;
  /** How many of the big wishes have come true. */
  wishes: number;
}

type WithZodiac = Pick<GameState, "zodiac">;

export function newZodiac(): Zodiac {
  return { hasMet: false, sign: null, awake: [], companion: null, wishes: 0 };
}

/** True when the player comes to the sanctuary for the first time. */
export function isWelcomeDue({
  project,
  zodiac,
}: Pick<GameState, "project" | "zodiac">): boolean {
  return project === "zodiac" && !zodiac.hasMet;
}

export function chooseSign<T extends WithZodiac>(state: T, sign: SignId | null): T {
  return { ...state, zodiac: { ...state.zodiac, sign } };
}

/** True from when the shrine is restored until the first egg has hatched. */
export function isEggWaiting({
  completedQuests,
  zodiac,
}: Pick<GameState, "completedQuests" | "zodiac">): boolean {
  return completedQuests.includes(wakeGuardian.id) && zodiac.awake.length === 0;
}

/** Hatches the egg of the chosen sign. Returns null when it is not time. */
export function hatchFirst(state: GameState): GameState | null {
  const { sign } = state.zodiac;
  if (!sign || !isEggWaiting(state)) return null;
  return {
    ...state,
    zodiac: { ...state.zodiac, awake: [sign], companion: sign },
  };
}

/** True once the room is finished, so the other eggs can be woken as well. */
export function isRoomFinished({
  completedQuests,
}: Pick<GameState, "completedQuests">): boolean {
  return projects.zodiac.every(({ id }) => completedQuests.includes(id));
}

type WithQuests = Pick<GameState, "completedQuests" | "zodiac">;

/** True while there are eggs to wake or wishes left, after the room is finished. */
export function hasStarQuests(state: WithQuests): boolean {
  const { awake, wishes: granted } = state.zodiac;
  const isLeft = awake.length < signs.length || granted < wishes.length;
  return isRoomFinished(state) && isLeft;
}

/** The generators that stay on the board for the star quests. */
export function starGenerators(state: WithQuests): string[] {
  if (!hasStarQuests(state)) return [];
  return projects.zodiac.flatMap(({ brings = [] }) => brings);
}

/** Everything on the board that the star quests need. */
export function starPieces(state: WithQuests): string[] {
  return starGenerators(state).flatMap(everythingFrom);
}

/** The pieces an egg dreams of, and which of them are on the board. */
export function dreamNeeds(
  { board }: Pick<GameState, "board">,
  id: SignId,
): { itemId: string; isHere: boolean }[] {
  return dreamOf(id).map((itemId) => ({ itemId, isHere: board.includes(itemId) }));
}

export function canWake(
  state: WithQuests & Pick<GameState, "board">,
  id: SignId,
): boolean {
  const { awake } = state.zodiac;
  // The very first egg hatches by itself.
  if (!hasStarQuests(state) || awake.length === 0 || awake.includes(id)) {
    return false;
  }
  return dreamNeeds(state, id).every(({ isHere }) => isHere);
}

/** Wakes a guardian with the pieces it dreams of, or returns null. */
export function wake(state: GameState, id: SignId): GameState | null {
  if (!canWake(state, id)) return null;
  const { zodiac } = state;
  return {
    ...state,
    board: without(state.board, dreamOf(id)),
    zodiac: { ...zodiac, awake: [...zodiac.awake, id] },
  };
}

/** The big wish that waits now, if enough guardians are awake. */
export function currentWish(state: WithQuests) {
  if (!hasStarQuests(state)) return null;
  const { awake, wishes: granted } = state.zodiac;
  const wish = wishes[granted];
  return wish && awake.length >= wish.awake ? wish : null;
}

export function canGrant(state: WithQuests & Pick<GameState, "board">): boolean {
  const wish = currentWish(state);
  return wish !== null && state.board.includes(wish.itemId);
}

/** Makes a wish come true. After the last one the star pieces leave. */
export function grantWish(state: GameState): GameState | null {
  const wish = currentWish(state);
  if (!wish || !canGrant(state)) return null;
  const { zodiac } = state;
  const next = {
    ...state,
    board: without(state.board, [wish.itemId]),
    zodiac: { ...zodiac, wishes: zodiac.wishes + 1 },
  };
  if (hasStarQuests(next) || state.project === "zodiac") return next;
  const old = starPieces(state);
  const board = next.board.map((id) => (id && old.includes(id) ? null : id));
  return { ...next, board };
}

/** True when a guardian can wake or a wish can come true right now. */
export function isStarReady(
  state: WithQuests & Pick<GameState, "board">,
): boolean {
  return canGrant(state) || signs.some(({ id }) => canWake(state, id));
}

/** Lets another guardian that is awake lie on the cushion. */
export function invite<T extends WithZodiac>(state: T, id: SignId): T {
  if (!state.zodiac.awake.includes(id)) return state;
  return { ...state, zodiac: { ...state.zodiac, companion: id } };
}

/** The guardian who sits in the courtyard, once the room is finished. */
export function guardianOutside(state: WithQuests): SignId | null {
  return isRoomFinished(state) ? state.zodiac.companion : null;
}

/** Takes one of each piece off the board. */
function without(board: GameState["board"], pieces: string[]) {
  const next = [...board];
  for (const id of pieces) next[next.indexOf(id)] = null;
  return next;
}

/** The drawings that differ between players, on top of the room picture. */
export function zodiacPictures({ zodiac }: WithZodiac): string[] {
  const { awake, companion } = zodiac;
  return [...awake.map(medallionOf), ...(companion ? [guardianOf(companion)] : [])];
}

/** Reads what was saved, and leaves out anything that cannot be used. */
export function parseZodiac(saved: unknown): Zodiac {
  if (typeof saved !== "object" || saved === null) return newZodiac();
  const { hasMet, sign, awake, companion, wishes: granted } = saved as Partial<Zodiac>;
  const list: unknown[] = Array.isArray(awake) ? awake : [];
  const found = signs.map(({ id }) => id).filter((id) => list.includes(id));
  found.sort((a, b) => list.indexOf(a) - list.indexOf(b));
  return {
    hasMet: hasMet === true,
    sign: findSign(sign)?.id ?? null,
    awake: found,
    companion: found.find((id) => id === companion) ?? found[0] ?? null,
    wishes: wishes.filter(
      ({ awake }, index) => found.length >= awake && index < (granted ?? 0),
    ).length,
  };
}
