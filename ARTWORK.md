# Artwork names

Save merge pieces in `public/assets/merge-items/` with these exact names, then
refresh the game. Two of one item merge into the next one in its chain.

## Wood

| Level | Item      | File name        | Drawn |
| ----- | --------- | ---------------- | ----- |
| 1     | Twig      | `twig.webp`      | [x]   |
| 2     | Log       | `log.webp`       | [x]   |
| 3     | Plank     | `plank.webp`     | [x]   |
| 4     | Stack of planks | `plank-stack.webp` | [x] |
| 5     | Bookshelf | `bookshelf.webp` | [x]   |

The repair quest asks for two planks. The bookshelf piece is a small copy of the
repaired shelf, `art/furniture/fixedemptyshelf.png`.

## Tools

| Level | Item     | File name       | Drawn |
| ----- | -------- | --------------- | ----- |
| 1     | Mallet   | `mallet.webp`   | [x]   |
| 2     | Hammer   | `hammer.webp`   | [x]   |
| 3     | Tool kit | `tool-kit.webp` | [x]   |

## Generators

Tap a generator on the board and it makes a new item.

| Item    | Makes  | File name      | Drawn |
| ------- | ------ | -------------- | ----- |
| Toolbox | Mallet | `toolbox.webp`, `toolbox-medium.webp`, `toolbox-large.webp` | [x]   |
| Twig tree | Twig | `twig-tree.webp`, `twig-tree-medium.webp`, `twig-tree-large.webp` | [x] |
| Inkwell | Page | `inkwell.webp`, `inkwell-medium.webp`, `inkwell-large.webp` | [x] |

## Books

| Level | Item       | File name         | Drawn |
| ----- | ---------- | ----------------- | ----- |
| 1     | Page       | `page.webp`       | [x]   |
| 2     | Booklet    | `booklet.webp`    | [x]   |
| 3     | Book       | `book.webp`       | [x]   |
| 4     | Book stack | `book-stack.webp` | [x]   |

## Energy

These come from the daily gift. Tap one to use it.

| Level | Item                | Energy | File name                  | Drawn |
| ----- | ------------------- | ------ | -------------------------- | ----- |
| 1     | Magic Spark         | +2     | `magic-spark.webp`         | [x]   |
| 2     | Small Energy Potion | +5     | `small-energy-potion.webp` | [x]   |
| 3     | Energy Flask        | +12    | `energy-flask.webp`        | [x]   |
| 4     | Magical Elixir      | +28    | `magical-elixir.webp`      | [x]   |
| 5     | Moonlight Potion    | +65    | `moonlight-potion.webp`    | [x]   |

## Furniture

These go in `public/assets/furniture/`. The full-size originals are in
`art/furniture/`, which is not sent to players.

| Drawing        | Original               | File name             | Drawn |
| -------------- | ---------------------- | --------------------- | ----- |
| Broken shelf   | `brokenshelf.png`      | `shelf-broken.webp`   | [x]   |
| Repaired shelf | `fixedemptyshelf.png`  | `shelf-repaired.webp` | [x]   |
| Full shelf     | `fullshelf.png`        | `shelf-full.webp`     | [x]   |

## Popups and daily gift

These go in `public/assets/ui/`. The full-size originals are in `art/ui/`. Leave
out all words, because the game writes them.

| Drawing                     | Original        | File name        | Drawn |
| --------------------------- | --------------- | ---------------- | ----- |
| Empty, tall parchment       | `parchment.png` | `parchment.webp` | [x]   |
| Purple ribbon with the moon | `ribbon.png`    | `ribbon.webp`    | [x]   |
| Cat sleeping on books       | `cat-books.png` | `cat-books.webp` | [x]   |
| Daily gift chest            | `gift-chest.png` | `gift-chest.webp` | [x]  |

## Reading corner

The corner has six stages, listed in `src/data/quests.ts`. The originals in
`art/merge-items/` have the same names, ending in `.png`.

