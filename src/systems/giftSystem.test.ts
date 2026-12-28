import { describe, expect, it } from "vitest";
import { getItem } from "../data/items";
import { newGame } from "./bingoSystem";
import {
  GIFTS,
  GIFT_SPACE,
  dayOf,
  isGiftReady,
  openGift,
  useEnergyItem,
} from "./giftSystem";

const NOON = new Date(2026, 11, 27, 12).getTime();
const HOURS = 60 * 60 * 1000;
const emptyGame = () => newGame(Array(24).fill(null), NOON);

const energyOf = (ids: readonly string[]) =>
  ids.reduce((sum, id) => sum + (getItem(id).energy ?? 0), 0);

/** Merges every pair until none are left. */
function mergeAll(ids: readonly string[]): string[] {
  const left = [...ids];
  for (let i = 0; i < left.length; i++) {
    const match = left.indexOf(left[i], i + 1);
    const next = getItem(left[i]).mergesInto;
    if (match === -1 || !next) continue;
    left.splice(match, 1);
    left.splice(i, 1, next);
    i = -1;
  }
  return left;
}

describe("GIFTS", () => {
  it.each(GIFTS.map((gift) => [gift.join(", "), gift] as const))(
    "%s is worth up to 28",
    (_label, gift) => {
      expect(energyOf(gift)).toBeGreaterThanOrEqual(19);
      expect(energyOf(gift)).toBeLessThanOrEqual(22);
      expect(energyOf(mergeAll(gift))).toBe(28);
    },
  );
});

describe("openGift", () => {
  it("puts the pieces in free cells, and leaves the rest alone", () => {
    const state = emptyGame();
    state.board[1] = "twig";
    const result = openGift(state, NOON, () => 0.5);
    expect(result?.cells).toEqual([0, 2, 3]);
    expect(result?.state.board.slice(0, 4)).toEqual([
      "energy-flask",
      "twig",
      "small-energy-potion",
      "small-energy-potion",
    ]);
  });

  it("opens once a day, and again after midnight", () => {
    const opened = openGift(emptyGame(), NOON)?.state;
    if (!opened) throw new Error("The gift did not open");
    expect(openGift(opened, NOON + 11 * HOURS)).toBeNull();
    expect(isGiftReady(opened, NOON + 13 * HOURS)).toBe(true);
  });

  it("stays closed until there is room", () => {
    const state = emptyGame();
    state.board.fill("twig", GIFT_SPACE - 1);
    expect(openGift(state, NOON)).toBeNull();
    state.board[GIFT_SPACE - 1] = null;
    expect(openGift(state, NOON)).not.toBeNull();
  });
});

describe("useEnergyItem", () => {
  it("removes the piece and adds its energy, also above the cap", () => {
    const state = emptyGame();
    state.board[3] = "moonlight-potion";
    const next = useEnergyItem(state, 3);
    expect(next?.board[3]).toBeNull();
    expect(next?.energy.amount).toBe(165);
  });

  it("does nothing for other pieces and empty cells", () => {
    const state = emptyGame();
    state.board[3] = "twig";
    expect(useEnergyItem(state, 3)).toBeNull();
    expect(useEnergyItem(state, 4)).toBeNull();
  });
});

it("writes dates in the player's own time", () => {
  expect(dayOf(new Date(2027, 0, 5, 0, 1).getTime())).toBe("2027-01-05");
});
