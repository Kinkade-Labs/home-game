/**
 * A Song of Rat and Man: the words. Two to five **sides**, each playing one of the
 * **kingdoms** (men, rats, the wild; two sides may play the same one), fight over a meadow. Side 0
 * is at the bottom of the screen. With three or more it's a **ground war**, everyone against
 * everyone. A **character** is who can be sent out; a
 * **fighter** is one copy of them on the field. Distances are field units (the field is 400 by
 * 640), times are seconds since the battle began.
 */
export type Kingdom = "men" | "rats" | "wild";
export type Side = 0 | 1 | 2 | 3 | 4;

export interface Point {
  x: number;
  y: number;
}

/** What a character does when nobody has told them otherwise. */
export type Role = "fighter" | "thief" | "support";

export type Status =
  | "sleep" // can't act, and takes more damage
  | "wall" // asleep on purpose: can't act, takes far less damage
  | "stun" // can't act
  | "fear" // runs home
  | "slow"
  | "haste"
  | "rage" // hits harder
  | "flattered" // hits a little harder
  | "shield" // takes far less damage
  | "stout" // takes a little less damage
  | "berserk" // can't be knocked out, and hits whoever is closest
  | "smoke" // leaves smoke behind them
  | "poison" // loses health
  | "hidden"; // can't be seen or hit

export type Order =
  | { kind: "defend" }
  | { kind: "mine" } // take the nearest gold patch that isn't theirs, and keep it
  | { kind: "raid"; side?: Side } // go for the other side's gold
  | { kind: "siege"; side?: Side } // go for the other side's castle
  | { kind: "hold"; x: number; y: number }
  | { kind: "attack"; id: number }
  | { kind: "guard"; id: number };

export interface Fighter {
  id: number;
  character: string;
  side: Side;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  /** Scales health and damage: the waves' fighters grow as a run goes on. */
  level: number;
  order: Order;
  facing: 1 | -1;
  /** What they're doing, for the screen. */
  doing: "idle" | "walk" | "fight" | "busy";
  nextAttackAt: number;
  powerReadyAt: number;
  /** Each status, and when it wears off. */
  status: Partial<Record<Status, number>>;
  bornAt: number;
  /** Gold being carried home. */
  carrying: number;
  /** Counts whatever this character's quirk counts. */
  quirk: number;
  quirkAt: number;
  /** Sol, once he's a butterfly. */
  changed: boolean;
  lastFoughtAt: number;
  /** Which side hurt them last: they get the bounty. */
  hurtBy: Side | null;
  /** Hurtling in a straight line, through whoever's in the way. */
  charge: {
    dx: number;
    dy: number;
    speed: number;
    damage: number;
    until: number;
    hit: number[];
  } | null;
}

/** Where a side's things are. `dir` is which way its front faces: -1 is up the field. */
export interface Places {
  castle: Point;
  gate: Point;
  store: Point;
  dir: 1 | -1;
}

export interface SideState {
  kingdom: Kingdom;
  places: Places;
  /** The computer playing this side, or null when a person is. */
  mind: Mind | null;
  /** Out of gold and out of people: out of the battle. */
  bust: boolean;
  /** The characters this side may send out, foot soldiers included. */
  pack: string[];
  /** Kept in the castle. It pays for everyone sent out, and it's what the other side is after. */
  gold: number;
  /** Scales everyone sent out: how the ladder gets steeper. */
  strength: number;
  castleShotAt: number;
  nextLobAt: number;
  tally: Tally;
}

/** What a side has done, for the points. */
export interface Tally {
  sent: number;
  kills: number;
  /** What the fighters they knocked out had cost. */
  worth: number;
  /** Gold taken from the other castle, by thieves and by hitting it. */
  taken: number;
}

/** What just happened, for the screen and the sound. Never needed to work out the game. */
export type Happening =
  | { type: "hit"; from: number | null; to: number; amount: number; x: number; y: number }
  | { type: "shot"; x: number; y: number; tx: number; ty: number; look: string }
  | { type: "castle-hit"; side: Side; gold: number; from: number }
  | { type: "die"; id: number; character: string; side: Side; x: number; y: number }
  | { type: "say"; id: number; text: string }
  | { type: "power"; id: number; character: string; x: number; y: number; radius: number }
  | { type: "heal"; id: number; amount: number }
  | { type: "gold"; side: Side; amount: number; x: number; y: number; stolen: boolean }
  /** Something a side had to pay for that wasn't anyone's doing. */
  | { type: "bill"; side: Side; amount: number; x: number; y: number }
  | { type: "robbed"; side: Side; amount: number }
  /** A castle throws something. It lands `seconds` later, and everyone can see where. */
  | { type: "lob"; side: Side; x: number; y: number; tx: number; ty: number; seconds: number }
  | { type: "blast"; side: Side; x: number; y: number; radius: number }
  | { type: "patch"; patch: number; side: Side }
  | { type: "plan"; side: Side; plan: Plan }
  | { type: "arrive"; id: number }
  | { type: "boom"; x: number; y: number; radius: number }
  | { type: "bust"; side: Side };

/** What the computer is up to: the castle, the patches, or its own front door. */
export type Plan = "castle" | "patches" | "home";

/** How the computer plays. */
export interface Style {
  /** Seconds between thoughts. */
  every: number;
  /** The share of the troops who go for the gold patches. */
  dig: number;
  /** How big their army must be, against yours, before it marches. Low is reckless. */
  nerve: number;
  /** Gold it won't touch while things are quiet. */
  thrift: number;
  /** How often it buys somebody with a name rather than a foot soldier. */
  named: number;
  /** How often it lands them on a patch it holds. */
  front: number;
  /** How many it brings home against an attack, as a share of the attackers. */
  guard: number;
}

export interface Mind {
  style: Style;
  nextAt: number;
  plan: Plan;
  /** Whose castle it's going for, until it thinks again. */
  target: Side;
  targetUntil: number;
}

/** A patch of gold on the field. Whoever holds it is paid for as long as they do. */
export interface Patch extends Point {
  owner: Side | null;
  /** Whose digging `hold` is: it has to go back to 0 before anyone else can start. */
  by: Side | null;
  /** 0 to 1; at 1 it's theirs. */
  hold: number;
}

export interface World {
  /** How big the field is: it grows with the sides. */
  field: { w: number; h: number };
  /** How many people each side may have out at once. */
  most: number;
  t: number;
  /** The random generator's state: a battle is the same every time for the same seed and commands. */
  rng: number;
  nextId: number;
  sides: SideState[];
  fighters: Fighter[];
  patches: Patch[];
  /** Smoke on the field: the other sides lose their way in it. */
  smoke: { side: Side; x: number; y: number; until: number }[];
  /** Thrown, and on their way down. */
  lobs: { side: Side; x: number; y: number; at: number }[];
  solo: boolean;
  /** Who's left when the others have gone bust. */
  winner: Side | null;
  happened: Happening[];
}

export type Command =
  /** Lands them at `at`, on ground that side holds; without it, at their own gate. */
  | { kind: "send"; character: string; at?: Point }
  | { kind: "order"; ids: number[]; order: Order }
  | { kind: "power"; id: number };
