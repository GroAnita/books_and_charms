import type * as Phaser from "phaser";

export const SPARK = "spark";
const GLOW = "glow";
/** Where the Story Seed grows, as a share of the drawing's size. */
const SEED = { drawing: "garden-seed", x: 0.8045, y: 0.825, height: 64 };

/** A glowing Story Seed for the garden that has one, or null for other rooms. */
export function createStorySeed(
  scene: Phaser.Scene,
  drawing: Phaser.GameObjects.Image,
): Phaser.GameObjects.Container | null {
  const { texture, x, y, displayWidth, displayHeight } = drawing;
  if (texture.key !== SEED.drawing) return null;
  createSparkTexture(scene);
  createGlowTexture(scene);
  const glow = scene.add.image(0, -18, GLOW);
  const plant = scene.add.image(0, 0, "story-seed").setOrigin(0.41, 0.95);
  plant.setScale(SEED.height / plant.height);
  const sparks = scene.add.particles(0, -22, SPARK, {
    x: { min: -26, max: 26 },
    speedY: { min: -34, max: -14 },
    scale: { start: 0.32, end: 0 },
    tint: [0xffe9a8, 0xe3b5ff],
    lifespan: 1700,
    frequency: 280,
  });
  scene.tweens.add({
    targets: glow,
    scale: { from: 0.75, to: 1.1 },
    alpha: { from: 0.65, to: 1 },
    duration: 1400,
    yoyo: true,
    repeat: -1,
    ease: "Sine.easeInOut",
  });
  return scene.add.container(
    x + (SEED.x - 0.5) * displayWidth,
    y + (SEED.y - 0.5) * displayHeight,
    [glow, plant, sparks],
  );
}

/** A small, round light. */
export function createSparkTexture(scene: Phaser.Scene) {
  if (scene.textures.exists(SPARK)) return;
  const dot = scene.make.graphics({}, false);
  dot.fillStyle(0xffffff).fillCircle(8, 8, 8);
  dot.generateTexture(SPARK, 16, 16).destroy();
}

/** A soft purple light. */
function createGlowTexture(scene: Phaser.Scene) {
  if (scene.textures.exists(GLOW)) return;
  const size = 128;
  const canvas = scene.textures.createCanvas(GLOW, size, size);
  if (!canvas) return;
  const half = size / 2;
  const light = canvas.context.createRadialGradient(
    half,
    half,
    0,
    half,
    half,
    half,
  );
  light.addColorStop(0, "rgba(240, 200, 255, 0.95)");
  light.addColorStop(0.4, "rgba(190, 90, 255, 0.55)");
  light.addColorStop(1, "rgba(150, 60, 230, 0)");
  canvas.context.fillStyle = light;
  canvas.context.fillRect(0, 0, size, size);
  canvas.refresh();
}
