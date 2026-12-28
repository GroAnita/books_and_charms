import * as Phaser from "phaser";
import { getItem } from "../data/items";
import type { Quest } from "../data/quests";
import {
  currentQuest,
  isProjectDone,
  isShelfFull,
  questNeeds,
} from "../systems/questSystem";
import type { GameState } from "../types/GameState";

const FONT = "Georgia, serif";
/** Drawings keep their shape and are all this tall. */
const DRAWING = { x: 360, y: 352, height: 400 };
const CARD = { x: 44, y: 580, width: 632, height: 116 };
const BUTTON = { x: 584, y: 638, width: 152, height: 72 };
const SPARK = "spark";
/** How long the finished message stays before the next quest, in ms. */
const NEXT_QUEST_DELAY = 2200;

/** The furniture being worked on and the card that lists what it needs. */
export class RepairView {
  private scene: Phaser.Scene;
  /** Stays on a finished quest until its message has been shown. */
  quest: Quest;
  private state: GameState;
  private onRepair: () => void;
  /** Called when the shelf is full and it is time for a reading challenge. */
  private onShelfFull: () => void;
  /** Called when the player has seen the finished corner and moves on. */
  private onLeaveCorner: () => void;
  /** True while a finished quest is being shown. */
  private celebrating = false;
  private drawing: Phaser.GameObjects.Image;
  private card: Phaser.GameObjects.Container | null = null;

  constructor(
    scene: Phaser.Scene,
    state: GameState,
    onRepair: () => void,
    onShelfFull: () => void,
    onLeaveCorner: () => void,
  ) {
    this.scene = scene;
    this.state = state;
    this.quest = currentQuest(state);
    this.onRepair = onRepair;
    this.onShelfFull = onShelfFull;
    this.onLeaveCorner = onLeaveCorner;
    const { id, before, after } = this.quest;
    const done = state.completedQuests.includes(id);
    this.drawing = this.addDrawing(done ? after : before);
    this.refresh(state);
  }

  /** Redraws the card to match the board. */
  refresh(state: GameState) {
    this.state = state;
    this.card?.destroy();
    const { x, y, width, height } = CARD;
    const paper = this.scene.add.graphics();
    paper.fillStyle(0xfffaef).fillRoundedRect(x, y, width, height, 18);
    paper.lineStyle(3, 0xdfc078).strokeRoundedRect(x, y, width, height, 18);
    this.card = this.scene.add.container(0, 0, [paper]);

    if (state.completedQuests.includes(this.quest.id)) {
      const showButton = !this.celebrating && isProjectDone(state);
      const text = this.text(360, y + height / 2, this.quest.doneText, 30);
      text.setOrigin(0.5);
      if (showButton) text.setFontSize(27).setOrigin(0, 0.5).setX(x + 24);
      this.card.add(text);
      if (showButton && isShelfFull(state)) {
        this.addButton("Challenge", true, this.onShelfFull);
      } else if (showButton) {
        this.addButton("Next", true, this.onLeaveCorner);
      }
      return;
    }

    this.card.add(this.text(x + 24, y + 16, this.quest.title, 28));
    const needs = questNeeds(state.board, this.quest);
    let left = x + 24;
    for (const { itemId, have, count } of needs) {
      const hasIcon = this.scene.textures.exists(itemId);
      if (hasIcon) {
        const icon = this.scene.add.image(left + 22, y + 82, itemId);
        icon.setScale(44 / Math.max(icon.width, icon.height));
        this.card.add(icon);
        left += 52;
      }
      // Three names do not fit beside the button, so icons stand in for them.
      const name = hasIcon && needs.length > 2 ? "" : getItem(itemId).name;
      const label = this.text(
        left,
        y + 68,
        `${name} ${have}/${count}`.trim(),
        23,
        have === count ? "#2f6b3a" : "#8a3b4a",
      );
      this.card.add(label);
      left += label.width + 28;
    }
    const ready = needs.every(({ have, count }) => have === count);
    this.addButton(this.quest.action, ready, this.onRepair);
  }

