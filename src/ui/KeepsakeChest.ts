import { getItem } from "../data/items";
import { ALL_SLOTS, OPEN_SLOTS, type Tab } from "../systems/chestSystem";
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
    for (const name of ["panel", "slot", "slot-locked", "tab-active", "tab-inactive"]) {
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
    const stored = this.options.getState().chest[this.tab];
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
      element("p", { className: "count" }, `${stored.length} / ${OPEN_SLOTS} stored`),
      element("div", { className: "slots" }, ...this.slots(stored)),
      status,
      close,
    );
  }

  private show(tab: Tab) {
    this.tab = tab;
    this.draw();
    this.dialog.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
  }

  private slots(stored: string[]) {
    return Array.from({ length: ALL_SLOTS }, (_, slot) => {
      const id = stored[slot];
      if (slot >= OPEN_SLOTS) {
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
