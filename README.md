# Chapters & Charms

A cosy merge game set in a bookshop. Built with Phaser 4, TypeScript and Vite.

## Commands

| Command         | What it does                         |
| --------------- | ------------------------------------ |
| `npm install`   | Install dependencies (first time)    |
| `npm run dev`   | Run the game locally                 |
| `npm test`      | Test the game rules                  |
| `npm run build` | Type-check and build into `dist/`    |

## Saving

The board saves in your browser after every move. To start over while
developing, open http://localhost:5173/?reset.

## Adding merge artwork

Save each piece as a square, transparent WebP in `public/assets/merge-items/`,
named after its ID in `src/data/items.ts` (for example `twig.webp`). Refresh the
page and it replaces the placeholder tile.
