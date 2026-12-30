import * as Phaser from "phaser";
import "./style.css";
import { BootScene } from "./scenes/BootScene";
import { MergeScene } from "./scenes/MergeScene";
import { currentScreen, followWindow } from "./scenes/screen";

const { width, height } = currentScreen();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "app",
  width,
  height,
  backgroundColor: "#083c39",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, MergeScene],
});

followWindow(game);
