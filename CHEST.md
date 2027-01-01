# The Keepsake Chest

A chest below the board, where the player can keep pieces and generators that are in the way.

## How it works

- **To put something in,** drag it onto the chest. The lid opens while a piece is being dragged and there
  is room for it.
- **To get it back,** tap the chest, and then the piece. It lands in an empty space on the board. When the
  board is full it stays in the chest, and the chest says so.
- **Two tabs:** Merged Items and Producers. The chest opens on the tab where something was last put.
- **Six compartments in each tab** are open. Three more have a padlock.
- **Producers are paused.** They keep their size, what is built in, how many pieces are left, and how long they
  had waited for the next one. Going in and out gives nothing extra.
- What is in the chest does not count for tasks, letters or Mons. It has to be on the board.
- When a room, a stage or a letter is over, its pieces leave the chest together with those on the board.
- A generator in the chest does not arrive on the board a second time.

“Put away” is still there, for pieces the player does not want at all.

## Not decided yet

- **What opens the padlocks.** The drawings suggest coins, but the game has no coins. The golden button for it,
  `storage-expand-button.png`, is ready in `art/ui/keepsake-chest/`, and is not in the game yet.

## Where it is

| What | File |
| ---- | ---- |
| The rules | `src/systems/chestSystem.ts` |
| The chest below the board | `src/scenes/StorageChest.ts` |
| The inside | `src/ui/KeepsakeChest.ts`, and `.chest` in `src/style.css` |
| The drawings | `art/ui/keepsake-chest/` |

To try it, open http://localhost:5173/?chest, and add `&reset` to start again.
