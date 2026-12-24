/**
 * PRACTICE ONLY: the demos on the practice table. Each sets up a table of bots, stacks the deck
 * for the hands it's about, scripts the bots' moves, and says what to do and what you should see,
 * so every nuance of the game can be checked without gathering the group. Go off script and the
 * bots just keep playing in their style.
 */
import type { Action } from "../hand";
import type { LineupPlay } from "../lineup";
import { defaultSettings, type TableSettings } from "../table";
import { BOTS, type BotStyle } from "./bots";

export interface ScenarioSeat {
  /** "you", or a bot's id (bots.ts). */
  who: string;
  stack: number;
  style?: BotStyle;
  /** For a seat that isn't one of `BOTS`: how it's shown. */
  name?: string;
  avatar?: string;
  /** Between hands, tops back up to `stack` once it's under this. Missing: only when it's broke. */
  topUpBelow?: number;
}

export interface ScenarioHand {
  /** Hole cards by player ("you" for you), as "Ah Kd". */
  holes: Record<string, string>;
  board?: string;
  /** Each bot's moves this hand, in order; when one doesn't fit, the bot plays its style. */
  script?: Record<string, Action[]>;
}

export interface Scenario {
  id: string;
  title: string;
  /** One line: the nuance it shows. */
  about: string;
  /** What to do. */
  steps: string[];
  /** What you should see. */
  expect: string;
  settings: TableSettings;
  /** Seated in seats 0, 1, 2…; the first hand's button is seat 0. */
  seats: ScenarioSeat[];
  /** The stacked hands, from the first; after them the deck is shuffled as usual. */
  hands: ScenarioHand[];
  /** Approve the bots' rebuys without asking you. */
  autoApproveRebuys: boolean;
  /** What's lined up when the table opens (you're the host), in order. */
  lineup?: LineupPlay[];
  /** Between hands, bots with less than you buy in up to what you have, so the depth is yours. */
  matchYou?: boolean;
}

const ALL_IN = (to: number): Action => ({ type: "raise", to });

const practice = (overrides: Partial<TableSettings>): TableSettings =>
  defaultSettings({ buyIn: { min: 1_000, max: 100_000 }, ...overrides });

