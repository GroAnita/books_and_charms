import { getItem } from "../data/items";
import { countdown } from "../systems/energySystem";
import {
  HOLDS,
  REST_MS,
  growthOf,
  largestSize,
  partsFor,
  pictureOf,
  type Growth,
  type Size,
} from "../systems/growSystem";
import { pictureFile } from "../systems/pictureSystem";
import type { GameState } from "../types/GameState";
import { button, element, type Parchment } from "./Parchment";

const SIZES: Record<Size, string> = { 1: "Small", 2: "Medium", 3: "Large" };

interface Options {
  parchment: Parchment;
  getState: () => GameState;
  /** Called when the player wants to know how to make a piece. */
  onShowItem: (itemId: string) => void;
}

/** How large a generator is, what is left in it and what it needs to grow. */
export function showGeneratorCard(generatorId: string, options: Options) {
  const { parchment, getState, onShowItem } = options;
  const { name } = getItem(generatorId);
  const image = pictureFile(pictureOf(getState(), generatorId));
  const now = () => growthOf(getState(), generatorId, Date.now());
  const growth = now();
  const { size } = growth;
  const left = element("small", {});
  const update = () => {
    left.textContent = whatIsLeft(now());
  };
  update();
  const stars = element("span", { className: "size-stars" });
  stars.textContent = "★".repeat(size) + "☆".repeat(largestSize(generatorId) - size);
  stars.setAttribute("aria-hidden", "true");
  parchment.show(
    name,
    element(
      "div",
      { className: "source" },
      element("img", { src: image, alt: "" }),
      element("div", {}, element("strong", {}, SIZES[size], " ", stars), left),
    ),
    ...howToGrow(generatorId, growth, onShowItem),
    element("p", { className: "hint" }, "Hold a finger on it to see this."),
    button("Back", () => parchment.close()),
  );
  const timer = setInterval(() => {
    if (parchment.isShowing(left)) update();
    else clearInterval(timer);
  }, 1000);
}

/** In words, how full a generator is. */
export function whatIsLeft({ size, left, since }: Growth): string {
  const holds = HOLDS[size];
  if (left >= holds) return `Full, with ${holds} pieces.`;
  const next = countdown(since + REST_MS - Date.now());
  if (left > 0) return `${left} of ${holds} pieces left. Next in ${next}.`;
  return `Resting. Next piece in ${next}.`;
}

function howToGrow(
  generatorId: string,
  growth: Growth,
  onShowItem: (itemId: string) => void,
) {
  const parts = partsFor(generatorId, growth);
  if (parts.length === 0) {
    return [element("p", {}, "This is as large as it gets.")];
  }
  const next = (growth.size + 1) as Size;
  const tiles = parts.map(({ itemId, have, count }) => {
    const { name, image } = getItem(itemId);
    const tile = button("", () => onShowItem(itemId), "step");
    if (have >= count) tile.classList.add("built");
    tile.append(
      element("small", {}, have >= count ? "✓" : `${have}/${count}`),
      element("img", { src: image, alt: "" }),
      element("small", {}, name),
    );
    return tile;
  });
  return [
    element(
      "p",
      { className: "how-to" },
      `Drag these onto it, and it grows to hold ${HOLDS[next]} pieces.`,
    ),
    element("div", { className: "chain parts" }, ...tiles),
  ];
}
