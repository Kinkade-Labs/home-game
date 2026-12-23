/**
 * Everyone who can be sent out: their numbers, their joke (the **quirk**) and their **power**.
 * What the quirks and powers do is in behaviour.ts, by the same id.
 *
 * To add someone: a new entry here, a power and a quirk in behaviour.ts if they need new ones, and
 * nothing else; without art they're drawn as a painted board with a hole for the face. When their
 * art is ready, see apps/web/src/arcade/rat-and-man/art/README.md.
 */
import type { Kingdom, Role } from "./types";

export interface Character {
  id: string;
  /** The character's own name. An open spot is called by its animal. */
  name: string;
  /** The friend they really are: shown small, under their picture and on their detail card. */
  person?: string;
  title: string;
  kingdom: Kingdom;
  animal: string;
  role: Role;
  /** What they do unprompted, if it isn't what their role does. */
  usual?: "mine";
  /**
   * `ready`: finished art of a real friend. `pending`: this friend's art is still to come.
   * `open`: nobody's yet, and anyone in the group may claim it. `none`: nobody in particular.
   */
  face: "ready" | "pending" | "open" | "none";
  cost: number;
  hp: number;
  damage: number;
  /** Seconds between attacks. */
  every: number;
  range: number;
  speed: number;
  /** The share of an ordinary hit that bounces off. Magic ignores it. */
  armour: number;
  magic?: boolean;
  /** Hits everyone this close to the target too. */
  splash?: number;
  big?: boolean;
  flies?: boolean;
  /** Out of five, for the card. */
  stats: { attack: number; defense: number; magic: number; speed: number };
  joke: string;
  /** What they're for, when it isn't fighting. */
  job?: { name: string; about: string };
  quirk: { name: string; about: string } | null;
  power: { name: string; about: string; cooldown: number } | null;
  says: { arrive: string[]; power: string[]; quirk: string[]; die: string[] };
}

const GOLD_RUNNER = {
  name: "Token runner",
  about:
    "Sneaks into the enemy castle, grabs their tokens and runs them home, where they're worth 50% more.",
};

