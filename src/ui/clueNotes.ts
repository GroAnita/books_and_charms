import { button, element, type Parchment } from "./Parchment";

/** Every clue about the last shopkeeper that was found so far. */
export function showClues(parchment: Parchment, clues: string[]) {
  parchment.show(
    "The mystery",
    element(
      "p",
      {},
      "Where did the last shopkeeper go? This is what you know so far.",
    ),
    element(
      "ol",
      { className: "clues" },
      ...clues.map((clue) => element("li", {}, clue)),
    ),
    button("Keep looking", () => parchment.close()),
  );
}
