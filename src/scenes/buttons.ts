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
