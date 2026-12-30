import { getItem } from "../data/items";
import { GIFT_SPACE } from "../systems/giftSystem";
import { button, cat, element, type Parchment } from "./Parchment";

/** Explains why the gift chest did not open. */
export function showGiftClosed(parchment: Parchment, ready: boolean) {
  parchment.show(
    "Your daily gift",
    element(
      "p",
      {},
      ready
        ? `Your gift needs ${GIFT_SPACE} free spaces on the board. Merge a few pieces, then open it. It will wait for you.`
        : "You have opened today’s gift. A new one arrives after midnight.",
    ),
    button("All right", () => parchment.close()),
    cat(),
  );
}

/** Shows what was in the gift, when it is opened away from the board. */
export function showGiftOpened(
  parchment: Parchment,
  pieces: string[],
  onEnter: () => void,
) {
  parchment.show(
    "Your daily gift",
    element("p", {}, "For you! The pieces are waiting on your board."),
    element(
      "div",
      { className: "gift" },
      ...pieces.map((id) => {
        const { image, name } = getItem(id);
        return element("img", { src: image, alt: name });
      }),
    ),
    button("Go to the board", onEnter),
    button("Stay in the courtyard", () => parchment.close(), "quiet"),
  );
  parchment.sparkle();
}
