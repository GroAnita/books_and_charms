# Chapters & Charms

A cosy merge game set in a bookshop. Built with Phaser 4, TypeScript and Vite.

## Commands

| Command         | What it does                         |
| --------------- | ------------------------------------ |
| `npm install`   | Install dependencies (first time)    |
| `npm run dev`   | Run the game locally                 |
| `npm test`      | Test the game rules                  |
| `npm run build` | Type-check and build into `dist/`    |
| `npm run iphone` | Open the game in Xcode, see `IPHONE.md` |

What comes next is in `TODO.md`.

## Saving

The board saves in your browser after every move. To start over while
developing, open http://localhost:5173/?reset.

To test the Story Garden without restoring every room, open
http://localhost:5173/?garden. It is a test game with its own save, so your real
game is safe: take `?garden` away to go back to it. `?yard` does the same for the
dragon yard, with plenty of energy, and `?yard=5` starts at its fifth stage.
`?academy`, `?conservatory`, `?observatory`, `?archives` and `?story` do the same for those
rooms.
`?courtyard=3` shows the start screen with three rooms restored. `?generators` has
generators of every size, and pieces to build with. `?letters` has the first letter from the
academy, and `?letters=12` the twelfth.
`?bingo` has a bingo card that was just finished, to try the themes. Add `&reset`
to start a test game over. The shortcuts do nothing in the finished build.

## The courtyard

The game starts in the courtyard outside the bookshop, where the scenery is the menu. A new
player finds the door and the cats, and the rest arrives as they play. Each restored room
leaves something there too. See `COURTYARD.md`.

## Restoring

The cards above the 7 × 9 board show up to three tasks. Finishing every task in a
stage changes the drawing in the room, which has its own screen. The stages,
their tasks, energy rewards and who is asking are in `src/data/quests.ts`. Saved
games use each task's ID, so add new tasks to the end of a stage.

A full shelf leads to the next room: first the reading corner, then the magical
garden, the baby dragon training yard, the Moonveil Academy, the Midnight
Conservatory, the Celestial Observatory, the Forbidden Archives and the Unfinished
Story. Each is restored once, with a new broken shelf in between. After the last room,
only shelves keep arriving.
The rules are in `src/systems/questSystem.ts`.

The corner takes 200 energy, the garden 400 (planned in `GARDEN.md`), the dragon
yard 500 (planned in `DRAGONS.md`), the academy 2200 (planned in `ACADEMY.md`), the
conservatory 3176 (planned in `CONSERVATORY.md`), the observatory 3408 (planned in
`OBSERVATORY.md`), the archives 3614 (planned in `ARCHIVES.md`) and the unfinished story
3710 (planned in `SHOPKEEPER.md`).
Generators arrive with the stage that needs them, and some leave when their work is
done. When a room is finished, the rest are tidied off the board with any pieces left
from them.

A stage can have a `clue`, which is found after the thank-you. The room screen gets a Clues
button once the first one is found. Its drawing, `cluePicture`, is in `public/assets/clues`
and is optional. In the last room a stage has a `page` in place of a clue, and the pages are
kept in “The story so far”.

The people, the rooms to come and the story that connects them are in `WORLD.md`.

Pressing an item on a card shows its whole chain and which generator it comes from. This
is worked out from `src/data/items.ts`, so new chains need nothing extra.

A room drawing that is missing is replaced by the newest one before it. Someone whose
portrait for a stage is missing is shown as they usually look.

A generator can have a surprise, like the sewing basket's buttons. It appears now
and then, only while a task needs it.

## Generators that grow

A generator holds 25 pieces to begin with. An empty one rests, and gets one piece back
every minute. Dragging the right pieces onto it makes it medium (40) and then large (100).
Hold a finger on it to see what it needs. See `GENERATORS.md`.

## Loading pictures

The game starts with only the courtyard. The pictures for the board and its cards are fetched
while the player is there. The rest of the merge chains, the room and the next stage follow
in the background, and anything the player opens goes first. What is needed when is worked
out in `src/systems/pictureSystem.ts` from the quests and items, so new rooms need nothing
extra. `src/services/artwork.ts` fetches them.

## Reading bingo

Filling a bookshelf offers a reading challenge, which opens a square on a 3 × 3
bingo card. Then something new needs restoring. Players mark books as read
themselves, and never need to read one to keep playing.

Add challenges in `src/data/challenges.ts`. Saved cards use each challenge's
`id`, so do not change it later.

Each card has a theme, such as The Midnight Reader or Around the World. Players
choose one when they start a card, and can change it until they mark a book as
read. The themes are in `src/data/cardThemes.ts`. Give each at least 12 challenges.

A finished card is kept in **My Album**, opened from the bingo card. It shows the
books, the day each was read and an optional rating.

## Story Garden

Once the magical garden is restored, every book marked as read gives a Story Seed.
How the book felt decides what grows from it. Players open their plants from the
bingo card. Books read earlier have a seed waiting.

The plants are in `src/data/storyPlants.ts` and the rules in
`src/systems/storyGarden.ts`. Each plant is saved with its book's bingo square.

## Putting pieces away

Players drag pieces they do not need to **Put away**, so the board never gets
stuck. A tap brings the last one back. Generators and energy pieces stay. The
rules are in `src/systems/putAwaySystem.ts`.

## Mons's daily request

The noticeboard has one small request from Mons each day, for a piece that the player's own
generators can make. He gives what the piece costs and 6 energy more. A missed day costs
nothing. The rules are in `src/systems/requestSystem.ts` and what he says in
`src/data/monsNotes.ts`.

## Letters from the Academy

The day after the academy is finished, a letterbox arrives in the courtyard. Its 24 letters
are in `src/data/letters.ts`, and new ones can be added at the end. See `LETTERS.md`.

## Energy

Each generator tap costs 1 energy. Merging is free. Energy starts at 100 and 1
comes back every 3 minutes, also while the game is closed. The amounts
and reading rewards are at the top of `src/systems/energySystem.ts`.

The chest gives a few energy pieces once a day. Players tap a piece to use it, or
merge two for more. The gifts are in `src/systems/giftSystem.ts`.

## Adding merge artwork

Save each piece as a square, transparent WebP in `public/assets/merge-items/`,
named after its ID in `src/data/items.ts` (for example `twig.webp`). Refresh the
page and it replaces the placeholder tile.
