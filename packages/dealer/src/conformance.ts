/**
 * The conformance suites: what every rules package and every side game must pass before a table
 * can use it. Each check plays many random hands (or games) on a seeded shuffle and returns the
 * problems it found; the tests (test/conformance.test.ts, test/paper/) expect none.
 *
 * A rules package must: describe a sane game; deal and play to the end from any position with any
 * stacks, 2 players up to its maximum, with straddles offered (single to triple) where it allows
 * them; never lose, duplicate or invent a card or a chip; always
 * have someone to act (or a run-it-twice question to answer) until the hand ends; award exactly
 * the pot, on both runs when it runs twice; play the same way twice from
 * the same seed and actions; keep its state plain JSON; and never let a hole card into a public
 * event or into another player's view unless it was shown or dealt face up.
 *
 * A side game must: describe itself; accept its own default config; keep plain-JSON state; never
 * take more chips than a player has; conserve chips (stacks plus what it holds); give back what it
 * holds when the game ends; ask only players who won the finished hand to show; and behave the
 * same from the same seed. Its random games run through the whole table: the
 * host's lineup (games for some hands, orbits, bomb pots, "from now on"), repeating bomb pots,
 * players sitting lineup hands out, and straddles.
 */
import { type Card, freshDeck, isCard } from "./cards";
import type { HandEvent } from "./events";
import {
  type Action,
  act,
  answerRunTwice,
  type HandState,
  options,
  runTwiceTimeout,
  startHand,
} from "./hand";
import { BOMB_POT, type BombPotOptions } from "./rules/modifiers";
import { type GameType, type HandPlan, holeCount, planFor, type Stakes } from "./rules/types";
import { type Random, randomBelow, seededRandom } from "./shuffle";
import type { AnySideGame } from "./side-games/types";
import {
  apply,
  defaultSettings,
  type LogEvent,
  openTable,
  showAsks,
  type TableContext,
  type TableState,
  wake,
} from "./table";
import { handView } from "./view";

export interface RulesConformanceOptions {
  /** Random hands per player count. */
  hands?: number;
  seed?: number;
  stakes?: Stakes;
  /** Also play every hand as a bomb pot with these options. */
  bombPot?: BombPotOptions;
}

const STAKES: Stakes = { smallBlind: 100, bigBlind: 200, ante: 100 };

/** Plays random hands of a rules package; returns what went wrong (nothing, to pass). */
export function checkRulesPackage(
  gameType: GameType,
  opts: RulesConformanceOptions = {},
): string[] {
  const problems: string[] = [];
  const note = (p: string) => {
    if (problems.length < 20) problems.push(`${gameType.id}: ${p}`);
  };
  problems.push(...shapeProblems(gameType));
  if (problems.length) return problems;

  const hands = opts.hands ?? 200;
  const stakes = opts.stakes ?? STAKES;
  let seed = opts.seed ?? 1;
  for (let players = 2; players <= gameType.maxPlayers; players++) {
    for (let i = 0; i < hands; i++) {
      seed += 1;
      let plan = planFor(gameType, stakes);
      if (opts.bombPot) plan = BOMB_POT.apply(plan, opts.bombPot);
      const run = playRandomHand(gameType, plan, players, seed, note);
      if (!run) continue;
      // Determinism: the same seed and the same choices replay the same hand.
      const again = playRandomHand(gameType, plan, players, seed, () => {});
      if (again && JSON.stringify(again.events) !== JSON.stringify(run.events)) {
        note(`hand ${seed} played differently from the same seed`);
      }
    }
  }
  return problems;
}

