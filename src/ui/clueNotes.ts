import { firstMeeting } from "../data/characters";
import type { Quest } from "../data/quests";
import { button, element, type Parchment } from "./Parchment";

/** Every clue about the last shopkeeper that was found so far. */
export function showClues(
  parchment: Parchment,
  clues: Quest[],
  isSolved: boolean,
) {
  parchment.show(
    "The mystery",
    element(
      "p",
      {},
      isSolved
        ? "These clues led you all the way to the last shopkeeper."
        : "Where did the last shopkeeper go? This is what you know so far.",
    ),
    element(
      "ol",
      { className: "clues" },
      ...clues.map(({ clue = "", cluePicture }) =>
        element("li", {}, ...picture(cluePicture), element("span", {}, clue)),
      ),
    ),
    button(isSolved ? "Close" : "Keep looking", () => parchment.close()),
  );
}

/** The first meeting with the last shopkeeper, and the pages found since. */
export function showPages(parchment: Parchment, pages: Quest[]) {
  parchment.show(
    "The book about you",
    element("p", {}, "How you met Juniper:"),
    element(
      "ol",
      { className: "clues" },
      element("li", {}, firstMeeting.map(({ says }) => says).join(" ")),
    ),
    ...(pages.length > 0
      ? [
          element("p", {}, "Your pages so far:"),
          element(
            "ol",
            { className: "clues" },
            ...pages.map(({ page = "" }) => element("li", {}, page)),
          ),
        ]
      : []),
    button("Close the book", () => parchment.close()),
  );
}

/** Nothing for a clue that is not drawn. */
function picture(name?: string) {
  if (!name) return [];
  return [element("img", { src: `assets/clues/${name}.webp`, alt: "" })];
}
