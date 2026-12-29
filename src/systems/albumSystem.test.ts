import { expect, test } from "vitest";
import { finishedOn } from "./albumSystem";
import { newCard, type Card } from "./bingoSystem";

function cardReadOn(...days: (string | undefined)[]): Card {
  const card = newCard();
  days.forEach((readOn, index) => {
    card[index] = { challengeId: "cat", read: true, title: "", readOn };
  });
  return card;
}

test("a card is finished on the day of its last book", () => {
  const card = cardReadOn("2026-12-29", "2027-01-02", "2026-09-30");
  expect(finishedOn(card)).toBe("2027-01-02");
});

test("books without a day are skipped", () => {
  expect(finishedOn(cardReadOn(undefined, "2026-12-29"))).toBe("2026-12-29");
  expect(finishedOn(cardReadOn(undefined, undefined))).toBeNull();
});
