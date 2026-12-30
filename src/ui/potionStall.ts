import {
  ENERGY_CAP,
  REWARDS,
  fullIn,
  refillEnergy,
  type Energy,
} from "../systems/energySystem";
import { button, element, type Parchment } from "./Parchment";

interface Options {
  parchment: Parchment;
  getEnergy: () => Energy;
  /** Opens today's gift, or null when it was already opened. */
  onOpenGift: (() => void) | null;
}

/**
 * How much energy there is and where to get more. Everything here is free. A
 * shop can be added to this popup later.
 */
export function showPotionStall({ parchment, getEnergy, onOpenGift }: Options) {
  const amount = element("p", { className: "magic" });
  const wait = element("p", {});
  const update = () => {
    const now = Date.now();
    const energy = refillEnergy(getEnergy(), now);
    const time = fullIn(energy, now);
    amount.textContent = `${energy.amount} / ${ENERGY_CAP} magic`;
    wait.textContent = time
      ? `Full again in ${time}. It comes back by itself, also while you are away.`
      : "Your magic is full. What a good time to play!";
  };
  update();
  parchment.show(
    "The potion stall",
    amount,
    wait,
    element(
      "ul",
      { className: "remedies" },
      remedy("🎁", "Your daily gift", "A few energy pieces, every day"),
      remedy("✨", "Finished stages", "Your helpers always say thank you"),
      remedy("📖", "Books you read", `${REWARDS.challenge} magic for each`),
    ),
    ...(onOpenGift ? [button("Open today’s gift", onOpenGift)] : []),
    button("Back to the courtyard", () => parchment.close(), "quiet"),
  );
  const timer = setInterval(() => {
    if (parchment.isShowing(amount)) update();
    else clearInterval(timer);
  }, 1000);
}

function remedy(symbol: string, name: string, details: string) {
  const picture = element("span", { className: "icon" }, symbol);
  picture.setAttribute("aria-hidden", "true");
  return element(
    "li",
    {},
    picture,
    element("span", {}, name, element("small", {}, details)),
  );
}