export const SCENARIOS: Scenario[] = [
  {
    id: "side-pots",
    title: "Three all-ins: side pots",
    about: "A main pot and two side pots, each won by a different player, and a bet handed back.",
    steps: ["Chip shoves for $300. Call with your queens; Ace and Brick call all in for less."],
    expect:
      "Ace's aces take the main pot ($200), Brick's kings the first side pot ($150), your queens the second ($200). The $100 of Chip's shove nobody could call goes back to Chip.",
    settings: practice({ seats: 4 }),
    seats: [
      { who: "you", stack: 20_000 },
      { who: "bot:ace", stack: 5_000, style: "check-call" },
      { who: "bot:brick", stack: 10_000, style: "check-call" },
      { who: "bot:chip", stack: 30_000, style: "check-call" },
    ],
    hands: [
      {
        holes: { "bot:ace": "Ah As", "bot:brick": "Kh Ks", you: "Qh Qs", "bot:chip": "Jh Js" },
        board: "2c 7d 9s 3h 4c",
        script: {
          "bot:chip": [ALL_IN(30_000)],
          "bot:ace": [{ type: "call" }],
          "bot:brick": [{ type: "call" }],
        },
      },
    ],
    autoApproveRebuys: true,
  },
  {
    id: "chop",
    title: "A chopped pot and the odd cent",
    about: "The board plays for everyone; the pot splits and the odd cent goes left of the button.",
    steps: ["Call the big blind, then check it down."],
    expect:
      "The board is a straight, so you and Brick split $1.25. Brick, first left of the button, gets the odd cent: $0.63 to Brick, $0.62 to you.",
    settings: practice({ seats: 3, stakes: { smallBlind: 25, bigBlind: 50, ante: 0 } }),
    seats: [
      { who: "you", stack: 10_000 },
      { who: "bot:ace", stack: 10_000, style: "check-call" },
      { who: "bot:brick", stack: 10_000, style: "check-call" },
    ],
    hands: [
      {
        holes: { "bot:ace": "4c 5d", "bot:brick": "6c 8d", you: "2c 3d" },
        board: "Ts Js Qd Kc Ah",
        script: { "bot:ace": [{ type: "fold" }] },
      },
    ],
    autoApproveRebuys: true,
  },
  {
    id: "plo-bombs",
    title: "Double-board PLO bomb pots",
    about: "A Hold'em game whose bomb pots play as PLO on two boards.",
    steps: [
      "Every hand here is a bomb pot: everyone antes $5, there's no preflop betting, four cards each, two boards.",
      "Play it out however you like.",
    ],
    expect:
      "Each board wins half the pot; the log says who won each board and with what. Your four cards are only on your seat and in your log.",
    settings: practice({
      seats: 4,
      repeatingBombPots: [{ every: 1, gameType: "plo", boards: 2, ante: 500 }],
    }),
    seats: [
      { who: "you", stack: 20_000 },
      { who: "bot:ace", stack: 20_000 },
      { who: "bot:brick", stack: 20_000 },
      { who: "bot:chip", stack: 20_000 },
    ],
    hands: [],
    autoApproveRebuys: true,
  },
  {
    id: "celestial",
    title: "Celestial: the face-up card",
    about:
      "Antes, five cards, the flop at once, a draw where one card comes back face up, two ways to win.",
    steps: [
      "Bet or check on the flop.",
      "On the draw, throw away exactly one card: its replacement comes face up for everyone. Keep it, or reject it and the next card comes face down.",
    ],
    expect:
      "At showdown the pot splits: half to the best Omaha hand (two of yours, three from the board), half to the best five from a hand alone.",
    settings: practice({
      seats: 4,
      game: { mode: "fixed", gameType: "celestial" },
      stakes: { smallBlind: 100, bigBlind: 200, ante: 100 },
    }),
    seats: [
      { who: "you", stack: 20_000 },
      { who: "bot:ace", stack: 20_000 },
      { who: "bot:brick", stack: 20_000 },
      { who: "bot:chip", stack: 20_000 },
    ],
    hands: [],
    autoApproveRebuys: true,
  },
  {
    id: "destino",
    title: "¡Destino!",
    about:
      "The end-of-night flip for a stake: opt in, everyone turns five over, then the chase, one card at a time.",
    steps: [
      "The first hand is ¡Destino! for $20. When the offer comes up, tap I'm in (Brick passes; the others are in).",
      "Everyone turns five over and the best five leads. When it's your flip, tap your next card (or wait: after 8 seconds it turns itself).",
    ],
    expect:
      "Going round from the leader's left, each chaser turns cards until they beat the leader (the lead moves, and it carries on from their left) or run out (out, greyed). When only the leader has cards left, they take the $80 pot. Then it's Hold'em again.",
    settings: practice({ seats: 5 }),
    seats: [
      { who: "you", stack: 20_000 },
      { who: "bot:ace", stack: 20_000 },
      { who: "bot:brick", stack: 20_000, style: "check-call" },
      { who: "bot:chip", stack: 20_000 },
      { who: "bot:dice", stack: 20_000 },
    ],
    hands: [],
    autoApproveRebuys: true,
    lineup: [{ kind: "destino", stake: 2_000 }],
  },
  {
    id: "seven-deuce",
    title: "Claim the 7-2",
    about: "Win with seven-deuce and show it: everyone in the hand pays you.",
    steps: ["Raise with your 7-2; they fold. Then tap Show within five seconds."],
    expect:
      "Ace and Brick each pay you $2 for the 7-2 (and you'll see they folded kings and nines).",
    settings: practice({ seats: 3, sideGames: [{ id: "seven-deuce", config: { amount: 200 } }] }),
    seats: [
      { who: "you", stack: 20_000 },
      { who: "bot:ace", stack: 20_000, style: "fold-to-bets" },
      { who: "bot:brick", stack: 20_000, style: "fold-to-bets" },
    ],
    hands: [{ holes: { "bot:ace": "Kc Kd", "bot:brick": "9h 9s", you: "7c 2d" } }],
    autoApproveRebuys: true,
  },
  {
    id: "bounty",
    title: "Bounty: three in a row",
    about: "Win three hands in a row, showing the second and third, and everyone pays you.",
    steps: [
      "Bet or raise whenever it's your turn: the bots fold to bets. Win three in a row.",
      "Tap Show all after the second and the third: a win you don't show doesn't count.",
    ],
    expect:
      "After your third win in a row, Ace and Brick each pay you $5, and again for every win you show until you lose one.",
    settings: practice({
      seats: 3,
      sideGames: [{ id: "bounty", config: { streak: 3, amount: 500 } }],
    }),
    seats: [
      { who: "you", stack: 20_000 },
      { who: "bot:ace", stack: 20_000, style: "fold-to-bets" },
      { who: "bot:brick", stack: 20_000, style: "fold-to-bets" },
    ],
    hands: [],
    autoApproveRebuys: true,
  },
  {
    id: "sb-bounty",
    title: "The small-blind bounty",
    about: "Each button adds to a bounty on the button; win from the small blind to take it.",
    steps: [
      "Play three hands, betting when you can (the bots fold to bets).",
      "On the third you're in the small blind: win it and the bounty is yours.",
    ],
    expect: "The strip's SB bounty grows $1 a hand; on hand 3 you take all $3.",
    settings: practice({ seats: 3, sideGames: [{ id: "sb-bounty", config: { amount: 100 } }] }),
    seats: [
      { who: "you", stack: 20_000 },
      { who: "bot:ace", stack: 20_000, style: "fold-to-bets" },
      { who: "bot:brick", stack: 20_000, style: "fold-to-bets" },
    ],
    hands: [],
    autoApproveRebuys: true,
  },
  {
    id: "nit",
    title: "The nit game",
    about:
      "Five buttons in play (three players + 2). Win a hand and show to take one; when they're gone, the fewest pay everyone else.",
    steps: [
      "Bet and the bots fold: then tap Show all before the next deal (nobody reminds you). Check it down and the showdown's winner takes one.",
      "Win one without showing and the button stays in play. Keep going until all five are taken.",
    ],
    expect:
      "Each button pops onto its winner's seat and the strip counts down “Nit: 4 left”. When the last goes, whoever has the fewest pays everyone else $1 a button for each one they're behind, chips moving between the stacks.",
    settings: practice({
      seats: 3,
      sideGames: [{ id: "nit", config: { buttons: null, amount: 100 } }],
    }),
    seats: [
      { who: "you", stack: 20_000 },
      { who: "bot:ace", stack: 20_000, style: "fold-to-bets" },
      { who: "bot:brick", stack: 20_000, style: "fold-to-bets" },
    ],
    hands: [],
    autoApproveRebuys: true,
  },
  {
    id: "timer",
    title: "The turn timer",
    about: "When your time runs out you check if you can, otherwise you fold.",
    steps: ["When it's your turn, don't touch anything."],
    expect:
      "After 10 seconds the log says you timed out, and you checked or folded. You're still seated.",
    settings: practice({ seats: 3, turnSeconds: 10 }),
    seats: [
      { who: "you", stack: 20_000 },
      { who: "bot:ace", stack: 20_000, style: "check-call" },
      { who: "bot:brick", stack: 20_000, style: "check-call" },
    ],
    hands: [],
    autoApproveRebuys: true,
  },
  {
    id: "rebuy",
    title: "Buying back in after a bust",
    about: "A player who goes broke can buy back in immediately.",
    steps: ["Call Tilt's all-in with your aces.", "Watch Tilt go broke and rebuy."],
    expect: "Tilt is dealt back in with $50. The rebuy appears in the log.",
    settings: practice({ seats: 2, buyIn: { min: 1_000, max: 5_000 } }),
    seats: [
      { who: "you", stack: 5_000 },
      { who: "bot:tilt", stack: 1_000, style: "check-call" },
    ],
    hands: [
      {
        holes: { "bot:tilt": "7c 2h", you: "Ah Ad" },
        board: "Ks 9d 4c 3s 8h",
        script: { "bot:tilt": [ALL_IN(1_000)] },
      },
    ],
    autoApproveRebuys: false,
  },
];

