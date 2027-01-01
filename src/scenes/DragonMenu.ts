import * as Phaser from "phaser";
import { BINGO_BOOK, DRAGON } from "../systems/pictureSystem";
import { FONT, GOLD, createBadge } from "./buttons";
import { createCover } from "./screen";

/** Where the dragon sits, measured at its feet so it can sway. */
const SPOT = { x: 72, y: 106, size: 102 };
const MENU = { x: 24, y: 118, width: 350, row: 100, padding: 12 };
/** Above the board and its pieces, and below the room. */
const DEPTH = 900;

interface Options {
  onGift: () => void;
  onBingo: () => void;
}

/** What the menu tells about. */
interface News {
  isGiftReady: boolean;
  /** How many of the eight books on the card are read. */
  read: number;
}

/** A little dragon in the corner, with the daily gift and the bingo card. */
export class DragonMenu {
  /** Where the pieces in a gift come from. */
  readonly x = SPOT.x;
  readonly y = SPOT.y - SPOT.size / 2;
  private scene: Phaser.Scene;
  private options: Options;
  private news: News;
  private dragon: Phaser.GameObjects.Image;
  private badge: Phaser.GameObjects.Container;
  private menu: Phaser.GameObjects.Container | null = null;

  constructor(scene: Phaser.Scene, news: News, options: Options) {
    this.scene = scene;
    this.options = options;
    this.news = news;
    this.dragon = scene.add
      .image(SPOT.x, SPOT.y, DRAGON)
      .setOrigin(0.5, 1)
      .setDisplaySize(SPOT.size, SPOT.size)
      // Stays bright while its menu is open.
      .setDepth(DEPTH + 1);
    scene.add
      .zone(SPOT.x, this.y, 104, 104)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.open());
    this.badge = createBadge(scene, SPOT.x + 42, SPOT.y - 84).setDepth(DEPTH + 1);
    this.showGift();
  }

  refresh(news: News) {
    const { isGiftReady, read } = this.news;
    if (news.isGiftReady === isGiftReady && news.read === read) return;
    this.news = news;
    if (news.isGiftReady !== isGiftReady) this.showGift();
    if (this.menu) this.open();
  }

  /** Sways and has a mark while a gift is waiting. */
  private showGift() {
    const { isGiftReady } = this.news;
    this.badge.setVisible(isGiftReady);
    this.scene.tweens.killTweensOf(this.dragon);
    this.dragon.setAngle(0);
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isGiftReady || isStill) return;
    this.scene.tweens.add({
      targets: this.dragon,
      angle: { from: -3, to: 3 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  private open() {
    this.close();
    const { scene, options } = this;
    const { isGiftReady, read } = this.news;
    const { x, y, width, row, padding } = MENU;
    const height = row * 2 + padding * 2;
    // A tap anywhere else closes the menu, and does nothing more.
    const cover = createCover(scene, 0x051f1e).setAlpha(0.45);
    cover.on("pointerdown", () => this.close());
    const paper = scene.add.graphics();
    paper.fillStyle(0x3b1f4d).fillRoundedRect(x, y, width, height, 22);
    paper.fillTriangle(SPOT.x - 16, y + 2, SPOT.x + 16, y + 2, SPOT.x, y - 14);
    paper.lineStyle(3, GOLD).strokeRoundedRect(x, y, width, height, 22);
    const middle = y + padding + row;
    paper.lineStyle(1, GOLD, 0.5);
    paper.lineBetween(x + 22, middle, x + width - 22, middle);
    this.menu = scene.add.container(0, 0, [cover, paper]).setDepth(DEPTH);
    const gift = isGiftReady ? "Ready to open!" : "Comes back tomorrow";
    this.addRow(0, "gift-chest", "Daily gift", gift, options.onGift).setAlpha(
      isGiftReady ? 1 : 0.5,
    );
    const books = `${read} of 8 books read`;
    this.addRow(1, BINGO_BOOK, "Reading Bingo", books, options.onBingo);
  }

  /** Adds a picture with words, and returns the picture. */
  private addRow(
    index: number,
    key: string,
    name: string,
    details: string,
    onPress: () => void,
  ) {
    const { scene } = this;
    const { x, y, width, row, padding } = MENU;
    const middle = y + padding + (index + 0.5) * row;
    const picture = scene.add.image(x + 60, middle, key).setDisplaySize(80, 80);
    const words = x + 114;
    const style = { fontFamily: FONT, color: "#fffaef" };
    const title = scene.add.text(words, middle - 15, name, { ...style, fontSize: 28 });
    const small = scene.add.text(words, middle + 18, details, {
      ...style,
      fontSize: 21,
      color: "#ffe08a",
    });
    const zone = scene.add.zone(x + width / 2, middle, width, row);
    zone.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
      this.close();
      onPress();
    });
    this.menu?.add([
      picture,
      title.setOrigin(0, 0.5),
      small.setOrigin(0, 0.5),
      zone,
    ]);
    return picture;
  }

  private close() {
    this.menu?.destroy();
    this.menu = null;
  }
}
