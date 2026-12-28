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
    button("Return to the bookshop", () => parchment.close()),
    cat(),
  );
}
