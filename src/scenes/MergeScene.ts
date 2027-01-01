import * as Phaser from "phaser";
import { LANTERN, type PlaceId } from "../data/courtyard";
import { getItem } from "../data/items";
import { roomNames } from "../data/roomNames";
import type { Artwork } from "../services/artwork";
import { saveGame } from "../services/saveGame";
import { countRead } from "../systems/bingoSystem";
import { refillEnergy, spendEnergy } from "../systems/energySystem";
import { isGiftReady, openGift, useEnergyItem } from "../systems/giftSystem";
import {
  canSend,
  currentLetter,
  deliverLetter,
  openLetter,
  sendLetter,
} from "../systems/letterSystem";
import { chooseProduct, produceItem } from "../systems/generatorSystem";
import {
  HOLDS,
  buildIn,
  growthOf,
  needsPart,
  pictureOf,
  takeOne,
} from "../systems/growSystem";
import { COLUMNS, ROWS, dropPiece, type Board } from "../systems/mergeSystem";
import { BINGO_BOOK, ROOM_ICON, picturesSoon } from "../systems/pictureSystem";
import {
  lockPrice,
  openLock,
  priceOf,
  sell,
  undoSale,
  type Sale,
} from "../systems/coinSystem";
import {
  isChestFull,
  store,
  tabOf,
  takeOut,
  type Tab,
} from "../systems/chestSystem";
import {
  canGive,
  giveToMons,
  newRequest,
} from "../systems/requestSystem";
import {
  bringGenerators,
  cluesFound,
  completeTask,
  isMeetingDue,
  isShelfFull,
  pagesFound,
  startNextProject,
} from "../systems/questSystem";
import { isEggWaiting, isStarReady, isWelcomeDue } from "../systems/zodiacSystem";
import type { Task } from "../data/quests";
import type { GameState } from "../types/GameState";
import { KeepsakeChest } from "../ui/KeepsakeChest";
import { Parchment } from "../ui/Parchment";
import { BingoAlbum } from "../ui/BingoAlbum";
import { ReadingBingo } from "../ui/ReadingBingo";
import { StoryGarden } from "../ui/StoryGarden";
import { showClues, showPages } from "../ui/clueNotes";
import { showGiftClosed, showGiftOpened } from "../ui/dailyGift";
import {
  showLetterSent,
  showLetterbox,
  showOldLetters,
} from "../ui/letterbox";
import { showGeneratorCard, whatIsLeft } from "../ui/generatorCard";
import { showItemGuide } from "../ui/itemGuide";
import { showNoticeboard } from "../ui/noticeboard";
import { showMagicResting } from "../ui/magicResting";
import { showPotionStall } from "../ui/potionStall";
import { showStorySoFar } from "../ui/storySoFar";
import { showEgg, showSigns } from "../ui/zodiacSigns";
import { CourtyardView } from "./CourtyardView";
import { EnergyBar } from "./EnergyBar";
import { GiftChest } from "./GiftChest";
import { InfoBar } from "./InfoBar";
import { Purse } from "./Purse";
import { StorageChest } from "./StorageChest";
import { RoomView } from "./RoomView";
import { RoomVisit } from "./RoomVisit";
import { TaskCards } from "./TaskCards";
import { FONT, GOLD, createBadge } from "./buttons";
import { createItemDrawing } from "./drawings";
import { centreCamera } from "./screen";

const CELL = 96;
const PIECE = 86;
const BOARD_X = (720 - COLUMNS * CELL) / 2;
const BOARD_Y = 316;

const ROOM_BUTTON = { x: 66, y: 1234, size: 92 };
/** The lantern in the corner, which leads out to the courtyard. */
const WAY_OUT = { x: 650, y: 44, height: 66, words: 90 };
/** The book with the bingo card, and how much of it is read. */
const BINGO = { x: 158, y: 56, size: 80, words: 96 };
/** The widest the name of the room can be, between the gift and the way out. */
const TITLE_WIDTH = 306;

const CREAM = 0xfffaef;
/** How far a press can wander, in game pixels, and still count as a tap. */
const TAP_DISTANCE = 10;
const READY_ICON = "ready-icon";
const PULSE = "pulse";
const FEW_LEFT = "few-left";
/** The small stars below a generator, which show its size. */
const SIZE_STARS = { y: 37, apart: 17, size: 9 };
/** A generator shows how many pieces are left from here. */
const FEW = 5;
/** How long a finger rests on a generator before its card opens, in ms. */
const HOLD = 450;
const TAP_SPARK = "tap-spark";
/** Where the golden stars twinkle on a generator, and how big they are. */
const SPARKLES = [
  { x: 32, y: -34, size: 17 },
  { x: -35, y: -27, size: 11 },
  { x: 34, y: 30, size: 12 },
];

type Piece = Phaser.GameObjects.Container;

