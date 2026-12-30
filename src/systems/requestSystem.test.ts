import { expect, it } from "vitest";
import { items } from "../data/items";
import { projects, rooms } from "../data/quests";
import { startingBoard } from "../data/startingBoard";
import { courtyardGame, roomGame } from "../services/devShortcuts";
import { newGame } from "./bingoSystem";
import { sourceOf } from "./chainSystem";
import { ENERGY_CAP } from "./energySystem";
import {
  canGive,
  giveToMons,
  isRequestOpen,
  newRequest,
  requestReward,
} from "./requestSystem";
import type { GameState } from "../types/GameState";

const TODAY = new Date(2026, 11, 30, 9).getTime();
const TOMORROW = new Date(2026, 11, 31, 0, 1).getTime();

function asked(state: GameState, now = TODAY, random = Math.random) {
  const next = newRequest(state, now, random);
  if (!next?.request) throw new Error("Mons asked for nothing");
  return { state: next, request: next.request };
}

it("waits for the noticeboard", () => {
  expect(newRequest(newGame(startingBoard), TODAY)).toBeNull();
});

it.each(rooms.flatMap((room) => projects[room].map((_, i) => [room, i + 1] as const)))(
  "asks for something the player can make in %s %i",
  (room, stage) => {
    const state = roomGame(room, stage);
    for (let share = 0; share < 1; share += 0.03) {
      const { request } = asked(state, TODAY, () => share);
      const source = sourceOf(request.itemId);
      expect(state.board).toContain(source?.id);
      const item = items.find(({ id }) => id === request.itemId);
      expect(item?.level).toBeGreaterThanOrEqual(2);
      expect(item?.level).toBeLessThanOrEqual(4);
      expect(item?.energy).toBeUndefined();
    }
  },
);

it("keeps the same request all day, and has another one tomorrow", () => {
  const first = asked(courtyardGame(1));
  expect(newRequest(first.state, TODAY + 60_000)).toBeNull();
  for (let i = 0; i < 50; i++) {
    const second = asked(first.state, TOMORROW);
    expect(second.request.itemId).not.toBe(first.request.itemId);
    expect(second.request.done).toBe(false);
  }
});

it("takes one piece and gives energy once", () => {
  const { state, request } = asked(courtyardGame(1));
  const board = state.board.map((id) => (id === request.itemId ? null : id));
  const without = { ...state, board };
  expect(canGive(without)).toBe(false);
  expect(giveToMons(without)).toBeNull();

  board[0] = board[1] = request.itemId;
  const before = { ...state, board, energy: { amount: ENERGY_CAP, since: 0 } };
  const after = giveToMons(before);
  expect(after?.board.filter((id) => id === request.itemId)).toHaveLength(1);
  expect(after?.energy.amount).toBe(ENERGY_CAP + requestReward(request.itemId));
  expect(isRequestOpen(after!)).toBe(false);
  expect(giveToMons(after!)).toBeNull();
  expect(newRequest(after!, TODAY)).toBeNull();
});

it("gives more than the piece costs, but less than the daily gift", () => {
  expect(requestReward("booklet")).toBe(8);
  expect(requestReward("book")).toBe(10);
  expect(requestReward("book-stack")).toBe(14);
});

it("wants something else when the generator is gone", () => {
  const state = courtyardGame(1);
  const request = { day: "2026-12-30", itemId: "nest", done: false };
  expect(asked({ ...state, request }).request.itemId).not.toBe("nest");
  // Unless the player has already made it.
  const board = [...state.board];
  board[0] = "nest";
  expect(newRequest({ ...state, board, request }, TODAY)).toBeNull();
});
