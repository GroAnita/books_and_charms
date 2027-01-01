import * as Phaser from "phaser";
import { COIN } from "../systems/pictureSystem";
import { FONT, GOLD } from "./buttons";

const PURSE = { x: 438, y: 58, width: 128, height: 40 };

/** Shows how many coins the player has, beside the energy. */
export class Purse {
  /** Where sold pieces fly to. */
  readonly target = { x: PURSE.x + 14, y: PURSE.y + PURSE.height / 2 };
  private scene: Phaser.Scene;
  private coin: Phaser.GameObjects.Image;
  private label: Phaser.GameObjects.Text;
  private shown: number;

  constructor(scene: Phaser.Scene, coins: number) {
    this.scene = scene;
    this.shown = coins;
    const { x, y, width, height } = PURSE;
    const back = scene.add.graphics();
    back.fillStyle(0x2a1836).fillRoundedRect(x, y, width, height, 20);
    back.lineStyle(2, GOLD).strokeRoundedRect(x, y, width, height, 20);
    this.coin = scene.add.image(this.target.x, this.target.y, COIN);
    this.coin.setDisplaySize(46, 46);
    this.label = scene.add
      .text(x + width / 2 + 16, y + height / 2, `${coins}`, {
        fontFamily: FONT,
        fontSize: 24,
        color: "#fffaef",
      })
      .setOrigin(0.5);
  }

  refresh(coins: number) {
    if (coins === this.shown) return;
    const isMore = coins > this.shown;
    this.shown = coins;
    this.label.setText(`${coins}`);
    this.label.setScale(Math.min(1, 82 / this.label.width));
    if (!isMore) return;
    this.scene.tweens.killTweensOf(this.coin);
    this.coin.setDisplaySize(46, 46);
    this.scene.tweens.add({
      targets: this.coin,
      scale: this.coin.scale * 1.3,
      delay: 300,
      duration: 140,
      yoyo: true,
    });
  }
}
