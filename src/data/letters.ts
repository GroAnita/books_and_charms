import type { Answers } from "../systems/letterSystem";

/** Who can write. Their portraits are in public/assets/portraits/. */
export const writers = {
  elara: { name: "Elara", portrait: "witch" },
  rowan: { name: "Rowan", portrait: "warlock" },
  both: { name: "Elara and Rowan", portrait: "elara-rowan" },
};

export interface Letter {
  /** Counted from 1. */
  number: number;
  from: keyof typeof writers;
  /** A new line begins a new paragraph. */
  text: string | ((answers: Answers) => string);
  /** The generator that makes the first of these comes with the letter. */
  needs: { itemId: string; count: number }[];
  /** What the player can answer, when the letter asks something. */
  answers?: [string, string];
  /** A present, named after a file in public/assets/ui/. */
  keepsake?: { picture: string; name: string };
}

/** How many letters there are in each term. */
export const TERM = 8;
export const terms = [
  "The first students",
  "The humming cupboard",
  "The Moonlight Fair",
];

/** What the player called the mandrake in the fourth letter. */
const mandrake = (answers: Answers) =>
  answers[4] === 1 ? "Sir Grumbles" : "Button";

type Draft = Omit<Letter, "number" | "needs"> & {
  needs: Record<string, number>;
};

