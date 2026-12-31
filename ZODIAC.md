# Plan: The Zodiac Sanctuary

The ninth room, after The Unfinished Story. Juniper is home, and she has said it herself: “Every
book is a door, you know.” This is the first of those doors. Behind a book of star stories lies a
small, forgotten chamber where twelve guardians sleep.

The room is purple stone, warm brass and midnight blue. The observatory looks out at the sky.
This is a small room with the stars inside it: candles, velvet, and creatures in eggs.

It opens after the first full shelf that follows the story, and is restored once. After that the
player wakes the twelve guardians, one at a time. The plan follows the
guide that came with the drawings, and says so where it does something else.

Everything is in the game. To try them, open
http://localhost:5173/?zodiac, or ?zodiac=5 for the fifth stage. What moves is in
`src/data/zodiacLife.ts`. The other eleven guardians, the three wishes and the guardian in the
courtyard are there too: try ?guardians, or ?guardians=4, 8 or 12 for the wishes.

## The keepers

| Who | Role | How they are |
| --- | ---- | ------------ |
| Selene | Keeper of the eggs | Warm and calm. Talks to the eggs, and waits for an answer |
| Orion | Keeper of the wheel | Cheerful and proud. Has repaired the wheel before, which is why it is broken |

Selene opens the room: “Every star has a story, and every story has a guardian. The sanctuary has
forgotten its light. Will you help us remember?”

The first time, the room goes dark and a book of star stories opens, with a small door in its
pages. The player goes in through the door, into the light, and there is Selene. A tap goes in at
once. Players who ask their device for less motion see the book standing still.

## Choosing a sign

After Selene’s welcome the player may choose a sign. It is only for fun. The game never asks for a
birthday, the choice can be changed at any time, and it can be skipped. The chosen sign gets a
soft glow on the wheel, and its guardian is the first to wake. Whoever skips it is asked again in
stage 5, when the first egg is ready.

## Stages

| Stage | Station | Who asks | Small tasks | Energy |
| ----- | ------- | -------- | ----------- | ------ |
| 1. Restore the mosaic | Floor mosaic | Selene | 24 | 366 |
| 2. Relight the lanterns | Constellation lanterns | Orion | 24 | 570 |
| 3. Rebuild the wheel | Zodiac wheel | Orion | 24 | 730 |
| 4. Restore the library | Astrological library | Selene | 24 | 1244 |
| 5. Wake a guardian | Guardian shrine | Selene | 24 | 1226 |
| 6. Light the star ceiling | Star ceiling | Orion | 24 | 1776 |

That is 144 small tasks and 5912 energy, against 160 tasks and 3710 energy in the last room.
It is more than half as long again, because the chains have ten levels and the last piece takes 512
taps.

- Six stages means fewer thank-yous, so there is **a small present halfway** in each: 20 energy.
  Each stage also ends with 20 energy, and the last with 60.
- A player who starts with 100 energy waits about 277 hours in all for the rest. Someone who plays
  three times a day is done in about 18 days, and sooner with daily gifts.
- The three pieces of level 10 are asked for once each, as task 18 of 24. The game shows three tasks
  at a time, so there are always smaller ones to finish beside the big one.
- Halfway through stage 1 the leaves and the dust are gone, and the room changes to the cleared
  picture.

### Thank-yous and star tales

Each stage gives a short star tale, on the same card as the pages from the last room. They are
kept in “The story so far”.

| Stage | What they say | The star tale |
| ----- | ------------- | ------------- |
| 1 | “There you are, all twelve of you. I had begun to talk to the dust.” | “Before there were maps, there was a floor. People stood on their star and asked which way was home.” |
| 2 | “Light! I have been dusting the same corner for a century. It was a chair.” | “The first lantern was lit for one traveller. Nobody put it out, in case there was another.” |
| 3 | “It turns. It has not turned since the moon was in a better mood.” | “The wheel does not say what will happen. It only says whose turn it is to shine.” |
| 4 | “Every star has a story. Now they also have a shelf.” | “Someone wrote down all the stars, and left the last page empty. That was wise.” |
| 5 | “Shh. One of the eggs is moving.” | “A guardian does not guard the treasure. It guards the one who is looking.” |
| 6 | “They are home again. May the stories here always guide you home.” | “And when the ceiling was lit, the stars leaned in to see who had done it.” |