const men: Character[] = [
  {
    id: "townsman",
    name: "Townsman",
    title: "Foot soldier",
    kingdom: "men",
    animal: "man",
    role: "fighter",
    face: "none",
    cost: 17,
    hp: 74,
    damage: 9.7,
    every: 0.9,
    range: 16,
    speed: 44,
    armour: 0.05,
    stats: { attack: 1, defense: 1, magic: 0, speed: 3 },
    joke: "Has a pitchfork, a bucket for a hat, and no idea what the plan is.",
    quirk: null,
    power: null,
    says: {
      arrive: ["Am I paid for this?", "For the Keep!", "Which way's rat?"],
      power: [],
      quirk: [],
      die: ["Tell my wife I folded", "Worth it?"],
    },
  },
  {
    id: "hunter",
    name: "The Mane Event",
    person: "Hunter",
    title: "Lion",
    kingdom: "men",
    animal: "lion",
    role: "fighter",
    face: "ready",
    cost: 231,
    hp: 649,
    damage: 42.4,
    every: 1,
    range: 24,
    speed: 54,
    armour: 0.15,
    splash: 26,
    big: true,
    stats: { attack: 5, defense: 4, magic: 0, speed: 3 },
    joke: "Majestic. Unstoppable. Paying for a dog's Prozac.",
    quirk: {
      name: "Dex's Prozac",
      about:
        "His dog Dex is scared of everything, and the Prozac isn't cheap. Every 15 seconds he's out, it costs you 12 tokens.",
    },
    power: {
      name: "Roar",
      about:
        "Everything small nearby turns and runs, and your team hits a third harder for five seconds.",
      cooldown: 16,
    },
    says: {
      arrive: ["You're welcome.", "I'll handle it."],
      power: ["ROOOAR", "RAAAWR"],
      quirk: ["Dex needs his Prozac", "Vet bill. Again.", "It's for the dog"],
      die: ["Rigged.", "I had outs…"],
    },
  },
  {
    id: "sol",
    name: "Saint Munch",
    person: "Sol",
    title: "Holy caterpillar",
    kingdom: "men",
    animal: "caterpillar",
    role: "fighter",
    face: "ready",
    cost: 79,
    hp: 351,
    damage: 4.6,
    every: 1.3,
    range: 18,
    speed: 25,
    armour: 0.1,
    stats: { attack: 1, defense: 4, magic: 4, speed: 1 },
    joke: "Impossibly unbothered. Give him a minute. It's worth it.",
    quirk: {
      name: "Metamorphosis",
      about: "Keep him alive for 40 seconds and he becomes a butterfly that rains down magic.",
    },
    power: {
      name: "Nap wall",
      about: "Falls asleep in the way, nearly unkillable. Friends resting beside him heal.",
      cooldown: 14,
    },
    says: {
      arrive: ["No rush.", "I'll get there."],
      power: ["zzz…", "Wake me at the river"],
      quirk: ["BEHOLD", "I have ascended"],
      die: ["It's all good, man", "Unbothered…"],
    },
  },
  {
    id: "charlie",
    name: "Hopscotch",
    person: "Charlie",
    title: "Messenger rabbit",
    kingdom: "men",
    animal: "rabbit",
    role: "thief",
    face: "ready",
    cost: 58,
    hp: 117,
    damage: 8.3,
    every: 0.7,
    range: 16,
    speed: 88,
    armour: 0,
    stats: { attack: 1, defense: 1, magic: 0, speed: 5 },
    joke: "Fastest guy in the kingdom, and he always has news.",
    job: GOLD_RUNNER,
    quirk: {
      name: "Duck and cover",
      about:
        "Quick as anything. When something big swings at him he ducks, and barely takes a scratch.",
    },
    power: {
      name: "Express delivery",
      about: "Runs twice as fast and leaves a smoke trail. Anyone who chases him gets lost in it.",
      cooldown: 12,
    },
    says: {
      arrive: ["Urgent news!", "In, out, nobody sees me"],
      power: ["Express delivery!", "Too slow!"],
      quirk: ["Missed me!", "Nice try!"],
      die: ["Message… delivered", "Worth the trip"],
    },
  },
  {
    id: "connor",
    name: "Lord Plumington",
    person: "Connor",
    title: "Peacock of the Keep",
    kingdom: "men",
    animal: "peacock",
    role: "fighter",
    face: "ready",
    cost: 113,
    hp: 287,
    damage: 15.7,
    every: 1.1,
    range: 62,
    speed: 44,
    armour: 0.1,
    stats: { attack: 2, defense: 3, magic: 4, speed: 3 },
    joke: "Best dressed on any battlefield. You can't stop looking.",
    quirk: {
      name: "Vain",
      about: "Enemies near him slow down to stare.",
    },
    power: {
      name: "The full display",
      about:
        "Fans every feather. Up to three enemy minions nearby are so dazzled they switch to your side, and everyone else stops to stare.",
      cooldown: 18,
    },
    says: {
      arrive: ["Do NOT touch the vest"],
      power: ["Feast your eyes.", "Yes. Look at me."],
      quirk: [],
      die: ["My feathers!", "Not the face!"],
    },
  },
  {
    id: "max",
    name: "Barnaby Plan",
    person: "Max",
    title: "Bear with a plan",
    kingdom: "men",
    animal: "bear",
    role: "fighter",
    face: "pending",
    cost: 143,
    hp: 458,
    damage: 22.1,
    every: 1.2,
    range: 22,
    speed: 44,
    armour: 0.25,
    big: true,
    stats: { attack: 3, defense: 5, magic: 0, speed: 2 },
    joke: "The guy who usually has a plan. Usually.",
    quirk: {
      name: "Level-headed",
      about: "Anyone fighting beside him takes a quarter less damage.",
    },
    power: {
      name: "The plan",
      about:
        "Calls the play: everyone nearby charges the biggest enemy together, hitting half again as hard.",
      cooldown: 20,
    },
    says: {
      arrive: ["Okay. Here's the plan.", "Stay close."],
      power: ["Trust the plan!", "Now, now, now!"],
      quirk: [],
      die: ["That… wasn't the plan"],
    },
  },
  {
    id: "tortoise",
    name: "The Tortoise",
    title: "Open spot",
    kingdom: "men",
    animal: "tortoise",
    role: "fighter",
    face: "open",
    cost: 69,
    hp: 447,
    damage: 16.6,
    every: 1.4,
    range: 18,
    speed: 28,
    armour: 0.55,
    stats: { attack: 1, defense: 5, magic: 0, speed: 1 },
    joke: "Thinks it through. All of it. Every time.",
    quirk: {
      name: "Turtled",
      about: "Now and then falls on their back and can't get up for three seconds.",
    },
    power: {
      name: "Into the shell",
      about: "Barely takes a scratch for five seconds, and the rats can't look away.",
      cooldown: 16,
    },
    says: {
      arrive: ["…thinking…", "Time, please."],
      power: ["Nope. Closed."],
      quirk: ["Little help?", "Not again"],
      die: ["I needed… more time"],
    },
  },
  {
    id: "rooster",
    name: "The Rooster",
    title: "Open spot",
    kingdom: "men",
    animal: "rooster",
    role: "fighter",
    face: "open",
    cost: 42,
    hp: 140,
    damage: 12,
    every: 0.6,
    range: 17,
    speed: 58,
    armour: 0,
    stats: { attack: 3, defense: 1, magic: 0, speed: 4 },
    joke: "Loudest at the table, and everyone is glad they came.",
    quirk: {
      name: "Tilt",
      about: "Under half health, they hit twice as hard.",
    },
    power: {
      name: "Wake-up call",
      about:
        "Snaps every friend nearby out of whatever's got them, and gets everyone moving faster.",
      cooldown: 13,
    },
    says: {
      arrive: ["LET'S GOOO", "Who wants some?"],
      power: ["COCK-A-DOODLE-DOO"],
      quirk: ["OH IT'S ON", "I'm FINE. I'm not tilted."],
      die: ["ONE TIME!", "So unlucky"],
    },
  },
  {
    id: "payton",
    name: "Billy the Faint",
    person: "Payton",
    title: "Fainting goat",
    kingdom: "men",
    animal: "goat",
    role: "fighter",
    face: "pending",
    cost: 76,
    hp: 250,
    damage: 32.2,
    every: 1.3,
    range: 20,
    speed: 54,
    armour: 0.05,
    stats: { attack: 4, defense: 2, magic: 0, speed: 3 },
    joke: "Brave in every situation except one: the Demon.",
    quirk: {
      name: "Easily spooked",
      about: "Faints when the Demon gets close, or when something blows up right beside him.",
    },
    power: {
      name: "Sheer panic",
      about: "Bolts, screaming. He flattens whatever is in the way and stuns whoever he runs past.",
      cooldown: 11,
    },
    says: {
      arrive: ["Is he here?", "Where's the demon?"],
      power: ["NOPE NOPE NOPE", "AAAAAAH"],
      quirk: ["*faints*", "It's HIM"],
      die: ["Told you he'd be here"],
    },
  },
  {
    id: "david",
    name: "Professor Hoot",
    person: "David",
    title: "Owl, and everyone's teacher",
    kingdom: "men",
    animal: "owl",
    role: "fighter",
    face: "pending",
    cost: 157,
    hp: 181,
    damage: 22.1,
    every: 1.8,
    range: 95,
    speed: 40,
    armour: 0,
    magic: true,
    splash: 28,
    flies: true,
    stats: { attack: 3, defense: 1, magic: 5, speed: 3 },
    joke: "Everybody's favourite teacher. The townsmen would do anything for him.",
    quirk: { name: "Good teacher", about: "Townsmen near him hit a third harder." },
    power: {
      name: "School bus",
      about: "The bus plows up the field and drops off five townsmen.",
      cooldown: 24,
    },
    says: {
      arrive: ["Good morning, class", "Buddy system, everyone!"],
      power: ["Everybody on the bus!", "Field trip!"],
      quirk: [],
      die: ["Class dismissed"],
    },
  },
  {
    id: "bus",
    name: "School bus",
    title: "The Professor's ride",
    kingdom: "men",
    animal: "bus",
    role: "fighter",
    face: "none",
    cost: 0,
    hp: 638,
    damage: 0,
    every: 9,
    range: 10,
    speed: 0,
    armour: 0.5,
    big: true,
    stats: { attack: 0, defense: 5, magic: 0, speed: 5 },
    joke: "Please remain seated.",
    quirk: null,
    power: null,
    says: { arrive: [], power: [], quirk: [], die: [] },
  },
];

