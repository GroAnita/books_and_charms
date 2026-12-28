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
| Toolbox | Mallet | `toolbox.webp` | [x]   |
| Wood basket | Twig | `wood-basket.webp` | [x] |
| Inkwell | Page | `inkwell.webp` | [x] |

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

Save the full-size drawings with these names in the desktop drawings folder.
Pieces without a drawing are shown as a coloured tile with their name.

To finish the corner, players need two planks, an armchair, two cushions, an
enchanted lamp and a plant.

| Chain   | Level | Item               | Original                | File name                 | Drawn |
| ------- | ----- | ------------------ | ----------------------- | ------------------------- | ----- |
| Seating | 1     | Thread             | `thread.png`            | `thread.webp`             | [ ]   |
| Seating | 2     | Fabric             | `fabric.png`            | `fabric.webp`             | [ ]   |
| Seating | 3     | Cushion            | `cushion.png`           | `cushion.webp`            | [ ]   |
| Seating | 4     | Armchair           | `armchair.png`          | `armchair.webp`           | [ ]   |
| Light   | 1     | Wax                | `wax.png`               | `wax.webp`                | [ ]   |
| Light   | 2     | Candle             | `candle.png`            | `candle.webp`             | [ ]   |
| Light   | 3     | Lantern            | `lantern.png`           | `lantern.webp`            | [ ]   |
| Light   | 4     | Enchanted lamp     | `mushroomlampnobg.png`  | `enchanted-lamp.webp`     | [x]   |
| Plants  | 1     | Seed               | `seed.png`              | `seed.webp`               | [ ]   |
| Plants  | 2     | Sprout             | `sprout.png`            | `sprout.webp`             | [ ]   |
| Plants  | 3     | Plant              | `greenivyflowerpot.png` | `plant.webp`              | [x]   |
| Plants  | 4     | Flower arrangement | `roses.png`             | `flower-arrangement.webp` | [x]   |

| Generator     | Makes  | Original            | File name            | Drawn |
| ------------- | ------ | ------------------- | -------------------- | ----- |
| Sewing basket | Thread | `sewing-basket.png` | `sewing-basket.webp` | [ ]   |
| Beehive       | Wax    | `beehive.png`       | `beehive.webp`       | [ ]   |
| Seed pouch    | Seed   | `seed-pouch.png`    | `seed-pouch.webp`    | [ ]   |

The three rooms have the same size and angle, 1536 × 1024 px, so the game can
fade from one to the next. They go in `public/assets/furniture/`.

| Room                                         | Original              | File name              | Drawn |
| -------------------------------------------- | --------------------- | ---------------------- | ----- |
| Dusty corner with a broken floor             | `corner-empty.png`    | `corner-empty.webp`    | [x]   |
| Rug, armchair and side table                 | `corner-chair.png`    | `corner-chair.webp`    | [x]   |
| Finished, with cushions, glowing lamp, plant | `corner-finished.png` | `corner-finished.webp` | [x]   |

## Format

- The game loads WebP. Full-size PNG originals are kept in `art/`.
- Square, with a transparent background, 512 × 512 px
- The same small margin around every drawing
- Bold shapes, because pieces are small on a phone

The names come from `src/data/items.ts`. If you rename an item there, update it
here too.
