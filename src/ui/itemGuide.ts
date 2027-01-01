import { getItem } from "../data/items";
import { chainOf, madeFrom, sourceOf } from "../systems/chainSystem";
import { pictureOf } from "../systems/growSystem";
import { pictureFile } from "../systems/pictureSystem";
import type { GameState } from "../types/GameState";
import type { MergeItem } from "../types/MergeItem";
import { button, element, type Parchment } from "./Parchment";

interface Options {
  parchment: Parchment;
  state: GameState;
  /** Points out the piece in this cell once the popup is closed. */
  onShowCell: (cell: number) => void;
  /** Opens the card with the size of a generator. */
  onShowGenerator: (generatorId: string) => void;
}

/** Shows how to make an item: its whole chain, and what to tap for it. */
export function showItemGuide(itemId: string, options: Options) {
  const { parchment } = options;
  const item = getItem(itemId);
  const steps = chainOf(itemId).map((step) => {
    const tile = button("", () => showItemGuide(step.id, options));
    tile.className = step === item ? "step chosen" : "step";
    tile.setAttribute("aria-label", `${step.level}. ${step.name}`);
    if (step === item) tile.setAttribute("aria-current", "true");
    tile.append(element("small", {}, `${step.level}`), picture(step));
    return tile;
  });
  parchment.show(
    item.name,
    element("p", { className: "how-to" }, howToMake(item)),
    element("div", { className: "chain" }, ...steps),
    createSource(itemId, options),
  );
  // Otherwise the first step gets the focus ring, and looks chosen too.
  parchment.focus(".step.chosen");
}

function howToMake(item: MergeItem): string {
  const before = madeFrom(item.id);
  if (before) return `Merge 2 × ${before.name}`;
  return "This is the first piece. Two of them make the next one.";
}

function createSource(itemId: string, options: Options) {
  const source = sourceOf(itemId);
  const box = element("div", { className: "source" });
  if (!source) {
    box.append(element("p", {}, "These come with your daily gift."));
    return box;
  }
  const cell = options.state.board.indexOf(source.id);
  const isSurprise = source.surprise === chainOf(itemId)[0].id;
  let hint = "Tap it on the board to get the first piece.";
  if (isSurprise) {
    hint = "Tap it on the board. The first piece turns up now and then.";
  }
  if (cell === -1) {
    hint = "It arrives as soon as there is an empty space on the board.";
  }
  if (options.state.chest.producers.includes(source.id)) {
    hint = "It is in your Keepsake Chest. Tap it there to bring it back.";
  }
  box.append(
    picture(source, pictureFile(pictureOf(options.state, source.id))),
    element(
      "div",
      {},
      element("small", {}, "Comes from"),
      element("strong", {}, source.name),
      element("small", {}, hint),
    ),
  );
  if (cell === -1) return box;
  const showMe = button("Show me", () => {
    options.parchment.close();
    options.onShowCell(cell);
  });
  const grow = button(
    `About the ${source.name[0].toLowerCase()}${source.name.slice(1)}`,
    () => options.onShowGenerator(source.id),
    "quiet",
  );
  return element("div", {}, box, showMe, grow);
}

/** The drawing, or the item's name until there is one. */
function picture({ image, name }: MergeItem, src = image) {
  const drawing = element("img", { src, alt: "" });
  drawing.addEventListener("error", () => {
    drawing.replaceWith(element("span", { className: "undrawn" }, name));
  });
  return drawing;
}