### Tasks

**1. Restore the mosaic**

1. 2 stardust pouch (4 energy)
2. 1 small purple candle (2 energy)
3. 1 fallen star (4 energy)
4. 1 plank, 1 hammer (6 energy)
5. 1 golden star candle (4 energy)
6. 1 shooting star (8 energy)
7. 1 book, 1 stardust pouch (6 energy)
8. 1 golden star candle, 1 fallen star (8 energy)
9. 1 stack of planks (8 energy)
10. 1 celestial star cluster (16 energy)
11. 1 moon candle (8 energy)
12. 1 tool kit, 1 fallen star (8 energy)
13. 1 moon candle, 1 stardust pouch (10 energy)
14. 1 celestial star cluster, 1 small purple candle (18 energy)
15. 1 book stack (8 energy)
16. 1 shooting star, 1 moon candle (16 energy)
17. 1 bookshelf (16 energy)
18. 1 celestial star cluster, 1 fallen star (20 energy)
19. 1 celestial candle trio (16 energy)
20. 1 shooting star, 1 book (12 energy)
21. 1 golden crescent (32 energy)
22. 1 celestial candle trio, 1 shooting star (24 energy)
23. 1 golden crescent, 1 celestial candle trio (48 energy)
24. 1 moon and stars ornament (64 energy)

**2. Relight the lanterns**

1. 2 moonstone (4 energy)
2. 1 golden star candle (4 energy)
3. 1 polished celestial crystal (4 energy)
4. 1 moon candle, 1 stardust pouch (10 energy)
5. 1 book, 1 moonstone (6 energy)
6. 1 violet crystal cluster (8 energy)
7. 1 celestial candle trio (16 energy)
8. 1 celestial star cluster (16 energy)
9. 1 stack of planks, 1 hammer (10 energy)
10. 1 polished celestial crystal, 1 moon candle (12 energy)
11. 1 violet geode (16 energy)
12. 1 celestial candle trio, 1 shooting star (24 energy)
13. 1 golden crescent (32 energy)
14. 1 tool kit, 1 violet crystal cluster (12 energy)
15. 1 zodiac lantern (32 energy)
16. 1 violet geode, 1 book (20 energy)
17. 1 bookshelf (16 energy)
18. 1 zodiac lantern, 1 violet crystal cluster (40 energy)
19. 1 celestial star cluster, 1 violet geode (32 energy)
20. 1 floating crystal (32 energy)
21. 1 zodiac lantern, 1 celestial star cluster (48 energy)
22. 1 floating crystal, 1 celestial candle trio (48 energy)
23. 1 moon and stars ornament (64 energy)
24. 1 floating star lantern (64 energy)

**3. Rebuild the wheel**

1. 2 golden star charm (4 energy)
2. 1 polished celestial crystal (4 energy)
3. 1 crescent moon charm (4 energy)
4. 1 shooting star, 1 golden star charm (10 energy)
5. 1 celestial candle trio (16 energy)
6. 1 celestial earrings (8 energy)
7. 1 book stack (8 energy)
8. 1 violet geode (16 energy)
9. 1 moonstone ring (16 energy)
10. 1 stack of planks, 1 crescent moon charm (12 energy)
11. 1 celestial star cluster, 1 moon candle (24 energy)
12. 1 moonstone ring, 1 violet crystal cluster (24 energy)
13. 1 zodiac lantern (32 energy)
14. 1 zodiac bracelet (32 energy)
15. 1 tool kit, 1 celestial earrings (12 energy)
16. 1 floating crystal (32 energy)
17. 1 golden crescent, 1 celestial earrings (40 energy)
18. 1 zodiac bracelet, 1 celestial candle trio (48 energy)
19. 1 bookshelf (16 energy)
20. 1 constellation necklace (64 energy)
21. 1 floating crystal, 1 celestial star cluster (48 energy)
22. 1 constellation necklace, 1 book (68 energy)
23. 1 floating star lantern (64 energy)
24. 1 celestial locket (128 energy)

