import * as Phaser from "phaser";
import { characters } from "../data/characters";
import { projects, type Quest } from "../data/quests";
import {
  cluesFound,
  currentQuest,
  currentTasks,
  isProjectDone,
  isShelfFull,
  newAcquaintance,
} from "../systems/questSystem";
import type { GameState } from "../types/GameState";
import { FONT, GOLD, createButton } from "./buttons";
import { RoomLife } from "./RoomLife";
import { createEmptyRoom, findPortrait } from "./placeholder";

const FRAME = { x: 24, y: 156, width: 672, height: 500 };
const DRAWING = { x: 360, y: 406, width: 640, height: 470 };
const LIST = { x: 24, y: 680, width: 672, maxHeight: 420, padding: 14 };
const LIST_ROW = 58;
/** Where the asker says thank you, in place of the list. */
const THANKS = { x: 24, y: 680, width: 672, height: 410 };
const BUBBLE = { x: 356, y: 716, width: 316, height: 236 };
const BUTTONS_Y = 1160;
const SPARK = "spark";
const GLOW = "glow";
/** Where the Story Seed grows, as a share of the drawing's size. */
const SEED = { drawing: "garden-seed", x: 0.8045, y: 0.825, height: 64 };
/** Who is speaking, below the bubble. */
const NAME = { x: 514, y: 1012, width: 300 };
/** Above the board and any piece on it. */
const DEPTH = 1000;
/** How long the player sees the old drawing before it changes, in ms. */
const REVEAL_DELAY = 500;
/** How long the new drawing is shown before the thank-you, in ms. */
const THANKS_DELAY = 700;

/** What one of the characters says on the room screen. */
interface Speech {
  asker: Quest["asker"];
  /** The key of the drawing. */
  portrait: string;
  heading: string;
  words: string;
  gift?: string;
  answer: string;
  onAnswer: () => void;
}

interface Options {
  /** Called when the shelf is full and it is time for a reading challenge. */
  onShelfFull: () => void;
  /** Called when the player has seen a finished room and moves on. */
  onLeaveRoom: () => void;
  /** Called when the player wants to read the clues again. */
  onShowClues: () => void;
}

/** A screen of its own for what the player is restoring. */
export class RoomView {
  private scene: Phaser.Scene;
  private options: Options;
  private state: GameState;
  private screen: Phaser.GameObjects.Container;
  private drawing: Phaser.GameObjects.Image;
  private seed: Phaser.GameObjects.Container | null = null;
  private heading: Phaser.GameObjects.Text;
  private details: Phaser.GameObjects.Container;
  /** The stage whose new drawing is being shown. */
  private celebrating: Quest | null = null;
  /** True while the asker is saying thank you for that stage. */
  private thanking = false;
  /** The stage whose clue was just found. */
  private clue: Quest | null = null;
  /** The stage whose asker is introducing themselves. */
  private meeting: Quest | null = null;
  /** Everything that moves in the drawing. Only there while the room is open. */
  private life: RoomLife | null = null;

  constructor(scene: Phaser.Scene, state: GameState, options: Options) {
    this.scene = scene;
    this.state = state;
    this.options = options;
    // Covers the board, so nothing behind the room can be pressed.
    const back = scene.add
      .rectangle(360, 640, 720, 1280, 0x083c39)
      .setInteractive();
    const title = this.text(360, 54, "Chapters & Charms", 42);
    this.heading = this.text(360, 116, "", 32).setColor("#ffe08a");
    const frame = scene.add.graphics();
    const { x, y, width, height } = FRAME;
    frame.lineStyle(2, GOLD).strokeRoundedRect(x, y, width, height, 20);
    this.drawing = this.createDrawing(this.currentDrawing());
    this.details = scene.add.container(0, 0);
    this.screen = scene.add
      .container(0, 0, [
        back,
        title,
        this.heading,
        frame,
        this.drawing,
        this.details,
      ])
      .setDepth(DEPTH)
      .setVisible(false);
    this.createSparkTexture();
    this.showSeed(0);
  }