/** Free play: a table of bots at the game you pick. */
export const FREE_PLAY_GAMES: Record<string, { title: string; settings: Partial<TableSettings> }> =
  {
    nlhe: { title: "No-limit Hold'em", settings: {} },
    "nlhe-9": { title: "9-handed Hold'em", settings: { seats: 9 } },
    "nlhe-10": { title: "10-handed Hold'em", settings: { seats: 10 } },
    "nlhe-plo-bombs": {
      title: "Hold'em with double-board PLO bomb pots",
      settings: { repeatingBombPots: [{ every: 6, gameType: "plo", boards: 2, ante: 500 }] },
    },
    plo: { title: "Pot-limit Omaha", settings: { game: { mode: "fixed", gameType: "plo" } } },
    celestial: {
      title: "Celestial",
      settings: {
        game: { mode: "fixed", gameType: "celestial" },
        stakes: { smallBlind: 100, bigBlind: 200, ante: 100 },
      },
    },
    stud: { title: "Seven-card stud", settings: { game: { mode: "fixed", gameType: "stud" } } },
    "27td": {
      title: "2-7 triple draw",
      settings: { game: { mode: "fixed", gameType: "27td" } },
    },
  };

export function freePlay(game: string): Scenario {
  const choice =
    FREE_PLAY_GAMES[game] ?? (FREE_PLAY_GAMES.nlhe as (typeof FREE_PLAY_GAMES)[string]);
  const seats = choice.settings.seats ?? 6;
  return {
    id: `free-${game}`,
    title: choice.title,
    about: "A table of bots. Play as long as you like.",
    steps: ["Play. The bots rebuy when they go broke."],
    expect: "",
    settings: practice({
      seats,
      sideGames: [
        { id: "bounty", config: { streak: 3, amount: 500 } },
        // The small-blind bounty needs blinds: not Celestial's or stud's antes.
        ...(game === "celestial" || game === "stud"
          ? []
          : [{ id: "sb-bounty", config: { amount: 50 } }]),
        ...(game === "nlhe" || game.startsWith("nlhe-")
          ? [{ id: "seven-deuce", config: { amount: 200 } }]
          : []),
      ],
      ...choice.settings,
    }),
    seats: [
      { who: "you", stack: 20_000 },
      ...BOTS.slice(0, seats - 1).map((bot) => ({ who: bot.id, stack: 20_000 })),
    ],
    hands: [],
    autoApproveRebuys: true,
  };
}

