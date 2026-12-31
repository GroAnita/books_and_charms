import * as Phaser from "phaser";
import { characters, firstMeeting, type Line } from "../data/characters";
import { projects, writeEnding, type Quest } from "../data/quests";
import { PICTURE } from "../data/livingRooms";
import { roomNames } from "../data/roomNames";
import type { Artwork } from "../services/artwork";
import {
  DOOR,
  currentRoomPicture,
  pictureBefore,
  picturesUpTo,
  revealPictures,
  roomPictures,
  spreadsFrom,
} from "../systems/pictureSystem";
import {
  cluesFound,
  currentQuest,
  currentTasks,
  isMeetingDue,
  isProjectDone,
  isShelfFull,
  newAcquaintance,
  pagesFound,
} from "../systems/questSystem";
import {
  isEggWaiting,
  isWelcomeDue,
  zodiacPictures,
} from "../systems/zodiacSystem";
import type { GameState } from "../types/GameState";
import { FONT, GOLD, createButton } from "./buttons";
import { RoomLife } from "./RoomLife";
import { createEmptyRoom, createPortrait } from "./drawings";
import { SPARK, createSparkTexture, createStorySeed } from "./storySeed";
import { createCover } from "./screen";

const FRAME = { x: 24, y: 156, width: 672, height: 500 };
const DRAWING = { x: 360, y: 406, width: 640, height: 470 };
const LIST = { x: 24, y: 680, width: 672, maxHeight: 420, padding: 14 };
const LIST_ROW = 58;
/** Where the asker says thank you, in place of the list. */
const THANKS = { x: 24, y: 680, width: 672, height: 410 };
const BUBBLE = { x: 356, y: 716, width: 316, height: 236 };
const BUTTONS_Y = 1160;
/** Who is speaking, below the bubble. */
const NAME = { x: 514, y: 1012, width: 300 };
/** Above the board and any piece on it. */
const DEPTH = 1000;
/** How long the player sees the old drawing before it changes, in ms. */
const REVEAL_DELAY = 500;
/** How long the new drawing is shown before the thank-you, in ms. */
const THANKS_DELAY = 700;
/** How long the light from the open book takes to come, and to go, in ms. */
const LIGHT = { in: 900, out: 2200 };
/**
 * The book with a door in it: where the doorway is on the screen and in the
 * drawing, from 0 to 1, and how long each part takes, in ms.
 */
const BOOK = {
  x: 345,
  y: 560,
  originX: 0.475,
  originY: 0.39,
  size: 620,
  night: 900,
  appear: 1600,
  rest: 1500,
  enter: 2600,
};
/** How long the colour takes to run out over the paper, in ms. */
const SPREAD = 3000;
/** How long it takes to clear a room, halfway through its first stage, in ms. */
const CLEARING = 2400;
const SPREADING = "spreading-colour";

/** What one of the characters says on the room screen. */
interface Speech {
  quest: Quest;
  mood: "" | "-thanks";
  heading?: string;
  words: string;
  /** Nobody has said who they are yet. */
  isStranger?: boolean;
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
  /** Called when the player wants to read the pages about them again. */
  onShowPages: () => void;
  /** Called when the first meeting with the last shopkeeper is over. */
  onMet: () => void;
  /** Called when Selene has said hello, and asks for a sign. */
  onWelcomed: () => void;
  /** Called when the first egg in the sanctuary is ready to hatch. */
  onEggWaiting: () => void;
  /** Called when the player wants to see the signs and the star tales. */
  onShowSigns: () => void;
  /** Called when the last page is read, and it is time to go home. */
  onStoryEnd: () => void;
}

/** A screen of its own for what the player is restoring. */
export class RoomView {
  private scene: Phaser.Scene;
  private options: Options;
  private artwork: Artwork;
  private state: GameState;
  private screen: Phaser.GameObjects.Container;
  private drawing: Phaser.GameObjects.Image;
  private seed: Phaser.GameObjects.Container | null = null;
  /** The name of the room. */
  private title: Phaser.GameObjects.Text;
  private heading: Phaser.GameObjects.Text;
  private details: Phaser.GameObjects.Container;
  /** The stage whose new drawing is being shown. */
  private celebrating: Quest | null = null;
  /** True while the asker is saying thank you for that stage. */
  private thanking = false;
  /** The stage whose clue or page was just found. */
  private found: Quest | null = null;
  /** The stage whose asker is introducing themselves. */
  private meeting: Quest | null = null;
  /** How much of it they have said. */
  private said = 0;
  /** The stage that is half done, while the asker gives a present. */
  private present: Quest | null = null;
  /** What the last shopkeeper is saying at the first meeting. */
  private line: number | null = null;
  /** Everything that moves in the drawing. Only there while the room is open. */
  private life: RoomLife | null = null;