**4. Restore the library**

1. 2 zodiac sketch (4 energy)
2. 1 celestial earrings (8 energy)
3. 1 constellation scroll (4 energy)
4. 1 violet crystal cluster, 1 zodiac sketch (10 energy)
5. 1 celestial star cluster (16 energy)
6. 1 birth chart (8 energy)
7. 1 celestial candle trio, 1 book (20 energy)
8. 1 celestial map (16 energy)
9. 1 stack of planks, 1 hammer (10 energy)
10. 1 moonstone ring, 1 constellation scroll (20 energy)
11. 1 celestial map, 1 violet crystal cluster (24 energy)
12. 1 floating crystal (32 energy)
13. 1 astrology journal (32 energy)
14. 1 book stack, 1 birth chart (16 energy)
15. 1 zodiac lantern (32 energy)
16. 1 zodiac bracelet (32 energy)
17. 1 zodiac handbook (64 energy)
18. 1 grand zodiac atlas (512 energy)
19. 1 golden crescent, 1 celestial map (48 energy)
20. 1 bookshelf (16 energy)
21. 1 zodiac handbook, 1 moonstone ring (80 energy)
22. 1 enchanted star tome (128 energy)
23. 1 zodiac lantern, 1 violet geode (48 energy)
24. 1 constellation necklace (64 energy)

**5. Wake a guardian**

1. 2 celestial feather (4 energy)
2. 1 constellation scroll (4 energy)
3. 1 tiny star filled nest (4 energy)
4. 1 celestial earrings, 1 celestial feather (10 energy)
5. 1 celestial candle trio (16 energy)
6. 1 celestial egg (8 energy)
7. 1 violet geode (16 energy)
8. 1 book, 1 birth chart (12 energy)
9. 1 glowing constellation egg (16 energy)
10. 1 celestial star cluster, 1 tiny star filled nest (20 energy)
11. 1 stack of planks, 1 moon candle (16 energy)
12. 1 zodiac bracelet (32 energy)
13. 1 enchanted zodiac egg (32 energy)
14. 1 tool kit, 1 celestial egg (12 energy)
15. 1 astrology journal (32 energy)
16. 1 floating crystal (32 energy)
17. 1 cracked magical egg (64 energy)
18. 1 zodiac guardian summoning orb (512 energy)
19. 1 zodiac lantern, 1 celestial map (48 energy)
20. 1 bookshelf (16 energy)
21. 1 cracked magical egg, 1 celestial star cluster (80 energy)
22. 1 sleeping star spirit (128 energy)
23. 1 zodiac bracelet, 1 violet geode (48 energy)
24. 1 zodiac handbook (64 energy)

**6. Light the star ceiling**

1. 1 celestial star cluster (16 energy)
2. 1 violet geode, 1 moon candle (24 energy)
3. 1 celestial map (16 energy)
4. 1 glowing constellation egg (16 energy)
5. 1 moonstone ring, 1 book (20 energy)
6. 1 floating crystal (32 energy)
7. 1 golden crescent (32 energy)
8. 1 stack of planks, 1 celestial egg (16 energy)
9. 1 zodiac lantern (32 energy)
10. 1 astrology journal, 1 celestial earrings (40 energy)
11. 1 crystal obelisk (64 energy)
12. 1 moon and stars ornament (64 energy)
13. 1 tool kit, 1 violet geode (20 energy)
14. 1 enchanted zodiac egg (32 energy)
15. 1 zodiac bracelet, 1 celestial candle trio (48 energy)
16. 1 moon and stars ornament, 1 book stack (72 energy)
17. 1 bookshelf (16 energy)
18. 1 crown of the cosmos (512 energy)
19. 1 celestial orb (128 energy)
20. 1 floating star lantern (64 energy)
21. 1 astrology journal, 1 glowing constellation egg (48 energy)
22. 1 celestial tiara (128 energy)
23. 1 crystal obelisk, 1 moonstone ring (80 energy)
24. 1 enchanted crystal sphere (256 energy)

