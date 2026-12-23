/**
 * What just happened at the table, worked out from the table's real updates: the view before, the
 * view after, and the public log entries the update carried. Pure, so it's tested on its own
 * (moments.test.ts); the director (director.ts) plays what it returns.
 *
 * The moments are 1C's: the deal, blinds, each action (check, call, bet, raise, fold, all in), a
 * bet handed back, the bets gathered to the pot, board cards, shown cards and the hands they made,
 * a pot won, the turn moving on, running it twice (asked, answered, the second run), straddles
 * (offered, posted or passed), and the lineup's moments between hands (the game changing, a player
 * sitting a hand out or coming back in), and the nit game's (a button taken, and its settle-up's
 * chips moving between stacks); stud's streets dealt down and up, its bring-in and completion (3A);
 * a draw game's draws and rounds (4A); and ¡Destino!'s offer, deal, flips, leads, outs and the
 * winner's fiesta (5A). They come
 * out in the order they're shown, which isn't always the log's: the deal before the blinds, the
 * cards turned over before the pot is pushed, and with two runs, the first run (and its half of the
 * pot) before the second.
 *
 * Only public things are read: the log's public events and the view, which carries nobody's hole
 * cards but the viewer's own.
 */
import type { Card, HandView, LogEvent, ShownHand, TableView, Transfer } from "@home-game/dealer";
import { GAME_TYPES, runoutPace } from "@home-game/dealer";
import { gameKind } from "./game-kind";
import { awardKey, orderedAwards } from "./hands";
import { TUNE } from "./tune";

/** "bring": stud's low card bringing it in; "complete": completing it to the small bet. */
export type ActKind = "check" | "call" | "bet" | "raise" | "allin" | "fold" | "bring" | "complete";

export type Moment =
  /**
   * A new hand: the button moves (from where it was), and cards go out to each player dealt in.
   * `more`: the cards of a hand that started in an earlier update (after the straddles), so the
   * button stays and the labels at the seats stay.
   */
  | { k: "deal"; button: string; from: string | null; to: string[]; more?: true }
  /** A blind or an ante. */
  | { k: "post"; player: string; amount: number; ante: boolean }
  /** Before the cards: someone may straddle (`player`, for `amount`). */
  | { k: "offer"; player: string; amount: number }
  /** A straddle posted (`amount` is their whole straddle), or passed. */
  | { k: "straddle"; player: string; amount: number }
  | { k: "no-straddle"; player: string }
  /** `figure` is what the label shows; `to` is their bet in front of them after it. */
  | { k: "act"; player: string; kind: ActKind; figure: number; to: number }
  /** A bet nobody called, handed back. */
  | { k: "return"; player: string; amount: number }
  /** Every bet in front of a player goes to the pot. */
  | { k: "gather"; bets: Record<string, number> }
  /** Cards onto a board; `second`: the second run of a hand run twice. */
  | { k: "board"; board: number; cards: Card[]; second: boolean }
  /** A player's cards turned face up (`flip`: they weren't already). */
  | { k: "show"; player: string; cards: Card[]; flip: boolean }
  /** The hands the shown players made on one board (with two runs, "Run 1 · …"). */
  | { k: "names"; board: number; names: Record<string, string> }
  /** Chips from a pot to a player; `board` 1 is the second board or the second run. */
  | { k: "win"; step: string; player: string; amount: number; board: number }
  /** Run it twice? Asked of everyone still in the pot. */
  | { k: "ask"; players: string[] }
  | { k: "answer"; player: string; yes: boolean }
  | { k: "runs"; runs: 1 | 2 }
  /** It's someone's turn now (maybe yours). */
  | { k: "turn"; player: string }
  /** A new hand plays another game than the last (the lineup moved on, or back to the main game). */
  | { k: "game"; game: string; bomb: boolean }
  /** "Sit this one out?" asked of `players` before a hand that isn't the main game. */
  | { k: "sit-ask"; players: string[] }
  /** A player sits the coming hand out (`out`), or says they're in after all. */
  | { k: "sit-out"; player: string; out: boolean }
  /** The host changed the lineup or the main game. */
  | { k: "lineup" }
  | {
      k: "side-win";
      player: string;
      game: string;
      amount: number;
      /** Who had paid into the kitty they won. */
      paidIn?: Record<string, number>;
    }
  /** Out of time with a bet to answer: their time bank is running. */
  | { k: "bank"; player: string }
  /** A player took a nit button (it pops onto their seat). */
  | { k: "nit-button"; player: string }
  /** A side game's settle-up (the nit game's end): chips move from stack to stack. */
  | { k: "transfers"; game: string; transfers: Transfer[] }
  /**
   * Stud: a street's cards to everyone still in: `down` face down each (yours face up to you),
   * then their up cards, which turn over together.
   */
  | { k: "street"; to: string[]; down: number; up: Record<string, Card[]> }
  /** A draw: `count` cards thrown and as many dealt; for you, the new cards (`received`). */
  | { k: "draw"; player: string; count: number; received: Card[] }
  | { k: "replacement"; player: string; card: Card; action: "face-up" | "keep" | "reject" }
  /** A draw game's draw round starts (`draw`: 1, 2, 3). */
  | { k: "round"; draw: number }
  /** ¡Destino! is offered (the fiesta bursts in), or won (`win`, it flares again). */
  | { k: "fiesta"; win: boolean; player: string | null }
  /** ¡Destino!'s offer: a player opts in, or passes. */
  | { k: "opt"; player: string; inn: boolean }
  /** ¡Destino!'s deal: everyone's cards, face down, into their lanes. */
  | { k: "lanes"; to: string[] }
  /** ¡Destino!: cards turned over (the opening five, at once for everyone; then one at a time). */
  | { k: "flip"; player: string; cards: Card[]; opening: boolean }
  /** ¡Destino!: `player` leads now (`first`: the opening's leader). */
  | { k: "lead"; player: string; hand: string; first: boolean }
  /** ¡Destino!: `player` ran out without beating the leader. */
  | { k: "out"; player: string };

