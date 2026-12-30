import * as Phaser from "phaser";
import { startingBoard } from "../data/startingBoard";
import { Artwork, loadInto } from "../services/artwork";
import { useShortcuts } from "../services/devShortcuts";
import { loadGame } from "../services/saveGame";
import { newGame } from "../systems/bingoSystem";
import { courtyardPictures } from "../systems/pictureSystem";
import { FONT } from "./buttons";

/** Loads the saved game and the courtyard, where the player arrives. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  async create() {
    // Hidden at first, so it does not flash by when everything is quick.
    const words = this.add
      .text(360, 620, "Lighting the lamps…", {
        fontFamily: FONT,
        fontSize: 34,
        fontStyle: "italic",
        color: "#ffe08a",
      })
      .setOrigin(0.5)
      .setAlpha(0);
    this.tweens.add({ targets: words, alpha: 1, delay: 400, duration: 400 });
    const testGame = import.meta.env.DEV ? await useShortcuts() : null;
    const state = testGame ?? (await loadGame()) ?? newGame(startingBoard);
    const artwork = new Artwork(loadInto(this.textures));
    await artwork.ready([...courtyardPictures(state), "gift-chest"]);
    this.scene.start("MergeScene", { state, artwork });
  }
}
