import * as Phaser from "phaser";
import { items } from "../data/items";
import { livingRooms } from "../data/livingRooms";
import { askers, quests } from "../data/quests";
import { startingBoard } from "../data/startingBoard";
import { useShortcuts } from "../services/devShortcuts";
import { loadGame } from "../services/saveGame";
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
    const portraits = quests.flatMap(({ portrait = [] }) => portrait);
    for (const name of new Set([...askers, ...portraits])) {
      for (const key of [name, `${name}-thanks`]) {
        this.load.image(key, `assets/portraits/${key}.webp`);
      }
    }
    for (const { cluePicture } of quests) {
      if (!cluePicture) continue;
      this.load.image(cluePicture, `assets/clues/${cluePicture}.webp`);
    }
    const drawings = quests.flatMap(({ before, after }) => [before, after]);
    for (const key of new Set(drawings)) {
      this.load.image(key, `assets/furniture/${key}.webp`);
    }
    for (const { guests, moonwings, orbit, plants = [] } of livingRooms) {
      const names = [
        ...guests.flatMap(({ id, blinks }) => (blinks ? [id, `${id}-blink`] : id)),
        ...plants.map(({ id }) => id),
        ...(orbit?.planets ?? []).map(({ id }) => id),
        ...(moonwings ? ["moonwing-flying"] : []),
      ];
      for (const key of names) {
        this.load.image(key, `assets/familiars/${key}.webp`);
      }
    }
  }

  async create() {
    const testGame = import.meta.env.DEV ? await useShortcuts() : null;
    const state = testGame ?? (await loadGame()) ?? newGame(startingBoard);
    this.scene.start("MergeScene", state);
  }
}
