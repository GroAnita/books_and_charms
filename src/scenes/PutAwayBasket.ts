import * as Phaser from "phaser";

const SPOT = { x: 614, y: 1234, width: 164, height: 60 };
/** Pieces can be let go a little outside the spot, but never over the board. */
const REACH = { left: 24, right: 60, top: 8, bottom: 60 };
const ICON = 40;

/**
 * Where players drop pieces they do not need. It holds on to the last one, so
 * a tap brings it back.
 */
export class PutAwayBasket {
  readonly x = SPOT.x;
  readonly y = SPOT.y;
  /** The last piece put away, until the game is closed. */
  held: string | null = null;
  private scene: Phaser.Scene;
  private spot: Phaser.GameObjects.Container;
  private glow: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;
  private icon: Phaser.GameObjects.Image | null = null;

  constructor(scene: Phaser.Scene, onTap: () => void) {
    this.scene = scene;
    const { x, y, width, height } = SPOT;
    const shape = scene.add.graphics();
    shape.fillStyle(0x7a4a26);
    shape.fillRoundedRect(-width / 2, -height / 2, width, height, 20);
    shape.lineStyle(2, 0xdfc078);
    shape.strokeRoundedRect(-width / 2, -height / 2, width, height, 20);
    this.glow = scene.add.graphics().setVisible(false);
    this.glow.lineStyle(6, 0xffd257);
    this.glow.strokeRoundedRect(-width / 2, -height / 2, width, height, 20);
    this.label = scene.add
      .text(0, 0, "", {
        fontFamily: "Georgia, serif",
        fontSize: 25,
        color: "#fffaef",
      })
      .setOrigin(0.5);
    this.spot = scene.add.container(x, y, [shape, this.glow, this.label]);
    scene.add
      .zone(x, y, width, height)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", onTap);
    this.hold(null);
  }

  /** Shows the piece that a tap would bring back. */
  hold(itemId: string | null) {
    this.held = itemId;
    this.icon?.destroy();
    this.icon = null;
    this.label.setText(itemId ? "Undo" : "Put away").setX(0);
    if (!itemId || !this.scene.textures.exists(itemId)) return;
    this.icon = this.scene.add.image(-42, 0, itemId);
    this.icon.setScale(ICON / Math.max(this.icon.width, this.icon.height));
    this.spot.add(this.icon);
    this.label.setX(20);
  }

  /** Glows while a piece that can be put away is being dragged. */
  invite(on: boolean) {
    this.glow.setVisible(on);
    this.spot.setScale(on ? 1.06 : 1);
  }

  contains(x: number, y: number): boolean {
    return (
      x >= SPOT.x - SPOT.width / 2 - REACH.left &&
      x <= SPOT.x + SPOT.width / 2 + REACH.right &&
      y >= SPOT.y - SPOT.height / 2 - REACH.top &&
      y <= SPOT.y + SPOT.height / 2 + REACH.bottom
    );
  }

  /** Shows that there is no room to bring the piece back. */
  wobble() {
    this.scene.tweens.add({
      targets: this.spot,
      angle: { from: -3, to: 3 },
      duration: 60,
      yoyo: true,
      repeat: 2,
      onComplete: () => this.spot.setAngle(0),
    });
  }
}
