import { getItem } from "../data/items";
import { noteFor } from "../data/monsNotes";
import { countRead } from "../systems/bingoSystem";
import { canGive, requestReward } from "../systems/requestSystem";
import type { GameState } from "../types/GameState";
import { button, element, type Parchment } from "./Parchment";

interface Options {
  parchment: Parchment;
  state: GameState;
  onGive: () => void;
  /** Shows how to make what Mons wants. */
  onShowItem: (itemId: string) => void;
  onShowBingo: () => void;
}

/** What Mons wants today, and the way to Reading Bingo. */
export function showNoticeboard(options: Options) {
  const { parchment, state } = options;
  parchment.show(
    "The noticeboard",
    ...createRequest(options),
    button(
      `Reading Bingo (${countRead(state.card)} of 8)`,
      options.onShowBingo,
      "quiet",
    ),
  );
}

function createRequest({ state, onGive, onShowItem }: Options) {
  const { request } = state;
  if (!request) return [];
  const { day, itemId, done } = request;
  const item = getItem(itemId);
  const reward = requestReward(itemId);
  const mons = element("img", {
    className: "mons",
    src: `assets/portraits/mons${done ? "-thanks" : ""}.webp`,
    alt: "",
  });
  if (done) {
    return [
      element(
        "div",
        { className: "request" },
        mons,
        element("strong", {}, "Thank you!"),
        element("p", {}, `“Purrfect. Come back tomorrow.”`),
        element("small", {}, `Mons gave you ${reward} energy`),
      ),
    ];
  }
  const piece = element("img", { className: "wish", src: item.image, alt: "" });
  piece.addEventListener("error", () => piece.remove());
  return [
    element(
      "div",
      { className: "request" },
      element("div", { className: "wants" }, mons, piece),
      element("small", {}, "Today Mons would like"),
      element("strong", {}, item.name),
      element("p", {}, `“${noteFor(day)}”`),
      element("small", {}, `He gives you ${reward} energy for it`),
    ),
    canGive(state)
      ? button("Give it to Mons", onGive)
      : button("How do I make it?", () => onShowItem(itemId)),
  ];
}