  constructor(
    scene: Phaser.Scene,
    state: GameState,
    artwork: Artwork,
    options: Options,
  ) {
    this.scene = scene;
    this.artwork = artwork;
    this.state = state;
    this.options = options;
    // Covers the board, so nothing behind the room can be pressed.
    const back = createCover(scene, 0x083c39);
    this.title = this.text(360, 54, roomNames[state.project], 42);
    this.heading = this.text(360, 116, "", 32).setColor("#ffe08a");
    const frame = scene.add.graphics();
    const { x, y, width, height } = FRAME;
    frame.lineStyle(2, GOLD).strokeRoundedRect(x, y, width, height, 20);
    this.drawing = this.createDrawing(currentRoomPicture(state));
    this.details = scene.add.container(0, 0);
    this.screen = scene.add
      .container(0, 0, [
        back,
        this.title,
        this.heading,
        frame,
        this.drawing,
        this.details,
      ])
      .setDepth(DEPTH)
      .setVisible(false);
    createSparkTexture(scene);
    this.showSeed(0);
  }

  open() {
    this.screen.setVisible(true);
    if (!this.life) this.bringToLife(0);
    this.refresh(this.state);
  }

  close() {
    this.screen.setVisible(false);
    this.life?.destroy();
    this.life = null;
  }

  refresh(state: GameState) {
    const isNew = state.zodiac !== this.state.zodiac;
    this.state = state;
    if (!this.screen.visible) return;
    if (isNew && this.life && !this.celebrating) this.bringToLife(900);
    const quest = currentQuest(state);
    const done = isProjectDone(state);
    this.title.setText(roomNames[state.project]);
    this.heading.setText(
      this.celebrating?.title ?? (done ? quest.doneText : quest.title),
    );
    this.details.removeAll(true);
    if (this.celebrating && this.thanking) {
      this.addThanks(this.celebrating);
      return;
    }
    if (this.found) {
      this.addFound(this.found);
      return;
    }
    if (this.line !== null) {
      this.addFirstMeeting(this.line);
      return;
    }
    if (this.present) {
      this.addPresent(this.present);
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
    this.swapDrawing(pictureBefore(quest), 0);
    this.open();
    const pictures = revealPictures(quest);
    if (this.artwork.isSettled(pictures)) this.shake(quest);
    else void this.artwork.ready(pictures).then(() => this.shake(quest));
  }

  /** Shakes the old drawing until it turns into the new one. */
  private shake(quest: Quest) {
    this.scene.tweens.add({
      targets: this.life ? [this.drawing, this.life.view] : this.drawing,
      angle: { from: -1.2, to: 1.2 },
      delay: REVEAL_DELAY,
      duration: 70,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        const from = spreadsFrom(quest.after);
        const spreads =
          from && !isStill() && this.scene.textures.exists(quest.after);
        if (spreads) this.spreadColour(quest.after, from);
        else this.swapDrawing(quest.after);
        this.sparkle();
        const wait = THANKS_DELAY + (spreads ? SPREAD : 0);
        this.scene.time.delayedCall(wait, () => this.sayThanks());
      },
    });
  }

  /** Halfway through a stage the asker has a small present. */
  givePresent(quest: Quest) {
    this.present = quest;
    this.open();
    const picture = quest.halfway?.picture;
    if (!picture) return;
    void this.artwork.ready(roomPictures(picture)).then(() => {
      this.swapDrawing(picture, CLEARING);
      this.sparkle();
    });
  }

  /** Swaps the finished drawing for the next thing to restore. */
  startProject(state: GameState) {
    this.state = state;
    this.swapDrawing(currentRoomPicture(state));
    this.refresh(state);
  }

  /**
   * An open book fills the screen with light, and the last shopkeeper looks
   * up from a page, or Selene opens the door behind it. Each happens once.
   */
  meetSomeoneNew() {
    if (this.line !== null || this.meeting) return;
    if (!isMeetingDue(this.state) && !isWelcomeDue(this.state)) return;
    // Opens first, so nobody is seen before the light has come.
    if (!this.screen.visible) this.open();
    if (isMeetingDue(this.state)) this.line = 0;
    else this.meet(currentQuest(this.state));
    if (this.meeting) {
      void this.openBook();
      return;
    }
    if (isStill()) {
      this.refresh(this.state);
      return;
    }
    this.fillWithLight(() => this.refresh(this.state));
  }