export class MergeScene extends Phaser.Scene {
  private state!: GameState;
  private artwork!: Artwork;
  private roomView!: RoomView;
  private taskCards!: TaskCards;
  private courtyard!: CourtyardView;
  private roomVisit!: RoomVisit;
  private readingBingo!: ReadingBingo;
  private album!: BingoAlbum;
  private storyGarden!: StoryGarden;
  private parchment!: Parchment;
  private energyBar!: EnergyBar;
  private giftChest!: GiftChest;
  private storageChest!: StorageChest;
  private infoBar!: InfoBar;
  private purse!: Purse;
  /** The light around the piece that the bar below the board tells about. */
  private ring!: Phaser.GameObjects.Graphics;
  private chosen: { cell: number; id: string } | null = null;
  /** What was just sold, until the player does something else. */
  private sale: Sale | null = null;
  private keepsakes!: KeepsakeChest;
  /** Shows that a piece on the board is what Mons is waiting for. */
  private monsBadge!: Phaser.GameObjects.Container;
  private title!: Phaser.GameObjects.Text;
  private bingoLabel!: Phaser.GameObjects.Text;
  /** The piece drawn in each cell, kept in step with the board. */
  private pieces: (Piece | null)[] = [];
  /** True until the current press has moved far enough to be a drag. */
  private isTap = false;
  /** Opens the card of a generator, unless the finger moves or lets go. */
  private hold: Phaser.Time.TimerEvent | null = null;
  private wasHeld = false;
  /** The light around generators that need the piece being dragged. */
  private welcomes: Phaser.GameObjects.Graphics[] = [];

  constructor() {
    super("MergeScene");
  }

  init({ state, artwork }: { state: GameState; artwork: Artwork }) {
    this.state = state;
    this.artwork = artwork;
  }

