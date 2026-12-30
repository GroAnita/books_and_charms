import type * as Phaser from "phaser";

const SIZE = { width: 300, height: 600 };
/** A portrait only shows the head and shoulders. */
const PORTRAIT_HEIGHT = 300;

/** A simple figure of the last shopkeeper, for as long as a drawing is missing. */
export function createShopkeeperStandIn(
  scene: Phaser.Scene,
  shows: "portrait" | "figure",
): string {
  const key = `shopkeeper-stand-in-${shows}`;
  if (scene.textures.exists(key)) return key;
  const height = shows === "portrait" ? PORTRAIT_HEIGHT : SIZE.height;
  const canvas = scene.textures.createCanvas(key, SIZE.width, height);
  if (!canvas) return key;
  const { context } = canvas;
  const shape = (colour: string, draw: () => void) => {
    context.fillStyle = colour;
    context.beginPath();
    draw();
    context.fill();
  };
  // The hair and its bun, the pencil, the face, the skirt, the cardigan, the scarf.
  shape("#cfd0d8", () => context.arc(150, 104, 76, 0, Math.PI * 2));
  shape("#cfd0d8", () => context.arc(150, 34, 32, 0, Math.PI * 2));
  shape("#e0a63c", () => context.roundRect(88, 28, 124, 10, 5));
  shape("#f3d3b3", () => context.ellipse(150, 122, 52, 60, 0, 0, Math.PI * 2));
  shape("#3f3350", () => context.roundRect(92, 440, 116, 160, 18));
  shape("#8c3447", () => context.roundRect(52, 200, 196, 280, 64));
  shape("#2f6b4a", () => context.roundRect(92, 176, 116, 44, 22));
  shape("#3b2145", () => {
    context.arc(130, 122, 5, 0, Math.PI * 2);
    context.arc(170, 122, 5, 0, Math.PI * 2);
  });
  context.strokeStyle = "#8c3447";
  context.lineWidth = 4;
  context.lineCap = "round";
  context.beginPath();
  context.arc(150, 140, 16, 0.3, Math.PI - 0.3);
  context.stroke();
  canvas.refresh();
  return key;
}
