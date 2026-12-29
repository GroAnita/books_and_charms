import * as Phaser from "phaser";
import {
  ENERGY_CAP,
  refillCountdown,
  type Energy,
} from "../systems/energySystem";

const FONT = "Georgia, serif";
const GOLD = 0xdfc078;
const BAR = { x: 250, y: 58, width: 220, height: 40 };
/** A gain of one comes from waiting, and is not worth pointing out. */
const SMALLEST_REWARD = 2;

/** Shows the magic energy, and when the next one arrives. */
export class EnergyBar {
  /** Where used energy pieces fly to. */
  readonly target = { x: BAR.x + 10, y: BAR.y + BAR.height / 2 };
  private scene: Phaser.Scene;
  private fill: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;
  private countdown: Phaser.GameObjects.Text;
  private shown: number;

  constructor(scene: Phaser.Scene, energy: Energy) {
    this.scene = scene;
    this.shown = energy.amount;
    const { x, y, width, height } = BAR;
    const middle = y + height / 2;
    const back = scene.add.graphics();
    back.fillStyle(0x2a1836).fillRoundedRect(x, y, width, height, 20);
    this.fill = scene.add.graphics();
    const front = scene.add.graphics();
    front.lineStyle(2, GOLD).strokeRoundedRect(x, y, width, height, 20);
    this.drawBolt(x + 4, middle);
    const style = { fontFamily: FONT, color: "#fffaef" };
    this.label = scene.add
      .text(x + width / 2 + 10, middle, "", { ...style, fontSize: 24 })
      .setOrigin(0.5);
    this.countdown = scene.add
      .text(x + width + 14, middle, "", { ...style, fontSize: 20 })
      .setOrigin(0, 0.5);
    this.refresh(energy);
  }

  refresh(energy: Energy) {
    const { amount } = energy;
    const { x, y, width, height } = BAR;
    this.fill.clear();
    const filled = Math.min(1, amount / ENERGY_CAP) * (width - 6);
    if (filled > 0) {
      // A nearly empty bar is narrower than its round corners.
      const radius = Math.min(17, filled / 2);
      this.fill
        .fillStyle(0x7b3fa0)
        .fillRoundedRect(x + 3, y + 3, filled, height - 6, radius);
    }
    this.label.setText(`${amount}/${ENERGY_CAP}`);
    const wait = refillCountdown(energy, Date.now());
    this.countdown.setText(wait ? `+1 in ${wait}` : "");

    const gained = amount - this.shown;
    this.shown = amount;
    if (gained >= SMALLEST_REWARD) this.showGain(gained);
  }

  private showGain(gained: number) {
    const text = this.scene.add
      .text(BAR.x - 16, BAR.y + BAR.height / 2, `+${gained}`, {
        fontFamily: FONT,
        fontSize: 34,
        color: "#ffd257",
      })
      .setOrigin(1, 0.5);
    this.scene.tweens.add({
      targets: text,
      y: text.y - 26,
      alpha: 0,
      delay: 900,
      duration: 900,
      onComplete: () => text.destroy(),
    });
  }

  private drawBolt(x: number, y: number) {
    const points = [
      [6, -26],
      [-13, 4],
      [-1, 4],
      [-6, 26],
      [14, -6],
      [2, -6],
    ].map(([dx, dy]) => new Phaser.Math.Vector2(x + dx, y + dy));
    const bolt = this.scene.add.graphics();
    bolt.fillStyle(0xffd257).fillPoints(points, true);
    bolt.lineStyle(2, 0x9a6a16).strokePoints(points, true);
  }
}
