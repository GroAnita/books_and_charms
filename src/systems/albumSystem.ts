import type { Card } from "./bingoSystem";

/**
 * The day the last book on a card was read. Null for a card finished before
 * the game saved dates.
 */
export function finishedOn(card: Card): string | null {
  const days = card.flatMap((square) => square?.readOn ?? []);
  // Days such as 2026-12-29 sort by date.
  return days.sort().at(-1) ?? null;
}
