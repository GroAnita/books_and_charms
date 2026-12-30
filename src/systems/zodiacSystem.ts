import { wakeGuardian } from "../data/quests";
import {
  findSign,
  guardianOf,
  medallionOf,
  signs,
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
}

type WithZodiac = Pick<GameState, "zodiac">;

export function newZodiac(): Zodiac {
  return { hasMet: false, sign: null, awake: [], companion: null };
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

/** The drawings that differ between players, on top of the room picture. */
export function zodiacPictures({ zodiac }: WithZodiac): string[] {
  const { awake, companion } = zodiac;
  return [...awake.map(medallionOf), ...(companion ? [guardianOf(companion)] : [])];
}

/** Reads what was saved, and leaves out anything that cannot be used. */
export function parseZodiac(saved: unknown): Zodiac {
  if (typeof saved !== "object" || saved === null) return newZodiac();
  const { hasMet, sign, awake, companion } = saved as Partial<Zodiac>;
  const list: unknown[] = Array.isArray(awake) ? awake : [];
  const found = signs.map(({ id }) => id).filter((id) => list.includes(id));
  found.sort((a, b) => list.indexOf(a) - list.indexOf(b));
  return {
    hasMet: hasMet === true,
    sign: findSign(sign)?.id ?? null,
    awake: found,
    companion: found.find((id) => id === companion) ?? found[0] ?? null,
  };
}
