/** Energy above this only comes from rewards, and does not refill by itself. */
export const ENERGY_CAP = 100;
/** One energy comes back every three minutes. */
export const REFILL_MS = 3 * 60 * 1000;

/** For reading. Rewards for restoring are in quests.ts. */
export const REWARDS = { challenge: 20, line: 50, card: 100 };

export interface Energy {
  amount: number;
  /** When the wait for the next energy began, in ms since 1970. */
  since: number;
}

export function fullEnergy(now: number): Energy {
  return { amount: ENERGY_CAP, since: now };
}

/** Adds the energy that came back since last time, also while away. */
export function refillEnergy(energy: Energy, now: number): Energy {
  const { amount, since } = energy;
  // The clock can move backwards, for example when it is corrected.
  if (amount >= ENERGY_CAP || now < since) return { amount, since: now };
  const gained = Math.floor((now - since) / REFILL_MS);
  if (amount + gained >= ENERGY_CAP) return fullEnergy(now);
  return { amount: amount + gained, since: since + gained * REFILL_MS };
}

/** Takes one energy, or returns null when there is none. */
export function spendEnergy(energy: Energy, now: number): Energy | null {
  const { amount, since } = refillEnergy(energy, now);
  return amount < 1 ? null : { amount: amount - 1, since };
}

/** Rewards may go above the cap. */
export function addEnergy(energy: Energy, gained: number): Energy {
  return { ...energy, amount: energy.amount + gained };
}

/** Time until the energy is full as "2 h 5 min", or null when it is. */
export function fullIn(energy: Energy, now: number): string | null {
  const { amount, since } = refillEnergy(energy, now);
  if (amount >= ENERGY_CAP) return null;
  const wait = since + (ENERGY_CAP - amount) * REFILL_MS - now;
  const minutes = Math.ceil(wait / 60_000);
  const hours = Math.floor(minutes / 60);
  return [hours && `${hours} h`, minutes % 60 && `${minutes % 60} min`]
    .filter(Boolean)
    .join(" ");
}

/** Time until the next energy as "2:41", or null when it is not refilling. */
export function refillCountdown(energy: Energy, now: number): string | null {
  const { amount, since } = refillEnergy(energy, now);
  if (amount >= ENERGY_CAP) return null;
  return countdown(since + REFILL_MS - now);
}

/** A time in ms, written as "2:41". */
export function countdown(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
