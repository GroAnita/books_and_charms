import { describe, expect, it } from "vitest";
import {
  ENERGY_CAP,
  REFILL_MS,
  addEnergy,
  fullEnergy,
  fullIn,
  refillCountdown,
  refillEnergy,
  spendEnergy,
} from "./energySystem";

const NOW = 1_000_000_000;

it("tells how long it takes until the energy is full", () => {
  const minutes = (count: number) => NOW + count * 60_000;
  expect(fullIn({ amount: 0, since: NOW }, NOW)).toBe("5 h");
  expect(fullIn({ amount: 40, since: NOW }, minutes(55))).toBe("2 h 5 min");
  expect(fullIn({ amount: 99, since: NOW }, minutes(2))).toBe("1 min");
  expect(fullIn({ amount: 100, since: NOW }, NOW)).toBeNull();
  expect(fullIn({ amount: 250, since: NOW }, NOW)).toBeNull();
});

describe("refillEnergy", () => {
  it("gives one energy every three minutes and keeps the time left over", () => {
    const energy = { amount: 5, since: NOW };
    expect(refillEnergy(energy, NOW + REFILL_MS - 1)).toEqual(energy);
    expect(refillEnergy(energy, NOW + 2.5 * REFILL_MS)).toEqual({
      amount: 7,
      since: NOW + 2 * REFILL_MS,
    });
  });

  it("fills from empty in five hours, and stops at the cap", () => {
    const empty = { amount: 0, since: NOW };
    const fiveHours = 5 * 60 * 60 * 1000;
    expect(refillEnergy(empty, NOW + fiveHours - 1).amount).toBe(99);
    expect(refillEnergy(empty, NOW + 9 * fiveHours).amount).toBe(ENERGY_CAP);
  });

  it("keeps energy above the cap without adding more", () => {
    const energy = { amount: 150, since: NOW };
    expect(refillEnergy(energy, NOW + 10 * REFILL_MS).amount).toBe(150);
  });

  it("neither gives nor takes energy when the clock moves back", () => {
    const energy = { amount: 5, since: NOW };
    const earlier = NOW - 10 * REFILL_MS;
    expect(refillEnergy(energy, earlier)).toEqual({ amount: 5, since: earlier });
  });
});

describe("spendEnergy", () => {
  it("starts the three minutes when leaving the cap", () => {
    const later = NOW + 10 * REFILL_MS;
    expect(spendEnergy(fullEnergy(NOW), later)).toEqual({
      amount: 99,
      since: later,
    });
  });

  it("does not restart the wait below the cap", () => {
    const energy = { amount: 5, since: NOW };
    expect(spendEnergy(energy, NOW + 1000)).toEqual({ amount: 4, since: NOW });
  });

  it("returns null when empty, until one comes back", () => {
    const empty = { amount: 0, since: NOW };
    expect(spendEnergy(empty, NOW)).toBeNull();
    expect(spendEnergy(empty, NOW + REFILL_MS)?.amount).toBe(0);
  });
});

it("lets rewards go above the cap", () => {
  expect(addEnergy(fullEnergy(NOW), 50).amount).toBe(150);
});

it("counts down to the next energy", () => {
  const energy = { amount: 5, since: NOW };
  expect(refillCountdown(energy, NOW)).toBe("3:00");
  expect(refillCountdown(energy, NOW + REFILL_MS - 9000)).toBe("0:09");
  expect(refillCountdown(fullEnergy(NOW), NOW)).toBeNull();
});
