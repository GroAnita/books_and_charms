# The world of Chapters & Charms

The rooms share one story, with the same people and cats coming back. This is the plan for
that story. Each room also has a plan of its own, such as `ACADEMY.md`.

## Who lives here

| Who | What they do | In the game |
| --- | ------------ | ----------- |
| Mons | Keeper of secrets. Finds hidden objects and sleeps on the thing you need | Yes |
| Odin | Collector. Brings home odd treasures and befriends magical creatures | Yes |
| Professor Elara Nightbloom | Teaches herbology, enchantments and spellcasting. Warm, clever and quietly mischievous. Her plants are better behaved than her students | Yes |
| Professor Rowan Ashwick | Teaches alchemy, potions and wand crafting. Charming, slightly chaotic and often responsible for unexpected explosions | Yes |
| The dragon reader and the comfort reader | Regulars in the bookshop | Yes, without names |
| Juniper Page, the last shopkeeper | Disappeared inside a book. Curious, gentle and never in a hurry | In the game |
| Selene and Orion | Keepers of the Zodiac Sanctuary. She looks after the eggs, he looks after the wheel | Planned |

The professors introduce themselves before the first stage they ask for:

- Elara: “Every great spell begins with a little curiosity.”
- Rowan: “That was supposed to happen. Probably.”

Names, roles and greetings are in `src/data/characters.ts`. Someone with a greeting is
introduced the first time they ask for help.

## The rooms

| Room | What it is | Merge chains | State |
| ---- | ---------- | ------------ | ----- |
| Reading corner | A quiet place to read | | In the game |
| Magical garden | Where Story Seeds grow | | In the game |
| Baby Dragon Training Yard | A home for young dragons | | In the game |
| Moonveil Academy | A classroom for witches and warlocks | | In the game |
| The Midnight Conservatory | An abandoned enchanted greenhouse: magical flowers, carnivorous plants, small waterfalls, glowing mushrooms and botanical secrets | Mushrooms, enchanted flowers, magical vines, gardening tools, fairy lanterns, moonwing butterflies | In the game |
| The Celestial Observatory | An ancient astronomy tower above the kingdom: telescopes, constellation maps and celestial instruments | Stardust, telescopes, meteorites, constellations, celestial jewellery, miniature planets | In the game |
| The Forbidden Archives | A secret library beneath the academy: forgotten stories, enchanted manuscripts, locked books and ancient artefacts | Secret keys, cursed books, ancient seals, magical quills, lost manuscripts, enchanted artefacts | In the game |
| The Unfinished Story | The world inside the locked book, made of paper and ink, where the last shopkeeper waits for the ending | Bookmarks, teatime, paper folding, the written word | In the game |
| The Zodiac Sanctuary | A small, forgotten chamber behind a book of star stories, where twelve guardians sleep in their eggs | Stardust, lights, crystals, jewellery, knowledge, guardians | Planned, in `ZODIAC.md` |

Butterflies are already a chain in the magical garden, and crystals in the dragon yard and
the academy. New chains need names and drawings of their own, as a piece can only merge
into one thing.

## The story

The last shopkeeper disappeared inside a book. The locked book that connects the new rooms
is that book.

1. **The conservatory: a locked book.** Professor Elara asks for help there, and Mons has
   moved in with her. He naps on the locked book the whole time, under the roots of the old
   moon tree. It has no title and no keyhole.
2. **The observatory: the clues.** Professor Rowan asks for help there, and Odin has moved
   in too. The marks on the cover turn out to be stars, and one of them is missing from the
   sky. It points down, below the academy.
3. **The archives: the door.** The clues unlock the library beneath the academy, where both
   professors and both cats help. The book belongs in the one empty place in the great
   bookcase. There it opens a little, and light falls out.
4. **After the archives: the shopkeeper.** Someone is turning the pages from the other side,
   and the player finally meets her. The plan is in `SHOPKEEPER.md`.

The three rooms, the locked book, who disappeared into it, Elara and Mons in the
conservatory, Rowan and Odin in the observatory, and the missing star that points below the
academy are decided. So is this: the shopkeeper only went in to find the ending, and then the
book closed. She stays in the book through the archives, and the player meets her after that. The book is
about the player, so it had no ending yet. The shopkeeper is Juniper Page, who comes home when
the player has written the ending.

These parts are suggestions:

- Where the book is found, the stars on its cover and the empty place in the bookcase.
- One small clue for each stage, kept on a page of their own. The first ten are in
  `CONSERVATORY.md`, the next ten in `OBSERVATORY.md` and the last ten in `ARCHIVES.md`.
- A hint in the academy, so the story starts before the conservatory. The dragon reader
  already says: “The books whisper. I whispered back.”

The story must never depend on reading real books, as reading stays optional. It is
mysterious but never frightening.