## The twelve guardians

The first guardian hatches at the end of stage 5. The summoning orb is used for it: the egg of the
chosen sign appears, cracks open in a burst of stars, and the guardian settles on the cushion. Its
medallion flies to its place on the wheel.

The other eleven wait until the room is finished. The six generators stay on the board, and the
player can wake the eggs in any order, so nobody gets the same one twice. A tap on the guardian in
the courtyard shows the eggs, and a small mark appears when one can wake. Each asks for four pieces, 144 energy in all:

| Signs | Asks for |
| ----- | -------- |
| Fire: Aries, Leo, Sagittarius | Celestial candle trio, zodiac lantern, golden crescent, cracked magical egg |
| Earth: Taurus, Virgo, Capricorn | Violet geode, floating crystal, golden crescent, cracked magical egg |
| Air: Gemini, Libra, Aquarius | Celestial map, astrology journal, golden crescent, cracked magical egg |
| Water: Cancer, Scorpio, Pisces | Moonstone ring, zodiac bracelet, golden crescent, cracked magical egg |

The guide suggests more orbs or star quests for these. An orb costs 512 energy, and eleven would
take longer than the room itself, so these are star quests.

Three chains do not reach their last piece in the room. Those are the big wishes on the way:

| Guardians awake | The wish | What happens |
| --------------- | -------- | ------------ |
| 4 | Eternal starlight | The candles in the room burn with small stars |
| 8 | Heart of the universe | The mosaic glows, one sign after the other |
| 12 | Amulet of the twelve | The wheel turns once, all the way round, and all twelve gather for a moment |

That is another 3120 energy, with no hurry and no end date. New shelves arrive as before, side by side
with the guardians.

| Sign | Guardian | Sign | Guardian |
| ---- | -------- | ---- | -------- |
| Aries | Fire ram | Libra | Twin enchanted owls |
| Taurus | Moss baby bull | Scorpio | Amethyst scorpion |
| Gemini | Twin dragons, Castor and Pollux | Sagittarius | Baby winged horse |
| Cancer | Moon crystal crab | Capricorn | Little sea-goat |
| Leo | Golden lion cub | Aquarius | Water spirit |
| Virgo | Flower fairy | Pisces | Twin enchanted koi |

“The twelve signs” is the collection, with an egg for each sign that still sleeps. There the
player chooses who lies on the cushion. **The chosen guardian also sits in the courtyard**, as the
keepsake from this room.

## Merge chains

Six new chains with ten levels each. The wood, tool and book chains are used as they are, and no
other old pieces return.

| Level | Stardust | Lights | Crystals | Jewellery | Knowledge | Guardians |
| ----- | -------- | ------ | -------- | --------- | --------- | --------- |
| 1 | Golden stardust | Candle wick | Violet shard | Golden bead | Blank parchment | Star fragment |
| 2 | Stardust pouch | Small purple candle | Moonstone | Golden star charm | Zodiac sketch | Celestial feather |
| 3 | Fallen star | Golden star candle | Polished celestial crystal | Crescent moon charm | Constellation scroll | Tiny star filled nest |
| 4 | Shooting star | Moon candle | Violet crystal cluster | Celestial earrings | Birth chart | Celestial egg |
| 5 | Celestial star cluster | Celestial candle trio | Violet geode | Moonstone ring | Celestial map | Glowing constellation egg |
| 6 | Golden crescent | Zodiac lantern | Floating crystal | Zodiac bracelet | Astrology journal | Enchanted zodiac egg |
| 7 | Moon and stars ornament | Floating star lantern | Crystal obelisk | Constellation necklace | Zodiac handbook | Cracked magical egg |
| 8 | Celestial tiara | Enchanted moon lamp | Celestial orb | Celestial locket | Enchanted star tome | Sleeping star spirit |
| 9 | Enchanted star crown | Golden celestial candelabra | Enchanted crystal sphere | Enchanted zodiac pendant | Book of the twelve signs | Awakened star spirit |
| 10 | Crown of the cosmos | Eternal starlight | Heart of the universe | Amulet of the twelve | Grand zodiac atlas | Zodiac guardian summoning orb |

