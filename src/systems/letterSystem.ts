import { everythingFrom, getItem } from "../data/items";
import { TERM, letters, type Letter } from "../data/letters";
import { projects } from "../data/quests";
import type { GameState } from "../types/GameState";
import { sourceOf } from "./chainSystem";
import { addEnergy } from "./energySystem";
import { dayOf } from "./giftSystem";
import type { Board } from "./mergeSystem";

/** Which answer was chosen, 0 or 1, by the number of the letter. */
export type Answers = Record<number, number>;

/** How far the player has come with the letters from the academy. */
export interface Post {
  /** How many letters were answered. */
  sent: number;
  /** The player's own date when the last one was, or when the wait began. */
  day: string;
  /** True while a letter waits for its answer. */
  hasLetter: boolean;
  /** True once it was opened. Its generator comes along then. */
  isRead: boolean;
  answers: Answers;
}

type WithPost = Pick<GameState, "letters">;

/** Energy on top of what the pieces cost, for the last letter of a term. */
const TERM_ENERGY = 20;

/** The letter that waits for an answer, opened or not. */
export function currentLetter({ letters: post }: WithPost): Letter | null {
  return post?.hasLetter ? letters[post.sent] : null;
}

/** True once there has been a letter. */
export function hasLetterbox({ letters: post }: Partial<WithPost>): boolean {
  return post != null && (post.hasLetter || post.sent > 0);
}

/**
 * Brings the next letter, the day after the last answer. The first one comes
 * the day after the academy is finished. Returns null when nothing changes.
 */
export function deliverLetter(state: GameState, now: number): GameState | null {
  const day = dayOf(now);
  const post = state.letters;
  if (!post) {
    const isFinished = projects.academy.every(({ id }) =>
      state.completedQuests.includes(id),
    );
    if (!isFinished) return null;
    const first = { sent: 0, day, hasLetter: false, isRead: false, answers: {} };
    return { ...state, letters: first };
  }
  if (post.hasLetter || post.day === day || post.sent >= letters.length) {
    return null;
  }
  return { ...state, letters: { ...post, hasLetter: true, isRead: false } };
}

/** The generator that comes with a letter. */
export function parcelOf({ needs }: Letter): string {
  const source = sourceOf(needs[0].itemId);
  if (!source) throw new Error(`Nothing makes ${needs[0].itemId}`);
  return source.id;
}

/** The generator of an opened letter and all it makes. These must stay. */
export function letterPieces(state: Partial<WithPost>): string[] {
  const { letters: post } = state;
  if (!post?.hasLetter || !post.isRead) return [];
  return everythingFrom(parcelOf(letters[post.sent]));
}

/**
 * Opens a new letter. The generator from the letter before leaves with its
 * pieces, unless the room or this letter uses them.
 */
export function openLetter(state: GameState): GameState {
  const letter = currentLetter(state);
  const post = state.letters;
  if (!letter || !post || post.isRead) return state;
  const before = letters[post.sent - 1];
  const opened = { ...state, letters: { ...post, isRead: true } };
  if (!before || parcelOf(before) === parcelOf(letter)) return opened;
  const old = everythingFrom(parcelOf(before));
  const isUsed = projects[state.project]
    .filter(({ id }) => !state.completedQuests.includes(id))
    .some(({ brings = [], tasks }) =>
      [
        ...brings,
        ...tasks.flatMap(({ needs }) => needs.map(({ itemId }) => itemId)),
      ].some((id) => old.includes(id)),
    );
  if (isUsed) return opened;
  const board = state.board.map((id) => (id && old.includes(id) ? null : id));
  return { ...opened, board };
}

/** How much of what the letter asks for is on the board. */
export function letterNeeds(board: Board, { needs }: Letter) {
  return needs.map(({ itemId, count }) => {
    const here = board.filter((id) => id === itemId).length;
    return { itemId, count, have: Math.min(here, count) };
  });
}

/** True when an opened letter can be answered. */
export function canSend(state: Pick<GameState, "board" | "letters">): boolean {
  const letter = currentLetter(state);
  if (!letter || !state.letters?.isRead) return false;
  return letterNeeds(state.board, letter).every(
    ({ have, count }) => have === count,
  );
}

/** True when there is something to do at the letterbox. */
export function isPostWaiting(
  state: Pick<GameState, "board" | "letters">,
): boolean {
  const { letters: post } = state;
  return post != null && post.hasLetter && (!post.isRead || canSend(state));
}

/** What the pieces cost, and a little more at the end of a term. */
export function letterReward(letter: Letter): number {
  const cost = letter.needs.reduce(
    (sum, { itemId, count }) => sum + count * 2 ** (getItem(itemId).level - 1),
    0,
  );
  return cost + (letter.number % TERM === 0 ? TERM_ENERGY : 0);
}

/**
 * Sends what the letter asked for. A question needs one of its answers.
 * Returns null when something is missing.
 */
export function sendLetter(
  state: GameState,
  now: number,
  answer?: number,
): GameState | null {
  const letter = currentLetter(state);
  const post = state.letters;
  if (!letter || !post || !canSend(state)) return null;
  if (letter.answers && !letter.answers[answer ?? -1]) return null;
  const board = [...state.board];
  for (const { itemId, count } of letter.needs) {
    for (let i = 0; i < count; i++) board[board.indexOf(itemId)] = null;
  }
  const answers = letter.answers
    ? { ...post.answers, [letter.number]: answer! }
    : post.answers;
  return {
    ...state,
    board,
    energy: addEnergy(state.energy, letterReward(letter)),
    letters: {
      sent: post.sent + 1,
      day: dayOf(now),
      hasLetter: false,
      isRead: false,
      answers,
    },
  };
}

/** The letters that can be read again, oldest first. */
export function lettersRead({ letters: post }: WithPost): Letter[] {
  if (!post) return [];
  return letters.slice(0, post.sent + (post.hasLetter && post.isRead ? 1 : 0));
}

/** The paragraphs of a letter, with what the player has answered before. */
export function textOf({ text }: Letter, answers: Answers): string[] {
  return (typeof text === "string" ? text : text(answers)).split("\n");
}

/** Reads what was saved, or returns null so that the wait begins again. */
export function parsePost(saved: unknown): Post | null {
  if (typeof saved !== "object" || saved === null) return null;
  const { sent, day, hasLetter, isRead, answers } = saved as Partial<Post>;
  if (!Number.isInteger(sent) || sent! < 0 || sent! > letters.length) return null;
  if (typeof day !== "string") return null;
  const kept = Object.entries(answers ?? {}).filter(
    ([number, answer]) => letters[Number(number) - 1]?.answers?.[answer],
  );
  const isWaiting = hasLetter === true && sent! < letters.length;
  return {
    sent: sent!,
    day,
    hasLetter: isWaiting,
    isRead: isWaiting && isRead === true,
    answers: Object.fromEntries(kept),
  };
}
