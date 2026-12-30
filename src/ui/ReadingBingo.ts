import { cardThemes, themeIds, type ThemeId } from "../data/cardThemes";
import { findChallenge } from "../data/challenges";
import {
  FREE_SQUARE,
  acceptChallenge,
  canChangeTheme,
  changeTheme,
  claimRewards,
  countBingos,
  countRead,
  finishedThemes,
  hasLockedSquare,
  isCardDone,
  setRead,
  startNewCard,
  suggestChallenge,
  themeOf,
  type Square,
} from "../systems/bingoSystem";
import type { ProjectId } from "../data/quests";
import { dayOf } from "../systems/giftSystem";
import { startNextProject } from "../systems/questSystem";
import { findBook, isGardenOpen, waitingSeeds } from "../systems/storyGarden";
import type { GameState } from "../types/GameState";
import {
  button,
  capitalise,
  cat,
  element,
  icon,
  type Parchment,
} from "./Parchment";
import type { BingoAlbum } from "./BingoAlbum";
import type { StoryGarden } from "./StoryGarden";

/** What needs help next, after a square has opened. */
const NEXT_PROJECT: Record<ProjectId, string> = {
  shelf: "another old shelf",
  corner: "the old reading corner",
  garden: "the overgrown garden",
  yard: "the baby dragon training yard",
  academy: "the abandoned Moonveil Academy",
  conservatory: "the forgotten Midnight Conservatory",
  observatory: "the sleeping Celestial Observatory",
  archives: "the hidden library of the Forbidden Archives",
  story: "someone inside the open book",
  zodiac: "a small door of light in one of Juniper’s books",
};

interface Options {
  parchment: Parchment;
  storyGarden: StoryGarden;
  album: BingoAlbum;
  getState: () => GameState;
  setState: (state: GameState) => void;
  /** Called when the full shelf has made way for something new. */
  onNextProject: () => void;
}

/** The reading challenge and bingo card, shown on top of the game. */
export class ReadingBingo {
  private options: Options;

  constructor(options: Options) {
    this.options = options;
  }

  /** Offers a challenge for the shelf that was just filled. */
  showChallenge(previous: string | null = null) {
    const state = this.options.getState();
    const { card } = state;
    if (!hasLockedSquare(card)) {
      this.showCardIsFull();
      return;
    }

    const theme = themeOf(state);
    const id = suggestChallenge(card, previous, Math.random, theme);
    const challenge = findChallenge(id);
    if (!challenge) return;
    this.options.parchment.show(
      "Shelf completed!",
      element(
        "p",
        {},
        theme === "mixed"
          ? "Time for a new reading challenge."
          : `A new challenge for ${cardThemes[theme].name}.`,
      ),
      element(
        "div",
        { className: "challenge" },
        icon(challenge.icon),
        element("p", {}, `Read ${challenge.text}`),
      ),
      button("Add to my card", () => this.accept(id)),
      button("Get a new suggestion", () => this.showChallenge(id), "quiet"),
      cat(),
    );
  }

  showCard(message = this.cardMessage(), newSquare: number | null = null) {
    const state = this.options.getState();
    const { card } = state;
    const theme = themeOf(state);
    const grid = element("div", { className: "bingo-grid" });
    grid.style.setProperty("--theme", cardThemes[theme].colour);
    card.forEach((square, index) => {
      const cell = this.createSquare(square, index);
      if (index === newSquare) cell.classList.add("new");
      grid.append(cell);
    });
    const progress = `${countRead(card)} of 8 books read`;
    this.options.parchment.show(
      theme === "mixed" ? "Reading Bingo" : cardThemes[theme].name,
      element("p", {}, message),
      grid,
      element("div", { className: "progress" }, cat(), progress),
      ...(isCardDone(card)
        ? [button("Start a new card", () => this.showThemes())]
        : []),
      ...(canChangeTheme(state)
        ? [button("Choose a theme", () => this.showThemes())]
        : []),
      ...(isGardenOpen(state) ? [this.createGardenButton(state)] : []),
      ...(state.finishedCards.length > 0
        ? [button("My Album", () => this.options.album.show(), "quiet")]
        : []),
    );
  }

  private createGardenButton(state: GameState) {
    const seeds = waitingSeeds(state).length;
    const label = seeds > 0 ? `My Story Garden (${seeds} 🌱)` : "My Story Garden";
    return button(label, () => this.options.storyGarden.show(), "quiet");
  }

  private cardMessage(): string {
    const { card } = this.options.getState();
    if (isCardDone(card)) return "You read the whole card!";
    if (card.some((square) => square && !square.read)) {
      return "Tap a square when you have read the book. Take all the time you like.";
    }
    return "Fill a bookshelf to open a square.";
  }

