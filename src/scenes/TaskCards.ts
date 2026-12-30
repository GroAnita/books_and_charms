import * as Phaser from "phaser";
import { getItem } from "../data/items";
import type { Quest, Task } from "../data/quests";
import {
  currentQuest,
  currentTasks,
  isTaskReady,
  taskNeeds,
} from "../systems/questSystem";
import type { GameState } from "../types/GameState";
import { FONT, GOLD, createButton } from "./buttons";
import { PLACEHOLDER, createPlaceholder, findPortrait } from "./placeholder";

const GAP = 12;
const PORTRAIT = { x: 24, width: 130 };
const AREA = { x: 166, y: 112, width: 530, height: 188 };
const CARDS = 3;
const CARD_WIDTH = (AREA.width - GAP * (CARDS - 1)) / CARDS;
const ICON = 72;

interface Options {
  onDone: (task: Task, spot: { x: number; y: number }) => void;
  onOpenRoom: () => void;
  /** Called when the player wants to know how to make something. */
  onShowItem: (itemId: string) => void;
}

/** The next few things to make and who is asking, above the board. */
export class TaskCards {
  private scene: Phaser.Scene;
  private options: Options;
  private cards: Phaser.GameObjects.Container | null = null;

  constructor(scene: Phaser.Scene, state: GameState, options: Options) {
    this.scene = scene;
    this.options = options;
    this.refresh(state);
  }

  /** Redraws the cards to match the board. */
  refresh(state: GameState) {
    this.cards?.destroy();
    this.cards = this.scene.add.container(0, 0);
    this.addPortrait(currentQuest(state));
    const tasks = currentTasks(state).slice(0, CARDS);
    if (tasks.length === 0) this.addFinishedCard(state);
    tasks.forEach((task, index) => {
      this.addCard(state, task, AREA.x + index * (CARD_WIDTH + GAP));
    });
  }

  private addPortrait(quest: Quest) {
    const { x, width } = PORTRAIT;
    const middle = x + width / 2;
    const bottom = AREA.y + AREA.height;
    const corners = { tl: 18, tr: 18, bl: 6, br: 6 };
    const frame = this.scene.add.graphics();
    frame.fillStyle(0x2c655c);
    frame.fillRoundedRect(x, AREA.y, width, AREA.height, corners);
    this.cards?.add(frame);
    const portrait = findPortrait(this.scene, quest);
    const face = this.scene.add.image(middle, bottom - 2, portrait);
    face.setOrigin(0.5, 1).setDisplaySize(width - 8, width - 8);
    this.cards?.add(face);
    const border = this.scene.add.graphics();
    border.lineStyle(3, GOLD);
    border.strokeRoundedRect(x, AREA.y, width, AREA.height, corners);
    this.cards?.add(border);
    this.text(middle, AREA.y + 32, quest.title, 19)
      .setColor("#fffaef")
      .setAlign("center")
      .setWordWrapWidth(width - 14);
  }

  private addCard(state: GameState, task: Task, left: number) {
    const ready = isTaskReady(state.board, task);
    this.addPaper(left, CARD_WIDTH, ready);
    const needs = taskNeeds(state.board, task);
    const column = CARD_WIDTH / needs.length;
    const size = Math.min(ICON, column - 8);
    needs.forEach(({ itemId, have, count }, index) => {
      const x = left + column * (index + 0.5);
      if (this.scene.textures.exists(itemId)) {
        const icon = this.scene.add.image(x, AREA.y + 44, itemId);
        icon.setScale(size / Math.max(icon.width, icon.height));
        this.cards?.add(icon);
      } else {
        const tile = createPlaceholder(this.scene, itemId);
        const icon = this.scene.add.container(x, AREA.y + 44, tile);
        this.cards?.add(icon.setScale(size / PLACEHOLDER));
      }
      this.addInfo(itemId, x, column, size);
      const colour = have === count ? "#2f6b3a" : "#8a3b4a";
      this.text(x, AREA.y + 114, `${have}/${count}`, 22).setColor(colour);
      if (needs.length > 1) return;
      const name = this.text(x, AREA.y + 92, getItem(itemId).name, 20);
      name.setColor(colour).setScale(Math.min(1, (column - 14) / name.width));
    });
    const spot = { x: left + CARD_WIDTH / 2, y: AREA.y + 154 };
    this.addButton({
      ...spot,
      width: CARD_WIDTH - 32,
      height: 48,
      label: "Done",
      ready,
      onPress: () => this.options.onDone(task, { ...spot, y: AREA.y + 60 }),
    });
  }

  /** Makes the item something to press, with a small mark that says so. */
  private addInfo(itemId: string, x: number, width: number, size: number) {
    const mark = { x: x + size / 2 - 7, y: AREA.y + 17 };
    const badge = this.scene.add.graphics();
    badge.fillStyle(0x4b2a5c).fillCircle(mark.x, mark.y, 11);
    badge.lineStyle(2, GOLD).strokeCircle(mark.x, mark.y, 11);
    this.cards?.add(badge);
    this.text(mark.x, mark.y, "i", 17).setColor("#fffaef").setFontStyle("bold");
    const area = this.scene.add
      .zone(x, AREA.y + 64, width, 124)
      .setInteractive({ useHandCursor: true })
      // Reacts to the press, so a piece dropped here cannot set it off.
      .on("pointerdown", () => this.options.onShowItem(itemId));
    this.cards?.add(area);
  }

  /** Points to the room when everything in it is finished. */
  private addFinishedCard(state: GameState) {
    this.addPaper(AREA.x, AREA.width, true);
    const middle = AREA.x + AREA.width / 2;
    this.text(middle, AREA.y + 58, currentQuest(state).doneText, 30);
    this.addButton({
      x: middle,
      y: AREA.y + 132,
      width: 260,
      height: 60,
      label: "Go to the room",
      onPress: this.options.onOpenRoom,
    });
  }

  private addPaper(x: number, width: number, highlighted: boolean) {
    const paper = this.scene.add.graphics();
    paper.fillStyle(0xfffaef);
    paper.fillRoundedRect(x, AREA.y, width, AREA.height, 18);
    paper.lineStyle(highlighted ? 5 : 3, highlighted ? 0xffd257 : GOLD);
    paper.strokeRoundedRect(x, AREA.y, width, AREA.height, 18);
    this.cards?.add(paper);
  }

  private addButton(options: Parameters<typeof createButton>[1]) {
    this.cards?.add(createButton(this.scene, options).parts);
  }

  private text(x: number, y: number, value: string, fontSize: number) {
    const text = this.scene.add
      .text(x, y, value, { fontFamily: FONT, fontSize, color: "#083c39" })
      .setOrigin(0.5);
    this.cards?.add(text);
    return text;
  }
}