  /**
   * The room goes dark, a book of star stories opens, and the player goes in
   * through the small door in its pages. A tap goes in at once.
   */
  private async openBook() {
    const { scene } = this;
    const still = isStill();
    // Also keeps the buttons behind it from being pressed.
    const night = createCover(scene, 0x1a1238).setDepth(DEPTH + 1);
    const enter = () => {
      this.refresh(this.state);
      night.destroy();
    };
    if (!still) {
      night.setAlpha(0);
      scene.tweens.add({ targets: night, alpha: 1, duration: BOOK.night });
    }
    await this.artwork.ready([DOOR]);
    if (!scene.textures.exists(DOOR)) {
      if (still) enter();
      else this.fillWithLight(enter);
      return;
    }
    const book = scene.add
      .image(BOOK.x, BOOK.y, DOOR)
      .setOrigin(BOOK.originX, BOOK.originY)
      .setDepth(DEPTH + 1);
    const scale = BOOK.size / book.width;
    book.setScale(scale);
    if (still) {
      const close = () => {
        waiting.remove();
        book.destroy();
        enter();
      };
      const waiting = scene.time.delayedCall(BOOK.appear + BOOK.rest, close);
      night.once("pointerup", close);
      return;
    }
    book.setAlpha(0).setY(BOOK.y + 30);
    let isEntering = false;
    const goIn = () => {
      if (isEntering) return;
      isEntering = true;
      waiting.remove();
      scene.tweens.killTweensOf(book);
      scene.tweens.add({
        targets: book,
        alpha: 1,
        scale: scale * 3.2,
        duration: BOOK.enter,
        ease: "Sine.easeIn",
      });
      this.fillWithLight(() => {
        scene.tweens.killTweensOf(book);
        book.destroy();
        enter();
      }, BOOK.enter - LIGHT.in);
    };
    scene.tweens.add({
      targets: book,
      alpha: 1,
      y: BOOK.y,
      delay: BOOK.night / 2,
      duration: BOOK.appear,
      ease: "Sine.easeOut",
    });
    const wait = BOOK.night / 2 + BOOK.appear + BOOK.rest;
    const waiting = scene.time.delayedCall(wait, goIn);
    night.once("pointerup", goIn);
  }

  /** Light fills the screen and fades again. Nothing can be pressed meanwhile. */
  private fillWithLight(onFull: () => void, delay = 0) {
    const light = createCover(this.scene, 0xfff3d6)
      .setDepth(DEPTH + 2)
      .setAlpha(0);
    this.scene.tweens.chain({
      targets: light,
      tweens: [
        {
          alpha: 1,
          delay,
          duration: LIGHT.in,
          ease: "Sine.easeIn",
          onComplete: onFull,
        },
        { alpha: 0, duration: LIGHT.out, ease: "Sine.easeInOut" },
      ],
      onComplete: () => light.destroy(),
    });
  }

  private addFirstMeeting(line: number) {
    const { says, answer } = firstMeeting[line];
    this.addSpeech({
      quest: currentQuest(this.state),
      mood: "",
      words: says,
      isStranger: line === 0,
      answer,
      onAnswer: () => {
        if (line < firstMeeting.length - 1) {
          this.line = line + 1;
          this.refresh(this.state);
        } else {
          this.line = null;
          this.options.onMet();
        }
      },
    });
  }

  private sayThanks() {
    this.thanking = true;
    this.refresh(this.state);
    this.details.setAlpha(0);
    this.scene.tweens.add({ targets: this.details, alpha: 1, duration: 300 });
  }

  private finishReveal() {
    const { clue, page, tale } = this.celebrating ?? {};
    this.found = clue || page || tale ? this.celebrating : null;
    this.celebrating = null;
    this.thanking = false;
    this.meet(newAcquaintance(this.state));
    this.refresh(this.state);
    if (isShelfFull(this.state)) this.options.onShelfFull();
  }

  /** Stays until the player answers. */
  private addThanks(quest: Quest) {
    const { doneText, thanks = doneText, energy } = quest;
    this.addSpeech({
      quest,
      mood: "-thanks",
      heading: "Thank you!",
      words: thanks,
      gift: energy ? `+${energy} energy` : undefined,
      answer: "You're welcome!",
      onAnswer: () => this.finishReveal(),
    });
  }

