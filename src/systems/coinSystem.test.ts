import { expect, it } from "vitest";
import { parseGameState } from "../services/saveGame";
import { newGame } from "./bingoSystem";
import { ALL_SLOTS, FIRST_SLOTS, isChestFull, store } from "./chestSystem";
import { LOCK_PRICES, lockPrice, openLock, priceOf, sell, undoSale } from "./coinSystem";

it("sells a piece for the taps it took, and brings it back", () => {
  const state = newGame(["log", "toolbox", null]);
  const { state: sold, sale } = sell(state, 0)!;
  expect(priceOf("twig")).toBe(1);
  expect(sale.price).toBe(priceOf("log"));
  expect(sold.coins).toBe(sale.price);
  expect(sold.board).toEqual([null, "toolbox", null]);
  expect(undoSale(sold, sale)).toEqual(state);
  expect(undoSale({ ...sold, coins: 0 }, sale)).toBeNull();
  expect(undoSale({ ...sold, board: ["twig"] }, sale)).toBeNull();
});

it("does not pay more for merging, and not for generators or energy", () => {
  expect(priceOf("plank")).toBe(2 * priceOf("log")!);
  expect(priceOf("magic-spark")).toBeNull();
  expect(sell(newGame(["toolbox", null]), 0)).toBeNull();
  expect(sell(newGame(["toolbox", null]), 1)).toBeNull();
});

it("opens one padlock at a time, until there are none", () => {
  let state = { ...newGame([]), coins: 650 };
  for (const price of LOCK_PRICES) {
    expect(lockPrice(state, "pieces")).toBe(price);
    state = openLock(state, "pieces")!;
  }
  expect(state.coins).toBe(50);
  expect(state.openSlots).toEqual({ pieces: ALL_SLOTS, producers: FIRST_SLOTS });
  expect(lockPrice(state, "pieces")).toBeNull();
  expect(openLock(state, "pieces")).toBeNull();
  expect(openLock(state, "producers")).toBeNull();
});

it("has room for one more piece after a padlock is opened", () => {
  const twigs = Array<string>(FIRST_SLOTS + 1).fill("twig");
  let state = { ...newGame(twigs), coins: 100 };
  for (let cell = 0; cell < FIRST_SLOTS; cell++) state = store(state, cell, 0)!;
  expect(isChestFull(state, "pieces")).toBe(true);
  state = openLock(state, "pieces")!;
  expect(store(state, FIRST_SLOTS, 0)?.chest.pieces).toHaveLength(FIRST_SLOTS + 1);
});

it("reads coins and padlocks from a save, and nothing impossible", () => {
  const board = Array(63).fill(null);
  const open = { pieces: 8, producers: 7 };
  const good = parseGameState({ ...newGame(board), coins: 42, openSlots: open })!;
  expect([good.coins, good.openSlots]).toEqual([42, open]);
  const odd = { pieces: 99, producers: "many" };
  const bad = parseGameState({ board, coins: -5, openSlots: odd })!;
  expect(bad.coins).toBe(0);
  expect(bad.openSlots).toEqual({ pieces: ALL_SLOTS, producers: FIRST_SLOTS });
});