  /** Brings the used pieces to the furniture, then reveals its new drawing. */
  playRepair(pieces: Phaser.GameObjects.Container[]) {
    this.celebrating = true;
    const { tweens } = this.scene;
    pieces.forEach((piece, index) => {
      piece.disableInteractive();
      tweens.killTweensOf(piece);
      this.scene.children.bringToTop(piece);
      tweens.add({
        targets: piece,
        x: DRAWING.x,
        y: DRAWING.y,
        scale: 0.5,
        delay: index * 120,
        duration: 420,
        ease: "Quad.easeInOut",
        onComplete: () => piece.destroy(),
      });
    });
    tweens.add({
      targets: this.drawing,
      angle: { from: -1.2, to: 1.2 },
      delay: 420 + pieces.length * 120,
      duration: 70,
      yoyo: true,
      repeat: 4,
      onComplete: () => this.reveal(),
    });
  }

  /** Swaps the finished drawing for the next thing to restore. */
  startProject(state: GameState) {
    this.quest = currentQuest(state);
    this.fadeTo(this.quest.before);
    this.refresh(state);
  }

  private fadeTo(key: string) {
    const old = this.drawing.setAngle(0);
    this.drawing = this.addDrawing(key).setAlpha(0);
    this.scene.tweens.add({
      targets: this.drawing,
      alpha: 1,
      duration: 350,
    });
    // The old one fades too, as a new project can have a different outline.
    this.scene.tweens.add({
      targets: old,
      alpha: 0,
      delay: 200,
      duration: 250,
      onComplete: () => old.destroy(),
    });
  }

  private reveal() {
    this.fadeTo(this.quest.after);
    this.sparkle();
    this.scene.time.delayedCall(NEXT_QUEST_DELAY, () => {
      this.quest = currentQuest(this.state);
      this.celebrating = false;
      this.refresh(this.state);
      if (isShelfFull(this.state)) this.onShelfFull();
    });
  }

  private sparkle() {
    if (!this.scene.textures.exists(SPARK)) {
      const dot = this.scene.make.graphics({}, false);
      dot.fillStyle(0xffe9a8).fillCircle(8, 8, 8);
      dot.generateTexture(SPARK, 16, 16).destroy();
    }
    const sparks = this.scene.add.particles(DRAWING.x, DRAWING.y, SPARK, {
      speed: { min: 120, max: 380 },
      scale: { start: 0.9, end: 0 },
      lifespan: 900,
      gravityY: 160,
      emitting: false,
    });
    sparks.explode(45);
    this.scene.time.delayedCall(1200, () => sparks.destroy());
  }

  private addDrawing(key: string) {
    const { x, y, height } = DRAWING;
    const drawing = this.scene.add.image(x, y, key);
    return drawing.setScale(height / drawing.height);
  }

  private addButton(action: string, ready: boolean, onPress: () => void) {
    const { x, y, width, height } = BUTTON;
    const shape = this.scene.add.graphics();
    shape.fillStyle(ready ? 0x8c3447 : 0xd8d0bf);
    shape.fillRoundedRect(x - width / 2, y - height / 2, width, height, 16);
    const colour = ready ? "#fffaef" : "#6f6a5e";
    const label = this.text(x, y, action, 27, colour).setOrigin(0.5);
    this.card?.add([shape, label]);
    if (!ready) return;

    // Reacts to the press, so a piece dropped here cannot start the repair.
    const zone = this.scene.add.zone(x, y, width, height);
    zone.setInteractive({ useHandCursor: true });
    zone.on("pointerdown", onPress);
    this.card?.add(zone);
  }

  private text(
    x: number,
    y: number,
    value: string,
    fontSize: number,
    color = "#083c39",
  ) {
    return this.scene.add.text(x, y, value, {
      fontFamily: FONT,
      fontSize,
      color,
    });
  }
}
