import * as Phaser from "phaser";

export const FONT = "Georgia, serif";
export const GOLD = 0xdfc078;

interface ButtonOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  colour?: number;
  fontSize?: number;
  /** A button that is not ready is grey and does nothing. */
  ready?: boolean;
  onPress: () => void;
}

/** Draws a rounded button around its centre. Returns the parts, label last. */
export function createButton(
  scene: Phaser.Scene,
  options: ButtonOptions,
): { parts: Phaser.GameObjects.GameObject[]; label: Phaser.GameObjects.Text } {
  const { x, y, width, height, ready = true } = options;
  const shape = scene.add.graphics();
  shape.fillStyle(ready ? (options.colour ?? 0x8c3447) : 0xd8d0bf);
  shape.fillRoundedRect(x - width / 2, y - height / 2, width, height, 18);
  if (ready) {
    shape.lineStyle(2, GOLD);
    shape.strokeRoundedRect(x - width / 2, y - height / 2, width, height, 18);
  }
  const label = scene.add
    .text(x, y, options.label, {
      fontFamily: FONT,
      fontSize: options.fontSize ?? 26,
      color: ready ? "#fffaef" : "#6f6a5e",
    })
    .setOrigin(0.5);
  if (!ready) return { parts: [shape, label], label };

  // Reacts to the press, so a piece dropped here cannot set it off.
  const zone = scene.add.zone(x, y, width, height);
  zone.setInteractive({ useHandCursor: true });
  zone.on("pointerdown", options.onPress);
  return { parts: [shape, zone, label], label };
}

/** A small golden mark on something that waits for the player. */
export function createBadge(scene: Phaser.Scene, x: number, y: number) {
  const mark = scene.add.graphics();
  mark.fillStyle(0xffd257).fillCircle(0, 0, 17);
  mark.lineStyle(3, 0x6b3a5e).strokeCircle(0, 0, 17);
  const sign = scene.add
    .text(0, 0, "!", {
      fontFamily: FONT,
      fontSize: 25,
      fontStyle: "bold",
      color: "#4b2a5c",
    })
    .setOrigin(0.5);
  return scene.add.container(x, y, [mark, sign]);
}
