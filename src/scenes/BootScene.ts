import * as Phaser from "phaser";
import { startingBoard } from "../data/startingBoard";
import { Artwork, loadInto } from "../services/artwork";
import { useShortcuts } from "../services/devShortcuts";
import { loadGame } from "../services/saveGame";
import { newGame } from "../systems/bingoSystem";
import { CHEST, LOGO, courtyardPictures } from "../systems/pictureSystem";
import { FONT } from "./buttons";
import { centreCamera } from "./screen";

/** Loads the saved game and the courtyard, where the player arrives. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  async create() {
    centreCamera(this);
    // Hidden at first, so it does not flash by when everything is quick.
    const words = this.add
      .text(360, 920, "Lighting the lamps…", {
        fontFamily: FONT,
        fontSize: 34,
        fontStyle: "italic",
        color: "#ffe08a",
      })
      .setOrigin(0.5)
      .setAlpha(0);
    this.tweens.add({ targets: words, alpha: 1, delay: 400, duration: 400 });
    const artwork = new Artwork(loadInto(this.textures));
    void artwork.ready([LOGO]).then(() => this.showLogo());
    const testGame = import.meta.env.DEV ? await useShortcuts() : null;
    const state = testGame ?? (await loadGame()) ?? newGame(startingBoard);
    // The two chests are drawn with the board, so they cannot come later.
    const chests = ["gift-chest", ...Object.values(CHEST)];
    await artwork.ready([...courtyardPictures(state), ...chests]);
    this.scene.start("MergeScene", { state, artwork });
  }

  /** In the middle, where the start picture of the iPhone app has it too. */
  private showLogo() {
    if (!this.scene.isActive() || !this.textures.exists(LOGO)) return;
    const logo = this.add.image(360, 640, LOGO);
    logo.setScale(560 / logo.width);
  }
}
