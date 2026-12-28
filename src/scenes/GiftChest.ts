import * as Phaser from "phaser";

const CHEST = { x: 84, y: 66, size: 100 };

/** The daily gift. It bobs while it can be opened, and is faded after that. */
export class GiftChest {
  readonly x = CHEST.x;
  readonly y = CHEST.y;
  private scene: Phaser.Scene;
  private image: Phaser.GameObjects.Image;
  private ready = false;

  constructor(scene: Phaser.Scene, ready: boolean, onTap: () => void) {
    this.scene = scene;
    this.image = scene.add
      .image(CHEST.x, CHEST.y, "gift-chest")
      .setDisplaySize(CHEST.size, CHEST.size)
      .setAlpha(0.45);
    this.image.setInteractive({ useHandCursor: true });
    this.image.on("pointerdown", onTap);
    this.refresh(ready);
  }

  refresh(ready: boolean) {
    if (ready === this.ready) return;
    this.ready = ready;
    this.scene.tweens.killTweensOf(this.image);
    this.image.setY(CHEST.y).setAlpha(ready ? 1 : 0.45);
    if (!ready) return;
    this.scene.tweens.add({
      targets: this.image,
      y: CHEST.y - 7,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }
}
