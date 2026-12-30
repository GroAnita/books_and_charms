import { getItem } from "../data/items";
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
import {
  canGrant,
  canWake,
  chooseSign,
  currentWish,
  dreamNeeds,
  grantWish,
  hasStarQuests,
  hatchFirst,
  invite,
  isEggWaiting,
  isRoomFinished,
  wake,
} from "../systems/zodiacSystem";
import type { GameState } from "../types/GameState";
import { button, element, type Parchment } from "./Parchment";

interface Options {
  parchment: Parchment;
  getState: () => GameState;
  setState: (state: GameState) => void;
  /** Shows how to make a piece. */
  onShowItem: (itemId: string) => void;
  /** Opens the sanctuary, sometimes with all twelve guardians in it. */
  onVisit: (isParty: boolean) => void;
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
  const isFinished = isRoomFinished(state) && !canHatch;
  const wish = currentWish(state);
  parchment.show(
    "The twelve signs",
    element("p", {}, introduction(state)),
    ...(canHatch && sign
      ? [button("Listen to the egg", () => showEgg(options))]
      : []),
    ...(wish
      ? [
          button(
            canGrant(state) ? "A wish can come true!" : "The sanctuary has a wish",
            () => showWish(options),
          ),
        ]
      : []),
    createWheel(state, (id) => {
      if (isFinished) {
        showSign(options, id);
        return;
      }
      options.setState(chooseSign(getState(), id));
      if (canHatch) showEgg(options);
      else showSigns(options);
      parchment.focus(".sign.chosen");
    }),
    button(sign || isFinished ? "Done" : "Not now", () => parchment.close()),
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
  if (isRoomFinished(state)) {
    if (awake.length === signs.length) {
      return "All twelve are awake. Tap one to say hello.";
    }
    return `${awake.length} of 12 are awake. Tap an egg to see what it dreams of.`;
  }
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
  const isFinished = hasStarQuests(state);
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
      const asleep = isFinished ? eggOf(id) : medallionOf(id);
      const key = awake.includes(id) ? guardianOf(id) : asleep;
      if (canWake(state, id)) tile.append(element("small", {}, "!"));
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

/** Someone to say hello to, or an egg and what it dreams of. */
function showSign(options: Options, id: SignId) {
  const { parchment, getState, setState } = options;
  const state = getState();
  const sign = findSign(id);
  if (!sign) return;
  const back = button("Back to the signs", () => showSigns(options), "quiet");
  if (!state.zodiac.awake.includes(id)) {
    const isReady = canWake(state, id);
    const open = button("Wake it gently", () => hatch(options, id));
    open.disabled = !isReady;
    parchment.show(
      sign.name,
      element("div", { className: "nest small" }, picture(eggOf(id), "egg")),
      element("p", {}, "This egg is dreaming of:"),
      element(
        "div",
        { className: "chain parts" },
        ...dreamNeeds(state, id).map((need) => createPiece(options, need)),
      ),
      element(
        "p",
        { className: "hint" },
        isReady
          ? "Everything is here. Can you hear it tapping?"
          : "Tap a piece to see how to make it. There is no hurry.",
      ),
      open,
      back,
    );
    return;
  }
  const isHere = state.zodiac.companion === id;
  parchment.show(
    sign.name,
    element("div", { className: "nest" }, picture(guardianOf(id), "guardian")),
    element("p", {}, `This is ${sign.guardian}.`),
    element("p", { className: "says" }, `“${sign.says}”`),
    ...(isHere
      ? [element("p", { className: "hint" }, "Lies on the cushion, and sits in the courtyard.")]
      : [
          button("Come and sit with me", () => {
            setState(invite(getState(), id));
            showSign(options, id);
            parchment.sparkle();
          }),
        ]),
    ...(state.zodiac.sign === id
      ? []
      : [
          button(
            "This is my sign",
            () => {
              setState(chooseSign(getState(), id));
              showSign(options, id);
            },
            "quiet",
          ),
        ]),
    back,
  );
}

function createPiece(
  { onShowItem }: Options,
  { itemId, isHere }: { itemId: string; isHere: boolean },
) {
  const { name, image } = getItem(itemId);
  const tile = button("", () => onShowItem(itemId), isHere ? "step built" : "step");
  tile.append(
    element("small", {}, isHere ? "✓" : "0/1"),
    element("img", { src: image, alt: "" }),
    element("small", {}, name),
  );
  return tile;
}

/** Something big that Selene would like, for all of them. */
function showWish(options: Options) {
  const { parchment, getState, setState } = options;
  const state = getState();
  const wish = currentWish(state);
  if (!wish) return;
  const { itemId, asks, says } = wish;
  const isLast = state.zodiac.awake.length === signs.length && wish.awake === 12;
  const give = button("Make it come true", () => {
    const next = grantWish(getState());
    if (!next) return;
    setState(next);
    parchment.show(
      "It came true!",
      element("img", { className: "granted", src: getItem(itemId).image, alt: "" }),
      element("p", { className: "says" }, `“${says}”`),
      button("Go and see", () => {
        parchment.close();
        options.onVisit(isLast);
      }),
    );
    parchment.sparkle();
  });
  give.disabled = !canGrant(state);
  parchment.show(
    "A big wish",
    element("img", { className: "keeper", src: pictureFile("selene"), alt: "" }),
    element("p", { className: "says" }, `“${asks}”`),
    element(
      "div",
      { className: "chain parts" },
      createPiece(options, { itemId, isHere: state.board.includes(itemId) }),
    ),
    element("p", { className: "hint" }, "This one takes time. It will wait for you."),
    give,
    button("Back to the signs", () => showSigns(options), "quiet"),
  );
}

/** The first egg, or a later one that has what it dreams of. */
function hatch(options: Options, id?: SignId) {
  const { parchment, getState, setState } = options;
  const state = id ? wake(getState(), id) : hatchFirst(getState());
  const sign = findSign(id ?? state?.zodiac.companion);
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
    button("Hello, little one", () => {
      if (id) showSigns(options);
      else parchment.close();
    }),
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
