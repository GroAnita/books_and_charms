import * as Phaser from "phaser";
import { COIN } from "../systems/pictureSystem";
import { FONT, GOLD } from "./buttons";

const BAR = { x: 122, y: 1196, width: 442, height: 76 };
const LEVEL = { width: 62 };
const WORDS = { x: BAR.x + LEVEL.width + 14, y: BAR.y + BAR.height / 2 };
const ACTION = { width: 96, height: 64, x: BAR.x + BAR.width - 54 };
const MIDDLE = BAR.y + BAR.height / 2;

/** The button at the right end of the bar. */
interface Action {
  label: string;
  /** Shown with a coin, such as +8. */
  price?: string;
  colour: number;
  onPress: () => void;
}

export interface Info {
  /** What the small field at the left says, such as Level and 4. */
  level?: [label: string, value: string];
  name: string;
  details: string;
  action?: Action;
  /** Called when the player wants to know more. */
  onMore?: () => void;
}

/** Tells about the chosen piece, between the room and the chest. */
export class InfoBar {
  private scene: Phaser.Scene;
  private parts: Phaser.GameObjects.Container;
  private details: Phaser.GameObjects.Text | null = null;
  /** The width the words have to keep within. */
  private room = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.parts = scene.add.container(0, 0);
  }

  show({ level, name, details, action, onMore }: Info) {
    const { scene } = this;
    const { x, y, width, height } = BAR;
    this.parts.removeAll(true);
    const paper = scene.add.graphics();
    paper.fillStyle(0xfff6df).fillRoundedRect(x, y, width, height, 20);
    this.parts.add(paper);
    if (level) {
      const corners = { tl: 20, bl: 20, tr: 0, br: 0 };
      paper.fillStyle(0x4b2a5c);
      paper.fillRoundedRect(x, y, LEVEL.width, height, corners);
      const middle = x + LEVEL.width / 2;
      this.parts.add([
        this.text(middle, MIDDLE - 18, level[0], 18, "#ffe08a").setOrigin(0.5),
        this.text(middle, MIDDLE + 12, level[1], 32, "#fffaef").setOrigin(0.5),
      ]);
    }
    paper.lineStyle(3, GOLD).strokeRoundedRect(x, y, width, height, 20);

    const left = level ? WORDS.x : x + 24;
    const right = action ? ACTION.x - ACTION.width / 2 - 8 : x + width - 14;
    this.room = right - left;
    const title = this.text(left, WORDS.y - 15, name, 26, "#4b2a5c");
    this.details = this.text(left, WORDS.y + 17, details, 20, "#6f5a4a");
    for (const line of [title, this.details]) this.fit(line);
    this.parts.add([title, this.details]);
    if (onMore) {
      const zone = scene.add.zone((x + right) / 2, MIDDLE, right - x, height);
      zone.setInteractive({ useHandCursor: true }).on("pointerdown", onMore);
      this.parts.add(zone);
    }
    if (action) this.addAction(action);
  }

  /** Changes only the second line, for what is counting down. */
  setDetails(details: string) {
    if (!this.details || this.details.text === details) return;
    this.details.setText(details);
    this.fit(this.details);
  }

  private addAction({ label, price, colour, onPress }: Action) {
    const { scene } = this;
    const { x, width, height } = ACTION;
    const shape = scene.add.graphics();
    shape.fillStyle(colour);
    shape.fillRoundedRect(x - width / 2, MIDDLE - height / 2, width, height, 16);
    shape.lineStyle(2, GOLD);
    shape.strokeRoundedRect(x - width / 2, MIDDLE - height / 2, width, height, 16);
    const zone = scene.add.zone(x, MIDDLE, width, height);
    zone.setInteractive({ useHandCursor: true }).on("pointerdown", onPress);
    const words = this.text(x, MIDDLE - (price ? 14 : 0), label, 24, "#fffaef");
    this.parts.add([shape, zone, words.setOrigin(0.5)]);
    if (!price) return;
    const amount = this.text(0, MIDDLE + 15, price, 22, "#ffe08a");
    const coin = scene.add.image(0, MIDDLE + 15, COIN).setDisplaySize(24, 24);
    const start = x - (24 + 5 + amount.width) / 2;
    coin.setX(start + 12);
    amount.setX(start + 29);
    this.parts.add([coin, amount]);
  }

  /** Long names become a little smaller, so they stay on one line. */
  private fit(line: Phaser.GameObjects.Text) {
    line.setScale(Math.min(1, this.room / line.width));
  }

  private text(x: number, y: number, words: string, size: number, color: string) {
    return this.scene.add
      .text(x, y, words, { fontFamily: FONT, fontSize: size, color })
      .setOrigin(0, 0.5);
  }
}
