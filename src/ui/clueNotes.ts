import type { Quest } from "../data/quests";
import { button, element, type Parchment } from "./Parchment";

/** Every clue about the last shopkeeper that was found so far. */
export function showClues(parchment: Parchment, clues: Quest[]) {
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
      ...clues.map(({ clue = "", cluePicture }) =>
        element("li", {}, ...picture(cluePicture), element("span", {}, clue)),
      ),
    ),
    button("Keep looking", () => parchment.close()),
  );
}

/** Nothing for a clue that is not drawn. */
function picture(name?: string) {
  if (!name) return [];
  return [element("img", { src: `assets/clues/${name}.webp`, alt: "" })];
}
