# Plan: The Bookshop Courtyard

The start screen: a small world outside the bookshop that grows with the story. The scenery is
the menu, so there are no ordinary menu buttons.

## In the game

| Tap on | Opens | Arrives after |
| ------ | ----- | ------------- |
| The door | The merge board, always in one tap | Start |
| Mons | He purrs and talks in his sleep | Start |
| Odin | A shooting star passes, and he looks up | Start |
| Treasure chest | The daily gift | The first shelf is repaired |
| Open book | Finished rooms to look around in, the clues and My Album | The first shelf is full |
| Noticeboard | Mons’s daily request and Reading Bingo | The first shelf is full |
| Potion stall | Energy, when it is full again and how to get more | The first stage of the reading corner |

The lantern on the board leads back to the courtyard. It has a golden mark while the board has
what Mons is waiting for, and the noticeboard has one while his request is open.

### Mons’s Daily Request

One small request each day, for a piece of level 2 to 4 that the player’s generators can make.
Mons gives what the piece costs and 6 energy more, so 8 to 14, against about 20 in the daily
gift. A new request comes after midnight, and a missed day costs nothing.

Every restored room leaves something here:

| Room | What it leaves |
| ---- | -------------- |
| Reading corner | A lantern |
| Magical garden | Fireflies |
| Dragon training yard | A baby dragon on the roof |
| Moonveil Academy | An owl above the window |
| Midnight Conservatory | Moonwings around the wisteria |
| Celestial Observatory | A sleepy cloud |
| Forbidden Archives | A flying book |
| The Unfinished Story | Juniper Page, who stands by the door and says a few words when tapped |

Places, names and what the cats say are in `src/data/courtyard.ts`. What arrives when is in
`src/systems/courtyardSystem.ts`, and the screen is `src/scenes/CourtyardView.ts`. Everything
that moves uses `src/scenes/RoomLife.ts`, like the rooms.

To see it at any point in the story, open http://localhost:5173/?courtyard=3 with the number of
restored rooms, from 0 to 8.

## Later

In the order they could be added:

1. **Letters from the Academy.** Elara and Rowan write about their new students, and ask for
   pieces. The letterbox is drawn, and arrives with the first letter. The plan is in
   `LETTERS.md`.
2. **Odin’s Lost Treasures.** Things to find in the finished rooms.
3. **The Book Club**, **the Dragon Nursery** and **Seasonal Stories.** Bigger, so after the others.
4. **Seasonal decorations** in the courtyard, for Halloween, Christmas and other events.

Free energy stays small, as the rooms should not be finished too fast.

### Payments

The potion stall will sell energy for real money. This is decided, but waits until the game is
more ready, and nothing in the game takes payments yet. The stall’s popup in
`src/ui/potionStall.ts` has room for it. The free ways to get energy stay.

## Drawings

All ten are in the game, with the originals in `art/courtyard`. Tall phones show more sky and
cobblestones, from `courtyard-sky` and `courtyard-ground`, which continue the background. The
background is 1024 x 1536 px. A phone shows the middle 864 px of it, so keep anything important
away from the sides.