  private createSquare(square: Square | null, index: number) {
    if (index === FREE_SQUARE) {
      return element(
        "div",
        { className: "square free" },
        icon(cardThemes[themeOf(this.options.getState())].icon),
        "Free space",
      );
    }
    const challenge = square && findChallenge(square.challengeId);
    if (!square || !challenge) {
      const locked = element("div", { className: "square locked" }, icon("🔒"));
      locked.append(element("span", { className: "hidden" }, "Locked"));
      return locked;
    }
    const cell = button("", () => this.showSquare(index), "square");
    cell.append(icon(challenge.icon), capitalise(challenge.text));
    if (square.read) {
      cell.classList.add("read");
      cell.append(element("span", { className: "tick" }, "✓"));
      cell.setAttribute("aria-label", `${challenge.text}, read`);
    }
    return cell;
  }

  /** One challenge, where the player can say that they read a book for it. */
  private showSquare(index: number) {
    const square = this.options.getState().card[index];
    const challenge = square && findChallenge(square.challengeId);
    if (!square || !challenge) return;

    const title = element("input", {
      type: "text",
      value: square.title,
      maxLength: 120,
      autocomplete: "off",
    });
    const form = element(
      "form",
      {},
      element("label", {}, "Which book did you read? (optional)", title),
      element(
        "button",
        { type: "submit" },
        square.read ? "Save" : "I have read it!",
      ),
    );
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.markRead(index, true, title.value);
    });
    this.options.parchment.show(
      "My reading",
      element(
        "div",
        { className: "challenge" },
        icon(challenge.icon),
        element("p", {}, capitalise(challenge.text)),
      ),
      form,
      ...(square.read
        ? [
            button(
              "I have not read it yet",
              () => this.markRead(index, false, title.value),
              "quiet",
            ),
          ]
        : []),
      button("Back to my card", () => this.showCard(), "quiet"),
    );
  }

  private markRead(index: number, read: boolean, title: string) {
    const before = this.options.getState();
    const { state: after, gained } = claimRewards(
      setRead(before, index, read, title, dayOf(Date.now())),
    );
    const reward = gained > 0 ? ` You earned ${gained} magic.` : "";
    this.options.setState(after);

    const gotBingo = countBingos(after.card) > countBingos(before.card);
    let message: string | undefined;
    if (isCardDone(after.card) && !isCardDone(before.card)) {
      message = `Full card! You read all eight books!${reward}`;
    } else if (gotBingo) {
      message = `Bingo! You read three in a row!${reward}`;
    } else if (gained > 0) {
      message = `Well done!${reward}`;
    }

    const place = { card: after.finishedCards.length, square: index };
    const book = findBook(after, place);
    const newlyRead = read && !before.card[index]?.read;
    if (isGardenOpen(after) && newlyRead && book && !book.details.plant) {
      this.options.storyGarden.askFeeling(book, message);
    } else {
      this.showCard(message);
    }
    if (gotBingo) this.options.parchment.sparkle();
  }

  private accept(challengeId: string) {
    const result = acceptChallenge(this.options.getState(), challengeId);
    if (!result) return;
    this.options.setState(result.state);
    this.options.onNextProject();
    this.showCard(
      `A new square is open, and ${NEXT_PROJECT[result.state.project]} needs your help!`,
      result.square,
    );
  }

  private showCardIsFull() {
    this.options.parchment.show(
      "Shelf completed!",
      element(
        "p",
        {},
        "Every square on your card is open. Read at your own pace, and keep playing as much as you like.",
      ),
      button("Keep restoring", () => {
        this.options.setState(startNextProject(this.options.getState()));
        this.options.onNextProject();
        this.options.parchment.close();
      }),
      button("See my card", () => this.showCard(), "quiet"),
      cat(),
    );
  }

  /** Lets the player pick what the next card, or an unread one, is about. */
  private showThemes() {
    const state = this.options.getState();
    const isNewCard = isCardDone(state.card);
    const finished = finishedThemes(state);
    const hasOpenSquares = state.card.some((square) => square);
    this.options.parchment.show(
      "Choose a theme",
      element(
        "p",
        {},
        !isNewCard && hasOpenSquares
          ? "Your open squares stay open and get new challenges."
          : "What would you like to read next?",
      ),
      ...themeIds.map((id) => {
        const { name, about, icon: symbol } = cardThemes[id];
        const notes = [
          about,
          ...(!isNewCard && id === themeOf(state) ? ["Your card now."] : []),
          ...(finished.includes(id) ? ["✓ In your album."] : []),
        ];
        const choice = button("", () => this.chooseTheme(id), "theme");
        choice.append(
          icon(symbol),
          element(
            "span",
            {},
            name,
            element("small", {}, notes.join(" ")),
          ),
        );
        return choice;
      }),
      button("Back to my card", () => this.showCard(), "quiet"),
    );
  }

  private chooseTheme(theme: ThemeId) {
    const { getState, setState } = this.options;
    const state = getState();
    if (isCardDone(state.card)) {
      setState(startNewCard(state, theme));
      this.showCard(
        "Your finished card is safe in your album. Here is a new one!",
      );
    } else {
      setState(changeTheme(state, theme));
      this.showCard();
    }
  }
}