/** The story is planned in LETTERS.md. New letters can be added at the end. */
const drafts: Draft[] = [
  {
    from: "elara",
    text:
      "Dear friend. The classroom you restored has been discovered. Three students were waiting outside it this morning, and one of them was asleep on the mat. Could you send us something for them to read?",
    needs: { "scroll-bundle": 1, booklet: 1 },
  },
  {
    from: "rowan",
    text:
      "Hello! Elara has the students until noon, and I have them after. Nobody warned them. We are one wand short, and also one shelf.",
    needs: { "rune-wand": 1, plank: 1 },
  },
  {
    from: "elara",
    text:
      "The smallest one is called Tempest, and asks more questions than the library can answer. Today’s was whether plants mind being looked at. Please send something to look at, and something to sit on.",
    needs: { "herb-bouquet": 1, log: 1 },
  },
  {
    from: "rowan",
    text:
      "A mandrake has moved into my left boot. It would like a warm drink and a small fence. Elara says that it needs a name before it will listen. You choose. I have only thought of rude ones.",
    needs: { "bubbling-brew": 1, plank: 1 },
    answers: ["Button", "Sir Grumbles"],
  },
  {
    from: "elara",
    text: (answers) =>
      `${mandrake(answers)} now answers to its name, which is more than I can say for the students. Tomorrow is their first flying lesson. We have plenty of courage, but not enough brooms.`,
    needs: { "simple-broom": 1, "tool-kit": 1 },
  },
  {
    from: "rowan",
    text:
      "The flying lesson went well. Everybody came down. Tempest came down last, in the pond, holding a shiny stone, and wants to know if there are more. I also need something to write the report in. I shall keep it short.",
    needs: { "rune-set": 1, booklet: 1 },
  },
  {
    from: "elara",
    text:
      "A secret: the students are making something for you, and I am to pretend that I do not know. They have used all our paper. Please send more before they start on the walls.",
    needs: { "scroll-bundle": 1, book: 1 },
  },
  {
    from: "both",
    text:
      "The first term is over, and the students have drawn your portrait. We think it is you. It could also be a very kind bookshelf. We are building a frame for our copy. The other one is yours.",
    needs: { "rune-wand": 1, "plank-stack": 1 },
    keepsake: { picture: "keepsake-drawing", name: "The students’ drawing" },
  },
  {
    from: "elara",
    text:
      "Happy new term! One of our cupboards has begun to hum. I believe that Rowan left something in it. Rowan believes that I did. Do you have something calm to keep it company, and a hammer for the hinges?",
    needs: { mandrake: 1, hammer: 1 },
  },
  {
    from: "rowan",
    text:
      "You will have heard about the cupboard. I have never hummed anything into it on purpose. I have a potion that makes things tell the truth, but I need another bottle. The last one told me the truth about my hat.",
    needs: { "witch-elixir": 1, plank: 1 },
  },
  {
    from: "elara",
    text:
      "The cupboard now hums louder, and truthfully. Tempest says that it knows two songs. Nobody can sleep, so we are all reading. Please send something long.",
    needs: { spellbook: 1, "book-stack": 1 },
  },
  {
    from: "rowan",
    text:
      "We have drawn a line down the middle of the staff room. Elara has the kettle, and I have the biscuits. It is a very sad arrangement. A pendulum is fair to everybody, so please send one. And whom do you believe?",
    needs: { pendulum: 1, "tool-kit": 1 },
    answers: ["Elara, of course", "Rowan, this time"],
  },
  {
    from: "elara",
    text: (answers) =>
      [
        answers[12] === 1
          ? "Rowan has framed your answer. It hangs above my kettle."
          : "Thank you for your answer. I have only read it aloud twice.",
        "The cupboard has moved to the second floor by itself. We need something fast to follow it with, and something to mend the stairs.",
      ].join("\n"),
    needs: { "ribbon-broom": 1, "plank-stack": 1 },
  },
  {
    from: "rowan",
    text:
      "Tempest sat down in front of the cupboard and hummed back, and it opened! Inside were forty years of lost property and a very old music box. So we were both wrong. We have not agreed on anything this much for ages.",
    needs: { "crystal-wand": 1, book: 1 },
  },
  {
    from: "elara",
    text:
      "The line on the floor is gone. Rowan brought the biscuits, and I put the kettle on. We are sending the lost things home, with flowers. One glove belonged to a teacher who retired before I was born. He cried a little, in a nice way.",
    needs: { "herb-bouquet": 2, "book-stack": 1 },
  },
  {
    from: "rowan",
    text: (answers) =>
      `Tonight is the concert! The cupboard sings, Tempest turns the pages, and ${mandrake(answers)} has promised not to bite anybody important. We only need a stage, and something for sore throats. The music box is for you. It knows three songs now.`,
    needs: { "witch-elixir": 1, "plank-stack": 1 },
    keepsake: { picture: "keepsake-music-box", name: "The music box" },
  },
  {
    from: "elara",
    text:
      "Tempest has found an old poster behind the cupboard. The academy used to hold a Moonlight Fair, and the last one was forty years ago. The students looked at me. I looked at Rowan. So we are holding a fair, and we begin with the flowers.",
    needs: { moonflower: 1, plank: 1 },
  },
  {
    from: "rowan",
    text:
      "I am in charge of the fireworks, and Elara is in charge of me. We both think that this is wise.",
    needs: { "moonglow-potion": 1, "tool-kit": 1 },
  },
  {
    from: "elara",
    text:
      "The students want a bookstall, with books that they have written themselves. Tempest’s is called “Questions”. It is very good, and stops in the middle of a",
    needs: { "spellbook-stack": 1, book: 1 },
  },
  {
    from: "rowan",
    text:
      "How should a fair begin? Half of the students want a broom race, and the other half a lantern song. I wanted biscuits, but I was not counted. You decide!",
    needs: { "flying-broom": 1, "plank-stack": 1 },
    answers: ["A broom race", "A lantern song"],
  },
  {
    from: "elara",
    text:
      "The invitations have gone out by owl. The owls would like signposts, as they always do. And do you have a mirror that can show tomorrow’s weather? Ours only shows yesterday’s, and is smug about it.",
    needs: { "magic-mirror": 1, "plank-stack": 1 },
  },
  {
    from: "rowan",
    text: (answers) =>
      `The fireworks have been tested. Indoors. The ceiling had needed a change for years. ${mandrake(answers)} slept through it all in my boot. Could you help us to put the stars back up, and the bookshelf?`,
    needs: { "enchanted-wand": 1, bookshelf: 1 },
  },
  {
    from: "elara",
    text:
      "Tomorrow is the day. Everything is ready, so nobody can sit still. Rowan has been polishing the same spoon since breakfast. Tempest asked if you were coming. I said that you have been here all along.",
    needs: { "moonflower-vine": 1, log: 1 },
  },
  {
    from: "both",
    text: (answers) =>
      [
        answers[20] === 1
          ? "What a start! When the lanterns went up, the cupboard sang loudest of all."
          : "What a start! Tempest won the race, by falling off in the right direction.",
        "Three hundred guests are here, and they all want to know who mended the classroom. We need one last firework, and a guest book with room for your name on the first page. This lantern is yours. Come and see us whenever you like.",
      ].join("\n"),
    needs: { "dragonfire-potion": 1, "book-stack": 1 },
    keepsake: { picture: "keepsake-lantern", name: "The lantern from the fair" },
  },
];

export const letters: Letter[] = drafts.map(({ needs, ...letter }, index) => ({
  ...letter,
  number: index + 1,
  needs: Object.entries(needs).map(([itemId, count]) => ({ itemId, count })),
}));
