import {
  eggOf,
  findSign,
  guardianOf,
  medallionOf,
  signs,
  type SignId,
} from "../data/zodiac";
import { pictureFile } from "../systems/pictureSystem";
import { talesFound } from "../systems/questSystem";
import { chooseSign, hatchFirst, isEggWaiting } from "../systems/zodiacSystem";
import type { GameState } from "../types/GameState";
import { button, element, type Parchment } from "./Parchment";

interface Options {
  parchment: Parchment;
  getState: () => GameState;
  setState: (state: GameState) => void;
}

/** How long the egg rocks before it opens, in ms. The rest is in style.css. */
const ROCKING = 2200;

/** The twelve signs, where the player can choose one, and the star tales. */
export function showSigns(options: Options) {
  const { parchment, getState } = options;
  const state = getState();
  const { sign } = state.zodiac;
  const tales = talesFound(state);
  const canHatch = isEggWaiting(state);
  parchment.show(
    "The twelve signs",
    element("p", {}, introduction(state)),
    ...(canHatch && sign
      ? [button("Listen to the egg", () => showEgg(options))]
      : []),
    createWheel(state, (id) => {
      options.setState(chooseSign(getState(), id));
      if (canHatch) showEgg(options);
      else showSigns(options);
      parchment.focus(".sign.chosen");
    }),
    button(sign ? "Done" : "Not now", () => parchment.close()),
    ...(tales.length > 0
      ? [
          element("p", { className: "heading" }, "Star tales"),
          element(
            "ol",
            { className: "clues" },
            ...tales.map(({ tale = "" }) => element("li", {}, tale)),
          ),
        ]
      : []),
  );
}

function introduction(state: GameState): string {
  const { sign, awake } = state.zodiac;
  if (isEggWaiting(state)) return "One of the eggs is moving. Whose shall we wake?";
  if (awake.length > 0) {
    const guardian = findSign(awake[0])?.guardian;
    return `Awake so far: ${guardian}. The others are still dreaming.`;
  }
  if (sign) {
    return `Your sign is ${findSign(sign)?.name}. You can change your mind at any time.`;
  }
  return "Which sign is yours? Pick the one you like. It is only for fun.";
}

function createWheel(state: GameState, onChoose: (id: SignId) => void) {
  const { sign, awake } = state.zodiac;
  return element(
    "div",
    { className: "signs" },
    ...signs.map(({ id, name }) => {
      const isChosen = id === sign;
      const tile = button(
        "",
        () => onChoose(id),
        isChosen ? "sign chosen" : "sign",
      );
      tile.setAttribute("aria-pressed", `${isChosen}`);
      const key = awake.includes(id) ? guardianOf(id) : medallionOf(id);
      tile.append(picture(key), element("span", {}, name));
      return tile;
    }),
  );
}

/** The egg of the chosen sign, just before it hatches. */
export function showEgg(options: Options) {
  const { parchment, getState } = options;
  const { sign } = getState().zodiac;
  // Nobody knows whose egg it is until a sign is chosen.
  if (!sign) {
    showSigns(options);
    return;
  }
  parchment.show(
    "Shh… listen",
    element("div", { className: "nest" }, picture(eggOf(sign), "egg")),
    element("p", {}, `Something is tapping in the egg of ${findSign(sign)?.name}.`),
    button("Wake it gently", () => hatch(options)),
    button("Choose another sign", () => showSigns(options), "quiet"),
  );
}

function hatch(options: Options) {
  const { parchment, getState, setState } = options;
  const state = hatchFirst(getState());
  const sign = findSign(state?.zodiac.companion);
  if (!state || !sign) return;
  // Saved at once, so the guardian is there even if the game is closed now.
  setState(state);
  const egg = eggOf(sign.id);
  const nest = element(
    "div",
    { className: "nest hatching" },
    element("div", { className: "light" }),
    picture(guardianOf(sign.id), "guardian"),
    picture(egg, "egg lower"),
    picture(egg, "egg upper"),
  );
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const words = element(
    "div",
    { className: isStill ? "born" : "born waits" },
    element("p", {}, `Say hello to ${sign.guardian}!`),
    element("p", { className: "says" }, `“${sign.says}”`),
    button("Hello, little one", () => parchment.close()),
  );
  parchment.show(sign.name, nest, words);
  setTimeout(
    () => {
      if (parchment.isShowing(nest)) parchment.sparkle();
    },
    isStill ? 0 : ROCKING,
  );
}

function picture(key: string, className = "") {
  return element("img", { src: pictureFile(key), alt: "", className });
}
