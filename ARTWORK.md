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

## Format

- The game loads WebP. Full-size PNG originals are kept in `art/`.
- Square, with a transparent background, 512 × 512 px
- The same small margin around every drawing
- Bold shapes, because pieces are small on a phone

The names come from `src/data/items.ts`. If you rename an item there, update it
here too.
