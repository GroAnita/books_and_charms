import { findChallenge } from "../data/challenges";
import {
  FREE_SQUARE,
  acceptChallenge,
  countBingos,
  countRead,
  hasLockedSquare,
  isCardDone,
  setRead,
  startNewCard,
  startNewShelf,
  suggestChallenge,
  type Square,
} from "../systems/bingoSystem";
import type { GameState } from "../types/GameState";

const drawing = (name: string) => `assets/ui/${name}.webp`;

interface Options {
  getState: () => GameState;
  setState: (state: GameState) => void;
  /** Called after the finished shelf is replaced by a broken one. */
  onNewShelf: () => void;
}

/** The reading challenge and bingo card, shown on top of the game. */
export class ReadingBingo {
  private options: Options;
  private dialog = document.createElement("dialog");

  constructor(options: Options) {
    this.options = options;
    this.dialog.className = "parchment";
    this.dialog.setAttribute("aria-labelledby", "parchment-title");
    document.body.append(this.dialog);
    // Fetch the drawings early, so the first popup does not appear without them.
    for (const name of ["parchment", "ribbon", "cat-books"]) {
      new Image().src = drawing(name);
    }
  }

  /** Offers a challenge for the shelf that was just filled. */
  showChallenge(previous: string | null = null) {
    const { card } = this.options.getState();
    if (!hasLockedSquare(card)) {
      this.showCardIsFull();
      return;
    }

    const id = suggestChallenge(card, previous);
    const challenge = findChallenge(id);
    if (!challenge) return;
    this.show(
      "Shelf completed!",
      element("p", {}, "Time for a new reading challenge."),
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
    const { card } = this.options.getState();
    const grid = element("div", { className: "bingo-grid" });
    card.forEach((square, index) => {
      const cell = this.createSquare(square, index);
      if (index === newSquare) cell.classList.add("new");
      grid.append(cell);
    });
    const progress = `${countRead(card)} of 8 books read`;
    this.show(
      "Reading Bingo",
      element("p", {}, message),
      grid,
      element("div", { className: "progress" }, cat(), progress),
      ...(isCardDone(card)
        ? [button("Start a new card", () => this.replaceCard())]
        : []),
    );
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
        icon("🌙"),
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
    this.show(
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
    const after = setRead(before, index, read, title);
    this.options.setState(after);

    const gotBingo = countBingos(after.card) > countBingos(before.card);
    if (isCardDone(after.card) && !isCardDone(before.card)) {
      this.showCard("Full card! You read all eight books!");
    } else if (gotBingo) {
      this.showCard("Bingo! You read three in a row!");
    } else {
      this.showCard();
    }
    if (gotBingo) this.sparkle();
  }

  private accept(challengeId: string) {
    const result = acceptChallenge(this.options.getState(), challengeId);
    if (!result) return;
    this.options.setState(result.state);
    this.options.onNewShelf();
    this.showCard(
      "A new square is open, and another old shelf needs your help!",
      result.square,
    );
  }

  private showCardIsFull() {
    this.show(
      "Shelf completed!",
      element(
        "p",
        {},
        "Every square on your card is open. Read at your own pace, and keep playing as much as you like.",
      ),
      button("Find another shelf", () => {
        this.options.setState(startNewShelf(this.options.getState()));
        this.options.onNewShelf();
        this.dialog.close();
      }),
      button("See my card", () => this.showCard(), "quiet"),
      cat(),
    );
  }

  private replaceCard() {
    this.options.setState(startNewCard(this.options.getState()));
    this.showCard();
  }

  private show(title: string, ...content: (Node | string)[]) {
    const close = button("✕", () => this.dialog.close(), "close");
    close.setAttribute("aria-label", "Close");
    this.dialog.replaceChildren(
      element("h2", { id: "parchment-title" }, title),
      element(
        "div",
        { className: "sheet" },
        element("div", { className: "content" }, ...content),
      ),
      close,
    );
    if (!this.dialog.open) this.dialog.showModal();
  }

  private sparkle() {
    const stars = element("div", { className: "stars" });
    stars.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 24; i++) {
      const star = element("span", {}, "✦");
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.animationDelay = `${Math.random() * 700}ms`;
      stars.append(star);
    }
    this.dialog.append(stars);
    setTimeout(() => stars.remove(), 2200);
  }
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  properties: Partial<HTMLElementTagNameMap[K]>,
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), properties);
  node.append(...children);
  return node;
}

function button(label: string, onClick: () => void, className = "") {
  const node = element("button", { type: "button", className }, label);
  node.addEventListener("click", onClick);
  return node;
}

function icon(symbol: string) {
  const node = element("span", { className: "icon" }, symbol);
  node.setAttribute("aria-hidden", "true");
  return node;
}

function cat() {
  return element("img", {
    className: "cat",
    src: drawing("cat-books"),
    alt: "",
  });
}

function capitalise(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