const rats: Character[] = [
  {
    id: "rat",
    name: "Rat",
    title: "Foot soldier",
    kingdom: "rats",
    animal: "rat",
    role: "fighter",
    face: "none",
    cost: 12,
    hp: 53,
    damage: 7,
    every: 0.75,
    range: 15,
    speed: 57,
    armour: 0,
    stats: { attack: 1, defense: 1, magic: 0, speed: 3 },
    joke: "There's always one more.",
    quirk: null,
    power: null,
    says: {
      arrive: ["Squeak!", "For the Crown!", "Cheese?"],
      power: [],
      quirk: [],
      die: ["Eek", "Avenge me"],
    },
  },
  {
    id: "sam",
    name: "The Dirty Rat King",
    person: "Sam",
    title: "Ruler of the sewer",
    kingdom: "rats",
    animal: "rat king",
    role: "fighter",
    face: "ready",
    cost: 176,
    hp: 440,
    damage: 30,
    every: 1.4,
    range: 78,
    speed: 42,
    armour: 0.1,
    splash: 28,
    big: true,
    stats: { attack: 4, defense: 4, magic: 3, speed: 2 },
    joke: "Rules the sewer in style. Never far from a snack.",
    quirk: {
      name: "Cheese break",
      about: "Every so often he stops for cheese, whatever's going on. Hit him then.",
    },
    power: {
      name: "Release the rats",
      about: "Four more rats, right now.",
      cooldown: 17,
    },
    says: {
      arrive: ["Bow.", "Who invited the lion?"],
      power: ["Get them, my pretties!", "More rats!"],
      quirk: ["Mmm. Gouda.", "Hold on. Cheese."],
      die: ["I'LL BE BACK", "My crown!"],
    },
  },
  {
    id: "jack",
    name: "El Taquero",
    person: "Jack",
    title: "Rat with a taco cart",
    kingdom: "rats",
    animal: "rat with a taco cart",
    role: "support",
    face: "ready",
    cost: 90,
    hp: 207,
    damage: 9,
    every: 1.2,
    range: 18,
    speed: 40,
    armour: 0.1,
    stats: { attack: 1, defense: 3, magic: 4, speed: 2 },
    joke: "Just trying to get back to the taqueria.",
    quirk: {
      name: "Lunch break",
      about: "Heals everyone near the cart, then sits down for a taco and won't be moved.",
    },
    power: {
      name: "Taco Tuesday",
      about: "Tacos for everyone nearby. A big heal, all at once.",
      cooldown: 16,
    },
    says: {
      arrive: ["Tacos! Get your tacos!", "Coming through"],
      power: ["TACO TUESDAY!", "On the house!"],
      quirk: ["I'm on my break.", "*munch*"],
      die: ["Not the cart!", "Back to the taqueria…"],
    },
  },
  {
    id: "jake",
    name: "The Hype Man",
    person: "Jake",
    title: "Smooth-talking weasel",
    kingdom: "rats",
    animal: "weasel",
    role: "support",
    face: "pending",
    cost: 78,
    hp: 121,
    damage: 11,
    every: 1,
    range: 60,
    speed: 48,
    armour: 0,
    stats: { attack: 1, defense: 1, magic: 4, speed: 3 },
    joke: "The nicest thing anyone says all battle comes from him.",
    quirk: {
      name: "Good vibes",
      about:
        "Everyone near him hits a third harder. A team player: on his own, he heads back to the group.",
    },
    power: {
      name: "Charm offensive",
      about: "Three enemies are so flattered they forget to fight.",
      cooldown: 14,
    },
    says: {
      arrive: ["Let's GO, team!", "Love this for us"],
      power: ["Is that a new haircut?", "You look GREAT"],
      quirk: ["Back to the group!", "Wait for me!"],
      die: ["Great game, everyone"],
    },
  },
  {
    id: "skunk",
    name: "The Skunk",
    title: "Open spot",
    kingdom: "rats",
    animal: "skunk",
    role: "fighter",
    face: "open",
    cost: 102,
    hp: 135,
    damage: 13,
    every: 1.6,
    range: 80,
    speed: 40,
    armour: 0,
    magic: true,
    splash: 34,
    stats: { attack: 2, defense: 2, magic: 5, speed: 3 },
    joke: "Clears a room without trying.",
    quirk: {
      name: "Lingers",
      about: "Everyone they hit keeps losing health for a while.",
    },
    power: {
      name: "Crop dust",
      about: "Clears the room. Poisons and slows everything around them.",
      cooldown: 15,
    },
    says: {
      arrive: ["Is it warm in here?", "Wasn't me"],
      power: ["Oh NO", "Excuse me."],
      quirk: [],
      die: ["…it was me"],
    },
  },
  {
    id: "mole",
    name: "The Mole",
    title: "Open spot",
    kingdom: "rats",
    animal: "mole",
    role: "fighter",
    face: "open",
    cost: 66,
    hp: 157,
    damage: 28,
    every: 1,
    range: 17,
    speed: 50,
    armour: 0.05,
    stats: { attack: 4, defense: 2, magic: 0, speed: 3 },
    joke: "Always turns up where you least expect them.",
    quirk: {
      name: "Underground",
      about: "Tunnels to the fight. Nobody can touch them until they pop up.",
    },
    power: {
      name: "Sinkhole",
      about: "The ground gives way. Everyone close by is stuck.",
      cooldown: 14,
    },
    says: {
      arrive: ["Going under", "Can't see a thing"],
      power: ["Mind the gap!"],
      quirk: ["Boo!", "Surprise!"],
      die: ["Dug my own grave"],
    },
  },
  {
    id: "jason",
    name: "The Demon",
    person: "Jason",
    title: "Rolls the dice",
    kingdom: "rats",
    animal: "imp",
    role: "fighter",
    face: "pending",
    cost: 180,
    hp: 296,
    damage: 29,
    every: 1.15,
    range: 72,
    speed: 40,
    armour: 0.1,
    magic: true,
    splash: 26,
    stats: { attack: 5, defense: 3, magic: 5, speed: 2 },
    joke: "Could win the whole thing for you. Could also be the reason you lose it.",
    quirk: { name: "Unstable", about: "When he goes down he blows up, whoever is standing there." },
    power: {
      name: "Roll the die",
      about: "A six wipes out everyone nearby. A one goes off on his own team.",
      cooldown: 13,
    },
    says: {
      arrive: ["Feeling lucky?", "This'll be fun. Probably."],
      power: [],
      quirk: ["Uh oh"],
      die: ["Oops"],
    },
  },
  {
    id: "owen",
    name: "Big Swamp",
    person: "Owen",
    title: "Sewer gator",
    kingdom: "rats",
    animal: "alligator",
    role: "fighter",
    face: "pending",
    cost: 202,
    hp: 665,
    damage: 38,
    every: 1.2,
    range: 26,
    speed: 40,
    armour: 0.3,
    big: true,
    stats: { attack: 5, defense: 5, magic: 0, speed: 2 },
    joke: "Nobody has ever moved him against his will.",
    quirk: {
      name: "Cold-blooded",
      about: "Starts slow. The longer the fight goes, the harder he bites.",
    },
    power: {
      name: "Death roll",
      about: "Grabs one enemy and spins them around until they regret it.",
      cooldown: 15,
    },
    says: {
      arrive: ["*hiss*", "I'm here. Relax."],
      power: ["DEATH ROLL"],
      quirk: ["Warming up…"],
      die: ["See you later…"],
    },
  },
];

