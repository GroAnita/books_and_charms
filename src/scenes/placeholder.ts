import * as Phaser from "phaser";
import { getItem } from "../data/items";
import { FONT } from "./buttons";

/** The width of the tile. */
export const PLACEHOLDER = 82;
const LEVEL_COLOURS = [0xe8d3a8, 0xd9a566, 0xc77b58, 0x9c4055, 0x6b3a5e];
const GENERATOR_COLOUR = 0x8fb58a;

/** A tile with the item's name, for items that are not drawn yet. */
export function createPlaceholder(
  scene: Phaser.Scene,
  id: string,
): Phaser.GameObjects.GameObject[] {
  const { name, level, produces } = getItem(id);
  const colour = produces
    ? GENERATOR_COLOUR
    : LEVEL_COLOURS[(level - 1) % LEVEL_COLOURS.length];
  const half = PLACEHOLDER / 2;
  const tile = scene.add.graphics();
  tile.fillStyle(colour);
  tile.fillRoundedRect(-half, -half, PLACEHOLDER, PLACEHOLDER, 15);
  const label = scene.add
    .text(0, 0, name, {
      fontFamily: FONT,
      fontSize: 19,
      color: level > 2 ? "#fffaef" : "#083c39",
      align: "center",
      wordWrap: { width: PLACEHOLDER - 4 },
    })
    .setOrigin(0.5);
  label.setScale(Math.min(1, (PLACEHOLDER - 6) / label.width));
  return [tile, label];
}