const handOf = (v: TableView | null): HandView | null => v?.hand ?? null;
const bombOf = (modifiers: string[]) => modifiers.includes("bomb-pot");

/** The moments between two views of the table, given the public log entries in between. */
export function momentsFor(
  prev: TableView | null,
  next: TableView,
  events: LogEvent[],
  names: (game: string, hands: ShownHand[], board: number, runs: number) => string = defaultName,
): Moment[] {
  if (!prev) return [];
  const before = handOf(prev);
  const after = handOf(next);
  const out: Moment[] = [];
  const sameHand = !!before && !!after && before.number === after.number;

  // What each player has in front of them, from the view before, through the events.
  const committed: Record<string, number> = {};
  if (sameHand && before) for (const s of before.seats) committed[s.id] = s.committed;
  // Whose cards are already face up.
  const faceUp = new Set<string>();
  if (sameHand && before) for (const s of before.seats) if (s.shown) faceUp.add(s.id);

  let deal: { button: string; to: string[]; more?: true } | null = null;
  // Stud: a street's cards, collected from its deal and up events.
  let street: Extract<Moment, { k: "street" }> | null = null;
  const flushStreet = () => {
    if (street) out.push(street);
    street = null;
  };
  // Stud: this round opened with a bring-in nobody has completed yet.
  let broughtIn = false;
  // ¡Destino!: leads seen this hand (the first is the opening's), and its offer open.
  let leads = before?.flip?.leader ? 1 : 0;
  let optIn = !!prev.sitOut?.optIn;
  // The first betting round after the cards keeps the blinds (and straddles) in front.
  let blindRound = false;
  let posts: Moment[] = [];
  const flushDeal = () => {
    if (deal) {
      out.push({
        k: "deal",
        button: deal.button,
        from: deal.more ? deal.button : (before?.button ?? null),
        to: deal.to,
        ...(deal.more ? { more: true as const } : {}),
      });
      deal = null;
    }
    if (posts.length) {
      out.push(...posts);
      posts = [];
    }
  };
  const gather = () => {
    const bets: Record<string, number> = {};
    for (const [p, v] of Object.entries(committed)) if (v > 0) bets[p] = v;
    for (const p of Object.keys(committed)) committed[p] = 0;
    if (Object.keys(bets).length) out.push({ k: "gather", bets });
  };

  // The end of the hand, collected and played after the cards: hand names and pots, by board.
  const shown: Record<string, ShownHand[]> = {};
  const wins: Extract<LogEvent, { type: "award" }>[] = [];

  let game = after?.game ?? before?.game ?? "";
  for (const e of events) {
    if (e.type !== "post" && e.type !== "deal" && e.type !== "hand-start") flushDeal();
    if (e.type !== "deal" && e.type !== "up") flushStreet();
    const kind = gameKind(game);
    switch (e.type) {
      case "hand-start":
        // Another game than the hand before (a lineup hand, or back to the main game).
        if (before && (before.game !== e.game || bombOf(before.modifiers) !== bombOf(e.modifiers)))
          out.push({ k: "game", game: e.game, bomb: bombOf(e.modifiers) });
        deal = { button: e.button, to: [] };
        game = e.game;
        for (const p of Object.keys(committed)) delete committed[p];
        faceUp.clear();
        broughtIn = false;
        leads = 0;
        break;
      case "deal":
        if (kind === "stud") {
          // A new street: the last round's bets go to the pot first.
          if (!street) {
            flushDeal();
            gather();
            street = { k: "street", to: [], down: 0, up: {} };
          }
          street.to.push(e.player);
          street.down = e.count;
          break;
        }
        if (kind === "destino") {
          flushDeal();
          const lanes = out.find((m) => m.k === "lanes");
          if (lanes?.k === "lanes") lanes.to.push(e.player);
          else out.push({ k: "lanes", to: [e.player] });
          break;
        }
        // A straddle hand's cards come in a later update than its start.
        if (!deal) {
          const button = after?.button ?? before?.button;
          if (!button) break;
          deal = { button, to: [], more: true };
        }
        deal.to.push(e.player);
        blindRound = true;
        break;
      case "post":
        committed[e.player] = (committed[e.player] ?? 0) + e.amount;
        if (e.blind === "bring-in") {
          // Stud's low card opens: shown as it happens, like an action.
          flushDeal();
          broughtIn = true;
          out.push({
            k: "act",
            player: e.player,
            kind: "bring",
            figure: e.amount,
            to: committed[e.player] ?? e.amount,
          });
          break;
        }
        if (e.blind === "straddle") {
          // A choice, before the cards: shown as it happens, like an action.
          flushDeal();
          out.push({ k: "straddle", player: e.player, amount: e.amount });
          break;
        }
        posts.push({ k: "post", player: e.player, amount: e.amount, ante: e.blind === "ante" });
        break;
      case "no-straddle":
        out.push({ k: "no-straddle", player: e.player });
        break;
      case "fold":
        out.push({
          k: "act",
          player: e.player,
          kind: "fold",
          figure: 0,
          to: committed[e.player] ?? 0,
        });
        break;
      case "check":
        out.push({
          k: "act",
          player: e.player,
          kind: "check",
          figure: 0,
          to: committed[e.player] ?? 0,
        });
        break;
      case "call": {
        const to = (committed[e.player] ?? 0) + e.amount;
        committed[e.player] = to;
        out.push({
          k: "act",
          player: e.player,
          kind: e.allIn ? "allin" : "call",
          figure: e.allIn ? e.amount : to,
          to,
        });
        break;
      }
      case "bet":
      case "raise": {
        const had = committed[e.player] ?? 0;
        committed[e.player] = e.to;
        // A bet after stud's bring-in completes it.
        const completes = e.type === "bet" && broughtIn;
        broughtIn = false;
        out.push({
          k: "act",
          player: e.player,
          kind: e.allIn ? "allin" : completes ? "complete" : e.type,
          figure: e.allIn ? e.to - had : e.to,
          to: e.to,
        });
        break;
      }
      case "up":
        if (kind === "destino") {
          // The opening: five each at once; after it, one card at a time.
          out.push({ k: "flip", player: e.player, cards: e.cards, opening: e.cards.length > 1 });
          break;
        }
        if (!street) {
          gather();
          street = { k: "street", to: [], down: 0, up: {} };
        }
        if (!street.to.includes(e.player)) street.to.push(e.player);
        street.up[e.player] = e.cards;
        break;
      case "face-up":
      case "keep":
      case "reject":
        out.push({ k: "replacement", player: e.player, card: e.card, action: e.type });
        break;
      case "draw": {
        const mine = e.player === you(next) && sameHand;
        const had = before?.you?.cards ?? [];
        const now = after?.you?.cards ?? [];
        out.push({
          k: "draw",
          player: e.player,
          count: e.count,
          received: mine ? now.filter((c) => !had.includes(c)) : [],
        });
        break;
      }
      case "lead":
        out.push({ k: "lead", player: e.player, hand: e.hand, first: leads === 0 });
        leads += 1;
        break;
      case "out":
        out.push({ k: "out", player: e.player });
        break;
      case "return":
        committed[e.player] = Math.max(0, (committed[e.player] ?? 0) - e.amount);
        out.push({ k: "return", player: e.player, amount: e.amount });
        break;
      case "street": {
        if (blindRound) blindRound = false;
        else gather();
        broughtIn = false;
        // A draw game's draw round starting (Draw 1, 2, 3).
        const steps = GAME_TYPES[game]?.steps ?? [];
        const at = steps
          .filter((st) => st.kind === "draw")
          .findIndex((st) => st.street === e.street);
        if (kind === "draw" && at >= 0) out.push({ k: "round", draw: at + 1 });
        break;
      }
      case "board": {
        gather();
        // Running it twice copies the cards both runs share onto the second board: not new cards.
        if (sharedCopy(e, events)) break;
        out.push({ k: "board", board: e.board, cards: e.cards, second: false });
        break;
      }
      case "show": {
        gather();
        if (!faceUp.has(e.player)) {
          faceUp.add(e.player);
          out.push({ k: "show", player: e.player, cards: e.cards, flip: true });
        }
        if (e.hands.length) shown[e.player] = e.hands;
        break;
      }
      case "award":
        gather();
        wins.push(e);
        break;
      case "hand-end":
        gather();
        break;
      case "run-twice-ask":
        gather();
        out.push({ k: "ask", players: e.players });
        break;
      case "run-twice-answer":
        out.push({ k: "answer", player: e.player, yes: e.yes });
        break;
      case "runs":
        out.push({ k: "runs", runs: e.runs });
        break;
      case "sit-out-ask":
        // ¡Destino!'s offer: the fiesta bursts in.
        if (e.next.stake !== undefined) {
          optIn = true;
          out.push({ k: "fiesta", win: false, player: null });
        } else out.push({ k: "sit-ask", players: e.players });
        break;
      case "sit-this-out":
        if (optIn) out.push({ k: "opt", player: e.player, inn: !e.out });
        else out.push({ k: "sit-out", player: e.player, out: e.out });
        break;
      case "lineup-add":
      case "lineup-move":
      case "lineup-remove":
      case "main-game":
        if (!out.some((m) => m.k === "lineup")) out.push({ k: "lineup" });
        break;
      case "side-game":
        if (e.game === "nit" && e.kind === "button" && e.player) {
          out.push({ k: "nit-button", player: e.player });
        } else if (["bounty", "seven-deuce"].includes(e.game) || e.kind === "settle") {
          const transfers = e.transfers.filter((t) => t.from && t.to && t.amount > 0);
          if (transfers.length) out.push({ k: "transfers", game: e.game, transfers });
        } else if (e.player && e.game === "sb-bounty") {
          // Paid amounts can be capped by a short stack. Sum actual transfers per
          // winner. Contributions have no recipient and refunds have no player.
          const paid = new Map<string, number>();
          for (const { to, amount } of e.transfers) {
            if (to && amount > 0) paid.set(to, (paid.get(to) ?? 0) + amount);
          }
          for (const [player, amount] of paid)
            out.push({
              k: "side-win",
              game: e.game,
              player,
              amount,
              ...(e.paidIn ? { paidIn: e.paidIn } : {}),
            });
        }
        break;
      default:
        break;
    }
  }
  flushDeal();
  flushStreet();

  // Run twice: the second run's cards wait until the first run's pot is pushed.
  const runs = after?.runs ?? 1;
  let second: Moment[] = [];
  if (runs === 2) {
    second = out.filter((m) => m.k === "board" && m.board === 1);
    for (const m of second) if (m.k === "board") m.second = true;
    const keep = out.filter((m) => !second.includes(m));
    out.length = 0;
    out.push(...keep);
  }

  // The end: by board, the hands made, then each pot and scoring way.
  orderedAwards(wins);
  const boards = [...new Set(wins.map((w) => w.board))].sort((a, b) => a - b);
  if (second.length && !boards.includes(1)) boards.push(1);
  for (const b of boards) {
    if (b === 1) out.push(...second);
    const made: Record<string, string> = {};
    for (const [p, hands] of Object.entries(shown)) {
      const name = names(game, hands, b, runs);
      if (name) made[p] = name;
    }
    if (Object.keys(made).length) out.push({ k: "names", board: b, names: made });
    for (const w of wins)
      if (w.board === b)
        out.push({ k: "win", step: awardKey(w), player: w.player, amount: w.amount, board: b });
  }
  if (!boards.length && second.length) out.push(...second);
  // ¡Destino!'s winner: the fiesta flares again.
  if (gameKind(game) === "destino" && wins.length) {
    out.push({ k: "fiesta", win: true, player: wins[0]?.player ?? null });
  }

  // Before the cards: the straddle offer moves on (it isn't a turn to bet).
  if (after?.phase === "straddle") {
    const offer = after.straddle;
    if (offer && (offer.player !== before?.straddle?.player || before?.number !== after.number)) {
      out.push({ k: "offer", player: offer.player, amount: offer.amount });
    }
    return out;
  }

  // The turn moving on: someone new to act, or a new decision for the same player.
  const toAct = after && after.phase !== "done" ? after.toAct : null;
  const was = before && before.phase !== "done" ? before.toAct : null;
  const moved = out.some(
    (m) =>
      m.k === "act" ||
      m.k === "board" ||
      m.k === "deal" ||
      m.k === "street" ||
      m.k === "draw" ||
      m.k === "flip" ||
      m.k === "lanes",
  );
  // The same decision, now on their time bank: not a new turn.
  if (toAct && toAct === was && !moved && next.banking === toAct && prev.banking !== toAct) {
    out.push({ k: "bank", player: toAct });
    return out;
  }
  if (toAct && (toAct !== was || moved || prev.deadline !== next.deadline)) {
    out.push({ k: "turn", player: toAct });
  }
  return out;
}