function shapeProblems(g: GameType): string[] {
  const out: string[] = [];
  if (!g.id || !g.name || !g.short) out.push(`${g.id}: needs an id, a name and a short name`);
  if (!(g.holeCards >= 1)) out.push(`${g.id}: deals no hole cards`);
  if (!(g.maxPlayers >= 2)) out.push(`${g.id}: seats fewer than two`);
  if (g.betting === "none") {
    if (!g.steps.some((s) => s.kind === "flip")) out.push(`${g.id}: no betting and no flip`);
    if (g.steps.some((s) => s.kind === "bet")) out.push(`${g.id}: a betting round with no betting`);
  } else if (!g.steps.some((s) => s.kind === "bet")) out.push(`${g.id}: has no betting round`);
  if (g.ways.length === 0) out.push(`${g.id}: has no way to win the pot`);
  if (new Set(g.ways.map((w) => w.id)).size !== g.ways.length) out.push(`${g.id}: repeats a way`);
  const board = g.steps.reduce((n, s) => n + (s.kind === "deal-board" ? s.cards : 0), 0);
  // Cards dealt street by street (stud) count once each; a too-short deck there deals one card
  // to the middle for everyone (the community card), so it needs only that many to spare.
  const streets = g.steps.reduce((n, s) => n + (s.kind === "deal" ? s.down + s.up : 0), 0);
  for (let n = 2; n <= g.maxPlayers; n++) {
    const each = streets > 0 ? streets : holeCount(g, n);
    if (each * n + board > 52 && !(streets > 0 && (streets - 1) * n + 1 <= 52)) {
      out.push(`${g.id}: ${n} players need more than one deck before any draw`);
      break;
    }
    if (holeCount(g, n) > g.holeCards) out.push(`${g.id}: deals ${n} players more than holeCards`);
  }
  if (g.steps.some((s) => s.kind === "deal") && g.holeCards !== streets) {
    out.push(`${g.id}: holeCards must be the cards its streets deal (${streets})`);
  }
  for (const s of g.steps) {
    if (s.kind === "draw" && !(s.maxDiscard >= 1 && s.maxDiscard <= g.holeCards)) {
      out.push(`${g.id}: a draw must allow 1 to ${g.holeCards} cards`);
    }
    if (s.kind === "flip" && !(s.open >= 5 && s.open <= holeCount(g, g.maxPlayers))) {
      out.push(`${g.id}: everyone must turn over five cards or more, and no more than they hold`);
    }
  }
  return out;
}

interface Run {
  state: HandState;
  events: HandEvent[];
}