Five drawings have the same name as a piece from an older room, so those pieces get new names in
the game: golden stardust, violet shard, violet crystal cluster, violet geode and golden star
charm. The files keep `zodiac-` first in their names, so nothing old is overwritten.

## Generators

| Generator | Makes | Arrives in stage | Built from |
| --------- | ----- | ---------------- | ---------- |
| Stardust chest | Golden stardust | 1 | Wood |
| Candle cabinet | Candle wick | 1 | Wood |
| Crystal cabinet | Violet shard | 2 | Wood |
| Enchanted jewellery box | Golden bead | 3 | Wood |
| Astrologer’s desk | Blank parchment | 4 | Wood |
| Celestial nest | Star fragment | 5 | Basket |

They grow like the others, to 25, 40 and 100 pieces. With the twig tree, toolbox and inkwell there
are 9 at once, as in the last room. The guide lets the chains follow the stages, but the crystals
arrive early, as the ceiling needs large ones.

## The room

The room was tried out with the guide’s positions. There the mosaic stands up like a plate, the
wheel covers the ceiling, and the shrine covers the lanterns. These positions, tried on the same
picture, keep everything apart. They are measured like the guide’s, from the top left corner.

| Station | Held by | X | Y | Width |
| ------- | ------- | --- | --- | ----- |
| Star ceiling | Middle | 0.50 | 0.125 | 27% |
| Floor mosaic, pressed flat to 42% of its height | Middle | 0.47 | 0.83 | 50% |
| Zodiac wheel | Foot | 0.50 | 0.70 | 25% |
| Library | Foot | 0.17 | 0.73 | 20% |
| Lanterns | Foot | 0.70 | 0.74 | 12% |
| Guardian shrine | Foot | 0.85 | 0.93 | 24% |
| Guardian on the cushion | Foot | 0.87 | 0.835 | 13% |

Claude makes the eight room pictures from the drawings: the overgrown room, the cleared room, and
one for each finished stage. Medallions and guardians are placed on top, as they differ for each player.

## What moves

| What | How | From stage |
| ---- | --- | ---------- |
| The window | A star falls now and then | Start |
| Golden dust | Drifts slowly through the room | Start |
| The lanterns | Flicker softly | 2 |
| The chosen sign | A slow, golden glow on the wheel | 3 |
| The guardian | Breathes and bobs gently on the cushion | 5 |
| The star ceiling | Stars twinkle, one by one | 6 |

Players who ask their device for less motion see a still room.

## New in the game

- **Choosing a sign**, with the twelve medallions on one card.
- **A present halfway** through a stage.
- **Hatching an egg.**
- **The collection** behind the wheel, and star quests that run beside the shelves.
- **A keepsake that can be changed** in the courtyard.

## Order of building

1. Done: the room with six stages, chains, generators and room pictures, and a `?zodiac` test game.
2. Done: the sign, the first egg and the medallion on the wheel.
3. Done: the other eleven guardians, the collection, the three wishes and the courtyard.

## Drawing list

Nothing is missing. All 133 drawings are in `art/zodiac/`, in the right sizes and with clear
backgrounds. Among them are a medium and a large version of each of the six generators, so these have
no size stars, and `zodiac-door.png`, the book that opens the room.

## Decided

- The room takes 5912 energy, about 18 days.
- It lies behind one of Juniper’s books, and later rooms can open the same way.
- The other eleven guardians come after the room is finished, as small star quests.
