import { findChallenge } from "../data/challenges";
import { MAX_RATING, type Book } from "../systems/storyGarden";
import { button, capitalise, element } from "./Parchment";

/** The title, or the challenge when the player did not write one. */
export function bookName(book: Book): string {
  return book.details.title || challengeText(book);
}

function challengeText({ details }: Book): string {
  return capitalise(findChallenge(details.challengeId)?.text ?? "A book");
}

/** The book's name, its challenge and the day it was read. */
export function createBookFacts(book: Book): HTMLElement[] {
  const { title, readOn } = book.details;
  return [
    element("p", { className: "book-name" }, bookName(book)),
    ...(title ? [element("p", {}, challengeText(book))] : []),
    ...(readOn ? [element("p", {}, `Read on ${formatDay(readOn)}`)] : []),
  ];
}

/** Five stars to tap. Finds one again with `starSelector`. */
export function createStars(book: Book, onRate: (value: number) => void) {
  const { rating = 0 } = book.details;
  const stars = element("div", { className: "rating" });
  stars.setAttribute("role", "group");
  stars.setAttribute("aria-label", "Your rating (optional)");
  for (let value = 1; value <= MAX_RATING; value++) {
    const star = button(value <= rating ? "★" : "☆", () => onRate(value));
    star.setAttribute("aria-label", `${value} of ${MAX_RATING} stars`);
    star.setAttribute("aria-pressed", String(value === rating));
    stars.append(star);
  }
  return stars;
}

export function starSelector(value: number): string {
  return `.rating button:nth-child(${value})`;
}

/** Writes a saved day, such as 2026-12-29, the way people read it. */
export function formatDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