/** One hand with random players; checks every step's invariants. */
function playRandomHand(
  gameType: GameType,
  plan: HandPlan,
  count: number,
  seed: number,
  note: (p: string) => void,
): Run | null {
  const deckRandom = seededRandom(seed);
  const choices = seededRandom(seed * 7919 + 13);
  const ids = Array.from({ length: count }, (_, i) => `p${i}`);
  const players = ids.map((id) => ({ id, stack: 100 + randomBelow(choices, 40_000) }));
  const button = ids[randomBelow(choices, count)] as string;
  const chips = players.reduce((s, p) => s + p.stack, 0);
  // Half the hands offer to run it twice at an all-in (the dealer offers only on one board).
  const runItTwice = seed % 2 === 0;
  // Straddles, off to triple, where the game type allows them.
  const straddles = seed % 4;
  let out: ReturnType<typeof startHand>;
  try {
    out = startHand(
      { number: seed, plan, players, button, runItTwice, straddles },
      gameType,
      deckRandom,
    );
  } catch (error) {
    note(`couldn't start a hand of ${count}: ${(error as Error).message}`);
    return null;
  }
  let state = out.state;
  const events: HandEvent[] = [...out.events];
  checkEvents(out.events, note);
  checkUpCards(out.events, state, note);
  checkState(state, gameType, chips, note);
  for (let steps = 0; state.phase !== "done"; steps++) {
    if (steps > 2_000) {
      note(`hand ${seed} never ended`);
      return null;
    }
    if (state.phase === "run-twice") {
      const ask = state.runTwice;
      if (!ask || state.toAct) note(`hand ${seed}: asking to run it twice with someone to act`);
      const waiting = (ask?.asked ?? []).filter((id) => !(id in (ask?.answers ?? {})));
      if (!ask || waiting.length === 0) {
        note(`hand ${seed}: asking to run it twice with nobody to answer`);
        return null;
      }
      if (ask.asked.some((id) => state.players[id]?.folded)) {
        note(`hand ${seed}: asked a folded player to run it twice`);
      }
      // Mostly yes, so both runs get played; sometimes no, sometimes the clock.
      const roll = randomBelow(choices, 10);
      try {
        const next =
          roll === 0
            ? runTwiceTimeout(state, gameType, deckRandom)
            : answerRunTwice(state, waiting[0] as string, roll > 1, gameType, deckRandom);
        state = next.state;
        events.push(...next.events);
        checkEvents(next.events, note);
      } catch (error) {
        note(`hand ${seed}: run it twice refused: ${(error as Error).message}`);
        return null;
      }
      checkState(state, gameType, chips, note);
      continue;
    }
    const opts = options(state, gameType);
    if (!opts || !state.toAct) {
      note(`hand ${seed}: nobody to act before the end`);
      return null;
    }
    if (state.players[state.toAct]?.folded) note(`hand ${seed}: a folded player is to act`);
    const action = randomAction(state, gameType, choices);
    try {
      const next = act(state, state.toAct, action, gameType, deckRandom);
      state = next.state;
      events.push(...next.events);
      checkEvents(next.events, note);
      checkUpCards(next.events, state, note);
      for (const w of next.whispers) {
        if (!state.players[w.to]) note(`hand ${seed}: whispered to someone not in the hand`);
      }
    } catch (error) {
      note(`hand ${seed}: ${JSON.stringify(action)} refused: ${(error as Error).message}`);
      return null;
    }
    checkState(state, gameType, chips, note);
  }
  const awarded = events
    .filter((e) => e.type === "award")
    .reduce((s, e) => s + (e.type === "award" ? e.amount : 0), 0);
  const pot = Object.values(state.players).reduce((s, p) => s + p.total, 0);
  if (awarded !== pot) note(`hand ${seed}: awarded ${awarded} of a ${pot} pot`);
  if (state.runs === 2) {
    if (state.boards.length !== 2) note(`hand ${seed}: ran twice on ${state.boards.length} boards`);
    const shared = state.sharedBoard ?? 0;
    const [one, two] = state.boards;
    if (one?.slice(0, shared).join() !== two?.slice(0, shared).join()) {
      note(`hand ${seed}: the two runs don't share the cards dealt before the runout`);
    }
    if (one?.length !== two?.length) note(`hand ${seed}: the two runs have different boards`);
  }
  const straddled = events.filter((e) => e.type === "post" && e.blind === "straddle");
  if (straddled.length > straddles || (straddled.length && !gameType.straddles)) {
    note(`hand ${seed}: ${straddled.length} straddles with ${straddles} allowed`);
  }
  if (events[0]?.type !== "hand-start" || events.at(-1)?.type !== "hand-end") {
    note(`hand ${seed}: the log must start with hand-start and end with hand-end`);
  }
  if (JSON.stringify(JSON.parse(JSON.stringify(state))) !== JSON.stringify(state)) {
    note(`hand ${seed}: state isn't plain JSON`);
  }
  return { state, events };
}

