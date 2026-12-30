import * as Phaser from "phaser";
import { getItem } from "../data/items";
import type { Quest } from "../data/quests";
import { FONT } from "./buttons";

/** The width of the tile. */
export const PLACEHOLDER = 82;
const LEVEL_COLOURS = [
  0xe8d3a8, 0xd9a566, 0xc77b58, 0x9c4055, 0x6b3a5e, 0x4b2a5c, 0x35337a,
  0x1f2a5c,
];
const GENERATOR_COLOUR = 0x8fb58a;

/** Who is asking, or a cat standing in until the portrait is drawn. */
export function findPortrait(
  scene: Phaser.Scene,
  { asker, portrait = asker }: Quest,
  mood: "" | "-thanks" = "",
): string {
  const drawn = [portrait, asker].find((name) =>
    scene.textures.exists(name + mood),
  );
  return (drawn ?? "odin") + mood;
}

/** Shown for a room without any drawings yet. */
export function createEmptyRoom(scene: Phaser.Scene): string {
  const key = "empty-room";
  if (scene.textures.exists(key)) return key;
  const canvas = scene.textures.createCanvas(key, 1248, 703);
  if (!canvas) return key;
  const { context } = canvas;
  context.fillStyle = "#3b2145";
  context.beginPath();
  context.roundRect(0, 0, 1248, 703, 32);
  context.fill();
  context.fillStyle = "#ffe08a";
  context.font = `italic 56px ${FONT}`;
  context.textAlign = "center";
  context.fillText("This room is still being drawn", 624, 370);
  canvas.refresh();
  return key;
}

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
