import * as Phaser from "phaser";
import { items } from "../data/items";
import { askers, quests } from "../data/quests";
import { startingBoard } from "../data/startingBoard";
import { clearGame, loadGame } from "../services/saveGame";
import { newGame } from "../systems/bingoSystem";

/** Loads artwork and the saved game. Items without a file yet get a placeholder in MergeScene. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    for (const item of items) this.load.image(item.id, item.image);
    this.load.image("gift-chest", "assets/ui/gift-chest.webp");
    this.load.image("story-seed", "assets/plants/story-seed.webp");
    for (const asker of askers) {
      for (const key of [asker, `${asker}-thanks`]) {
        this.load.image(key, `assets/portraits/${key}.webp`);
      }
    }
    const drawings = quests.flatMap(({ before, after }) => [before, after]);
    for (const key of new Set(drawings)) {
      this.load.image(key, `assets/furniture/${key}.webp`);
    }
  }

  async create() {
    if (import.meta.env.DEV) await resetIfAsked();
    const state = (await loadGame()) ?? newGame(startingBoard);
    this.scene.start("MergeScene", state);
  }
}

/** While developing, opening the game with ?reset starts a new game. */
async function resetIfAsked() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("reset")) return;
  await clearGame();
  // Drop ?reset from the address so the next refresh keeps the new game.
  url.searchParams.delete("reset");
  window.history.replaceState(null, "", url);
}