/** A random legal action for the player to act (tests and the replayer's tests). */
export function randomAction(state: HandState, gameType: GameType, r: Random): Action {
  const opts = options(state, gameType);
  if (!opts) throw new Error("nobody to act");
  if (opts.kind === "flip") return { type: "flip" };
  if (opts.kind === "bring-in") {
    return opts.canComplete && randomBelow(r, 3) === 0
      ? { type: "bet", to: opts.completeTo }
      : { type: "bring-in" };
  }
  if (opts.kind === "draw") {
    if (opts.pendingFaceUp) return randomBelow(r, 2) ? { type: "keep" } : { type: "reject" };
    const hole = state.players[opts.player]?.hole ?? [];
    const n = randomBelow(r, opts.maxDiscard + 1);
    return { type: "draw", discard: hole.slice(0, n) };
  }
  // Straddle about half the time, so single, double and triple straddles all get played.
  if (opts.kind === "straddle") {
    return randomBelow(r, 2) ? { type: "straddle" } : { type: "no-straddle" };
  }
  const roll = randomBelow(r, 100);
  if (roll < 12 && !opts.canCheck) return { type: "fold" };
  if (roll < 55 || !opts.canRaise) return opts.canCheck ? { type: "check" } : { type: "call" };
  const choice = randomBelow(r, 3);
  const to =
    choice === 0
      ? opts.minTo
      : choice === 1
        ? opts.maxTo
        : opts.minTo + randomBelow(r, opts.maxTo - opts.minTo + 1);
  return { type: opts.opening ? "bet" : "raise", to };
}

const CARD_EVENTS = new Set(["board", "rabbit", "show", "face-up", "keep", "reject", "up"]);

/** Public events carry no card except boards, shows, Celestial's face-up cards and up cards. */
function checkEvents(events: HandEvent[], note: (p: string) => void) {
  for (const e of events) {
    if (CARD_EVENTS.has(e.type)) continue;
    if (cardsIn(e).length) note(`a public ${e.type} event carries a card`);
  }
}

/** An `up` event names only cards that are face up at that player's seat. */
function checkUpCards(events: HandEvent[], state: HandState, note: (p: string) => void) {
  for (const e of events) {
    if (e.type !== "up") continue;
    const faceUp = state.players[e.player]?.faceUp ?? [];
    if (e.cards.some((c) => !faceUp.includes(c))) note(`an up event shows ${e.player}'s down card`);
  }
}

function checkState(
  state: HandState,
  gameType: GameType,
  chips: number,
  note: (p: string) => void,
) {
  const players = Object.values(state.players);
  // Two runs share the cards dealt before the runout: count those once.
  const shared = state.runs === 2 ? (state.sharedBoard ?? 0) : 0;
  const all: Card[] = [
    ...state.deck,
    ...(state.rabbit?.flat() ?? []),
    ...state.discards,
    ...players.flatMap((p) => p.hole),
    ...state.boards.flatMap((b, i) => (i === 0 ? b : b.slice(shared))),
    ...(state.pendingFaceUp ? [state.pendingFaceUp] : []),
  ];
  // Double-board hands deal each board its own cards, so every card is still in exactly one place.
  if (all.length !== 52 || new Set(all).size !== 52 || all.some((c) => !isCard(c))) {
    note(`hand ${state.number}: cards lost or duplicated (${all.length} accounted for)`);
  }
  const held = players.reduce((s, p) => s + p.stack + (state.phase === "done" ? 0 : p.total), 0);
  if (held !== chips) note(`hand ${state.number}: chips ${held}, should be ${chips}`);
  if (players.some((p) => p.stack < 0)) note(`hand ${state.number}: a negative stack`);

  // Privacy: each view shows a player only their own cards plus what was shown or dealt face up.
  const viewers = [null, ...state.order];
  for (const viewer of viewers) {
    const view = handView(state, viewer, gameType);
    const visible = new Set<Card>([
      ...state.boards.flat(),
      ...(state.rabbit?.flat() ?? []),
      ...Object.values(state.shown).flat(),
      ...players.flatMap((p) => p.faceUp),
      ...(state.pendingFaceUp ? [state.pendingFaceUp] : []),
      ...(viewer ? (state.players[viewer]?.hole ?? []) : []),
    ]);
    for (const card of cardsIn(view)) {
      if (!visible.has(card)) {
        note(`hand ${state.number}: ${viewer ?? "a watcher"} can see a card they shouldn't`);
        return;
      }
    }
  }
  void freshDeck;
}

