import * as Phaser from "phaser";
import { items } from "../data/items";

/** Loads artwork. Items without a file yet get a placeholder in MergeScene. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    for (const item of items) this.load.image(item.id, item.image);
  }

  create() {
    this.scene.start("MergeScene");
  }
}
