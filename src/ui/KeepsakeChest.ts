import { getItem } from "../data/items";
import { ALL_SLOTS, type Tab } from "../systems/chestSystem";
import { pictureOf } from "../systems/growSystem";
import { pictureFile } from "../systems/pictureSystem";
import type { GameState } from "../types/GameState";
import { button, element } from "./Parchment";

const TABS: { id: Tab; label: string; hint: string; empty: string }[] = [
  {
    id: "pieces",
    label: "Merged Items",
    hint: "Tap an item to return it",
    empty: "Drag a piece onto the chest to keep it here",
  },
  {
    id: "producers",
    label: "Producers",
    hint: "Paused while stored. Tap one to return it",
    empty: "Drag a producer onto the chest to rest it here",
  },
];

interface Options {
  getState: () => GameState;
  /** Puts a piece back on the board. Returns false when the board is full. */
  onTakeOut: (tab: Tab, slot: number) => boolean;
  /** What the next padlock costs, or null when all are open. */
  getPrice: (tab: Tab) => number | null;
  /** Opens the next padlock. Returns false when there are too few coins. */
  onExpand: (tab: Tab) => boolean;
}

/** The inside of the keepsake chest, with a tab for pieces and one for generators. */
export class KeepsakeChest {
  private dialog = document.createElement("dialog");
  private options: Options;
  private tab: Tab = "pieces";

  constructor(options: Options) {
    this.options = options;
    this.dialog.className = "chest";
    this.dialog.setAttribute("aria-labelledby", "chest-title");
    // Phaser also listens for presses outside the canvas, as in Parchment.
    for (const press of ["mousedown", "touchstart"]) {
      this.dialog.addEventListener(press, (event) => event.stopPropagation(), {
        passive: true,
      });
    }
    document.body.append(this.dialog);
    // Fetch the drawings early, so the chest does not open without them.
    for (const name of ["panel", "slot", "slot-locked", "tab-active", "tab-inactive", "expand-button"]) {
      new Image().src = `assets/ui/storage-${name}.webp`;
    }
  }

  /** The chest opens where something was last put. */
  turnTo(tab: Tab) {
    this.tab = tab;
  }

  open() {
    this.draw();
    if (!this.dialog.open) this.dialog.showModal();
  }

  private draw(message?: string) {
    const { chest, openSlots, coins } = this.options.getState();
    const stored = chest[this.tab];
    const open = openSlots[this.tab];
    const { hint, empty } = TABS.find(({ id }) => id === this.tab)!;
    const close = button("✕", () => this.dialog.close(), "close");
    close.setAttribute("aria-label", "Close");
    const tabs = TABS.map(({ id, label }) => {
      const tab = button(label, () => this.show(id), "tab");
      tab.setAttribute("aria-pressed", `${id === this.tab}`);
      return tab;
    });
    const status = element(
      "p",
      { className: "hint" },
      message ?? (stored.length > 0 ? hint : empty),
    );
    status.setAttribute("role", "status");
    this.dialog.replaceChildren(
      element(
        "div",
        { className: "lid", tabIndex: -1, autofocus: true },
        element("h2", { id: "chest-title" }, "Keepsake Chest"),
        element("div", { className: "tabs" }, ...tabs),
      ),
      element(
        "p",
        { className: "count" },
        element("span", {}, `${stored.length} / ${open} stored`),
        element("span", {}, coin(), `${coins}`),
      ),
      element("div", { className: "slots" }, ...this.slots(stored, open)),
      status,
      ...this.expandButton(),
      close,
    );
  }

  private show(tab: Tab) {
    this.tab = tab;
    this.draw();
    this.dialog.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
  }

  private expandButton() {
    const price = this.options.getPrice(this.tab);
    if (price === null) return [];
    const expand = button("", () => this.expand(price), "expand");
    expand.append("Expand storage", coin(), `${price}`);
    expand.setAttribute("aria-label", `Expand storage for ${price} coins`);
    return [expand];
  }

  private expand(price: number) {
    const isOpen = this.options.onExpand(this.tab);
    const missing = price - this.options.getState().coins;
    const more = `${missing} more ${missing === 1 ? "coin" : "coins"}`;
    this.draw(
      isOpen ? "There is room for one more!" : `Sell pieces to get ${more}`,
    );
    this.dialog.querySelector<HTMLElement>(".expand")?.focus();
  }

  private slots(stored: string[], open: number) {
    return Array.from({ length: ALL_SLOTS }, (_, slot) => {
      const id = stored[slot];
      if (slot >= open) {
        const locked = element("div", { className: "slot locked" });
        locked.setAttribute("role", "img");
        locked.setAttribute("aria-label", "Locked");
        return locked;
      }
      if (!id) return element("div", { className: "slot" });
      const { name } = getItem(id);
      const item = button("", () => this.takeOut(slot), "slot");
      item.setAttribute("aria-label", `Return ${name} to the board`);
      const src = pictureFile(pictureOf(this.options.getState(), id));
      item.append(element("img", { src, alt: "" }));
      return item;
    });
  }

  private takeOut(slot: number) {
    const isOut = this.options.onTakeOut(this.tab, slot);
    this.draw(isOut ? undefined : "The board is full. Make some space first");
  }
}

function coin() {
  return element("img", { className: "coin", src: "assets/ui/coin.webp", alt: "" });
}
