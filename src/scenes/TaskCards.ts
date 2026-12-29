import * as Phaser from "phaser";
import { getItem } from "../data/items";
import type { Task } from "../data/quests";
import {
  currentQuest,
  currentTasks,
  isTaskReady,
  taskNeeds,
} from "../systems/questSystem";
import type { GameState } from "../types/GameState";
import { FONT, GOLD, createButton } from "./buttons";

const AREA = { x: 24, y: 112, width: 672, height: 188 };
const GAP = 12;
const CARDS = 3;
const CARD_WIDTH = (AREA.width - GAP * (CARDS - 1)) / CARDS;
const ICON = 74;

interface Options {
  onDone: (task: Task, spot: { x: number; y: number }) => void;
  onOpenRoom: () => void;
}

/** The next few things to make, above the board. */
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
    const tasks = currentTasks(state).slice(0, CARDS);
    if (tasks.length === 0) this.addFinishedCard(state);
    tasks.forEach((task, index) => {
      this.addCard(state, task, AREA.x + index * (CARD_WIDTH + GAP));
    });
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
        const icon = this.scene.add.image(x, AREA.y + 48, itemId);
        icon.setScale(size / Math.max(icon.width, icon.height));
        this.cards?.add(icon);
      }
      const name = needs.length === 1 ? `${getItem(itemId).name} ` : "";
      const label = this.text(x, AREA.y + 105, `${name}${have}/${count}`, 22);
      label.setColor(have === count ? "#2f6b3a" : "#8a3b4a");
      label.setScale(Math.min(1, (column - 12) / label.width));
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
