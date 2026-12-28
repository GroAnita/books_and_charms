import * as Phaser from "phaser";
import "./style.css";
import { BootScene } from "./scenes/BootScene";
import { MergeScene } from "./scenes/MergeScene";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "app",
  width: 720,
  height: 1280,
  backgroundColor: "#083c39",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, MergeScene],
});
