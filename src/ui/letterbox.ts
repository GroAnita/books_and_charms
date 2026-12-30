import { getItem } from "../data/items";
import { TERM, letters, terms, writers, type Letter } from "../data/letters";
import {
  canSend,
  currentLetter,
  letterNeeds,
  letterReward,
  lettersRead,
  textOf,
  type Answers,
} from "../systems/letterSystem";
import type { GameState } from "../types/GameState";
import { button, element, type Parchment } from "./Parchment";

interface Options {
  parchment: Parchment;
  state: GameState;
  /** With the answer that was chosen, if the letter asks something. */
  onSend: (answer?: number) => void;
  /** Shows how to make a piece that the letter asks for. */
  onShowItem: (itemId: string) => void;
  onShowOld: () => void;
}

/** The letter that waits for an answer, or a few words when there is none. */
export function showLetterbox(options: Options) {
  const { parchment, state, onShowOld } = options;
  const letter = currentLetter(state);
  const old = state.letters?.sent
    ? [button("Read the old letters", onShowOld, "quiet")]
    : [];
  if (!letter) {
    const isLast = state.letters?.sent === letters.length;
    parchment.show(
      "The letterbox",
      element(
        "p",
        {},
        isLast
          ? "Every letter has been answered. The academy sends its love."
          : "It is empty just now. The next letter comes tomorrow.",
      ),
      ...old,
      button("Close", () => parchment.close()),
    );
    return;
  }
  const { from, answers = [] } = letter;
  const isReady = canSend(state);
  parchment.show(
    `From ${writers[from].name}`,
    createLetter(letter, state.letters?.answers ?? {}),
    createNeeds(options, letter),
    ...(answers.length > 0
      ? [element("p", { className: "hint" }, "Your answer goes along with it:")]
      : []),
    ...(answers.length > 0
      ? answers.map((words, index) => send(words, isReady, () => options.onSend(index)))
      : [send("Send", isReady, () => options.onSend())]),
    element(
      "p",
      { className: "hint" },
      `You get ${letterReward(letter)} energy back. There is no hurry.`,
    ),
    ...old,
  );
}

function send(words: string, isReady: boolean, onClick: () => void) {
  const node = button(words, onClick);
  node.disabled = !isReady;
  return node;
}

function createLetter(letter: Letter, answers: Answers) {
  const { name, portrait } = writers[letter.from];
  const picture = element("img", {
    src: `assets/portraits/${portrait}.webp`,
    alt: "",
  });
  picture.addEventListener("error", () => picture.remove());
  return element(
    "div",
    { className: "letter" },
    picture,
    ...paragraphs(letter, answers),
    element("p", { className: "signed" }, name),
  );
}

function paragraphs(letter: Letter, answers: Answers) {
  return textOf(letter, answers).map((words) => element("p", {}, words));
}

/** The pieces, as on the card of a generator. Each one opens its guide. */
function createNeeds({ state, onShowItem }: Options, letter: Letter) {
  const tiles = letterNeeds(state.board, letter).map(({ itemId, have, count }) => {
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
  return element("div", { className: "chain parts" }, ...tiles);
}

/** What happens when the pieces are on their way. */
export function showLetterSent(parchment: Parchment, letter: Letter) {
  const isLast = letter.number === letters.length;
  parchment.show(
    "On its way!",
    ...(letter.keepsake
      ? [
          element("p", {}, "There was something for you, too:"),
          createKeepsake(letter.keepsake),
        ]
      : []),
    element("p", {}, `You got ${letterReward(letter)} energy back.`),
    element(
      "p",
      {},
      isLast
        ? "That was the last letter for now. You can always read them again."
        : "The next letter comes tomorrow.",
    ),
    button("Close", () => parchment.close()),
  );
}

/** Every letter that was opened, with the presents, one term at a time. */
export function showOldLetters(parchment: Parchment, state: GameState) {
  const read = lettersRead(state);
  const answers = state.letters?.answers ?? {};
  const sent = state.letters?.sent ?? 0;
  parchment.show(
    "From the Academy",
    ...terms.flatMap((term, index) => {
      const inTerm = read.filter(
        ({ number }) => Math.ceil(number / TERM) === index + 1,
      );
      if (inTerm.length === 0) return [];
      return [
        element("p", { className: "now" }, term),
        ...inTerm.map((letter) => createOldLetter(letter, answers)),
        ...inTerm.flatMap(({ keepsake, number }) =>
          keepsake && number <= sent ? [createKeepsake(keepsake)] : [],
        ),
      ];
    }),
    button("Close", () => parchment.close()),
  );
}

function createOldLetter(letter: Letter, answers: Answers) {
  const { name } = writers[letter.from];
  const chosen = letter.answers?.[answers[letter.number]];
  return element(
    "details",
    { className: "old-letter" },
    element("summary", {}, `${letter.number}. ${name}`),
    ...paragraphs(letter, answers),
    ...(chosen
      ? [element("p", { className: "signed" }, `You answered: “${chosen}”`)]
      : []),
  );
}

function createKeepsake({ picture, name }: NonNullable<Letter["keepsake"]>) {
  const drawing = element("img", { src: `assets/ui/${picture}.webp`, alt: "" });
  // Its name is enough until it is drawn.
  drawing.addEventListener("error", () => drawing.remove());
  return element(
    "div",
    { className: "keepsake" },
    drawing,
    element("strong", {}, name),
  );
}
