import * as Phaser from "phaser";
import { getItem } from "../data/items";
import type { Quest } from "../data/quests";
import type { Artwork } from "../services/artwork";
import { FONT } from "./buttons";
import { createShopkeeperStandIn } from "./shopkeeperStandIn";

/** The width of the tile. */
const PLACEHOLDER = 82;
const LEVEL_COLOURS = [
  0xe8d3a8, 0xd9a566, 0xc77b58, 0x9c4055, 0x6b3a5e, 0x4b2a5c, 0x35337a,
  0x1f2a5c,
];
const GENERATOR_COLOUR = 0x8fb58a;

/** An item in a square of this size. Until it is fetched, a soft tile waits. */
export function createItemDrawing(
  scene: Phaser.Scene,
  artwork: Artwork,
  id: string,
  size: number,
): Phaser.GameObjects.Container {
  const drawing = scene.add.container(0, 0);
  const fill = () => {
    if (scene.textures.exists(id)) {
      const image = scene.add.image(0, 0, id);
      drawing.add(image.setScale(size / Math.max(image.width, image.height)));
      return;
    }
    const tile = scene.add.container(0, 0, createPlaceholder(scene, id));
    drawing.add(tile.setScale(size / PLACEHOLDER));
  };
  if (artwork.isSettled([id])) {
    fill();
    return drawing;
  }
  const half = size / 2;
  const waiting = scene.add.graphics().fillStyle(0xfffaef, 0.25);
  waiting.fillRoundedRect(-half * 0.8, -half * 0.8, size * 0.8, size * 0.8, 16);
  drawing.add(waiting);
  void artwork.ready([id]).then(() => {
    if (!drawing.active) return;
    drawing.removeAll(true);
    fill();
  });
  return drawing;
}

/**
 * Who is asking, standing on the given place. Turns up as soon as the portrait
 * is fetched. Their usual portrait stands in for one that is not drawn yet.
 */
export function createPortrait(
  scene: Phaser.Scene,
  artwork: Artwork,
  { asker, portrait = asker }: Quest,
  mood: "" | "-thanks",
  fit: (image: Phaser.GameObjects.Image) => void,
): Phaser.GameObjects.Container {
  const drawing = scene.add.container(0, 0);
  const show = (key: string) => {
    if (!drawing.active) return;
    if (scene.textures.exists(key)) {
      const image = scene.add.image(0, 0, key).setOrigin(0.5, 1);
      fit(image);
      drawing.add(image);
    } else if (artwork.isSettled([key])) {
      if (key !== asker + mood) show(asker + mood);
      else if (asker === "shopkeeper") {
        show(createShopkeeperStandIn(scene, "portrait"));
      }
    } else {
      void artwork.ready([key]).then(() => show(key));
    }
  };
  show(portrait + mood);
  return drawing;
}

/** Shown while a room is on its way, or not drawn yet. */
export function createEmptyRoom(
  scene: Phaser.Scene,
  words: "Lighting the lamps…" | "This room is still being drawn",
): string {
  const key = `empty-room: ${words}`;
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
  context.fillText(words, 624, 370);
  canvas.refresh();
  return key;
}

/** A tile with the item's name, for items that are not drawn yet. */
function createPlaceholder(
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