  create() {
    centreCamera(this);
    this.drawTitle();
    this.energyBar = new EnergyBar(this, this.state.energy);
    this.purse = new Purse(this, this.state.coins);
    this.giftChest = new GiftChest(
      this,
      isGiftReady(this.state, Date.now()),
      () => this.openGift(),
    );
    this.parchment = new Parchment();
    this.storyGarden = new StoryGarden({
      parchment: this.parchment,
      getState: () => this.state,
      setState: (state) => this.updateState(state),
      onShowCard: () => this.readingBingo.showCard(),
    });
    this.album = new BingoAlbum({
      parchment: this.parchment,
      getState: () => this.state,
      setState: (state) => this.updateState(state),
      onShowCard: () => this.readingBingo.showCard(),
    });
    this.readingBingo = new ReadingBingo({
      parchment: this.parchment,
      storyGarden: this.storyGarden,
      album: this.album,
      getState: () => this.state,
      setState: (state) => this.updateState(state),
      onNextProject: () => {
        this.roomView.startProject(this.state);
        this.parchment.whenClosed(() => this.roomView.meetSomeoneNew());
      },
    });
    this.taskCards = new TaskCards(this, this.state, this.artwork, {
      onDone: (task, spot) => this.finishTask(task, spot),
      onOpenRoom: () => this.roomView.open(),
      onShowItem: (itemId) => this.showItem(itemId),
    });
    this.roomView = new RoomView(this, this.state, this.artwork, {
      onShelfFull: () => this.readingBingo.showChallenge(),
      onLeaveRoom: () => this.leaveRoom(),
      onShowClues: () => this.showClues(),
      onShowPages: () => this.showPages(),
      onMet: () => this.updateState({ ...this.state, metShopkeeper: true }),
      onWelcomed: () => {
        const zodiac = { ...this.state.zodiac, hasMet: true };
        this.updateState({ ...this.state, zodiac });
        this.showSigns();
      },
      onEggWaiting: () => this.showEgg(),
      onShowSigns: () => this.showSigns(),
      onStoryEnd: () => this.courtyard.comeHome(this.state),
    });
    this.courtyard = new CourtyardView(this, this.state, this.artwork, {
      onEnter: () => this.enterShop(),
      onOpenPlace: (id) => this.openPlace(id),
      onOpenSigns: () => this.showSigns(),
    });
    this.roomVisit = new RoomVisit(this, this.artwork);
    this.drawButtons();
    this.keepsakes = new KeepsakeChest({
      getState: () => this.state,
      onTakeOut: (tab, slot) => this.takeOut(tab, slot),
      getPrice: (tab) => lockPrice(this.state, tab),
      onExpand: (tab) => {
        const opened = openLock(this.state, tab);
        if (opened) this.updateState(opened);
        return opened !== null;
      },
    });
    this.drawBoard();
    // In front of the board, as the lid reaches over its edge.
    this.storageChest = new StorageChest(this, () => {
      this.choose(null);
      this.keepsakes.open();
    });
    this.ring = this.add.graphics().setVisible(false);
    this.ring.lineStyle(5, 0xffe08a).strokeRoundedRect(-46, -46, 92, 92, 14);
    this.infoBar = new InfoBar(this);
    this.choose(null);
    this.pieces = this.state.board.map((id, cell) =>
      id ? this.createPiece(id, cell) : null,
    );
    this.refreshGenerators();
    this.artwork.prepare(picturesSoon(this.state));
    this.courtyard.open(this.state);
    this.refill();
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => this.refill(),
    });
    // Phaser's own dragDistanceThreshold makes pieces trail behind a quick drag,
    // so every press starts a drag and onDragEnd decides whether it was a tap.
    this.input.on("dragstart", this.onDragStart, this);
    this.input.on("drag", this.onDrag, this);
    this.input.on("dragend", this.onDragEnd, this);
  }

  /** The player walks in from the courtyard. */
  private enterShop() {
    this.bringGenerators();
    if (isMeetingDue(this.state) || isWelcomeDue(this.state)) {
      this.roomView.meetSomeoneNew();
    }
    // The game could have been closed before the egg hatched.
    if (isEggWaiting(this.state)) {
      this.roomView.open();
      this.time.delayedCall(600, () => this.showEgg());
    }
    if (!isShelfFull(this.state)) return;
    this.roomView.open();
    this.time.delayedCall(600, () => this.readingBingo.showChallenge());
  }

  private openPlace(id: PlaceId) {
    const { parchment, state } = this;
    if (id === "chest") this.openGiftOutside();
    if (id === "noticeboard") this.showNoticeboard();
    if (id === "letterbox") this.openLetterbox();
    if (id === "stall") {
      showPotionStall({
        parchment,
        getEnergy: () => this.state.energy,
        onOpenGift: isGiftReady(state, Date.now())
          ? () => this.openGiftOutside()
          : null,
      });
    }
    if (id === "journal") {
      showStorySoFar({
        parchment,
        state,
        onVisit: (room) => this.roomVisit.open(room, this.state),
        onShowClues: () => this.showClues(),
        onShowPages: () => this.showPages(),
        onShowSigns: () => this.showSigns(),
        onShowLetters: () => showOldLetters(parchment, this.state),
        onShowAlbum: () => this.album.show(),
      });
    }
  }

  private showNoticeboard() {
    const { parchment } = this;
    showNoticeboard({
      parchment,
      state: this.state,
      onGive: () => this.giveToMons(),
      onShowItem: (itemId) => this.showItemOutside(itemId),
      onShowBingo: () => this.readingBingo.showCard(),
    });
  }

  /** The guide in the courtyard, where the way to a piece is through the door. */
  private showItemOutside(itemId: string) {
    showItemGuide(itemId, {
      parchment: this.parchment,
      state: this.state,
      onShowCell: (cell) => {
        this.courtyard.enter();
        this.time.delayedCall(700, () => this.pointOut(cell));
      },
      onShowGenerator: (id) => this.showGenerator(id),
    });
  }

  /** Opens a new letter, and makes room for the generator that came with it. */
  private openLetterbox() {
    const opened = openLetter(this.state);
    if (opened !== this.state) {
      const left = opened.board !== this.state.board;
      this.updateState(opened);
      if (left) this.tidyPieces();
    }
    this.showLetterbox();
  }

  private showLetterbox() {
    showLetterbox({
      parchment: this.parchment,
      state: this.state,
      onSend: (answer) => this.sendLetter(answer),
      onShowItem: (itemId) => this.showItemOutside(itemId),
      onShowOld: () => showOldLetters(this.parchment, this.state),
    });
  }

  private sendLetter(answer?: number) {
    const letter = currentLetter(this.state);
    const state = sendLetter(this.state, Date.now(), answer);
    if (!letter || !state) return;
    this.updateState(state);
    this.tidyPieces();
    showLetterSent(this.parchment, letter);
    this.parchment.sparkle();
  }

  private giveToMons() {
    const state = giveToMons(this.state);
    if (state) {
      this.updateState(state);
      this.tidyPieces();
    }
    this.showNoticeboard();
    if (state) this.parchment.sparkle();
  }

  private showItem(itemId: string) {
    showItemGuide(itemId, {
      parchment: this.parchment,
      state: this.state,
      onShowCell: (cell) => this.pointOut(cell),
      onShowGenerator: (id) => this.showGenerator(id),
    });
  }

  private showGenerator(id: string) {
    showGeneratorCard(id, {
      parchment: this.parchment,
      getState: () => this.state,
      onShowItem: (itemId) => this.showItem(itemId),
    });
  }

  private showClues() {
    const { parchment, state } = this;
    showClues(parchment, cluesFound(state), state.metShopkeeper);
  }

  private showPages() {
    showPages(this.parchment, pagesFound(this.state));
  }

  private showSigns() {
    showSigns(this.signOptions());
  }

  private showEgg() {
    showEgg(this.signOptions());
  }

  private signOptions() {
    return {
      parchment: this.parchment,
      getState: () => this.state,
      setState: (state: GameState) => {
        this.updateState(state);
        this.tidyPieces();
      },
      onShowItem: (itemId: string) => {
        if (this.courtyard.isOpen) {
          this.showItemOutside(itemId);
          return;
        }
        // The piece it points out is behind the room.
        this.roomView.close();
        this.showItem(itemId);
      },
      onVisit: (isParty: boolean) =>
        this.roomVisit.open("zodiac", this.state, isParty),
    };
  }

  private updateBoard(board: Board) {
    this.updateState({ ...this.state, board });
  }

  private updateState(state: GameState) {
    const { board } = this.state;
    this.state = state;
    void saveGame(state);
    this.artwork.prepare(picturesSoon(state));
    this.taskCards.refresh(state);
    this.roomView.refresh(state);
    this.fitTitle();
    this.purse.refresh(state.coins);
    if (board !== state.board) this.checkChosen();
    this.refreshGenerators();
    this.refreshBingoButton();
    this.energyBar.refresh(state.energy);
    this.courtyard.refresh(state);
    this.monsBadge.setVisible(isSomeoneWaiting(state));
  }

  /** Runs every second. The clock decides what has arrived. */
  private refill() {
    this.giftChest.refresh(isGiftReady(this.state, Date.now()));
    const energy = refillEnergy(this.state.energy, Date.now());
    if (energy.amount === this.state.energy.amount) {
      this.energyBar.refresh(energy);
      this.courtyard.refresh(this.state);
    } else {
      this.updateState({ ...this.state, energy });
    }
    const asked = newRequest(this.state, Date.now());
    if (asked) this.updateState(asked);
    const delivered = deliverLetter(this.state, Date.now());
    if (delivered) this.updateState(delivered);
    this.refreshGenerators();
    // They wait until the player is there to see them arrive.
    if (!this.courtyard.isOpen) this.bringGenerators();
  }

  /** Lets the generators for a new quest pop up on the board. */
  private bringGenerators() {
    const result = bringGenerators(this.state);
    if (!result) return;
    this.updateState(result.state);
    for (const cell of result.cells) {
      const id = result.state.board[cell];
      if (!id) continue;
      const piece = this.createPiece(id, cell);
      this.pieces[cell] = piece;
      this.burst(piece);
      this.popIn(piece);
    }
  }

  /** Tidies away the room's pieces and brings in the next broken shelf. */
  private leaveRoom() {
    const { project: left } = this.state;
    this.updateState(startNextProject(this.state));
    this.tidyPieces();
    this.roomView.startProject(this.state);
    if (left === "garden") this.storyGarden.show();
    // Eleven eggs are still dreaming, and Selene tells what they dream of.
    if (left === "zodiac") this.showSigns();
  }

  /** Shrinks away every piece that is no longer on the board. */
  private tidyPieces() {
    this.state.board.forEach((id, cell) => {
      const piece = this.pieces[cell];
      if (id || !piece) return;
      this.pieces[cell] = null;
      piece.disableInteractive();
      this.tweens.killTweensOf(piece);
      this.tweens.add({
        targets: piece,
        scale: 0,
        duration: 260,
        ease: "Quad.easeIn",
        onComplete: () => piece.destroy(),
      });
    });
  }

  /** Takes today's gift, or explains why there is none. */
  private takeGift() {
    const now = Date.now();
    const result = openGift(this.state, now);
    if (!result) {
      showGiftClosed(this.parchment, isGiftReady(this.state, now));
      return null;
    }
    this.updateState(result.state);
    this.giftChest.refresh(false);
    return result;
  }

  /** The gift from the courtyard is already on the board when they go in. */
  private openGiftOutside() {
    const result = this.takeGift();
    if (!result) return;
    const pieces = result.cells.flatMap((cell) => {
      const id = result.state.board[cell];
      if (!id) return [];
      this.pieces[cell] = this.createPiece(id, cell);
      return id;
    });
    showGiftOpened(this.parchment, pieces, () => {
      this.parchment.close();
      this.courtyard.enter();
    });
  }

  private openGift() {
    const result = this.takeGift();
    if (!result) return;
    this.burst(this.giftChest);
    result.cells.forEach((cell, index) => {
      const id = result.state.board[cell];
      if (!id) return;
      const piece = this.createPiece(id, cell);
      this.pieces[cell] = piece;
      piece.setPosition(this.giftChest.x, this.giftChest.y).setScale(0.3);
      this.tweens.add({
        targets: piece,
        ...this.cellCentre(cell),
        scale: 1,
        delay: index * 110,
        duration: 480,
        ease: "Quad.easeInOut",
      });
    });
  }

  /** Sends an energy piece up to the energy bar. */
  private useEnergy(piece: Piece, cell: number) {
    const state = useEnergyItem(this.state, cell);
    if (!state) return;
    this.pieces[cell] = null;
    this.burst(piece);
    this.updateState(state);
    this.flyTo(piece, this.energyBar.target);
  }

  /** Sends the pieces up to the card, and opens the room after the last one. */
  private finishTask(task: Task, spot: { x: number; y: number }) {
    const result = completeTask(this.state, task.id);
    if (!result) return;
    const used = result.usedCells.flatMap((cell) => this.pieces[cell] ?? []);
    for (const cell of result.usedCells) this.pieces[cell] = null;
    this.updateState(result.state);
    used.forEach((piece, index) => this.flyTo(piece, spot, index * 90));
    this.burst(spot);

    const { finished, halfway } = result;
    if (halfway) {
      this.time.delayedCall(700, () => this.roomView.givePresent(halfway));
    }
    if (!finished) return;
    this.tidyPieces();
    this.roomView.reveal(finished);
  }

  private flyTo(piece: Piece, spot: { x: number; y: number }, delay = 0) {
    piece.disableInteractive();
    this.tweens.killTweensOf(piece);
    this.children.bringToTop(piece);
    this.tweens.add({
      targets: piece,
      x: spot.x,
      y: spot.y,
      scale: 0.3,
      delay,
      duration: 380,
      ease: "Quad.easeIn",
      onComplete: () => piece.destroy(),
    });
  }

  private onDragStart(_pointer: Phaser.Input.Pointer, piece: Piece) {
    this.isTap = true;
    this.wasHeld = false;
    const id = this.state.board[this.pieces.indexOf(piece)];
    if (id && getItem(id).produces) {
      this.hold = this.time.delayedCall(HOLD, () => {
        this.wasHeld = true;
        this.showGenerator(id);
      });
    }
    this.tweens.killTweensOf(piece);
    this.children.bringToTop(piece);
    piece.setScale(1.12).setAngle(0);
  }

  private onDrag(
    pointer: Phaser.Input.Pointer,
    piece: Piece,
    x: number,
    y: number,
  ) {
    // Its card is open, so the piece stays where it is.
    if (this.wasHeld) return;
    if (this.isTap && pointer.getDistance() > TAP_DISTANCE) {
      this.isTap = false;
      this.hold?.remove();
      const id = this.state.board[this.pieces.indexOf(piece)];
      this.ring.setVisible(false);
      this.storageChest.invite(!!id && !isChestFull(this.state, tabOf(id)));
      this.welcome(id);
    }
    piece.setPosition(x, y);
  }

  private onDragEnd(_pointer: Phaser.Input.Pointer, piece: Piece) {
    piece.setScale(1);
    this.storageChest.invite(false);
    this.hold?.remove();
    this.ring.setVisible(this.chosen !== null);
    this.tweens.killTweensOf(this.welcomes);
    this.welcomes.forEach((light) => light.destroy());
    this.welcomes = [];
    const from = this.pieces.indexOf(piece);
    if (this.isTap) {
      const { x, y } = this.cellCentre(from);
      piece.setPosition(x, y);
      if (!this.wasHeld) this.onTap(piece, from);
      return;
    }

    if (this.storageChest.contains(piece.x, piece.y)) {
      this.store(piece, from);
      return;
    }

    const to = this.cellAt(piece.x, piece.y);
    if (this.buildIn(piece, from, to)) return;
    const result = dropPiece(this.state.board, from, to);

    if (result.kind === "rejected") {
      this.slideToCell(piece, from);
      return;
    }

    this.updateBoard(result.board);
    this.pieces[from] = null;

    if (result.kind === "moved") {
      this.pieces[to] = piece;
      this.slideToCell(piece, to);
      this.choose(to);
      return;
    }

    for (const used of [piece, this.pieces[to]]) {
      if (!used) continue;
      this.tweens.killTweensOf(used);
      used.destroy();
    }
    const upgraded = this.createPiece(result.itemId, to);
    this.pieces[to] = upgraded;
    this.popIn(upgraded);
    this.choose(to);
  }

  /** Puts a light around the generators that need this piece to grow. */
  private welcome(itemId: string | null) {
    this.state.board.forEach((id, cell) => {
      const generator = this.pieces[cell];
      if (!generator || !needsPart(this.state, id, itemId)) return;
      const light = this.add.graphics();
      light.fillStyle(0xffd257, 0.3).fillRoundedRect(-46, -46, 92, 92, 16);
      light.lineStyle(5, 0xffd257).strokeRoundedRect(-46, -46, 92, 92, 16);
      generator.addAt(light, 0);
      this.welcomes.push(light);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      this.tweens.add({
        targets: light,
        alpha: 0.45,
        duration: 600,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    });
  }

  /** Builds a piece into the generator it was dropped on, if that needs it. */
  private buildIn(part: Piece, from: number, to: number): boolean {
    const result = buildIn(this.state, from, to, Date.now());
    const generator = this.pieces[to];
    const id = this.state.board[to];
    if (!result || !generator || !id) return false;
    this.pieces[from] = null;
    this.updateState(result.state);
    part.disableInteractive();
    this.tweens.killTweensOf(part);
    this.tweens.add({
      targets: part,
      ...this.cellCentre(to),
      scale: 0.2,
      duration: 220,
      ease: "Quad.easeIn",
      onComplete: () => part.destroy(),
    });
    this.burst(generator);
    this.tweens.killTweensOf(generator);
    if (!result.hasGrown) {
      generator.setPosition(this.cellCentre(to).x, this.cellCentre(to).y);
      this.tweens.add({
        targets: generator,
        scale: { from: 1, to: 1.14 },
        duration: 160,
        yoyo: true,
      });
      return true;
    }
    generator.destroy();
    const grown = this.createPiece(id, to);
    this.pieces[to] = grown;
    grown.setScale(0.55);
    this.tweens.add({
      targets: grown,
      scale: 1,
      duration: 900,
      ease: "Back.easeOut",
    });
    this.time.delayedCall(260, () => this.burst(this.cellCentre(to)));
    this.sayAbove(to, `Holds ${HOLDS[growthOf(this.state, id, Date.now()).size]} now!`);
    return true;
  }

  /** A few words that rise from a cell, and fade. */
  private sayAbove(cell: number, words: string) {
    const { x, y } = this.cellCentre(cell);
    const text = this.add
      .text(x, y - 66, words, {
        fontFamily: FONT,
        fontSize: 32,
        color: "#ffe08a",
        stroke: "#083c39",
        strokeThickness: 10,
      })
      .setOrigin(0.5);
    // Stays inside the screen, also above the first and last columns.
    text.setX(Phaser.Math.Clamp(x, text.width / 2 + 12, 708 - text.width / 2));
    this.tweens.add({
      targets: text,
      y: y - 120,
      duration: 2200,
      ease: "Sine.easeOut",
    });
    this.tweens.add({
      targets: text,
      alpha: 0,
      delay: 1500,
      duration: 700,
      onComplete: () => text.destroy(),
    });
  }

  /** Keeps a piece or a generator in the chest, if there is room for it. */
  private store(piece: Piece, from: number) {
    const id = this.state.board[from];
    const state = store(this.state, from, Date.now());
    if (!id || !state) {
      this.slideToCell(piece, from);
      this.storageChest.wobble();
      return;
    }
    this.pieces[from] = null;
    this.updateState(state);
    this.keepsakes.turnTo(tabOf(id));
    this.flyTo(piece, this.storageChest);
  }

  /** Puts a piece from the chest back on the board, unless it is full. */
  private takeOut(tab: Tab, slot: number): boolean {
    const result = takeOut(this.state, tab, slot, Date.now());
    if (!result) return false;
    this.updateState(result.state);
    const id = result.state.board[result.cell]!;
    const piece = this.createPiece(id, result.cell);
    this.pieces[result.cell] = piece;
    this.popIn(piece);
    return true;
  }

  private popIn(piece: Piece) {
    piece.setScale(0.4);
    this.tweens.add({
      targets: piece,
      scale: 1,
      duration: 300,
      ease: "Back.easeOut",
    });
  }

  private onTap(piece: Piece, from: number) {
    const id = this.state.board[from];
    if (id && getItem(id).energy) {
      this.choose(null);
      this.useEnergy(piece, from);
      return;
    }
    this.choose(from);
    if (!id || !getItem(id).produces) return;

    const result = produceItem(this.state.board, from, (generator) =>
      chooseProduct(this.state, generator),
    );
    if (!result) {
      this.wobble(piece);
      return;
    }

    const generators = takeOne(this.state, id, Date.now());
    if (!generators) {
      this.wobble(piece);
      this.showGenerator(id);
      return;
    }

    const energy = spendEnergy(this.state.energy, Date.now());
    if (!energy) {
      this.wobble(piece);
      showMagicResting(this.parchment, () => this.state.energy);
      return;
    }

    this.updateState({ ...this.state, board: result.board, energy, generators });
    this.burst(piece);
    const made = this.createPiece(result.itemId, from);
    this.pieces[result.cell] = made;
    made.setScale(0.4);
    this.tweens.add({
      targets: made,
      ...this.cellCentre(result.cell),
      scale: 1,
      duration: 260,
      ease: "Back.easeOut",
    });
  }

  /** Tells about the piece in this cell, or about nothing. */
  private choose(cell: number | null) {
    const id = cell === null ? null : this.state.board[cell];
    this.sale = null;
    this.chosen = cell !== null && id ? { cell, id } : null;
    this.ring.setVisible(this.chosen !== null);
    if (this.chosen) {
      const { x, y } = this.cellCentre(this.chosen.cell);
      this.ring.setPosition(x, y);
    }
    this.showInfo();
  }

  /** The chosen piece can be used or tidied away, and then it is forgotten. */
  private checkChosen() {
    const { chosen } = this;
    const isGone = chosen && this.state.board[chosen.cell] !== chosen.id;
    if (isGone || this.sale) this.choose(null);
  }

  private showInfo() {
    const { chosen, sale } = this;
    if (sale) {
      this.infoBar.show({
        name: getItem(sale.itemId).name,
        details: `Sold for ${sale.price} ${sale.price === 1 ? "coin" : "coins"}`,
        action: { label: "Undo", colour: 0x7a4a26, onPress: () => this.undoSale() },
      });
      return;
    }
    if (!chosen) {
      this.infoBar.show({
        name: "What is this?",
        details: "Tap something on the board to see",
      });
      return;
    }
    const { id, cell } = chosen;
    const { name, level, mergesInto, produces } = getItem(id);
    if (produces) {
      const { size } = growthOf(this.state, id, Date.now());
      this.infoBar.show({
        level: ["Size", `${size}`],
        name,
        details: this.leftIn(id),
        onMore: () => this.showGenerator(id),
      });
      return;
    }
    const price = priceOf(id);
    this.infoBar.show({
      level: ["Level", `${level}`],
      name,
      details: mergesInto ? "Merge to level up" : "The finest of its kind",
      onMore: () => this.showItem(id),
      action:
        price === null
          ? undefined
          : {
              label: "Sell",
              price: `+${price}`,
              colour: 0x2f6b3a,
              onPress: () => this.sell(cell),
            },
    });
  }

  private leftIn(id: string): string {
    return whatIsLeft(growthOf(this.state, id, Date.now()));
  }

  private sell(cell: number) {
    const result = sell(this.state, cell);
    const piece = this.pieces[cell];
    if (!result || !piece) return;
    this.pieces[cell] = null;
    this.updateState(result.state);
    this.flyTo(piece, this.purse.target);
    this.sale = result.sale;
    this.showInfo();
  }

  private undoSale() {
    const { sale } = this;
    const state = sale && undoSale(this.state, sale);
    if (!state) return;
    this.updateState(state);
    const piece = this.createPiece(sale.itemId, sale.cell);
    this.pieces[sale.cell] = piece;
    this.popIn(piece);
    this.choose(sale.cell);
  }

  /** Makes a piece on the board easy to spot. */
  private pointOut(cell: number) {
    const piece = this.pieces[cell];
    if (!piece) return;
    this.children.bringToTop(piece);
    this.tweens.add({
      targets: piece,
      scale: 1.35,
      duration: 260,
      yoyo: true,
      repeat: 2,
      ease: "Sine.easeInOut",
      onYoyo: () => this.burst(piece),
      onComplete: () => piece.setScale(1),
    });
  }

  /** Shows that a tap was noticed but nothing can be made. */
  private wobble(piece: Piece) {
    this.tweens.add({
      targets: piece,
      angle: { from: -6, to: 6 },
      duration: 60,
      yoyo: true,
      repeat: 2,
      onComplete: () => piece.setAngle(0),
    });
  }

  private slideToCell(piece: Piece, cell: number) {
    this.tweens.add({
      targets: piece,
      ...this.cellCentre(cell),
      duration: 160,
      ease: "Quad.easeOut",
    });
  }

  private cellCentre(cell: number) {
    return {
      x: BOARD_X + ((cell % COLUMNS) + 0.5) * CELL,
      y: BOARD_Y + (Math.floor(cell / COLUMNS) + 0.5) * CELL,
    };
  }

  /** The cell under a point, or -1 outside the board. */
  private cellAt(x: number, y: number): number {
    const column = Math.floor((x - BOARD_X) / CELL);
    const row = Math.floor((y - BOARD_Y) / CELL);
    const inside = column >= 0 && column < COLUMNS && row >= 0 && row < ROWS;
    return inside ? row * COLUMNS + column : -1;
  }

  private createPiece(id: string, cell: number): Piece {
    const { x, y } = this.cellCentre(cell);
    const piece = this.add.container(x, y);
    const key = pictureOf(this.state, id);
    piece.add(createItemDrawing(this, this.artwork, id, PIECE, key));
    piece.setSize(PIECE, PIECE);
    piece.setInteractive({ draggable: true, useHandCursor: true });
    const { produces, energy } = getItem(id);
    if (produces) {
      this.addReadyIcon(piece);
      this.addSize(piece, id);
      this.refreshGenerator(piece, id);
    }
    if (energy) piece.add(this.createEnergyLabel(energy));
    return piece;
  }

  /** Gives a generator golden stars that float while it is ready. */
  private addReadyIcon(piece: Piece) {
    // The pulse scales an inner container, as dragging scales the piece itself.
    const drawing = [...piece.list];
    piece.removeAll();
    const pulse = this.add.container(0, 0, drawing).setName(PULSE);
    const stars = SPARKLES.map(({ x, y, size }, index) => {
      const star = this.createStar(size).setPosition(x, y).setScale(0.35);
      this.tweens.add({
        targets: star,
        scale: 1,
        angle: 45,
        duration: 650,
        delay: index * 350,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      return star;
    });
    const icon = this.add.container(0, 3, stars).setName(READY_ICON);
    piece.add([pulse, icon]);
    this.tweens.add({
      targets: icon,
      y: -5,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    this.startPulse(pulse);
  }

  /** One, two or three small stars, and how many pieces are left when few. */
  private addSize(piece: Piece, id: string) {
    const { size } = growthOf(this.state, id, Date.now());
    const { y, apart } = SIZE_STARS;
    // Its own drawings show the size of some.
    if (!getItem(id).grown) {
      const width = size * apart + 8;
      const plate = this.add.graphics();
      plate.fillStyle(0x2a1836, 0.92);
      plate.fillRoundedRect(-width / 2, y - 10, width, 20, 10);
      piece.add(plate);
      for (let index = 0; index < size; index++) {
        const star = this.createStar(SIZE_STARS.size);
        piece.add(star.setPosition((index - (size - 1) / 2) * apart, y));
      }
    }
    const paper = this.add.graphics();
    paper.fillStyle(0x2a1836).fillCircle(0, 0, 14);
    paper.lineStyle(2, GOLD).strokeCircle(0, 0, 14);
    const number = this.add
      .text(0, 0, "", { fontFamily: FONT, fontSize: 19, color: "#ffe08a" })
      .setOrigin(0.5)
      .setName("number");
    const badge = this.add.container(-34, -30, [paper, number]);
    piece.add(badge.setName(FEW_LEFT).setVisible(false));
  }

  private startPulse(pulse: Piece) {
    this.tweens.add({
      targets: pulse,
      scale: 1.08,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  private refreshGenerators() {
    this.state.board.forEach((id, cell) => {
      const piece = this.pieces[cell];
      if (id && piece && getItem(id).produces) this.refreshGenerator(piece, id);
    });
    const { chosen } = this;
    if (chosen && getItem(chosen.id).produces) {
      this.infoBar.setDetails(this.leftIn(chosen.id));
    }
  }

  /**
   * Hides the floating stars when nothing can be made, and brings them back.
   * An empty generator is paler while it rests.
   */
  private refreshGenerator(piece: Piece, id: string) {
    const { board, energy } = this.state;
    const { left } = growthOf(this.state, id, Date.now());
    const badge = piece.getByName(FEW_LEFT) as Piece | null;
    const icon = piece.getByName(READY_ICON);
    const pulse = piece.getByName(PULSE) as Piece | null;
    if (!badge || !icon || !pulse) return;
    badge.setVisible(left <= FEW);
    (badge.getByName("number") as Phaser.GameObjects.Text).setText(`${left}`);
    pulse.setAlpha(left > 0 ? 1 : 0.5);

    const ready = board.includes(null) && energy.amount > 0 && left > 0;
    if (ready === (piece.getData("ready") ?? true)) return;
    piece.setData("ready", ready);
    this.tweens.add({ targets: icon, alpha: ready ? 1 : 0, duration: 250 });
    this.tweens.killTweensOf(pulse);
    if (ready) this.startPulse(pulse);
    else this.tweens.add({ targets: pulse, scale: 1, duration: 250 });
  }

  /** Releases tiny golden sparkles. */
  private burst({ x, y }: { x: number; y: number }) {
    if (!this.textures.exists(TAP_SPARK)) {
      const star = this.createStar(10, 10);
      star.generateTexture(TAP_SPARK, 20, 20).destroy();
    }
    const sparks = this.add.particles(x, y, TAP_SPARK, {
      speed: { min: 80, max: 200 },
      scale: { start: 0.9, end: 0 },
      rotate: { min: 0, max: 180 },
      lifespan: 600,
      gravityY: 120,
      emitting: false,
    });
    sparks.explode(14);
    this.time.delayedCall(700, () => sparks.destroy());
  }

  private createEnergyLabel(energy: number) {
    const badge = this.add.graphics();
    badge.fillStyle(0x2a1836).fillRoundedRect(4, 22, 44, 26, 13);
    badge.lineStyle(2, GOLD).strokeRoundedRect(4, 22, 44, 26, 13);
    const label = this.add
      .text(26, 35, `+${energy}`, {
        fontFamily: FONT,
        fontSize: 19,
        color: "#ffe08a",
      })
      .setOrigin(0.5);
    return [badge, label];
  }

  /** A four-pointed golden star with a pale centre. */
  private createStar(size: number, centre = 0) {
    const points = Array.from({ length: 8 }, (_, index) => {
      const reach = index % 2 === 0 ? size : size * 0.3;
      const angle = (index * Math.PI) / 4;
      return new Phaser.Math.Vector2(
        centre + Math.cos(angle) * reach,
        centre + Math.sin(angle) * reach,
      );
    });
    const star = this.add.graphics();
    star.fillStyle(0xffd257).fillPoints(points, true);
    star.lineStyle(1.5, 0x9a6a16).strokePoints(points, true);
    star.fillStyle(0xfff6d0).fillCircle(centre, centre, size * 0.2);
    return star;
  }

  private drawBoard() {
    const grid = this.add.graphics();
    grid.fillStyle(0x0d4a45);
    grid.fillRoundedRect(
      BOARD_X - 8,
      BOARD_Y - 8,
      COLUMNS * CELL + 16,
      ROWS * CELL + 16,
      20,
    );
    grid.fillStyle(CREAM, 0.12);
    for (let cell = 0; cell < COLUMNS * ROWS; cell++) {
      const { x, y } = this.cellCentre(cell);
      grid.fillRoundedRect(x - 45, y - 45, 90, 90, 13);
    }
  }

  private drawButtons() {
    const { x, y, size } = ROOM_BUTTON;
    this.add
      .image(x, y, ROOM_ICON)
      .setDisplaySize(size, size)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.roomView.open());
    this.add
      .image(BINGO.x, BINGO.y, BINGO_BOOK)
      .setDisplaySize(BINGO.size, BINGO.size);
    this.bingoLabel = this.add
      .text(BINGO.x, BINGO.words, "", {
        fontFamily: FONT,
        fontSize: 20,
        color: "#ffe08a",
      })
      .setOrigin(0.5);
    this.add
      .zone(BINGO.x, 62, 84, 92)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.readingBingo.showCard());
    this.refreshBingoButton();
    this.drawWayOut();
  }

  private drawWayOut() {
    const { x, y, height, words } = WAY_OUT;
    if (this.textures.exists(LANTERN)) {
      const lantern = this.add.image(x, y, LANTERN);
      lantern.setScale(height / lantern.height);
    }
    this.add
      .text(x, words, "Courtyard", {
        fontFamily: FONT,
        fontSize: 20,
        color: "#ffe08a",
      })
      .setOrigin(0.5);
    this.monsBadge = createBadge(this, x + 32, y - 14);
    this.monsBadge.setVisible(isSomeoneWaiting(this.state));
    this.add
      .zone(x, 54, 110, 104)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.courtyard.open(this.state));
  }

  private refreshBingoButton() {
    const read = countRead(this.state.card);
    this.bingoLabel.setText(`Bingo ${read}/8`);
  }

  /** A long name becomes a little smaller, so it stays clear of the corners. */
  private fitTitle() {
    this.title.setText(roomNames[this.state.project]).setScale(1);
    this.title.setScale(Math.min(1, TITLE_WIDTH / this.title.width));
  }

  /** The name of the room that is being restored. */
  private drawTitle() {
    this.title = this.add
      .text(360, 30, roomNames[this.state.project], {
        fontFamily: FONT,
        fontSize: 32,
        color: "#fffaef",
      })
      .setOrigin(0.5);
  }
}

/** True when a piece on the board can be handed over in the courtyard. */
function isSomeoneWaiting(state: GameState) {
  return canGive(state) || canSend(state) || isStarReady(state);
}
