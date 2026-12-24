/**
 * PRACTICE ONLY: what the practice table does besides being a table: seat you and the bots, stack
 * the deck for a demo's hands, and move for the bots (from their own views), including their
 * rebuys. Pure, like the rest of the dealer; the practice table's Durable Object
 * (apps/worker/src/practice-room.ts) stores and times it.
 */
import { cards } from "../cards";
import type { Action } from "../hand";
import { GAME_TYPES } from "../rules/registry";
import { cryptoRandom, type Random } from "../shuffle";
import { SIDE_GAMES } from "../side-games/games";
import {
  apply,
  type Command,
  openTable,
  type TableContext,
  type TableResult,
  type TableState,
  upcomingDeal,
} from "../table";
import { type HandView, handView } from "../view";
import { BOTS, botAction, isBot } from "./bots";
import type { Scenario } from "./scenarios";
import { dealing, stackedRandom } from "./stacked";

/** Where each bot is in its script for the current hand. */
export type ScriptCursor = { hand: number; used: Record<string, number> };

/**
 * How a bot plays, when it's smarter than its style (bots.ts): given the bot and its own view of
 * the hand, its move, or null to leave it to the style. It's handed in, because the players that
 * know poker live in the training package and the dealer depends on nothing.
 */
export type BotBrain = (bot: string, view: HandView) => Action | null;

const who = (you: string, id: string) => (id === "you" ? you : id);

/** Opens the practice table and seats everyone. You're the host. */
export function openPractice(
  id: string,
  scenario: Scenario,
  you: string,
  now: number,
): TableResult {
  let r = openTable(id, scenario.title, you, scenario.settings);
  const events = [...r.events];
  scenario.seats.forEach((seat, i) => {
    r = apply(
      r.state,
      { type: "sit", player: who(you, seat.who), seat: i, buyIn: seat.stack },
      { now, random: cryptoRandom() },
    );
    events.push(...r.events);
  });
  // What the demo lines up from the start (¡Destino!), as you, the host.
  for (const play of scenario.lineup ?? []) {
    r = apply(
      r.state,
      { type: "lineup-add", by: you, play, start: { kind: "after" } },
      { now, random: cryptoRandom() },
    );
    events.push(...r.events);
  }
  return { state: r.state, events, whispers: [] };
}

/**
 * The shuffle for the next call into the table: the demo's stacked deck when its next hand is
 * about to be dealt, otherwise the secure shuffle.
 */
export function practiceRandom(state: TableState, scenario: Scenario, you: string): Random {
  const between = !state.hand || state.hand.phase === "done";
  const next = scenario.hands[state.handNumber];
  if (!between || !next) return cryptoRandom();
  const deal = upcomingDeal(state);
  if (!deal) return cryptoRandom();
  const holes = Object.fromEntries(Object.entries(next.holes).map(([k, v]) => [who(you, k), v]));
  try {
    return stackedRandom(dealing(deal.players, deal.button, holes, next.board ?? ""));
  } catch {
    // The table isn't as the demo expects (someone stood up): deal it straight.
    return cryptoRandom();
  }
}

/** The bot's next command, if a bot is to act or needs a rebuy; and the script cursor after it. */
export function botCommand(
  state: TableState,
  scenario: Scenario,
  cursor: ScriptCursor,
  random: Random,
  brain?: BotBrain,
): { command: Command; cursor: ScriptCursor } | null {
  const hand = state.hand;
  const used = cursor.hand === state.handNumber ? cursor.used : {};
  // ¡Destino!'s offer: a loose bot opts in; the others pass.
  const offer = state.sitOut;
  if (offer?.optIn) {
    const bot = offer.asked.find((id) => isBot(id) && !(id in offer.answers));
    if (bot) {
      const style = scenario.seats.find((s) => s.who === bot)?.style ?? "loose";
      return {
        command: { type: "sit-this-out", player: bot, out: style !== "loose" },
        cursor,
      };
    }
  }
  // Asked for a round of a side game, the bots are always up for it.
  const vote = state.roundVote;
  const voter =
    vote && state.seats.find((s) => s && isBot(s.player) && !(s.player in vote.answers));
  if (voter) return { command: { type: "round-vote", player: voter.player, yes: true }, cursor };
  if (hand?.phase === "run-twice" && hand.runTwice) {
    // Asked to run it twice, a bot says yes (from what everyone can see: who's still to answer).
    const ask = hand.runTwice;
    const bot = ask.asked.find((id) => isBot(id) && !(id in ask.answers));
    if (bot) return { command: { type: "run-twice", player: bot, yes: true }, cursor };
    return null;
  }
  if (hand && hand.phase !== "done" && hand.toAct && isBot(hand.toAct)) {
    const bot = hand.toAct;
    const gameType = GAME_TYPES[hand.plan.gameTypeId];
    if (!gameType) return null;
    const view = handView(hand, bot, gameType);
    const script = scenario.hands[hand.number - 1]?.script?.[bot] ?? [];
    const step = used[bot] ?? 0;
    const scripted = script[step];
    const style = scenario.seats.find((s) => s.who === bot)?.style ?? "loose";
    const action = fits(scripted, view.options)
      ? (scripted as Action)
      : (brain?.(bot, view) ?? botAction(view, style, random));
    if (!action) return null;
    return {
      command: { type: "act", player: bot, action },
      cursor: { hand: state.handNumber, used: { ...used, [bot]: step + 1 } },
    };
  }
  // The nit game and the bounty count a win only if it's shown: a bot always remembers.
  const counts = state.settings.sideGames.some((g) => SIDE_GAMES[g.id]?.countsShown);
  if (counts && hand?.phase === "done" && !state.handClosed) {
    const winner = hand.order.find(
      (id) =>
        isBot(id) &&
        (hand.won[id] ?? 0) > 0 &&
        (hand.shown[id]?.length ?? 0) < (hand.players[id]?.hole.length ?? 0),
    );
    if (winner) return { command: { type: "show", player: winner }, cursor };
  }
  if (!hand || hand.phase === "done") {
    const topUp = scenario.id === "arena" ? topUpFor(state, scenario) : null;
    if (topUp) return { command: topUp, cursor };
    for (const seat of state.seats) {
      if (!seat || !isBot(seat.player) || seat.stack > 0 || seat.queuedRebuy > 0) continue;
      const waiting = state.rebuyRequests.find((q) => q.player === seat.player);
      if (waiting && scenario.autoApproveRebuys) {
        return { command: { type: "approve-rebuy", by: state.host, player: seat.player }, cursor };
      }
      if (!waiting) {
        return {
          command: {
            type: "rebuy",
            player: seat.player,
            amount: startingStack(scenario, seat.player) ?? state.settings.buyIn.max,
          },
          cursor,
        };
      }
    }
  }
  return null;
}