const wild: Character[] = [
  {
    id: "squirrel",
    name: "Squirrel",
    title: "Foot soldier",
    kingdom: "wild",
    animal: "squirrel",
    role: "fighter",
    face: "none",
    cost: 14,
    hp: 66,
    damage: 9.3,
    every: 0.7,
    range: 16,
    speed: 56,
    armour: 0,
    stats: { attack: 2, defense: 1, magic: 0, speed: 4 },
    joke: "Has already hidden your tokens and forgotten where.",
    quirk: null,
    power: null,
    says: {
      arrive: ["Nuts!", "Squirrels, assemble", "Mine!"],
      power: [],
      quirk: [],
      die: ["Aw, nuts"],
    },
  },
  {
    id: "nolan",
    name: "Old Wanderhoof",
    person: "Nolan",
    title: "Travelling moose",
    kingdom: "wild",
    animal: "moose",
    role: "fighter",
    usual: "mine",
    face: "pending",
    cost: 195,
    hp: 567,
    damage: 32.3,
    every: 1.25,
    range: 25,
    speed: 42,
    armour: 0.15,
    big: true,
    stats: { attack: 4, defense: 5, magic: 0, speed: 3 },
    joke: "A very big dude with a very big backpack. He's just passing through.",
    quirk: {
      name: "Wanderer",
      about:
        "Roams from token pile to token pile by himself. After a minute he heads home, and you get half his price back.",
    },
    power: {
      name: "Back in town",
      about: "Charges across the field and knocks everyone aside.",
      cooldown: 13,
    },
    says: {
      arrive: ["Hey! I'm in town!", "Just passing through"],
      power: ["COMING THROUGH", "BACK IN TOWN"],
      quirk: ["Welp, long drive home", "Come visit!"],
      die: ["Worth the trip"],
    },
  },
  {
    id: "bij",
    name: "Moonshine",
    person: "Bij",
    title: "Wolf, leader of the pack",
    kingdom: "wild",
    animal: "wolf",
    role: "fighter",
    face: "pending",
    cost: 122,
    hp: 327,
    damage: 30.1,
    every: 0.85,
    range: 18,
    speed: 52,
    armour: 0.05,
    stats: { attack: 4, defense: 3, magic: 0, speed: 4 },
    joke: "Good on his own. Trouble with friends.",
    quirk: { name: "Pack hunter", about: "Hits harder for every friend fighting beside him." },
    power: {
      name: "Howl",
      about: "Two wolves come running and fight beside him for a while.",
      cooldown: 18,
    },
    says: {
      arrive: ["Pack's here", "Let's hunt"],
      power: ["AWOOOOO"],
      quirk: [],
      die: ["Run with the pack for me"],
    },
  },
  {
    id: "ben",
    name: "Bad Beat",
    person: "Ben",
    title: "Honey badger",
    kingdom: "wild",
    animal: "honey badger",
    role: "fighter",
    face: "pending",
    cost: 117,
    hp: 392,
    damage: 30.1,
    every: 0.8,
    range: 18,
    speed: 48,
    armour: 0.1,
    stats: { attack: 5, defense: 3, magic: 0, speed: 4 },
    joke: "Lovely guy. Stand well back.",
    quirk: { name: "Sees red", about: "The more hurt he is, the faster he swings." },
    power: {
      name: "Berserk",
      about:
        "Nothing can take him down for four seconds. He goes for whoever is closest, friends included.",
      cooldown: 14,
    },
    says: {
      arrive: ["Who's first?", "Hold my drink"],
      power: ["RAAAAAGH", "CAN'T STOP"],
      quirk: [],
      die: ["That was awesome"],
    },
  },
  {
    id: "q",
    name: "The River Fox",
    person: "Q",
    title: "High roller",
    kingdom: "wild",
    animal: "fox",
    role: "fighter",
    face: "pending",
    cost: 75,
    hp: 256,
    damage: 33.4,
    every: 0.85,
    range: 18,
    speed: 54,
    armour: 0,
    stats: { attack: 4, defense: 2, magic: 0, speed: 4 },
    joke: "Never met a coin flip he didn't like.",
    quirk: { name: "Hot hand", about: "One hit in five lands for double." },
    power: {
      name: "All in",
      about: "For five seconds every hit is a coin flip: triple, or nothing.",
      cooldown: 12,
    },
    says: {
      arrive: ["Deal me in", "I like these odds"],
      power: ["ALL IN", "Let it ride!"],
      quirk: ["SHIP IT"],
      die: ["Worth the flip"],
    },
  },
  {
    id: "justin",
    name: "Spike",
    person: "Justin",
    title: "Hedgehog",
    kingdom: "wild",
    animal: "hedgehog",
    role: "fighter",
    face: "pending",
    cost: 87,
    hp: 273,
    damage: 21.5,
    every: 0.8,
    range: 17,
    speed: 44,
    armour: 0.2,
    stats: { attack: 2, defense: 4, magic: 0, speed: 4 },
    joke: "Friendly, easygoing, and covered in spikes.",
    quirk: { name: "Prickly", about: "Anyone who hits him up close gets pricked." },
    power: {
      name: "Bowling ball",
      about: "Curls up and rolls through a whole line of them.",
      cooldown: 10,
    },
    says: {
      arrive: ["Mind the spikes", "Hey everybody"],
      power: ["STRIIIKE!", "Rolling!"],
      quirk: [],
      die: ["Ouch, my turn"],
    },
  },
  {
    id: "raccoon",
    name: "The Raccoon",
    title: "Open spot",
    kingdom: "wild",
    animal: "raccoon",
    role: "thief",
    face: "open",
    cost: 50,
    hp: 131,
    damage: 10.8,
    every: 0.7,
    range: 16,
    speed: 78,
    armour: 0,
    stats: { attack: 1, defense: 1, magic: 0, speed: 5 },
    joke: "Just looking. Honest.",
    job: GOLD_RUNNER,
    quirk: {
      name: "Ooh, shiny",
      about: "Stops to count the tokens right after stealing them.",
    },
    power: {
      name: "Smash and grab",
      about: "A burst of speed, and nobody can see them.",
      cooldown: 13,
    },
    says: {
      arrive: ["Ooh, what's this?", "Just looking!"],
      power: ["Yoink", "You saw nothing"],
      quirk: ["One for me, one for me…"],
      die: ["I was gonna put it back"],
    },
  },
  {
    id: "possum",
    name: "The Possum",
    title: "Open spot",
    kingdom: "wild",
    animal: "possum",
    role: "fighter",
    face: "open",
    cost: 54,
    hp: 207,
    damage: 18.3,
    every: 0.9,
    range: 17,
    speed: 46,
    armour: 0.05,
    stats: { attack: 2, defense: 4, magic: 0, speed: 3 },
    joke: '"I\'m so card dead." Has aces.',
    quirk: {
      name: "Slow roll",
      about: "The first time they die, they were only pretending.",
    },
    power: {
      name: "Play dead",
      about: "Drops to the ground. Nobody can hit them, and they heal.",
      cooldown: 14,
    },
    says: {
      arrive: ["I've got nothing", "Probably folding"],
      power: ["Bleh.", "*dies*"],
      quirk: ["Got ya!", "Oh, I have it."],
      die: ["No, really this time"],
    },
  },
  {
    id: "wolf",
    name: "Wolf",
    title: "Moonshine's pack",
    kingdom: "wild",
    animal: "wolf",
    role: "fighter",
    face: "none",
    cost: 0,
    hp: 98,
    damage: 12.9,
    every: 0.7,
    range: 17,
    speed: 66,
    armour: 0,
    stats: { attack: 2, defense: 1, magic: 0, speed: 4 },
    joke: "Comes when called.",
    quirk: null,
    power: null,
    says: { arrive: [], power: [], quirk: [], die: [] },
  },
];

