import {
  ENERGY_CAP,
  refillCountdown,
  refillEnergy,
  type Energy,
} from "../systems/energySystem";
import { button, cat, element, type Parchment } from "./Parchment";

/** Tells the player that the energy is used up, and when more arrives. */
export function showMagicResting(
  parchment: Parchment,
  getEnergy: () => Energy,
) {
  const amount = element("p", { className: "magic" });
  const wait = element("p", {});
  const update = () => {
    const now = Date.now();
    const energy = refillEnergy(getEnergy(), now);
    amount.textContent = `${energy.amount} / ${ENERGY_CAP} magic`;
    wait.textContent =
      energy.amount > 0
        ? "Your magic is waking up!"
        : `The next magic arrives in ${refillCountdown(energy, now)}.`;
  };
  update();
  parchment.show(
    "Your magic is resting…",
    amount,
    wait,
    element(
      "p",
      {},
      "You can still merge and move pieces. Your daily gift, full shelves and books you read give you magic too.",
    ),
    button("Return to the bookshop", () => parchment.close()),
    cat(),
  );
  const timer = setInterval(() => {
    if (parchment.isShowing(amount)) update();
    else clearInterval(timer);
  }, 1000);
}