/** Every card string anywhere inside a value. */
export function cardsIn(value: unknown): Card[] {
  const out: Card[] = [];
  const walk = (v: unknown) => {
    if (typeof v === "string") {
      if (isCard(v)) out.push(v);
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(value);
  return out;
}

// ---------------------------------------------------------------------------------------------

export interface SideGameConformanceOptions {
  games?: number;
  handsPerGame?: number;
  seed?: number;
  gameTypes?: Record<string, GameType>;
}

/**
 * Plays whole random games at a table with the side game switched on (with its default config
 * and, if given, others), for every game type it works with. Returns what went wrong.
 */
export function checkSideGame(
  game: AnySideGame,
  gameTypes: Record<string, GameType>,
  opts: SideGameConformanceOptions = {},
): string[] {
  const problems: string[] = [];
  const note = (p: string) => {
    if (problems.length < 20) problems.push(`${game.id}: ${p}`);
  };
  if (!game.id || !game.name || !game.icon) note("needs an id, a name and an icon");
  if (typeof game.describe(game.defaultConfig) !== "string") note("describe must say something");
  const configProblem = game.checkConfig?.(game.defaultConfig);
  if (configProblem) note(`refuses its own default config: ${configProblem}`);
  const initial = game.initial(game.defaultConfig);
  if (JSON.stringify(JSON.parse(JSON.stringify(initial))) !== JSON.stringify(initial)) {
    note("its state isn't plain JSON");
  }
  if (game.held(initial) !== 0) note("starts holding chips");
  const types = Object.values(gameTypes).filter((g) => game.worksWith(g));
  if (types.length === 0) note("works with none of the game types");
  for (const gameType of types) {
    for (let g = 0; g < (opts.games ?? 30); g++) {
      const seed = (opts.seed ?? 1) * 1000 + g;
      const first = playRandomGame(game, gameType, gameTypes, seed, opts.handsPerGame ?? 40, note);
      const second = playRandomGame(
        game,
        gameType,
        gameTypes,
        seed,
        opts.handsPerGame ?? 40,
        () => {},
      );
      if (first !== second) note(`game ${seed} played differently from the same seed`);
    }
  }
  return problems;
}

/** A whole random game; returns its log as JSON (to compare runs). */
function playRandomGame(
  game: AnySideGame,
  gameType: GameType,
  gameTypes: Record<string, GameType>,
  seed: number,
  handsWanted: number,
  note: (p: string) => void,
): string {
  const random = seededRandom(seed);
  const choices = seededRandom(seed * 31 + 7);
  const ctx = (now: number): TableContext => ({ now, random, gameTypes });
  const settings = defaultSettings({
    game: { mode: "fixed", gameType: gameType.id },
    stakes: { smallBlind: 100, bigBlind: 200, ante: gameType.forced === "antes" ? 100 : 0 },
    seats: 6,
    sideGames: [{ id: game.id, config: game.defaultConfig }],
    repeatingBombPots: [
      { every: 5, gameType: null, boards: randomBelow(choices, 2) === 1 ? 2 : 1, ante: 300 },
    ],
    runItTwice: randomBelow(choices, 2) === 1 ? "ask" : "off",
    straddles: randomBelow(choices, 4) as 0 | 1 | 2 | 3,
  });
  let { state } = openTable("t", "Test", "p0", settings, { gameTypes });
  const log: LogEvent[] = [];
  let now = 0;
  const step = (cmd: Parameters<typeof apply>[1]) => {
    try {
      const r = apply(state, cmd, ctx(now));
      state = r.state;
      log.push(...r.events);
    } catch {
      // Random players try things the table refuses; that's fine.
    }
  };
  const seats = settings.seats;
  for (let i = 0; i < seats; i++) {
    step({
      type: "sit",
      player: `p${i}`,
      seat: i,
      buyIn: settings.buyIn.min + randomBelow(choices, 10_000),
    });
  }
  const lineupTypes = Object.values(gameTypes)
    .filter((g) => !g.special)
    .map((g) => g.id);
  const typeOf = (hand: TableState["hand"]) =>
    (hand && gameTypes[hand.plan.gameTypeId]) || gameType;
  for (let guard = 0; guard < handsWanted * 60 && state.handNumber < handsWanted; guard++) {
    now += 1_000;
    const hand = state.hand;
    // The host steers the lineup now and then.
    if (randomBelow(choices, 25) === 0) step(randomLineupCommand(state, lineupTypes, choices));
    if (state.sitOut) {
      // Before a lineup hand: some sit it out, some say they're in, or the clock runs out.
      const ask = state.sitOut;
      const waiting = ask.asked.filter((p) => !(p in ask.answers));
      if (waiting.length && randomBelow(choices, 3) > 0) {
        step({
          type: "sit-this-out",
          player: waiting[randomBelow(choices, waiting.length)] as string,
          out: randomBelow(choices, 3) === 0,
        });
      } else {
        now = Math.max(now, ask.deadline);
        const r = wake(state, ctx(now));
        state = r.state;
        log.push(...r.events);
      }
    } else if (hand?.phase === "run-twice") {
      const waiting = hand.runTwice?.asked.find((id) => !(id in (hand.runTwice?.answers ?? {})));
      if (!waiting || randomBelow(choices, 8) === 0) {
        now = (state.deadline ?? now) + 1;
        const r = wake(state, ctx(now));
        state = r.state;
        log.push(...r.events);
      } else step({ type: "run-twice", player: waiting, yes: randomBelow(choices, 4) > 0 });
    } else if (hand && hand.phase !== "done" && hand.toAct) {
      if (randomBelow(choices, 40) === 0) {
        now = (state.deadline ?? now) + 1;
        const r = wake(state, ctx(now));
        state = r.state;
        log.push(...r.events);
      } else {
        step({
          type: "act",
          player: hand.toAct,
          action: randomAction(hand, typeOf(hand), choices),
        });
      }
    } else if (hand?.phase === "done" && randomBelow(choices, 3) === 0) {
      // Asked to show (the nit game's button): usually they do; sometimes anyone shows.
      const asks = showAsks(state, { gameTypes, sideGames: { [game.id]: game } });
      for (const ask of asks) {
        if (!hand.order.includes(ask.player) || !((hand.won[ask.player] ?? 0) > 0) || !ask.text) {
          note(
            `game ${seed}, hand ${state.handNumber}: asked ${ask.player} to show, who didn't win`,
          );
        }
      }
      const asked = asks[0]?.player;
      step({
        type: "show",
        player:
          asked && randomBelow(choices, 4) > 0
            ? asked
            : (hand.order[randomBelow(choices, hand.order.length)] as string),
      });
    } else {
      for (const seat of state.seats) {
        if (seat && seat.stack === 0 && randomBelow(choices, 2) === 0) {
          step({ type: "rebuy", player: seat.player, amount: settings.buyIn.min });
          step({ type: "approve-rebuy", by: "p0", player: seat.player });
        }
      }
      now = Math.max(now, state.nextDealAt ?? now);
      const r = wake(state, ctx(now));
      state = r.state;
      log.push(...r.events);
      if (state.nextDealAt === null && (!state.hand || state.hand.phase === "done")) break;
    }
    const problem = tableChipProblem(state, game);
    if (problem) {
      note(`game ${seed}, hand ${state.handNumber}: ${problem}`);
      break;
    }
  }
  step({ type: "end", by: "p0" });
  for (let i = 0; i < 400 && state.status !== "ended"; i++) {
    const hand = state.hand;
    if (hand?.phase === "run-twice" || state.sitOut) {
      now = (state.deadline ?? now) + 1;
      const r = wake(state, ctx(now));
      state = r.state;
      log.push(...r.events);
    } else if (hand && hand.phase !== "done" && hand.toAct) {
      step({ type: "act", player: hand.toAct, action: randomAction(hand, typeOf(hand), choices) });
    } else {
      now = Math.max(now + 1, state.nextDealAt ?? now);
      const r = wake(state, ctx(now));
      state = r.state;
      log.push(...r.events);
    }
  }
  if (state.status !== "ended") note(`game ${seed} didn't end`);
  const held = game.held(state.sideGames[game.id]);
  if (state.status === "ended" && held !== 0) note(`still holds ${held} after the game ended`);
  const ledger = Object.values(state.ledger);
  const net = ledger.reduce((s, l) => s + l.cashedOut - l.boughtIn, 0);
  if (state.status === "ended" && net !== 0) note(`game ${seed}: the nets add up to ${net}, not 0`);
  return JSON.stringify(log);
}

/**
 * A random host command for the lineup: add a game (some hands, an orbit, from now on) or a bomb
 * pot, starting next, in a few hands or after the queue; move or remove an entry; or change the
 * main game. For the random games here and in the privacy tests.
 */
export function randomLineupCommand(
  state: TableState,
  gameTypes: string[],
  r: Random,
): Parameters<typeof apply>[1] {
  const by = state.host;
  const roll = randomBelow(r, 10);
  const entry = state.lineup[randomBelow(r, Math.max(1, state.lineup.length))];
  const game = gameTypes[randomBelow(r, gameTypes.length)] as string;
  if (roll === 0 && entry) return { type: "lineup-remove", by, id: entry.id };
  if (roll === 1 && entry) {
    return { type: "lineup-move", by, id: entry.id, to: randomBelow(r, state.lineup.length) };
  }
  if (roll === 2) return { type: "main-game", by, game: { mode: "fixed", gameType: game } };
  if (roll === 9) {
    return {
      type: "lineup-add",
      by,
      play: { kind: "destino", stake: 100 + randomBelow(r, 400) },
      start: randomBelow(r, 2) ? { kind: "next" } : { kind: "after" },
    };
  }
  const start =
    randomBelow(r, 3) === 0
      ? ({ kind: "next" } as const)
      : randomBelow(r, 2) === 0
        ? ({ kind: "in", hands: randomBelow(r, 4) } as const)
        : ({ kind: "after" } as const);
  if (roll < 6) {
    return {
      type: "lineup-add",
      by,
      play: {
        kind: "bomb-pot",
        bomb: {
          gameType: null,
          boards: randomBelow(r, 2) ? 2 : 1,
          ante: 100 + randomBelow(r, 400),
        },
      },
      start,
    };
  }
  const lengths = [
    { kind: "hands", hands: 1 + randomBelow(r, 3) },
    { kind: "orbit" },
    { kind: "from-now-on" },
  ] as const;
  return {
    type: "lineup-add",
    by,
    play: { kind: "game", gameType: game, length: lengths[randomBelow(r, 3)] as never },
    start,
  };
}

/** Chips at the table: stacks (live in a hand), the pot, the side games' kitties and cash-outs. */
export function tableChipProblem(state: TableState, game?: AnySideGame): string | null {
  const bought = Object.values(state.ledger).reduce((s, l) => s + l.boughtIn, 0);
  const cashed = Object.values(state.ledger).reduce((s, l) => s + l.cashedOut, 0);
  const hand = state.hand && state.hand.phase !== "done" ? state.hand : null;
  let atTable = 0;
  for (const seat of state.seats) {
    if (!seat) continue;
    const p = hand?.players[seat.player];
    atTable += (p ? p.stack + p.total : seat.stack) + seat.queuedRebuy;
  }
  // Folded players who stood up mid-hand left their bets in the pot.
  if (hand) {
    for (const p of Object.values(hand.players)) {
      if (!state.seats.some((s) => s?.player === p.id)) atTable += p.total;
    }
  }
  const kitty = game ? game.held(state.sideGames[game.id]) : 0;
  if (state.seats.some((s) => s && s.stack < 0)) return "a negative stack";
  if (atTable + kitty + cashed !== bought) {
    return `chips don't add up: ${atTable} at the table + ${kitty} held + ${cashed} cashed out, ${bought} bought in`;
  }
  return null;
}