  private meet(quest: Quest | null) {
    this.meeting = quest;
    this.said = 0;
  }

  /** Someone new says hello before asking for help. */
  private addMeeting(quest: Quest) {
    const { greeting = "", welcome } = characters[quest.asker] ?? {};
    const lines: Line[] = welcome ?? [
      { says: greeting, answer: "Nice to meet you!" },
    ];
    const { says, answer } = lines[this.said];
    this.addSpeech({
      quest,
      mood: "",
      heading: welcome ? undefined : "Hello!",
      words: says,
      isStranger: this.said < lines.length - 2,
      answer,
      onAnswer: () => {
        this.said += 1;
        if (this.said === lines.length) {
          this.meet(null);
          if (isWelcomeDue(this.state)) this.options.onWelcomed();
        }
        this.refresh(this.state);
      },
    });
  }

  private addPresent(quest: Quest) {
    const { says = "", energy = 0 } = quest.halfway ?? {};
    this.addSpeech({
      quest,
      mood: "-thanks",
      heading: "Halfway there!",
      words: says,
      gift: `+${energy} energy`,
      answer: "Thank you!",
      onAnswer: () => {
        this.present = null;
        this.close();
      },
    });
  }

  /** A clue or a page of the player's story, which can be read again later. */
  private addFound(quest: Quest) {
    const { page, tale, clue = "", cluePicture = "" } = quest;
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
    let title = page ? "A new page" : "You found a clue!";
    if (tale) title = "A star tale";
    const heading = this.text(middle, y + 84, title, size, "#4b2a5c");
    const words = this.text(middle, y + 232, page ?? tale ?? clue, drawn ? 29 : 32, "#3b2145")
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
        this.found = null;
        this.refresh(this.state);
        if (quest === writeEnding) this.options.onStoryEnd();
        if (isEggWaiting(this.state)) this.options.onEggWaiting();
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
    const { quest, mood } = speech;
    const face = createPortrait(this.scene, this.artwork, quest, mood, (image) =>
      image.setScale(Math.min(300 / image.width, (height - 24) / image.height)),
    );
    face.setPosition(x + 168, y + height);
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
    const wordsY = BUBBLE.y + (speech.heading ? 122 : BUBBLE.height / 2);
    const words = this.text(middle, wordsY, speech.words, 28, "#083c39")
      .setAlign("center")
      .setWordWrapWidth(BUBBLE.width - 36);
    this.details.add([paper, face, border, words]);
    if (speech.heading) {
      // Four lines have to stay clear of the heading and the gift.
      if (words.height > 110) words.setFontSize(24);
      const { heading } = speech;
      this.details.add(
        this.text(middle, BUBBLE.y + 44, heading, 34, "#8c3447"),
      );
    }
    if (speech.gift) {
      this.details.add(
        this.text(middle, BUBBLE.y + 200, speech.gift, 26, "#4b2a5c"),
      );
    }
    const character = characters[quest.asker];
    if (character && !speech.isStranger) {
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
    const { onShelfFull, onLeaveRoom, onShowClues, onShowPages } = this.options;
    const buttons = [
      {
        label: "Back to the board",
        colour: 0x4b2a5c,
        onPress: () => this.close(),
      },
    ];
    if (this.state.project === "zodiac") {
      buttons.unshift({
        label: "The signs",
        colour: 0x7a4a1c,
        onPress: this.options.onShowSigns,
      });
    } else if (this.state.project === "story" && pagesFound(this.state).length > 0) {
      buttons.unshift({
        label: "Pages",
        colour: 0x7a4a1c,
        onPress: onShowPages,
      });
    } else if (cluesFound(this.state).length > 0) {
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

  /**
   * Lets the colour of the new drawing run out from one place, like ink in
   * wet paper, until it covers the old one.
   */
  private spreadColour(key: string, from: [number, number]) {
    const old = this.drawing;
    old.setAngle(0);
    this.drawing = this.createDrawing(key).setAlpha(0);
    const { displayWidth: width, displayHeight: height } = old;
    const paper = this.scene.textures.createCanvas(SPREADING, width, height);
    const picture = this.scene.textures.get(key).getSourceImage();
    const stain = this.scene.add.image(old.x, old.y, SPREADING);
    const place = this.screen.getIndex(old) + 1;
    this.screen.addAt(this.drawing, place).addAt(stain, place);
    this.bringToLife(SPREAD);
    const x = (from[0] / PICTURE.width) * width;
    const y = (from[1] / PICTURE.height) * height;
    // Uneven, so the edge looks like water and not like a circle.
    const drops = Array.from({ length: 9 }, (_, index) => ({
      angle: (index / 9) * Math.PI * 2,
      reach: Phaser.Math.FloatBetween(0.25, 0.42),
      size: Phaser.Math.FloatBetween(0.6, 0.85),
    }));
    const ink = { share: 0 };
    const draw = () => {
      if (!paper) return;
      const { context } = paper;
      context.globalCompositeOperation = "source-over";
      context.clearRect(0, 0, width, height);
      const radius = ink.share * width * 1.5;
      for (const { angle, reach, size } of drops) {
        const dropX = x + Math.cos(angle) * radius * reach;
        const dropY = y + Math.sin(angle) * radius * reach;
        const edge = Math.max(1, radius * size);
        const soft = context.createRadialGradient(
          dropX,
          dropY,
          edge * 0.72,
          dropX,
          dropY,
          edge,
        );
        soft.addColorStop(0, "rgba(0,0,0,1)");
        soft.addColorStop(1, "rgba(0,0,0,0)");
        context.fillStyle = soft;
        context.fillRect(0, 0, width, height);
      }
      context.globalCompositeOperation = "source-in";
      context.drawImage(picture as CanvasImageSource, 0, 0, width, height);
      paper.refresh();
    };
    draw();
    this.scene.tweens.add({
      targets: ink,
      share: 1,
      duration: SPREAD,
      ease: "Sine.easeIn",
      onUpdate: draw,
      onComplete: () => {
        this.drawing.setAlpha(1);
        stain.destroy();
        old.destroy();
        this.scene.textures.remove(SPREADING);
      },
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
      delay: Math.max(200, duration - 100),
      duration: 250,
      onComplete: () => old.destroy(),
    });
  }

  /** Adds what moves in this drawing, in place of what moved in the old one. */
  private bringToLife(duration: number) {
    const old = this.life;
    const { zodiac } = this.state;
    const own = zodiacPictures({ zodiac });
    this.life = RoomLife.create(this.scene, this.drawing, undefined, zodiac);
    if (this.state.project === "zodiac" && !this.artwork.isSettled(own)) {
      const { drawing } = this;
      void this.artwork.ready(own).then(() => {
        if (this.drawing === drawing && this.life) this.bringToLife(300);
      });
    }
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

  /**
   * The picture to show, or the last one before it that has been drawn. Null
   * while one of them is on its way.
   */
  private newestPicture(key: string): string | null {
    for (const name of picturesUpTo(key).reverse()) {
      if (!this.artwork.isSettled(roomPictures(name))) return null;
      if (this.scene.textures.exists(name)) return name;
    }
    return createEmptyRoom(this.scene, "This room is still being drawn");
  }

  /** Waits for everything that a picture, or the one standing in, consists of. */
  private async fetchPicture(key: string) {
    for (const name of picturesUpTo(key).reverse()) {
      await this.artwork.ready(roomPictures(name));
      if (this.scene.textures.exists(name)) return;
    }
  }

  private createDrawing(key: string) {
    const { x, y, width, height } = DRAWING;
    const picture = this.newestPicture(key);
    const drawing = this.scene.add.image(
      x,
      y,
      picture ?? createEmptyRoom(this.scene, "Lighting the lamps…"),
    );
    if (!picture) {
      void this.fetchPicture(key).then(() => {
        // Another drawing could have taken its place while it was fetched.
        if (this.drawing === drawing) this.swapDrawing(key);
      });
    }
    return drawing.setScale(
      Math.min(width / drawing.width, height / drawing.height),
    );
  }

  /** Shows the Story Seed on top of the garden that has one. */
  private showSeed(duration: number) {
    this.seed?.destroy();
    this.seed = createStorySeed(this.scene, this.drawing);
    if (!this.seed) return;
    this.screen.addAt(this.seed, this.screen.getIndex(this.drawing) + 1);
    if (duration === 0) return;
    this.seed.setAlpha(0);
    this.scene.tweens.add({
      targets: this.seed,
      alpha: 1,
      delay: 200,
      duration,
    });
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

/** True for players who ask their device for less motion. */
function isStill() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