/** Whose view this is: the hand's own cards say (a watcher has none). */
function you(view: TableView): string | null {
  return view.hand?.you?.id ?? null;
}

/** The board event that copies a run-twice's shared cards onto the second board. */
function sharedCopy(e: Extract<LogEvent, { type: "board" }>, events: LogEvent[]): boolean {
  if (e.board !== 1) return false;
  // Since voting moved before the reveal, show events can separate the decision and copy.
  let i = events.indexOf(e) - 1;
  while (events[i]?.type === "show") i--;
  return events[i]?.type === "runs";
}

/** "Pair of kings" (the first way's name on that board); with two runs, "Run 2 · pair of kings". */
function defaultName(_game: string, hands: ShownHand[], board: number, runs: number): string {
  const h = hands.find((x) => x.board === board);
  if (!h) return "";
  return runs === 2 ? `Run ${board + 1} · ${lower(h.name)}` : h.name;
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// ---------------------------------------------------------------------------------------------
// When each moment plays
// ---------------------------------------------------------------------------------------------

/** How long each moment holds the table before the next one starts, in ms (1C's pacing). */
export function lengthOf(m: Moment, nextIsBoard: boolean, wait?: number): number {
  switch (m.k) {
    case "deal":
      // No cards yet (straddles first): only the button moves.
      return m.to.length ? 760 : 320;
    case "post":
      return m.ante ? 60 : 150;
    case "straddle":
      return 300;
    case "no-straddle":
      return 200;
    case "offer":
      return 0;
    case "act":
      return 300;
    case "return":
      return 500;
    case "gather":
      return 700;
    case "board":
      // In a runout, `wait` is its own pace (runoutWaits).
      return (m.second ? 280 : 0) + m.cards.length * 90 + 160 + (wait ?? (nextIsBoard ? 500 : 250));
    case "show":
      return m.flip ? TUNE.ms.reveal + (m.cards.length - 1) * TUNE.ms.showGap : 0;
    case "names":
      return TUNE.ms.beforeAward;
    case "win":
      return TUNE.ms.award;
    case "runs":
      // The answer sinks in before the first card.
      return m.runs === 2 ? 1200 : 600;
    case "bank":
    case "ask":
    case "answer":
    case "turn":
    case "game":
    case "sit-ask":
    case "sit-out":
    case "lineup":
      return 0;
    case "side-win":
      return 1200;
    case "nit-button":
      return 520;
    case "street": {
      // 3rd street's burst of three, or one card a street; then the up cards turn.
      const ups = Object.values(m.up)[0]?.length ?? 0;
      return m.down + ups > 1 ? 520 + m.to.length * 8 + 240 : 360 + m.to.length * 45 + 240;
    }
    case "replacement":
      // The callout lives independently of the turn and never holds up the controls.
      return 0;
    case "draw":
      return m.received.length ? 760 : 300 + m.count * 90;
    case "round":
      return 500;
    case "lanes":
      return 700;
    case "flip":
      return m.opening ? 140 : 300;
    case "lead":
      return m.first ? 700 : 1500;
    case "out":
      return 600;
    case "fiesta":
    case "opt":
      return 0;
    case "transfers":
      // Each payer's chips leave a beat after the last's, then land and count.
      return 260 + new Set(m.transfers.map((t) => t.from)).size * TUNE.ms.payGap + 900;
  }
}

export interface Timed {
  at: number;
  m: Moment;
}

/**
 * A runout's waits (the dealer's `runoutPace`): before the first card, and after each street of each
 * run. Null when betting could go on: the streets then come one at a time by themselves.
 */
function runoutWaits(moments: Moment[], potInBlinds: number) {
  const first = moments.findIndex((m) => m.k === "board");
  const allIn = moments.findIndex((m) => m.k === "runs" || m.k === "show");
  if (first < 0 || allIn < 0 || allIn > first) return null;
  const boards = moments.filter((m) => m.k === "board");
  const after = new Map<Moment, number>();
  let lead = 0;
  for (const run of [boards.filter((m) => !m.second), boards.filter((m) => m.second)]) {
    // Two boards side by side turn their street over together: only the second one waits.
    const ends = run.filter((m, i) => (run[i + 1]?.board ?? -1) <= m.board);
    const pace = runoutPace(ends.length, potInBlinds);
    if (!lead) lead = pace.lead;
    for (const m of run) after.set(m, 200);
    ends.forEach((m, i) => {
      after.set(m, pace.after[i] ?? 0);
    });
  }
  return { first: moments[first], lead, after };
}

/** Each moment with when it starts (ms from now). `potInBlinds`: a bigger pot runs out slower. */
export function timeline(moments: Moment[], potInBlinds = 0): Timed[] {
  let at = 0;
  const runout = runoutWaits(moments, potInBlinds);
  return moments.map((m, i) => {
    if (runout && m === runout.first) at += runout.lead;
    const nextIsBoard = moments.slice(i + 1).some((x) => x.k === "board");
    const t = { at, m };
    const next = moments[i + 1];
    // Turn the seats over together. Tied players share a single hold.
    if (m.k === "win" && next?.k === "win" && next.step === m.step) return t;
    if (m.k === "show" && next?.k === "show") return t;
    at += lengthOf(m, nextIsBoard, runout?.after.get(m));
    return t;
  });
}

/** Reserve equal reading time for each award, compressing the runout first. */
export function fitShowdown(timed: Timed[], remaining: number) {
  const wins = timed.filter((t) => t.m.k === "win");
  const last = wins.at(-1);
  if (!last) return;
  const steps = new Set(wins.map((t) => t.at)).size;
  const budget = Math.max(0, remaining - TUNE.ms.dealMargin);
  if (last.at + TUNE.ms.award <= budget) return;

  // Keep the cards' actual flip time intact even when a long runout must speed up.
  const gaps = timed.map(({ at, m }, i) => ({
    length: (timed[i + 1]?.at ?? at) - at,
    kind: m.k,
  }));
  const reveal = gaps.reduce((ms, g) => ms + (g.kind === "show" ? g.length : 0), 0);
  const runout = last.at - (steps - 1) * TUNE.ms.award - reveal;
  const available = Math.max(0, budget - reveal);
  const hold = Math.min(
    TUNE.ms.award,
    (available - Math.min(runout, available * TUNE.runoutShare)) / steps,
  );
  const scale = runout > 0 ? Math.min(1, (available - steps * hold) / runout) : 1;
  let at = 0;
  for (const [i, gap] of gaps.entries()) {
    const t = timed[i];
    if (!t) continue;
    t.at = Math.round(at);
    if (!gap.length) continue;
    if (gap.kind === "win") at += hold;
    else if (gap.kind === "show") at += Math.min(budget, gap.length);
    else at += gap.length * scale;
  }
}

/** A bounded curve, from a blind steal to a full-stack pot. */
export function winIntensity(pot: number, blind: number) {
  return Math.min(1, Math.log1p(pot / Math.max(1, blind)) / Math.log(201));
}
