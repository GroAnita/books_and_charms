import { projects, type ProjectId } from "../data/quests";
import { roomNames } from "../data/roomNames";
import { restoredRooms } from "../systems/courtyardSystem";
import { lettersRead } from "../systems/letterSystem";
import { pictureFile } from "../systems/pictureSystem";
import { cluesFound, currentQuest, pagesFound } from "../systems/questSystem";
import type { GameState } from "../types/GameState";
import { button, cat, element, type Parchment } from "./Parchment";

interface Options {
  parchment: Parchment;
  state: GameState;
  onVisit: (room: ProjectId) => void;
  onShowClues: () => void;
  onShowPages: () => void;
  onShowLetters: () => void;
  onShowSigns: () => void;
  onShowAlbum: () => void;
}

/** The open book in the courtyard: finished rooms, clues and the album. */
export function showStorySoFar(options: Options) {
  const { parchment, state } = options;
  const rooms = restoredRooms(state);
  const clues = cluesFound(state).length;
  const pages = pagesFound(state).length;
  const letters = lettersRead(state).length;
  parchment.show(
    "The story so far",
    element("p", { className: "now" }, `Now: ${currentQuest(state).title}`),
    ...(clues > 0
      ? [button(`The mystery (${clues} ${clues === 1 ? "clue" : "clues"})`, options.onShowClues)]
      : []),
    ...(state.metShopkeeper
      ? [button(`The book about you (${pages} ${pages === 1 ? "page" : "pages"})`, options.onShowPages)]
      : []),
    ...(state.zodiac.hasMet
      ? [button("The twelve signs", options.onShowSigns)]
      : []),
    ...(letters > 0
      ? [button(`From the Academy (${letters} ${letters === 1 ? "letter" : "letters"})`, options.onShowLetters)]
      : []),
    ...(state.finishedCards.length > 0
      ? [button("My Album", options.onShowAlbum)]
      : []),
    element(
      "p",
      {},
      rooms.length > 0
        ? "These rooms are awake again. Tap one to look around."
        : "Your first chapter is still being written.",
    ),
    element(
      "div",
      { className: "chapters" },
      ...rooms.map((room, index) =>
        createChapter(room, index + 1, () => {
          parchment.close();
          options.onVisit(room);
        }),
      ),
    ),
    button("Close the book", () => parchment.close(), "quiet"),
    ...(rooms.length === 0 ? [cat()] : []),
  );
}

function createChapter(room: ProjectId, number: number, onOpen: () => void) {
  const { after } = projects[room][projects[room].length - 1];
  const node = button("", onOpen, "chapter");
  const picture = element("img", { src: pictureFile(after), alt: "" });
  picture.addEventListener("error", () => {
    picture.replaceWith(element("div", { className: "dark-room" }));
  });
  node.append(
    picture,
    element("small", {}, `Chapter ${number}`),
    element("span", {}, roomNames[room]),
  );
  return node;
}
