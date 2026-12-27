import * as Phaser from "phaser";
import { getItem } from "../data/items";
import type { Quest } from "../data/quests";
import { currentQuest, isShelfFull, questNeeds } from "../systems/questSystem";
import type { GameState } from "../types/GameState";

const FONT = "Georgia, serif";
const SHELF = { x: 360, y: 352, width: 540, height: 400 };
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
  /** True while a finished quest is being shown. */
  private celebrating = false;
  private shelf: Phaser.GameObjects.Image;
  private card: Phaser.GameObjects.Container | null = null;

  constructor(
    scene: Phaser.Scene,
    state: GameState,
    onRepair: () => void,
    onShelfFull: () => void,
  ) {
    this.scene = scene;
    this.state = state;
    this.quest = currentQuest(state.completedQuests);
    this.onRepair = onRepair;
    this.onShelfFull = onShelfFull;
    const { id, before, after } = this.quest;
    const done = state.completedQuests.includes(id);
    this.shelf = this.addShelf(done ? after : before);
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
      const showButton = !this.celebrating && isShelfFull(state.completedQuests);
      const text = this.text(360, y + height / 2, this.quest.doneText, 30);
      text.setOrigin(0.5);
      if (showButton) text.setFontSize(27).setOrigin(0, 0.5).setX(x + 24);
      this.card.add(text);
      if (showButton) this.addButton("Challenge", true, this.onShelfFull);
      return;
    }

    this.card.add(this.text(x + 24, y + 16, this.quest.title, 28));
    const needs = questNeeds(state.board, this.quest);
    let left = x + 24;
    for (const { itemId, have, count } of needs) {
      if (this.scene.textures.exists(itemId)) {
        const icon = this.scene.add.image(left + 22, y + 82, itemId);
        icon.setScale(44 / Math.max(icon.width, icon.height));
        this.card.add(icon);
        left += 52;
      }
      const label = this.text(
        left,
        y + 68,
        `${getItem(itemId).name} ${have}/${count}`,
        23,
        have === count ? "#2f6b3a" : "#8a3b4a",
      );
      this.card.add(label);
      left += label.width + 28;
    }
    const ready = needs.every(({ have, count }) => have === count);
    this.addButton(this.quest.action, ready, this.onRepair);
  }

  /** Brings the used pieces to the shelf, then reveals its new drawing. */
  playRepair(pieces: Phaser.GameObjects.Container[]) {
    this.celebrating = true;
    const { tweens } = this.scene;
    pieces.forEach((piece, index) => {
      piece.disableInteractive();
      tweens.killTweensOf(piece);
      this.scene.children.bringToTop(piece);
      tweens.add({
        targets: piece,
        x: SHELF.x,
        y: SHELF.y,
        scale: 0.5,
        delay: index * 120,
        duration: 420,
        ease: "Quad.easeInOut",
        onComplete: () => piece.destroy(),
      });
    });
    tweens.add({
      targets: this.shelf,
      angle: { from: -1.2, to: 1.2 },
      delay: 420 + pieces.length * 120,
      duration: 70,
      yoyo: true,
      repeat: 4,
      onComplete: () => this.reveal(),
    });
  }

  /** Swaps the full shelf for a new broken one. */
  startNewShelf(state: GameState) {
    this.quest = currentQuest(state.completedQuests);
    this.fadeTo(this.quest.before);
    this.refresh(state);
  }

  private fadeTo(key: string) {
    const old = this.shelf.setAngle(0);
    this.shelf = this.addShelf(key).setAlpha(0);
    this.scene.tweens.add({
      targets: this.shelf,
      alpha: 1,
      duration: 350,
      onComplete: () => old.destroy(),
    });
  }

  private reveal() {
    this.fadeTo(this.quest.after);
    this.sparkle();
    this.scene.time.delayedCall(NEXT_QUEST_DELAY, () => {
      this.quest = currentQuest(this.state.completedQuests);
      this.celebrating = false;
      this.refresh(this.state);
      if (isShelfFull(this.state.completedQuests)) this.onShelfFull();
    });
  }

  private sparkle() {
    if (!this.scene.textures.exists(SPARK)) {
      const dot = this.scene.make.graphics({}, false);
      dot.fillStyle(0xffe9a8).fillCircle(8, 8, 8);
      dot.generateTexture(SPARK, 16, 16).destroy();
    }
    const sparks = this.scene.add.particles(SHELF.x, SHELF.y, SPARK, {
      speed: { min: 120, max: 380 },
      scale: { start: 0.9, end: 0 },
      lifespan: 900,
      gravityY: 160,
      emitting: false,
    });
    sparks.explode(45);
    this.scene.time.delayedCall(1200, () => sparks.destroy());
  }

  private addShelf(key: string) {
    const { x, y, width, height } = SHELF;
    return this.scene.add.image(x, y, key).setDisplaySize(width, height);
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