/** What an arena's bot sat down with. A demo's bots rebuy for the most the table allows. */
function startingStack(scenario: Scenario, bot: string): number | null {
  if (scenario.id !== "arena") return null;
  return scenario.seats.find((s) => s.who === bot)?.stack ?? null;
}

/**
 * An arena's bots keep themselves in chips between hands: back to what they sat down with once
 * they're under their mark, or up to your stack when the table matches it.
 */
function topUpFor(state: TableState, scenario: Scenario): Command | null {
  const { buyIn } = state.settings;
  const stacks = state.seats.flatMap((s) => (s ? [s.stack + s.queuedRebuy] : []));
  const you = state.seats.find((s) => s && !isBot(s.player));
  const yours = you ? you.stack + you.queuedRebuy : 0;
  for (const seat of state.seats) {
    if (!seat || !isBot(seat.player) || seat.queuedRebuy > 0 || seat.leaving) continue;
    const wants = scenario.seats.find((s) => s.who === seat.player);
    if (!wants) continue;
    const to = scenario.matchYou ? Math.max(wants.stack, yours) : wants.stack;
    // A few chips short isn't worth a rebuy every hand.
    const below = scenario.matchYou ? 0.85 * to : (wants.topUpBelow ?? 1);
    // The table lets anyone buy up to the biggest stack at it.
    const room = Math.max(buyIn.max, ...stacks) - seat.stack;
    const amount = Math.min(to - seat.stack, room);
    if (seat.stack < below && amount >= buyIn.min) {
      return { type: "rebuy", player: seat.player, amount };
    }
  }
  return null;
}

/** Whether a scripted action still fits what the bot may do (a raise "all in" means all in). */
function fits(action: Action | undefined, opts: ReturnType<typeof handView>["options"]): boolean {
  if (!action || !opts) return false;
  if (opts.kind === "draw")
    return action.type === "draw" || action.type === "keep" || action.type === "reject";
  if (opts.kind === "straddle") return action.type === "straddle" || action.type === "no-straddle";
  if (opts.kind === "flip") return action.type === "flip";
  if (opts.kind === "bring-in") {
    return action.type === "bring-in" || (action.type === "bet" && opts.canComplete);
  }
  if (action.type === "check") return opts.canCheck;
  if (action.type === "call") return !opts.canCheck;
  if (action.type === "fold") return true;
  if (action.type === "bet" || action.type === "raise") {
    return opts.canRaise && action.to >= opts.minTo && action.to <= opts.maxTo;
  }
  return false;
}

/** Applies a bot's command; a refused one is dropped (the bot just waits for the clock). */
export function applyBot(
  state: TableState,
  command: Command,
  ctx: TableContext,
): TableResult | null {
  try {
    return apply(state, command, ctx);
  } catch {
    return null;
  }
}

/** The practice table's players for screens: you, and the bots' names and avatars. */
export function botPlayers(scenario: Scenario) {
  return Object.fromEntries(
    scenario.seats
      .filter((s) => s.who !== "you")
      .map((s) => {
        const bot = BOTS.find((b) => b.id === s.who);
        return [
          s.who,
          {
            username: s.who,
            name: s.name ?? bot?.name ?? s.who,
            displayName: s.name ?? bot?.name ?? s.who,
            venmo: "",
            avatar: s.avatar ?? bot?.avatar ?? "robot",
          },
        ];
      }),
  );
}

/** A demo's stacked cards, checked: for the tests. */
export function demoCards(scenario: Scenario): string[][] {
  return scenario.hands.map((h) =>
    [...Object.values(h.holes), h.board ?? ""].flatMap((t) => cards(t)),
  );
}