export const CHARACTERS: Character[] = [...men, ...rats, ...wild];
const byId = new Map(CHARACTERS.map((c) => [c.id, c]));

export function character(id: string): Character {
  const found = byId.get(id);
  if (!found) throw new Error(`No such character: ${id}`);
  return found;
}

export const isCharacter = (id: unknown): id is string => typeof id === "string" && byId.has(id);

/**
 * `ladder` is the order the computer's captains come in when you play against this kingdom: each
 * level is one of them to bust.
 */
export const KINGDOMS: Record<
  Kingdom,
  { name: string; short: string; soldier: string; ladder: string[] }
> = {
  men: {
    name: "Kingdom of Men",
    short: "Men",
    soldier: "townsman",
    ladder: "rooster charlie payton sol tortoise max david connor hunter".split(" "),
  },
  rats: {
    name: "The Rat Kingdom",
    short: "Rats",
    soldier: "rat",
    ladder: "jake mole jack skunk jason owen sam".split(" "),
  },
  wild: {
    name: "The Wild",
    short: "Wild",
    soldier: "squirrel",
    ladder: "raccoon q justin possum bij ben nolan".split(" "),
  },
};

export const ALL_KINGDOMS = Object.keys(KINGDOMS) as Kingdom[];
/** Everyone but this one, in a fixed order. */
export const others = (k: Kingdom) => ALL_KINGDOMS.filter((o) => o !== k);

/** How many characters you pack for a run, besides the foot soldiers. */
export const PACK_SIZE = 5;

/** Who a kingdom can pack: everyone but the foot soldier, less any switched off. */
export function packable(kingdom: Kingdom, off: ReadonlySet<string> = new Set()): Character[] {
  return CHARACTERS.filter((c) => c.kingdom === kingdom && c.face !== "none" && !off.has(c.id));
}

/** A sensible first pack: the friends whose art is ready, then the rest in order. */
export function defaultPack(kingdom: Kingdom, off?: ReadonlySet<string>): string[] {
  const all = packable(kingdom, off);
  const rank = (c: Character) => (c.face === "ready" ? 0 : c.face === "pending" ? 1 : 2);
  return [...all]
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, PACK_SIZE)
    .map((c) => c.id);
}
