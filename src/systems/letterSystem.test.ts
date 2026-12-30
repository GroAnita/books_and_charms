import { describe, expect, it } from "vitest";
import { TERM, letters, terms } from "../data/letters";
import { projects } from "../data/quests";
import { letterGame, roomGame } from "../services/devShortcuts";
import type { GameState } from "../types/GameState";
import { courtyardPlaces } from "./courtyardSystem";
import {
  canSend,
  currentLetter,
  deliverLetter,
  isPostWaiting,
  letterReward,
  lettersRead,
  openLetter,
  parcelOf,
  parsePost,
  sendLetter,
  textOf,
} from "./letterSystem";
import { bringGenerators, completeTask, startNextProject } from "./questSystem";

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date(2027, 0, 5, 12).getTime();

/** Puts everything the letter asks for on the board. */
function withPieces(state: GameState): GameState {
  const board = [...state.board];
  for (const { itemId, count } of currentLetter(state)!.needs) {
    for (let i = 0; i < count; i++) board[board.indexOf(null)] = itemId;
  }
  return { ...state, board };
}

describe("when letters come", () => {
  it("waits for the academy, and then for the next day", () => {
    expect(deliverLetter(roomGame("academy", 3), NOW)).toBeNull();
    const waiting = deliverLetter(roomGame("conservatory", 1), NOW)!;
    expect(currentLetter(waiting)).toBeNull();
    expect(courtyardPlaces(waiting)).not.toContain("letterbox");
    expect(deliverLetter(waiting, NOW + 1000)).toBeNull();
    const arrived = deliverLetter(waiting, NOW + DAY)!;
    expect(currentLetter(arrived)?.number).toBe(1);
    expect(courtyardPlaces(arrived)).toContain("letterbox");
    expect(isPostWaiting(arrived)).toBe(true);
    // It waits as long as it takes.
    expect(deliverLetter(arrived, NOW + 90 * DAY)).toBeNull();
  });

  it("can all be answered, one a day, and then stop", () => {
    let state = letterGame(1);
    let now = NOW;
    for (const letter of letters) {
      expect(currentLetter(state)).toBe(letter);
      state = openLetter(state);
      const brought = bringGenerators(state);
      if (brought) state = brought.state;
      expect(state.board).toContain(parcelOf(letter));
      expect(canSend(state)).toBe(false);
      state = withPieces(state);
      expect(isPostWaiting(state)).toBe(true);
      const { amount } = state.energy;
      state = sendLetter(state, now, letter.answers && 1)!;
      expect(state.energy.amount).toBe(amount + letterReward(letter));
      expect(deliverLetter(state, now)).toBeNull();
      now += DAY;
      state = deliverLetter(state, now) ?? state;
    }
    expect(currentLetter(state)).toBeNull();
    expect(lettersRead(state)).toHaveLength(letters.length);
    expect(state.letters?.answers).toEqual({ 4: 1, 12: 1, 20: 1 });
    expect(courtyardPlaces(state)).toContain("letterbox");
  });
});

describe("the generator in the parcel", () => {
  it("comes when the letter is opened, and leaves with the next one", () => {
    const closed = letterGame(2);
    const parcel = parcelOf(letters[1]);
    expect(bringGenerators(closed)?.state.board).not.toContain(parcel);
    const board = [...closed.board];
    board[0] = parcelOf(letters[0]);
    board[1] = letters[0].needs[0].itemId;
    board[2] = "plank";
    const opened = openLetter({ ...closed, board });
    expect(opened.board.slice(0, 3)).toEqual([null, null, "plank"]);
    expect(bringGenerators(opened)?.state.board).toContain(parcel);
  });

  it("stays when the room still needs it", () => {
    // The fourth letter brings the vial crate, as the conservatory does later.
    const state = letterGame(5);
    const board = [...state.board];
    board[0] = "vial-crate";
    expect(openLetter({ ...state, board }).board[0]).toBe("vial-crate");
  });

  it("is not tidied away with a room", () => {
    const state = openLetter(letterGame(2));
    const board = [...state.board];
    board[0] = "wandmaker-box";
    board[1] = "rune-wand";
    board[2] = "potting-crate";
    const completedQuests = [
      ...state.completedQuests,
      ...projects.conservatory.map(({ id }) => id),
    ];
    const next = startNextProject({ ...state, board, completedQuests });
    expect(next.board.slice(0, 3)).toEqual(["wandmaker-box", "rune-wand", null]);
    expect(completeTask(next, "nothing")).toBeNull();
  });
});

describe("answering", () => {
  it("needs every piece, an open letter and an answer to a question", () => {
    const closed = withPieces(letterGame(4));
    expect(sendLetter(closed, NOW, 0)).toBeNull();
    const open = openLetter(closed);
    expect(sendLetter(open, NOW)).toBeNull();
    expect(sendLetter(open, NOW, 2)).toBeNull();
    expect(sendLetter(openLetter(letterGame(4)), NOW, 0)).toBeNull();
    const sent = sendLetter(open, NOW, 1)!;
    expect(sent.letters?.answers).toEqual({ 4: 1 });
    expect(sent.board).not.toContain("bubbling-brew");
  });

  it("is remembered in later letters", () => {
    expect(textOf(letters[4], { 4: 1 })[0]).toMatch(/^Sir Grumbles now/);
    expect(textOf(letters[15], { 4: 0 })[0]).toContain("and Button has");
    expect(textOf(letters[12], { 12: 0 })[0]).toContain("read it aloud twice");
    expect(textOf(letters[12], { 12: 1 })[0]).toContain("above my kettle");
    expect(textOf(letters[23], { 20: 0 })[0]).toContain("won the race");
    expect(textOf(letters[23], { 20: 1 })[0]).toContain("lanterns went up");
  });
});

describe("the letters", () => {
  it("cost what the plan says, and give it back", () => {
    const cost = [0, 1, 2].map((term) =>
      letters
        .slice(term * TERM, (term + 1) * TERM)
        .reduce((sum, letter) => sum + letterReward(letter), -20),
    );
    expect(cost).toEqual([94, 174, 374]);
    expect(letters).toHaveLength(terms.length * TERM);
  });

  it("ask for pieces that the parcel and the first generators make", () => {
    const always = ["twig-tree", "toolbox", "inkwell"];
    for (const { needs } of letters) {
      needs.forEach(({ itemId }, index) => {
        const letter = { ...letters[0], needs: [{ itemId, count: 1 }] };
        expect(always.includes(parcelOf(letter))).toBe(index > 0);
      });
    }
  });

  it("have no marks left from the plan", () => {
    for (const letter of letters) {
      const text = textOf(letter, {}).join();
      expect(text).not.toMatch(/[*>{}]|  /);
    }
  });
});

describe("saved letters", () => {
  it("leave out what cannot be used", () => {
    const post = { sent: 4, day: "2027-01-05", hasLetter: true, isRead: true };
    expect(parsePost({ ...post, answers: { 4: 1, 5: 0, 12: 9 } })).toEqual({
      ...post,
      answers: { 4: 1 },
    });
    expect(parsePost({ ...post, sent: 99 })).toBeNull();
    expect(parsePost("letters")).toBeNull();
    expect(parsePost({ ...post, sent: 24 })?.hasLetter).toBe(false);
  });
});
