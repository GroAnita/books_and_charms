const drawing = (name: string) => `assets/ui/${name}.webp`;

/** A popup on parchment, shown on top of the game. */
export class Parchment {
  private dialog = document.createElement("dialog");

  constructor() {
    this.dialog.className = "parchment";
    this.dialog.setAttribute("aria-labelledby", "parchment-title");
    // Phaser also listens for presses outside the canvas, and would press the
    // game's button behind the popup. Releases still reach it, to end a drag.
    for (const press of ["mousedown", "touchstart"]) {
      this.dialog.addEventListener(press, (event) => event.stopPropagation(), {
        passive: true,
      });
    }
    document.body.append(this.dialog);
    // Fetch the drawings early, so the first popup does not appear without them.
    for (const name of ["parchment", "ribbon", "cat-books"]) {
      new Image().src = drawing(name);
    }
  }

  /** Opens the popup, or replaces what it shows. */
  show(title: string, ...content: (Node | string)[]) {
    const close = button("✕", () => this.close(), "close");
    close.setAttribute("aria-label", "Close");
    this.dialog.replaceChildren(
      element("h2", { id: "parchment-title" }, title),
      element(
        "div",
        { className: "sheet" },
        // Safari would focus the first button, and scroll down to it.
        element(
          "div",
          { className: "content", tabIndex: -1, autofocus: true },
          ...content,
        ),
      ),
      close,
    );
    if (!this.dialog.open) this.dialog.showModal();
  }

  close() {
    this.dialog.close();
  }

  /** Waits until the player has closed the popup, if there is one. */
  whenClosed(action: () => void) {
    if (!this.dialog.open) action();
    else this.dialog.addEventListener("close", action, { once: true });
  }

  /** True while the popup is open and still shows this element. */
  isShowing(node: Node): boolean {
    return this.dialog.open && this.dialog.contains(node);
  }

  /** Moves the keyboard focus to something in the popup. */
  focus(selector: string) {
    this.dialog.querySelector<HTMLElement>(selector)?.focus();
  }

  sparkle() {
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

export function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  properties: Partial<HTMLElementTagNameMap[K]>,
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), properties);
  node.append(...children);
  return node;
}

export function button(label: string, onClick: () => void, className = "") {
  const node = element("button", { type: "button", className }, label);
  node.addEventListener("click", onClick);
  return node;
}

export function capitalise(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function icon(symbol: string) {
  const node = element("span", { className: "icon" }, symbol);
  node.setAttribute("aria-hidden", "true");
  return node;
}

export function cat() {
  return element("img", {
    className: "cat",
    src: drawing("cat-books"),
    alt: "",
  });
}
