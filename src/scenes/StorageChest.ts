import * as Phaser from "phaser";
import { CHEST } from "../systems/pictureSystem";

/** Where the foot of the chest is. */
const SPOT = { x: 632, y: 1274, size: 108 };
/** Pieces can be let go a little outside the chest, but never over the board. */
const REACH = { x: 76, top: 1186, bottom: 1330 };

/** The keepsake chest in the corner below the board. Its lid opens for a dragged piece. */
export class StorageChest {
  readonly x = SPOT.x;
  readonly y = SPOT.y - 40;
  private scene: Phaser.Scene;
  private image: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, onTap: () => void) {
    this.scene = scene;
    this.image = scene.add
      .image(SPOT.x, SPOT.y, CHEST.closed)
      .setOrigin(0.5, 1)
      .setDisplaySize(SPOT.size, SPOT.size);
    scene.add
      .zone(SPOT.x, SPOT.y - 42, SPOT.size, 84)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", onTap);
  }

  /** Lifts the lid while a piece is being dragged. */
  invite(on: boolean) {
    this.image.setTexture(on ? CHEST.open : CHEST.closed);
  }

  contains(x: number, y: number): boolean {
    return (
      Math.abs(x - SPOT.x) <= REACH.x && y >= REACH.top && y <= REACH.bottom
    );
  }

  /** Shows that there is no room for the piece. */
  wobble() {
    this.scene.tweens.add({
      targets: this.image,
      angle: { from: -4, to: 4 },
      duration: 60,
      yoyo: true,
      repeat: 2,
      onComplete: () => this.image.setAngle(0),
    });
  }
}