| Chain | Level | Item | File name | Drawn |
| ----- | ----- | ---- | --------- | ----- |
| Chair | 1 | Chair frame | `chair-frame.webp` | [x] |
| Chair | 2 | Padded chair | `padded-chair.webp` | [x] |
| Chair | 3 | Armchair | `armchair.webp` | [x] |
| Cushion | 1 | Needle | `needle.webp` | [x] |
| Cushion | 2 | Thread | `thread.webp` | [x] |
| Cushion | 3 | Needle and thread | `needle-and-thread.webp` | [x] |
| Cushion | 4 | Fabric | `fabric.webp` | [x] |
| Cushion | 5 | Cushion | `cushion.webp` | [x] |
| Buttons | 1 | Button | `button.webp` | [x] |
| Buttons | 2 | Pile of buttons | `button-pile.webp` | [x] |
| Buttons | 3 | Button jar | `button-jar.webp` | [x] |
| Light | 1 | Wax | `wax.webp` | [x] |
| Light | 2 | Candle | `candle.webp` | [x] |
| Light | 3 | Lantern | `lantern.webp` | [x] |
| Light | 4 | Mushroom lamp | `mushroom-lamp.webp` | [x] |
| Plants | 1 | Seed | `seed.webp` | [x] |
| Plants | 2 | Sprout | `sprout.webp` | [x] |
| Plants | 3 | Small plant | `small-plant.webp` | [x] |
| Plants | 4 | Large potted plant | `large-potted-plant.webp` | [x] |

| Generator | Makes | File name | Drawn |
| --------- | ----- | --------- | ----- |
| Furniture crate | Chair frame | `furniture-crate.webp` | [x] |
| Sewing basket | Needle, sometimes a button | `sewing-basket.webp` | [x] |
| Candlemaker box | Wax | `candlemaker-box.webp` | [x] |
| Gardening basket | Seed | `gardening-basket.webp` | [x] |

The rooms have the same size and angle, 1536 × 1024 px, so the game can fade from
one to the next. They go in `public/assets/furniture/`. The lamp room was made by
copying the lamp and books from the cosy room into the chair room.

| Room                             | Original              | File name              | Drawn |
| -------------------------------- | --------------------- | ---------------------- | ----- |
| Dusty corner with a broken floor | `corner-empty.png`    | `corner-empty.webp`    | [x]   |
| Mended floor                     | `corner-floor.png`    | `corner-floor.webp`    | [x]   |
| Rug                              | `corner-rug.png`      | `corner-rug.webp`      | [x]   |
| Armchair and side table          | `corner-chair.png`    | `corner-chair.webp`    | [x]   |
| Lamp and books                   | `corner-lamp.png`     | `corner-lamp.webp`     | [x]   |
| Cushions, blanket and plant      | `corner-finished.png` | `corner-finished.webp` | [x]   |
| Black cat on the armchair        | `corner-cat.png`      | `corner-cat.webp`      | [x]   |

## Portraits

One sits beside the task cards, to show who is asking. The characters come from
the "Cats & customers" page of the game plan. They go in `public/assets/portraits/`, with the originals in `art/portraits/`.

| Portrait | Looks like | Asks for | Original | File name | Drawn |
| -------- | ---------- | -------- | -------- | --------- | ----- |
| Mons | Orange cat, sleepy, eyes half open, pleased with himself | The shelf repair, the floor and the chair | `mons.png` | `mons.webp` | [x] |
| Odin | Black cat, wide yellow eyes, up to something | The last stage, when he moves in | `odin.png` | `odin.webp` | [x] |
| Comfort reader | Big knitted scarf, kind and a little teary after a sad book | The books, the rug and the cosy things | `comfort-reader.png` | `comfort-reader.webp` | [x] |
| Dragon reader | Dark green cloak, gold dragon brooch, a daring smile | The light and stories | `dragon-reader.png` | `dragon-reader.webp` | [x] |

When a stage is finished, the same character says thank you in the room. These
drawings show more of them, about 380 px tall.

| Thank-you | Looks like | Original | File name | Drawn |
| --------- | ---------- | -------- | --------- | ----- |
| Mons | Sitting, very pleased | `mons-thanks.png` | `mons-thanks.webp` | [x] |
| Odin | Sitting, looking sideways | `odin-thanks.png` | `odin-thanks.webp` | [x] |
| Comfort reader | Holding a teacup | `comfort-reader-thanks.png` | `comfort-reader-thanks.webp` | [x] |
| Dragon reader | Hugging a dragon book | `dragon-reader-thanks.png` | `dragon-reader-thanks.webp` | [x] |

For the portraits beside the cards:

- Square, at least 1024 × 1024 px, with a transparent background
- Head and shoulders only, with the face filling most of the square. They show at
  about 120 px, so big eyes and clear shapes matter more than small details
- Turned a little to the right, towards the task
- Whole ears and hair inside the square, with the shoulders cut off flat at the bottom
- The same light and outlines as the merge pieces
- No frame, background or words, because the game adds those

## Format

- The game loads WebP. Full-size PNG originals are kept in `art/`.
- Square, with a transparent background, 512 × 512 px
- The same small margin around every drawing
- Bold shapes, because pieces are small on a phone

The names come from `src/data/items.ts`. If you rename an item there, update it
here too.