  open() {
    this.screen.setVisible(true);
    if (!this.life) this.bringToLife(0);
    this.refresh(this.state);
  }

  private close() {
    this.screen.setVisible(false);
    this.life?.destroy();
    this.life = null;
  }

  refresh(state: GameState) {
    this.state = state;
    if (!this.screen.visible) return;
    const quest = currentQuest(state);
    const done = isProjectDone(state);
    this.heading.setText(
      this.celebrating?.title ?? (done ? quest.doneText : quest.title),
    );
    this.details.removeAll(true);
    if (this.celebrating && this.thanking) {
      this.addThanks(this.celebrating);
      return;
    }
    if (this.clue) {
      this.addClue(this.clue);
      return;
    }
    if (this.meeting) {
      this.addMeeting(this.meeting);
      return;
    }
    this.addList();
    if (!this.celebrating) this.addButtons(done);
  }

  /** Opens the room, shows what a finished stage changed and says thank you. */
  reveal(quest: Quest) {
    this.celebrating = quest;
    this.swapDrawing(quest.before, 0);
    this.open();
    this.scene.tweens.add({
      targets: this.life ? [this.drawing, this.life.view] : this.drawing,
      angle: { from: -1.2, to: 1.2 },
      delay: REVEAL_DELAY,
      duration: 70,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.swapDrawing(quest.after);
        this.sparkle();
        this.scene.time.delayedCall(THANKS_DELAY, () => this.sayThanks());
      },
    });
  }

  /** Swaps the finished drawing for the next thing to restore. */
  startProject(state: GameState) {
    this.state = state;
    this.swapDrawing(this.currentDrawing());
    this.refresh(state);
  }

  private sayThanks() {
    this.thanking = true;
    this.refresh(this.state);
    this.details.setAlpha(0);
    this.scene.tweens.add({ targets: this.details, alpha: 1, duration: 300 });
  }

  private finishReveal() {
    this.clue = this.celebrating?.clue ? this.celebrating : null;
    this.celebrating = null;
    this.thanking = false;
    this.meeting = newAcquaintance(this.state);
    this.refresh(this.state);
    if (isShelfFull(this.state)) this.options.onShelfFull();
  }

  private currentDrawing() {
    const { before, after } = currentQuest(this.state);
    return isProjectDone(this.state) ? after : before;
  }

  /** Stays until the player answers. */
  private addThanks(quest: Quest) {
    const { asker, doneText, thanks = doneText, energy } = quest;
    this.addSpeech({
      asker,
      portrait: findPortrait(this.scene, quest, "-thanks"),
      heading: "Thank you!",
      words: thanks,
      gift: energy ? `+${energy} energy` : undefined,
      answer: "You're welcome!",
      onAnswer: () => this.finishReveal(),
    });
  }

  /** Someone new says hello before asking for help. */
  private addMeeting(quest: Quest) {
    const { asker } = quest;
    this.addSpeech({
      asker,
      portrait: findPortrait(this.scene, quest),
      heading: "Hello!",
      words: characters[asker]?.greeting ?? "",
      answer: "Nice to meet you!",
      onAnswer: () => {
        this.meeting = null;
        this.refresh(this.state);
      },
    });
  }

  /** A note about the mystery, which can be read again later. */
  private addClue({ clue = "", cluePicture = "" }: Quest) {
    const { x, y, width, height } = THANKS;
    const paper = this.scene.add.graphics();
    paper.fillStyle(0xf6e6bd).fillRoundedRect(x, y, width, height, 20);
    paper.lineStyle(3, GOLD).strokeRoundedRect(x, y, width, height, 20);
    this.details.add(paper);
    // The words share the card with the drawing, if there is one.
    const drawn = this.scene.textures.exists(cluePicture);
    if (drawn) {
      const picture = this.scene.add.image(x + 178, y + height / 2, cluePicture);
      this.details.add(picture.setDisplaySize(316, 316));
    }
    const middle = drawn ? x + 502 : 360;
    const room = drawn ? 300 : width - 110;
    const size = drawn ? 34 : 38;
    const heading = this.text(middle, y + 84, "You found a clue!", size, "#4b2a5c");
    const words = this.text(middle, y + 232, clue, drawn ? 29 : 32, "#3b2145")
      .setAlign("center")
      .setFontStyle("italic")
      .setLineSpacing(8)
      .setWordWrapWidth(room);
    const keep = {
      x: 360,
      y: BUTTONS_Y,
      width: 310,
      height: 76,
      fontSize: 28,
      label: "Keep it",
      onPress: () => {
        this.clue = null;
        this.refresh(this.state);
      },
    };
    this.details.add([
      heading,
      words,
      ...createButton(this.scene, keep).parts,
    ]);
  }

  /** A portrait with a speech bubble, in place of the list. */
  private addSpeech(speech: Speech) {
    const { x, y, width, height } = THANKS;
    const corners = { tl: 20, tr: 20, bl: 6, br: 6 };
    const paper = this.scene.add.graphics();
    paper.fillStyle(0x2c655c).fillRoundedRect(x, y, width, height, corners);
    const face = this.scene.add.image(x + 168, y + height, speech.portrait);
    face.setOrigin(0.5, 1);
    face.setScale(Math.min(300 / face.width, (height - 24) / face.height));
    const border = this.scene.add.graphics();
    border.lineStyle(3, GOLD).strokeRoundedRect(x, y, width, height, corners);

    const middle = BUBBLE.x + BUBBLE.width / 2;
    const tail = BUBBLE.y + 104;
    border.fillStyle(0xfffaef);
    border.fillRoundedRect(
      BUBBLE.x,
      BUBBLE.y,
      BUBBLE.width,
      BUBBLE.height,
      24,
    );
    border.fillTriangle(
      BUBBLE.x + 2,
      tail - 16,
      BUBBLE.x + 2,
      tail + 16,
      BUBBLE.x - 24,
      tail + 8,
    );
    const heading = this.text(
      middle,
      BUBBLE.y + 44,
      speech.heading,
      34,
      "#8c3447",
    );
    const words = this.text(middle, BUBBLE.y + 122, speech.words, 28, "#083c39")
      .setAlign("center")
      .setWordWrapWidth(BUBBLE.width - 36);
    this.details.add([paper, face, border, heading, words]);
    if (speech.gift) {
      this.details.add(
        this.text(middle, BUBBLE.y + 200, speech.gift, 26, "#4b2a5c"),
      );
    }
    const character = characters[speech.asker];
    if (character) {
      const name = this.text(NAME.x, NAME.y, character.name, 27, "#ffe08a");
      const role = this.text(NAME.x, NAME.y, character.role, 22);
      for (const line of [name, role]) {
        line.setAlign("center").setWordWrapWidth(NAME.width);
      }
      name.y -= role.height / 2 + 3;
      role.y += name.height / 2 + 3;
      this.details.add([name, role]);
    }
    const answer = {
      x: 360,
      y: BUTTONS_Y,
      width: 310,
      height: 76,
      fontSize: 28,
      label: speech.answer,
      onPress: speech.onAnswer,
    };
    this.details.add(createButton(this.scene, answer).parts);
  }

  /** The stages of this project, with a tick for each finished one. */
  private addList() {
    const quests = projects[this.state.project];
    const { x, y, width, maxHeight, padding } = LIST;
    const room = (maxHeight - padding * 2) / quests.length;
    const row = Math.min(LIST_ROW, room);
    const height = quests.length * row + padding * 2;
    const paper = this.scene.add.graphics();
    paper.fillStyle(0xfffaef).fillRoundedRect(x, y, width, height, 18);
    paper.lineStyle(3, GOLD).strokeRoundedRect(x, y, width, height, 18);
    this.details.add(paper);
    quests.forEach((quest, index) => {
      const middle = y + padding + (index + 0.5) * row;
      const done = this.state.completedQuests.includes(quest.id);
      const current = !done && quest === currentQuest(this.state);
      paper.lineStyle(3, done ? 0x2f6b3a : 0xb9a77c);
      paper.strokeCircle(x + 38, middle, 14);
      if (done) {
        paper.lineStyle(5, 0x2f6b3a).beginPath();
        paper.moveTo(x + 31, middle).lineTo(x + 37, middle + 7);
        paper.lineTo(x + 49, middle - 10).strokePath();
      }
      const title = this.text(x + 68, middle, quest.title, 26, "#083c39");
      title.setOrigin(0, 0.5).setAlpha(done || current ? 1 : 0.55);
      this.details.add(title);
      if (current) this.addProgress(paper, quest, middle);
    });
  }

  private addProgress(
    paper: Phaser.GameObjects.Graphics,
    quest: Quest,
    middle: number,
  ) {
    const total = quest.tasks.length;
    const finished = total - currentTasks(this.state).length;
    const bar = { x: 470, y: middle - 12, width: 150, height: 24 };
    paper.fillStyle(0xe4d9bd);
    paper.fillRoundedRect(bar.x, bar.y, bar.width, bar.height, 12);
    if (finished > 0) {
      const filled = (bar.width * finished) / total;
      paper.fillStyle(0x8c3447);
      paper.fillRoundedRect(bar.x, bar.y, filled, bar.height, 12);
    }
    const label = this.text(658, middle, `${finished}/${total}`, 24, "#083c39");
    this.details.add(label);
  }

  private addButtons(done: boolean) {
    const { onShelfFull, onLeaveRoom, onShowClues } = this.options;
    const buttons = [
      {
        label: "Back to the board",
        colour: 0x4b2a5c,
        onPress: () => this.close(),
      },
    ];
    if (cluesFound(this.state).length > 0) {
      buttons.unshift({
        label: "Clues",
        colour: 0x7a4a1c,
        onPress: onShowClues,
      });
    }
    if (done) {
      const next = isShelfFull(this.state)
        ? { label: "Reading challenge", onPress: onShelfFull }
        : { label: "What is next?", onPress: onLeaveRoom };
      buttons.push({ ...next, colour: 0x8c3447 });
    }
    const crowded = buttons.length > 2;
    const step = crowded ? 226 : 338;
    buttons.forEach((options, index) => {
      const button = createButton(this.scene, {
        x: 360 + (index - (buttons.length - 1) / 2) * step,
        y: BUTTONS_Y,
        width: crowded ? 212 : 310,
        height: 76,
        fontSize: crowded ? 23 : 28,
        ...options,
      });
      this.details.add(button.parts);
    });
  }

  private swapDrawing(key: string, duration = 350) {
    const old = this.drawing;
    this.scene.tweens.killTweensOf(old);
    old.setAngle(0);
    this.drawing = this.createDrawing(key);
    this.screen.addAt(this.drawing, this.screen.getIndex(old) + 1);
    this.showSeed(duration);
    if (this.screen.visible) this.bringToLife(duration);
    if (duration === 0) {
      old.destroy();
      return;
    }
    this.drawing.setAlpha(0);
    this.scene.tweens.add({ targets: this.drawing, alpha: 1, duration });
    // The old one fades too, as a new project can have a different outline.
    this.scene.tweens.add({
      targets: old,
      alpha: 0,
      delay: 200,
      duration: 250,
      onComplete: () => old.destroy(),
    });
  }

  /** Adds what moves in this drawing, in place of what moved in the old one. */
  private bringToLife(duration: number) {
    const old = this.life;
    this.life = RoomLife.create(this.scene, this.drawing);
    if (this.life) {
      const { view } = this.life;
      this.screen.addAt(view, this.screen.getIndex(this.drawing) + 1);
      if (duration > 0) {
        view.setAlpha(0);
        this.scene.tweens.add({ targets: view, alpha: 1, duration });
      }
    }
    if (duration > 0) this.scene.time.delayedCall(duration, () => old?.destroy());
    else old?.destroy();
  }

  /** This drawing, or the last one before it that has been drawn. */
  private newestDrawing(key: string) {
    const quests = Object.values(projects).find((list) =>
      list.some(({ before, after }) => before === key || after === key),
    );
    if (!quests) return createEmptyRoom(this.scene);
    const keys = [quests[0].before, ...quests.map(({ after }) => after)];
    const drawn = keys
      .slice(0, keys.indexOf(key) + 1)
      .filter((name) => this.scene.textures.exists(name));
    return drawn[drawn.length - 1] ?? createEmptyRoom(this.scene);
  }

  private createDrawing(key: string) {
    const { x, y, width, height } = DRAWING;
    const drawing = this.scene.add.image(x, y, this.newestDrawing(key));
    return drawing.setScale(
      Math.min(width / drawing.width, height / drawing.height),
    );
  }

  /** A glowing Story Seed on top of the garden that has one. */
  private showSeed(duration: number) {
    this.seed?.destroy();
    this.seed = null;
    const { texture, x, y, displayWidth, displayHeight } = this.drawing;
    if (texture.key !== SEED.drawing) return;
    this.createGlowTexture();
    const { scene } = this;
    const glow = scene.add.image(0, -18, GLOW);
    const plant = scene.add.image(0, 0, "story-seed").setOrigin(0.41, 0.95);
    plant.setScale(SEED.height / plant.height);
    const sparks = scene.add.particles(0, -22, SPARK, {
      x: { min: -26, max: 26 },
      speedY: { min: -34, max: -14 },
      scale: { start: 0.32, end: 0 },
      tint: [0xffe9a8, 0xe3b5ff],
      lifespan: 1700,
      frequency: 280,
    });
    this.seed = scene.add.container(
      x + (SEED.x - 0.5) * displayWidth,
      y + (SEED.y - 0.5) * displayHeight,
      [glow, plant, sparks],
    );
    this.screen.addAt(this.seed, this.screen.getIndex(this.drawing) + 1);
    scene.tweens.add({
      targets: glow,
      scale: { from: 0.75, to: 1.1 },
      alpha: { from: 0.65, to: 1 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    if (duration === 0) return;
    this.seed.setAlpha(0);
    scene.tweens.add({ targets: this.seed, alpha: 1, delay: 200, duration });
  }

  /** A soft purple light. */
  private createGlowTexture() {
    if (this.scene.textures.exists(GLOW)) return;
    const size = 128;
    const canvas = this.scene.textures.createCanvas(GLOW, size, size);
    if (!canvas) return;
    const half = size / 2;
    const light = canvas.context.createRadialGradient(
      half,
      half,
      0,
      half,
      half,
      half,
    );
    light.addColorStop(0, "rgba(240, 200, 255, 0.95)");
    light.addColorStop(0.4, "rgba(190, 90, 255, 0.55)");
    light.addColorStop(1, "rgba(150, 60, 230, 0)");
    canvas.context.fillStyle = light;
    canvas.context.fillRect(0, 0, size, size);
    canvas.refresh();
  }

  private createSparkTexture() {
    if (this.scene.textures.exists(SPARK)) return;
    const dot = this.scene.make.graphics({}, false);
    dot.fillStyle(0xffffff).fillCircle(8, 8, 8);
    dot.generateTexture(SPARK, 16, 16).destroy();
  }

  private sparkle() {
    const sparks = this.scene.add.particles(DRAWING.x, DRAWING.y, SPARK, {
      tint: 0xffe9a8,
      speed: { min: 120, max: 380 },
      scale: { start: 0.9, end: 0 },
      lifespan: 900,
      gravityY: 160,
      emitting: false,
    });
    sparks.setDepth(DEPTH + 1).explode(45);
    this.scene.time.delayedCall(1200, () => sparks.destroy());
  }

  private text(
    x: number,
    y: number,
    value: string,
    fontSize: number,
    color = "#fffaef",
  ) {
    return this.scene.add
      .text(x, y, value, { fontFamily: FONT, fontSize, color })
      .setOrigin(0.5);
  }
}