export interface ArenaSeat {
  id: string;
  name: string;
  avatar: string;
  /** In cents. */
  stack: number;
  topUpBelow?: number;
}

export interface Arena {
  title: string;
  about: string;
  /** In cents. */
  blinds: { small: number; big: number };
  /** Yours, in cents. */
  stack: number;
  bots: ArenaSeat[];
  straddle: boolean;
  /** Keep the bots' stacks up with yours. */
  matchStacks: boolean;
}

/** A Hold'em table of the bots you picked, to practise against: no stacked cards, no side games. */
export function arenaScenario(arena: Arena): Scenario {
  const { blinds, bots, stack } = arena;
  const most = Math.max(stack, ...bots.map((b) => b.stack));
  return {
    id: "arena",
    title: arena.title,
    about: arena.about,
    steps: [],
    expect: "",
    settings: practice({
      seats: bots.length + 1,
      stakes: { smallBlind: blinds.small, bigBlind: blinds.big, ante: 0 },
      buyIn: { min: blinds.big, max: most },
      straddles: arena.straddle ? 1 : 0,
      // Practising is thinking: nobody's waiting for you.
      turnSeconds: 300,
    }),
    seats: [{ who: "you", stack }, ...bots.map(({ id, ...seat }) => ({ who: id, ...seat }))],
    hands: [],
    autoApproveRebuys: true,
    matchYou: arena.matchStacks,
  };
}

export function scenarioById(id: string): Scenario | null {
  if (id.startsWith("free-")) return freePlay(id.slice(5));
  return SCENARIOS.find((s) => s.id === id) ?? null;
}
