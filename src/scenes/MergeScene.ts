import * as Phaser from "phaser";
import { getItem } from "../data/items";
import { repairShelf } from "../data/quests";
import { saveGame } from "../services/saveGame";
import { produceItem } from "../systems/generatorSystem";
import { COLUMNS, ROWS, dropPiece, type Board } from "../systems/mergeSystem";
import { completeQuest } from "../systems/questSystem";
import type { GameState } from "../types/GameState";
import { RepairView } from "./RepairView";

const CELL = 108;
const PIECE = 96;
const BOARD_X = (720 - COLUMNS * CELL) / 2;
const BOARD_Y = 760;

const CREAM = 0xfffaef;
const GOLD = 0xdfc078;
const FONT = "Georgia, serif";
/** How far a press can wander, in game pixels, and still count as a tap. */
const TAP_DISTANCE = 10;
/** Placeholder colours for levels 1 to 5. */
const LEVEL_COLOURS = [0xe8d3a8, 0xd9a566, 0xc77b58, 0x9c4055, 0x6b3a5e];
const GENERATOR_COLOUR = 0x8fb58a;

type Piece = Phaser.GameObjects.Container;

export class MergeScene extends Phaser.Scene {
  private state!: GameState;
  private repairView!: RepairView;
  /** The piece drawn in each cell, kept in step with the board. */
  private pieces: (Piece | null)[] = [];
  /** True until the current press has moved far enough to be a drag. */
  private isTap = false;

  constructor() {
    super("MergeScene");
  }

  init(state: GameState) {
    this.state = state;
  }

  create() {
    this.drawRoom();
    this.repairView = new RepairView(this, repairShelf, this.state, () =>
      this.repair(),
    );
    this.drawBoard();
    this.pieces = this.state.board.map((id, cell) =>
      id ? this.createPiece(id, cell) : null,
    );
    // Phaser's own dragDistanceThreshold makes pieces trail behind a quick drag,
    // so every press starts a drag and onDragEnd decides whether it was a tap.
    this.input.on("dragstart", this.onDragStart, this);
    this.input.on("drag", this.onDrag, this);
    this.input.on("dragend", this.onDragEnd, this);
  }

  private updateBoard(board: Board) {
    this.updateState({ ...this.state, board });
  }

  private updateState(state: GameState) {
    this.state = state;
    void saveGame(state);
    this.repairView.refresh(state);
  }

  private repair() {
    const result = completeQuest(this.state, repairShelf);
    if (!result) return;
    const used = result.usedCells.flatMap((cell) => this.pieces[cell] ?? []);
    for (const cell of result.usedCells) this.pieces[cell] = null;
    this.updateState(result.state);
    this.repairView.playRepair(used);
  }

  private onDragStart(_pointer: Phaser.Input.Pointer, piece: Piece) {
    this.isTap = true;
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
    if (pointer.getDistance() > TAP_DISTANCE) this.isTap = false;
    piece.setPosition(x, y);
  }

  private onDragEnd(_pointer: Phaser.Input.Pointer, piece: Piece) {
    piece.setScale(1);
    const from = this.pieces.indexOf(piece);
    if (this.isTap) {
      const { x, y } = this.cellCentre(from);
      piece.setPosition(x, y);
      this.onTap(piece, from);
      return;
    }

    const to = this.cellAt(piece.x, piece.y);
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
      return;
    }

    for (const used of [piece, this.pieces[to]]) {
      if (!used) continue;
      this.tweens.killTweensOf(used);
      used.destroy();
    }
    const upgraded = this.createPiece(result.itemId, to);
    this.pieces[to] = upgraded;
    upgraded.setScale(0.4);
    this.tweens.add({
      targets: upgraded,
      scale: 1,
      duration: 300,
      ease: "Back.easeOut",
    });
  }

  private onTap(piece: Piece, from: number) {
    const id = this.state.board[from];
    if (!id || !getItem(id).produces) return;

    const result = produceItem(this.state.board, from);
    if (!result) {
      this.wobble(piece);
      return;
    }

    this.updateBoard(result.board);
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

  /** Shows that a tap was noticed but the board has no room. */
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
    if (this.textures.exists(id)) {
      const image = this.add.image(0, 0, id);
      image.setScale(PIECE / Math.max(image.width, image.height));
      piece.add(image);
    } else {
      piece.add(this.createPlaceholder(id));
    }
    piece.setSize(PIECE, PIECE);
    piece.setInteractive({ draggable: true, useHandCursor: true });
    return piece;
  }

  private createPlaceholder(id: string) {
    const { name, level, produces } = getItem(id);
    const colour = produces
      ? GENERATOR_COLOUR
      : LEVEL_COLOURS[(level - 1) % LEVEL_COLOURS.length];
    const tile = this.add.graphics();
    tile.fillStyle(colour).fillRoundedRect(-44, -44, 88, 88, 16);
    const label = this.add
      .text(0, 0, name, {
        fontFamily: FONT,
        fontSize: 19,
        color: level > 2 ? "#fffaef" : "#083c39",
        align: "center",
        wordWrap: { width: 84 },
      })
      .setOrigin(0.5);
    return [tile, label];
  }

  private drawBoard() {
    const grid = this.add.graphics();
    grid.fillStyle(0x0d4a45);
    grid.fillRoundedRect(
      BOARD_X - 12,
      BOARD_Y - 12,
      COLUMNS * CELL + 24,
      ROWS * CELL + 24,
      20,
    );
    grid.fillStyle(CREAM, 0.12);
    for (let cell = 0; cell < COLUMNS * ROWS; cell++) {
      const { x, y } = this.cellCentre(cell);
      grid.fillRoundedRect(x - 50, y - 50, 100, 100, 14);
    }
  }

  private drawRoom() {
    this.add
      .text(360, 72, "Chapters & Charms", {
        fontFamily: FONT,
        fontSize: 48,
        color: "#fffaef",
      })
      .setOrigin(0.5);
    const frame = this.add.graphics();
    frame.lineStyle(2, GOLD).strokeRoundedRect(24, 132, 672, 584, 20);
  }
}
