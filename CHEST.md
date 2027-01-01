# The Keepsake Chest and the coins

A chest in the right-hand corner below the board, where the player can keep pieces and generators that are in the way.

## How it works

- **To put something in,** drag it onto the chest. The lid opens while a piece is being dragged and there
  is room for it.
- **To get it back,** tap the chest, and then the piece. It lands in an empty space on the board. When the
  board is full it stays in the chest, and the chest says so.
- **Two tabs:** Merged Items and Producers. The chest opens on the tab where something was last put.
- **Six compartments in each tab** are open at first. Three more have a padlock.
- **Producers are paused.** They keep their size, what is built in, how many pieces are left, and how long they
  had waited for the next one. Going in and out gives nothing extra.
- What is in the chest does not count for tasks, letters or Mons. It has to be on the board.
- When a room, a stage or a letter is over, its pieces leave the chest together with those on the board.
- A generator in the chest does not arrive on the board a second time.

## Coins

Tap a piece, and the bar below the board tells its level and name. It also has a button to sell it.

- A piece sells for as many coins as the taps it took: 1 at level 1, then 2, 4, 8 and so on. Merging first
  gives neither more nor less.
- After a sale the button says Undo, until the player does something else.
- Producers and energy pieces are not for sale.
- Coins open the padlocks, one at a time. In each tab they cost 100, 200 and 300.
- Coins never buy energy, or pieces could be turned back into the taps they came from.

Selling also means that a full board can never get stuck.

## The dragon in the corner

The little dragon at the top left opens a menu with the daily gift and the bingo card. It sways and has
a small mark while a gift is waiting. A tap outside the menu closes it. It is in `src/scenes/DragonMenu.ts`.

## Drawings

All are in the game: `coin.png`, `bingo-book.png`, `room-button.png` and
`waving-dragon-menu.png` in `art/ui/`, and the chest in
`art/ui/keepsake-chest/`.

## Where it is

| What | File |
| ---- | ---- |
| The rules | `src/systems/chestSystem.ts` |
| The chest below the board | `src/scenes/StorageChest.ts` |
| What things cost | `src/systems/coinSystem.ts` |
| The bar below the board | `src/scenes/InfoBar.ts` |
| The coins at the top | `src/scenes/Purse.ts` |
| The inside | `src/ui/KeepsakeChest.ts`, and `.chest` in `src/style.css` |

To try it, open http://localhost:5173/?chest, and add `&reset` to start again.
