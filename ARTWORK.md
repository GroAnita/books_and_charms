# Artwork names

Save merge pieces in `public/assets/merge-items/` with these exact names, then
refresh the game. Two of one item merge into the next one in its chain.

## Wood

| Level | Item      | File name        | Drawn |
| ----- | --------- | ---------------- | ----- |
| 1     | Twig      | `twig.webp`      | [ ]   |
| 2     | Plank     | `plank.webp`     | [ ]   |
| 3     | Timber    | `timber.webp`    | [ ]   |
| 4     | Bookshelf | `bookshelf.webp` | [ ]   |

Draw the plank as a tied bundle, to match the repair quest.

## Tools

| Level | Item     | File name       | Drawn |
| ----- | -------- | --------------- | ----- |
| 1     | Mallet   | `mallet.webp`   | [ ]   |
| 2     | Hammer   | `hammer.webp`   | [ ]   |
| 3     | Tool kit | `tool-kit.webp` | [ ]   |

## Generators

Tap a generator on the board and it makes a new item.

| Item    | Makes  | File name      | Drawn |
| ------- | ------ | -------------- | ----- |
| Toolbox | Mallet | `toolbox.webp` | [ ]   |

## Books

| Level | Item       | File name         | Drawn |
| ----- | ---------- | ----------------- | ----- |
| 1     | Page       | `page.webp`       | [ ]   |
| 2     | Booklet    | `booklet.webp`    | [ ]   |
| 3     | Book       | `book.webp`       | [ ]   |
| 4     | Book stack | `book-stack.webp` | [ ]   |

## Format

- Square WebP with a transparent background, 512 × 512 px
- The same small margin around every drawing
- Bold shapes, because pieces are small on a phone

The names come from `src/data/items.ts`. If you rename an item there, update it
here too.
