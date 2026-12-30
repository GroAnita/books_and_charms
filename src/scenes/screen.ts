import type * as Phaser from "phaser";

/** Everything is placed on this, and all of it is always visible. */
const WIDTH = 720;
const HEIGHT = 1280;
/** The most that is shown around it, as far as the backgrounds reach. */
const WIDEST = 840;
const TALLEST = 1730;

interface Room {
  width: number;
  height: number;
  /** What the notch and the line at the bottom of a phone cover. */
  top: number;
  bottom: number;
}

/**
 * How much the game shows when it fills the window, and where the 720 x 1280
 * part begins, so that it stays clear of the notch.
 */
export function fitScreen({ width, height, top, bottom }: Room) {
  const free = Math.max(1, height - top - bottom);
  const units = Math.max(WIDTH / Math.max(1, width), HEIGHT / free);
  const shownWidth = Math.min(WIDEST, Math.round(width * units));
  const shownHeight = Math.min(TALLEST, Math.round(height * units));
  const cut = Math.max(0, height * units - TALLEST) / 2;
  const above = top * units + (free * units - HEIGHT) / 2 - cut;
  return {
    width: shownWidth,
    height: shownHeight,
    left: Math.round((shownWidth - WIDTH) / 2),
    above: Math.round(Math.min(Math.max(0, above), shownHeight - HEIGHT)),
  };
}

export function currentScreen() {
  const style = getComputedStyle(document.documentElement);
  const inset = (side: string) =>
    parseFloat(style.getPropertyValue(`--safe-${side}`)) || 0;
  return fitScreen({
    width: window.innerWidth,
    height: window.innerHeight,
    top: inset("top"),
    bottom: inset("bottom"),
  });
}

/** Keeps the game as large as the window, also when that changes. */
export function followWindow(game: Phaser.Game) {
  window.addEventListener("resize", () => {
    const { width, height } = currentScreen();
    game.scale.setGameSize(width, height);
  });
}

/** Moves the camera, so that a scene can place things on 720 x 1280. */
export function centreCamera(scene: Phaser.Scene) {
  const centre = () => {
    const { left, above } = currentScreen();
    scene.cameras.main.setScroll(-left, -above);
  };
  centre();
  scene.scale.on("resize", centre);
  scene.events.once("shutdown", () => scene.scale.off("resize", centre));
}

/** Covers the whole screen, and everything behind it. */
export function createCover(scene: Phaser.Scene, colour: number) {
  return scene.add
    .rectangle(WIDTH / 2, HEIGHT / 2, WIDEST * 2, TALLEST * 2, colour)
    .setInteractive();
}
