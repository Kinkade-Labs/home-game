/**
 * Plays the table's moments (moments.ts) as 1C does: a label that springs in at the seat that
 * acted, a sound that says which action, chips that snap to where they went, cards dealt in one
 * burst and turned over, the pot gathered and pushed, the stacks counting; a nit button popping
 * onto its taker's seat, and a settle-up's chips going from stack to stack.
 *
 * It's driven by the table's real updates: each update's moments are worked out before React
 * draws the new view (`prepare`), and played once it has (`play`). React always draws the true
 * table; the director only adds what moves over it (in the `.fx` layer) and short animations on
 * the real elements, and holds back a card or a figure only until its moment comes. Everything is
 * interruptible: when the next update arrives, whatever hasn't played yet is dropped, anything
 * held back is let go at once, and the turn lands where the table says it is. So a fast stream of
 * updates never piles up, and never hides a stack, the pot or a bet.
 *
 * Like the bubbles (bubbles.ts) it works on the page's DOM: seats carry `data-p` (their
 * username), bets `data-p` too, your own seat is `.plate`.
 */
import type { LogEvent, TableView } from "@home-game/dealer";
import { dollars } from "../money";
import type { CountPlans } from "./count";
import { lengthOf, type Moment, momentsFor, type Timed, timeline } from "./moments";
import { buzz, play } from "./sound";
import { reducedMotion, type SoundName, TUNE } from "./tune";

type Pt = [number, number];
type Box = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
};

const SND: Record<string, SoundName> = {
  check: "check",
  call: "call",
  bet: "bet",
  raise: "raise",
  allin: "allIn",
  fold: "fold",
  post: "call",
};

const quote = (s: string) => s.replace(/["\\]/g, "\\$&");
const rect = (el: Element): Box => el.getBoundingClientRect();
const mid = (el: Element): Pt => {
  const r = rect(el);
  return [r.left + r.width / 2, r.top + r.height / 2];
};
const has = (el: Element | null): el is HTMLElement => !!el && typeof el.animate === "function";

export interface DirectorHooks {
  /** Who you are (your seat is the plate). */
  you: () => string | null;
  /** Shows the turn (the ring, the spotlight, your bet control) at its moment. */
  setTurn: (player: string | null) => void;
  /** What the table's pot shows for a view: the chips collected, until the pot is pushed. */
  potOf: (view: TableView) => number;
  /** "Pair of kings", "Omaha high: Flush" for a shown hand (log-view's names). */
  handName: (game: string, hands: { board: number; way: string; name: string }[]) => string;
  /** Server clock minus ours. */
  offset: () => number;
}

export class Director {
  private timers = new Set<ReturnType<typeof setTimeout>>();
  /** Animations that hold a real element back until its moment: let go at once on interrupt. */
  private holds = new Set<Animation>();
  /** Bets the view no longer shows, drawn until they're gathered. */
  private ghosts = new Map<string, HTMLElement>();
  private pending: Timed[] | null = null;
  private running: Timed[] = [];
  private lastButton: Box | null = null;
  private you: string | null = null;

  constructor(
    private root: HTMLElement,
    private fx: HTMLElement,
    private plans: CountPlans,
    private hooks: DirectorHooks,
  ) {}

  // ---- the update ----

  /** Before React draws `next`: works out the moments, plans the counts, places the turn. */
  prepare(prev: TableView | null, next: TableView, events: LogEvent[]) {
    this.interrupt();
    this.plans.clear();
    this.you = this.hooks.you();
    const moments = momentsFor(prev, next, events, (game, hands, board, runs) => {
      const mine = hands.filter((h) => h.board === board);
      if (!mine.length) return "";
      const name = this.hooks.handName(game, mine);
      return runs === 2
        ? `Run ${board + 1} · ${name.charAt(0).toLowerCase()}${name.slice(1)}`
        : name;
    });
    const tl = timeline(moments);
    // The next hand deals on the table's clock: a long runout (run twice, from preflop) is
    // played quicker so it's over before the cards come again.
    const last = tl[tl.length - 1];
    if (last && next.nextDealAt !== null) {
      const end = last.at + lengthOf(last.m, false);
      const budget = next.nextDealAt - (Date.now() + this.hooks.offset()) - 700;
      if (budget > 0 && end > budget) {
        const k = Math.max(0.3, budget / end);
        for (const t of tl) t.at = Math.round(t.at * k);
      }
    }
    this.planCounts(prev, next, tl);
    const turn = tl.find((t) => t.m.k === "turn");
    const toAct = next.hand && next.hand.phase !== "done" ? next.hand.toAct : null;
    // The ring leaves the seat that acts at once; the next seat lights up at its moment.
    if (!turn || turn.at === 0) this.hooks.setTurn(toAct);
    else this.hooks.setTurn(null);
    this.pending = tl;
  }

  /** After React has drawn the update: plays its moments. */
  play() {
    const tl = this.pending;
    this.pending = null;
    if (tl?.length) {
      this.running = tl;
      this.holdBack(tl);
      for (const t of tl) {
        if (t.at <= 0) this.run(t.m, t);
        else this.later(() => this.run(t.m, t), t.at);
      }
    }
    const b = this.root.querySelector(".dbtn");
    this.lastButton = b ? rect(b) : null;
  }

  /** The next update is here: drop what hasn't played, let go of what's held, land the turn. */
  interrupt() {
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
    const turn = this.running.find((t) => t.m.k === "turn");
    if (turn && turn.m.k === "turn") this.hooks.setTurn(turn.m.player);
    this.running = [];
    for (const a of this.holds) {
      try {
        a.finish();
      } catch {
        a.cancel();
      }
    }
    this.holds.clear();
    for (const g of this.ghosts.values()) g.remove();
    this.ghosts.clear();
  }

  destroy() {
    this.interrupt();
    this.fx.querySelectorAll(".say,.chip,.fly-card,.nit-fly,.ghost").forEach((e) => {
      e.remove();
    });
  }

  private later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
  }

  // ---- the counts: the pot and the stacks get there when their chips do ----

  private planCounts(prev: TableView | null, next: TableView, tl: Timed[]) {
    if (!prev) return;
    const now = performance.now();
    const M = TUNE.ms;
    let pot = this.hooks.potOf(prev);
    const stacks: Record<string, number> = {};
    for (const s of prev.seats) if (s) stacks[s.player] = s.stack;
    const committed: Record<string, number> = {};
    if (prev.hand && next.hand && prev.hand.number === next.hand.number) {
      for (const s of prev.hand.seats) committed[s.id] = s.committed;
    }
    const step = (key: string, at: number, to: number, dur: number) =>
      this.plans.add(key, { at: now + at, to, dur });
    for (const { at, m } of tl) {
      switch (m.k) {
        case "deal":
          // A straddle hand's cards come after its blinds: those stay in front.
          if (!m.more) for (const p of Object.keys(committed)) committed[p] = 0;
          break;
        case "straddle": {
          const added = Math.max(0, m.amount - (committed[m.player] ?? 0));
          committed[m.player] = m.amount;
          stacks[m.player] = (stacks[m.player] ?? 0) - added;
          step(`stack:${m.player}`, at, stacks[m.player] as number, 0);
          break;
        }
        case "post": {
          committed[m.player] = (committed[m.player] ?? 0) + m.amount;
          stacks[m.player] = (stacks[m.player] ?? 0) - m.amount;
          step(`stack:${m.player}`, at, stacks[m.player] as number, 0);
          break;
        }
        case "act": {
          const added = Math.max(0, m.to - (committed[m.player] ?? 0));
          committed[m.player] = m.to;
          if (added) {
            stacks[m.player] = (stacks[m.player] ?? 0) - added;
            step(`stack:${m.player}`, at, stacks[m.player] as number, 0);
          }
          break;
        }
        case "return":
          committed[m.player] = Math.max(0, (committed[m.player] ?? 0) - m.amount);
          stacks[m.player] = (stacks[m.player] ?? 0) + m.amount;
          step(`stack:${m.player}`, at, stacks[m.player] as number, 300);
          break;
        case "gather": {
          for (const v of Object.values(m.bets)) pot += v;
          for (const p of Object.keys(committed)) committed[p] = 0;
          step("pot", at + M.gather + 60, pot, 260);
          break;
        }
        case "win": {
          pot = Math.max(0, pot - m.amount);
          step("pot", at, pot, M.winChip + 280);
          stacks[m.player] = (stacks[m.player] ?? 0) + m.amount;
          step(`stack:${m.player}`, at + M.winChip + 40, stacks[m.player] as number, M.count);
          break;
        }
        case "transfers": {
          // Each payer's stack drops as their chips leave; each payee's counts up as they land.
          payers(m.transfers).forEach((from, j) => {
            const leave = at + j * TRANSFER_GAP;
            for (const t of m.transfers.filter((x) => x.from === from)) {
              const to = t.to as string;
              stacks[from] = (stacks[from] ?? 0) - t.amount;
              stacks[to] = (stacks[to] ?? 0) + t.amount;
              step(`stack:${to}`, leave + M.winChip + 40, stacks[to] as number, M.count);
            }
            step(`stack:${from}`, leave, stacks[from] as number, 260);
          });
          break;
        }
        default:
          break;
      }
    }
  }

  // ---- finding things on the table ----

  private $(q: string) {
    return this.root.querySelector<HTMLElement>(q);
  }
  private $$(q: string) {
    return [...this.root.querySelectorAll<HTMLElement>(q)];
  }
  private seatEl(p: string) {
    return p === this.you ? this.$(".plate") : this.$(`.seat[data-p="${quote(p)}"]`);
  }
  private avEl(p: string) {
    return p === this.you ? this.$(".plate .av") : this.$(`.seat[data-p="${quote(p)}"] .av`);
  }
  private betEl(p: string) {
    return this.$(`.bet[data-p="${quote(p)}"]`);
  }
  private boardEl(i: number) {
    return this.$$(".center .board")[i] ?? null;
  }

  // ---- holding back what hasn't happened yet ----

  /** An animation on a real element that starts after `delay`, looking like `before` until then. */
  private hold(
    el: Element,
    delay: number,
    before: Keyframe,
    frames: Keyframe[],
    dur: number,
    easing = "ease-out",
  ) {
    if (!has(el)) return null;
    const total = delay + dur;
    const k = total ? delay / total : 0;
    const scaled: Keyframe[] = [
      { ...before, offset: 0 },
      ...(delay > 0 ? [{ ...before, offset: k }] : []),
      ...frames.map((f, i) => ({
        ...f,
        offset: k + (f.offset ?? i / Math.max(1, frames.length - 1)) * (1 - k),
        easing,
      })),
    ];
    // Each segment eases on its own; the hold before it doesn't move.
    const a = el.animate(scaled, { duration: total, easing: "linear" });
    this.holds.add(a);
    a.finished.then(() => this.holds.delete(a)).catch(() => this.holds.delete(a));
    return a;
  }

  /** At the start of an update: hide each card and bet until the moment that brings it. */
  private holdBack(tl: Timed[]) {
    const RM = reducedMotion();
    for (const { at, m } of tl) {
      if (m.k === "board") {
        const board = this.boardEl(m.board);
        if (!board) continue;
        if (m.second) {
          this.hold(
            board,
            at,
            { opacity: 0, transform: "translateY(-14px) scale(.96)" },
            RM
              ? [{ opacity: 0 }, { opacity: 1 }]
              : [
                  { opacity: 0, transform: "translateY(-14px) scale(.96)" },
                  { opacity: 1, transform: "none" },
                ],
            RM ? 150 : TUNE.ms.spring,
            RM ? "linear" : TUNE.ease.spring,
          );
        }
        const cards = [...board.querySelectorAll(".pc:not(.slot)")];
        const first = cards.length - m.cards.length;
        const start = at + (m.second ? 280 : 0);
        m.cards.forEach((_, i) => {
          const el = cards[first + i];
          if (!el) return;
          const delay = start + i * TUNE.ms.boardGap;
          if (RM)
            this.hold(el, delay, { opacity: 0 }, [{ opacity: 0 }, { opacity: 1 }], 150, "linear");
          else
            this.hold(
              el,
              delay,
              { opacity: 0 },
              [
                { transform: "translateY(-10px) rotateY(90deg) scale(.92)", opacity: 0.2 },
                { transform: "translateY(0) rotateY(0) scale(1.04)", opacity: 1, offset: 0.7 },
                { transform: "none", opacity: 1 },
              ],
              TUNE.ms.card,
            );
        });
      } else if (m.k === "show" && m.flip && m.player !== this.you) {
        const cards = this.$$(`.seat[data-p="${quote(m.player)}"] .shown .pc`);
        cards.forEach((el, i) => {
          this.flipAt(el, at + i * 120, RM);
        });
      } else if (m.k === "gather") {
        // The bets the view has already swept up stay drawn until they go.
        for (const [p, amount] of Object.entries(m.bets)) this.ghost(p, amount);
      } else if (m.k === "deal") {
        this.holdDeal(m, at, RM);
      }
    }
  }

  /** A card turns over at `delay`: squeezes to its edge, swaps its back for its face, opens. */
  private flipAt(el: HTMLElement, delay: number, RM: boolean) {
    const back = el.querySelector(".bk");
    const D = TUNE.ms.flip / 2 + TUNE.ms.flip;
    if (RM) {
      if (back)
        this.hold(back, delay, { opacity: 1 }, [{ opacity: 1 }, { opacity: 0 }], 1, "linear");
      return;
    }
    const half = TUNE.ms.flip / 2 / D;
    this.hold(
      el,
      delay,
      { transform: "scaleX(1)" },
      [
        { transform: "scaleX(1)", offset: 0, easing: TUNE.ease.in },
        { transform: "scaleX(0)", offset: half },
        { transform: "scaleX(0) translateY(-4px)", offset: half + 0.001 },
        { transform: "scaleX(1.06) translateY(-2px)", offset: half + (1 - half) * 0.6 },
        { transform: "none", offset: 1 },
      ],
      D,
    );
    if (back)
      this.hold(
        back,
        delay,
        { opacity: 1 },
        [
          { opacity: 1, offset: 0 },
          { opacity: 1, offset: half },
          { opacity: 0, offset: half + 0.001 },
          { opacity: 0, offset: 1 },
        ],
        D,
        "linear",
      );
  }

  /** The deal: everyone's backs and your cards wait for the cards that fly to them. */
  private holdDeal(m: Extract<Moment, { k: "deal" }>, at: number, RM: boolean) {
    const land = at + (RM ? 0 : 320 + 40 + 6 * m.to.length + TUNE.ms.card + 60);
    for (const p of m.to) {
      if (p === this.you) continue;
      const backs = this.$(`.seat[data-p="${quote(p)}"] .backs`);
      if (backs)
        this.hold(
          backs,
          land,
          { opacity: 0 },
          [{ opacity: 0 }, { opacity: 1 }],
          RM ? 150 : 1,
          "linear",
        );
    }
    const hole = this.$$(".hole .pc");
    for (const el of hole) {
      this.hold(el, land, { opacity: 0 }, [{ opacity: 0 }, { opacity: 1 }], RM ? 150 : 1, "linear");
      // Your cards land face down, then turn over together.
      this.flipAt(el, land + 180 + 220, RM);
    }
  }

  // ---- the moments ----

  private run(m: Moment, t: Timed) {
    try {
      this.moment(m, t);
    } catch (e) {
      // A moment is decoration: the table underneath is already right.
      console.warn("moment", m.k, e);
    }
  }

  private moment(m: Moment, _t: Timed) {
    const you = this.you;
    switch (m.k) {
      case "deal":
        return this.deal(m);
      case "post":
        if (m.ante) {
          // Everyone antes at once: their chips, one sound.
          if (this.running.find((x) => x.m.k === "post")?.m === m) play("call");
          this.chips(m.player, 1);
          return;
        }
        play("call");
        this.say(m.player, "post", "Posts", m.amount);
        this.chips(m.player, 2);
        return;
      case "act":
        return this.act(m);
      case "offer":
        // Who may straddle now: their seat lights up; you hear the question when it's yours.
        this.hooks.setTurn(m.player);
        this.bump(this.avEl(m.player), 1.06);
        if (m.player === you) {
          play("ask");
          buzz("yourTurn");
        } else play("turnTick");
        return;
      case "straddle":
        play("bet");
        this.say(m.player, "straddle", "Straddle ", m.amount);
        this.bump(this.avEl(m.player), 1.08);
        this.chips(m.player, 3, m.amount);
        return;
      case "no-straddle":
        if (m.player !== you) play("ui");
        this.say(m.player, "fold", "No straddle", undefined, 900);
        return;
      case "return":
        play("call");
        this.say(m.player, "back", "", m.amount, 900, " back");
        return;
      case "gather":
        return this.gather(m);
      case "board":
        if (m.second) {
          this.later(() => play("again"), 280);
          return;
        }
        m.cards.forEach((_, i) => {
          this.later(() => play("flip"), i * TUNE.ms.boardGap);
        });
        return;
      case "show":
        if (m.flip && m.player !== you) {
          m.cards.forEach((_, i) => {
            this.later(() => play("flip"), TUNE.ms.flip / 2 + i * 120);
          });
        }
        return;
      case "names":
        for (const [p, name] of Object.entries(m.names)) this.say(p, "hand", name, undefined, 820);
        return;
      case "win":
        return this.win(m);
      case "ask":
        play("ask");
        if (you && m.players.includes(you)) buzz("yourTurn");
        return;
      case "answer":
        if (m.player !== you) play(m.yes ? "call" : "ui");
        if (m.yes)
          this.say(
            m.player,
            "agree",
            "Run it twice · ",
            undefined,
            Number.POSITIVE_INFINITY,
            "",
            "Yes",
          );
        else this.say(m.player, "fold", "Run it once", undefined, 1200);
        return;
      case "runs":
        this.later(() => {
          this.fx.querySelectorAll(".say[data-k=agree]").forEach((e) => {
            e.remove();
          });
        }, 500);
        return;
      case "game":
        // The lineup moved the table on to another game: the title says so, with a pop.
        play("ask");
        this.bump(this.$(".title .sub"), 1.06, 260);
        this.bump(this.$(".nextup"), 1.03, 260);
        return;
      case "sit-ask":
        this.bump(this.$(".nextup"), 1.03, 260);
        if (you && m.players.includes(you)) {
          play("ask");
          buzz("yourTurn");
        }
        return;
      case "sit-out":
        if (m.player !== you) play(m.out ? "fold" : "check");
        this.say(
          m.player,
          m.out ? "fold" : "agree",
          m.out ? "Sits this one out" : "I'm in",
          undefined,
          1400,
        );
        return;
      case "lineup":
        this.bump(this.$(".nextup"), 1.03, 260);
        return;
      case "nit-button":
        return this.nitButton(m.player);
      case "transfers":
        return this.transfers(m);
      case "turn": {
        this.hooks.setTurn(m.player);
        this.bump(this.avEl(m.player), 1.1);
        if (m.player === you) {
          play("yourTurn");
          buzz("yourTurn");
        } else play("turnTick");
        return;
      }
    }
  }

  private act(m: Extract<Moment, { k: "act" }>) {
    play(SND[m.kind] as SoundName);
    const label =
      m.kind === "check"
        ? ["Check", null]
        : m.kind === "fold"
          ? ["Fold", null]
          : m.kind === "call"
            ? ["Call ", m.figure]
            : m.kind === "bet"
              ? ["Bet ", m.figure]
              : m.kind === "raise"
                ? ["Raise to ", m.figure]
                : ["All in ", m.figure];
    this.say(m.player, m.kind, label[0] as string, label[1] as number | null);
    this.bump(this.avEl(m.player), m.kind === "allin" ? 1.12 : 1.06);
    if (m.kind === "fold") {
      if (m.player === this.you) return;
      const aw = this.$(`.seat[data-p="${quote(m.player)}"] .aw`);
      const board = this.$(".center .board");
      if (!aw || !board || reducedMotion()) return;
      const r = rect(aw);
      const from: Pt = [r.right - 4, r.bottom - 8];
      const to = mid(board);
      for (let i = 0; i < 2; i++) {
        const c = document.createElement("div");
        c.className = "fly-card";
        this.fly(
          c,
          from,
          [from[0] + (to[0] - from[0]) * 0.45, from[1] + (to[1] - from[1]) * 0.45],
          TUNE.ms.card,
          TUNE.ease.snap,
          { o1: 0, s1: 0.8 },
        );
      }
      return;
    }
    if (m.kind === "check") return;
    this.chips(
      m.player,
      m.kind === "allin" ? 4 : m.kind === "raise" || m.kind === "bet" ? 3 : 2,
      m.to,
    );
  }

  /** Chips from a player to their bet; the bet bumps as they land. */
  private chips(player: string, n: number, to?: number) {
    const av = this.avEl(player);
    const bet = this.betEl(player);
    if (!av || !bet) return;
    const from = mid(av);
    const dest = mid(bet);
    for (let i = 0; i < n; i++) {
      this.later(
        () =>
          this.fly(
            chip(),
            from,
            [dest[0] - 10 + (i % 2) * 3, dest[1] - i * 2],
            TUNE.ms.chip,
            TUNE.ease.snap,
          ),
        i * 30,
      );
    }
    this.later(() => {
      const ghost = this.ghosts.get(player);
      if (bet.classList.contains("off") && to) {
        // The view swept this bet up already (it closed the round): draw it until it's gathered.
        this.bump(this.ghost(player, to), 1.15, 180);
      } else this.bump(ghost ?? bet, 1.15, 180);
    }, TUNE.ms.chip * 1.8);
  }

  /** A bet the view no longer shows, drawn where it was. */
  private ghost(player: string, amount: number): HTMLElement | null {
    const have = this.ghosts.get(player);
    const bet = this.betEl(player);
    if (!bet) return null;
    const g = have ?? document.createElement("span");
    g.className = "bet ghost";
    g.innerHTML = "";
    const b = document.createElement("b");
    b.textContent = dollars(amount);
    g.appendChild(b);
    const [x, y] = mid(bet);
    g.style.left = `${x}px`;
    g.style.top = `${y}px`;
    if (!have) {
      this.fx.appendChild(g);
      this.ghosts.set(player, g);
    }
    return g;
  }

  private gather(m: Extract<Moment, { k: "gather" }>) {
    const fig = this.$(".pot .fig");
    if (!fig) return;
    play("gather");
    const pot = mid(fig);
    const RM = reducedMotion();
    Object.keys(m.bets).forEach((p, i) => {
      const g = this.ghosts.get(p) ?? this.ghost(p, m.bets[p] as number);
      if (!g) return;
      const at = mid(g);
      this.ghosts.delete(p);
      if (RM) g.remove();
      else
        g.animate(
          [
            { opacity: 1, transform: "translate(-50%,-50%) scale(1)" },
            { opacity: 0, transform: "translate(-50%,-50%) scale(.6)" },
          ],
          { duration: 120, easing: TUNE.ease.in, fill: "forwards" },
        ).finished.then(
          () => g.remove(),
          () => g.remove(),
        );
      for (let j = 0; j < 2; j++) {
        this.later(
          () =>
            this.fly(chip(), [at[0] - 8, at[1]], pot, TUNE.ms.gather, TUNE.ease.snap, {
              s1: 0.7,
              o1: 0.2,
            }),
          i * 25 + j * 35,
        );
      }
    });
    this.later(() => this.bump(this.$(".pot"), 1.08), TUNE.ms.gather + 60);
  }

  private win(m: Extract<Moment, { k: "win" }>) {
    const fig = this.$(".pot .fig");
    const av = this.avEl(m.player);
    if (!fig || !av) return;
    const half = this.$(".center.twice") !== null;
    const you = m.player === this.you;
    play("gather");
    const pot = mid(fig);
    const dest = mid(av);
    const n = half ? 5 : 7;
    for (let i = 0; i < n; i++) {
      this.later(
        () =>
          this.fly(
            chip(),
            [pot[0] + ((i % 3) - 1) * 6, pot[1]],
            dest,
            TUNE.ms.winChip,
            TUNE.ease.snap,
            { s1: 0.8, o1: 0.3 },
          ),
        i * 40,
      );
    }
    this.later(() => {
      play(you ? "youWin" : half && m.board === 1 ? "winSoft" : "win");
      play("count", 0.12);
      this.say(m.player, "win", "Wins ", m.amount, half ? 2400 : 2600);
      if (you) {
        buzz("youWin");
        this.bump(this.$(".plate"), half ? 1.08 : 1.1, half ? 300 : 320);
        const stk = this.$(".plate .fig");
        stk?.classList.add("won");
        this.later(() => stk?.classList.remove("won"), half ? 1600 : 1800);
      } else this.bump(av, half ? 1.1 : 1.12, half ? 300 : 320);
      // Hands won and the streak count the first run only.
      if (m.board === 0) this.later(() => this.badges(m.player), TUNE.ms.count * 0.6);
    }, TUNE.ms.winChip + 40);
  }

  /** A nit button flies from the strip to the taker's seat; their count pops. */
  private nitButton(player: string) {
    const host =
      player === this.you ? this.$(".plate") : this.$(`.seat[data-p="${quote(player)}"] .aw`);
    const badge = host?.querySelector<HTMLElement>(".nitb") ?? null;
    const av = this.avEl(player);
    if (!av) return;
    play("nitButton");
    this.say(player, "nit", "Nit button", undefined, 1100);
    const from = this.$('.strip [data-id="nit"]') ?? this.$(".pot");
    const land = () => {
      if (!badge || !has(badge) || reducedMotion()) return;
      badge.animate(
        [
          { opacity: 0, transform: "scale(.3)" },
          { opacity: 1, transform: "scale(1.3)", offset: 0.6 },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: TUNE.ms.pop + 80, easing: "ease-out" },
      );
    };
    if (!from || reducedMotion()) {
      land();
      return;
    }
    const disc = document.createElement("div");
    disc.className = "nit-fly";
    this.fly(disc, mid(from), mid(badge ?? av), TUNE.ms.winChip + 60, TUNE.ease.snap, {
      s0: 0.6,
      s1: 1,
    });
    this.later(land, TUNE.ms.winChip + 40);
  }

  /** A settle-up: each payer's chips fly to everyone they pay, a payer at a time. */
  private transfers(m: Extract<Moment, { k: "transfers" }>) {
    const got = new Map<string, number>();
    payers(m.transfers).forEach((from, j) => {
      this.later(() => {
        const a = this.avEl(from);
        if (!a) return;
        const mine = m.transfers.filter((t) => t.from === from);
        play("call");
        this.say(
          from,
          "pay",
          "Pays ",
          mine.reduce((sum, t) => sum + t.amount, 0),
          1300,
        );
        this.bump(a, 0.94, 220);
        mine.forEach((t, k) => {
          const to = t.to as string;
          const b = this.avEl(to);
          if (!b) return;
          for (let i = 0; i < 3; i++) {
            this.later(
              () =>
                this.fly(chip(), mid(a), mid(b), TUNE.ms.winChip, TUNE.ease.snap, {
                  s1: 0.85,
                  o1: 0.4,
                }),
              k * 50 + i * 40,
            );
          }
          got.set(to, (got.get(to) ?? 0) + t.amount);
          this.later(
            () => {
              play("count");
              this.bump(b, 1.1, 300);
              this.say(to, "win", "Gets ", got.get(to) ?? t.amount, 1500);
            },
            k * 50 + TUNE.ms.winChip + 40,
          );
        });
      }, j * TRANSFER_GAP);
    });
  }

  private badges(player: string) {
    const host =
      player === this.you ? this.$(".plate") : this.$(`.seat[data-p="${quote(player)}"] .aw`);
    if (!host) return;
    this.bump(host.querySelector(".wins .won"), 1.25, 220);
    const st = host.querySelector<HTMLElement>(".streak:not(.none)");
    if (st && has(st) && !reducedMotion()) {
      st.animate(
        [
          { opacity: 0, transform: "scale(.3)" },
          { opacity: 1, transform: "scale(1.25)", offset: 0.6 },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: TUNE.ms.pop + 60, easing: "ease-out" },
      );
    }
  }

  /** The deal: the button slides over, every card goes out at once (one riffle). */
  private deal(m: Extract<Moment, { k: "deal" }>) {
    const RM = reducedMotion();
    const d = this.$(".dbtn");
    if (!m.more && d && this.lastButton && !RM && has(d)) {
      const now = rect(d);
      const dx = this.lastButton.left - now.left;
      const dy = this.lastButton.top - now.top;
      if (dx || dy) {
        d.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], {
          duration: TUNE.ms.spring,
          easing: TUNE.ease.spring,
        });
      }
    }
    // Anything left at the seats from the last hand goes (not the straddles before the cards).
    if (!m.more)
      this.fx.querySelectorAll(".say").forEach((e) => {
        e.remove();
      });
    // A hand that offers straddles first: its cards come once they're done.
    if (!m.to.length) return;
    if (RM) {
      play("deal");
      return;
    }
    this.later(() => {
      const board = this.$(".center .board");
      if (!board) return;
      const c0 = mid(board);
      play("deal");
      const hole = this.$$(".hole .pc");
      const order = m.to;
      for (let round = 0; round < 2; round++) {
        order.forEach((p, k) => {
          const target =
            p === this.you
              ? (hole[round] ?? null)
              : (this.$(`.seat[data-p="${quote(p)}"] .backs`) ??
                this.$(`.seat[data-p="${quote(p)}"] .aw`));
          if (!target) return;
          const card = document.createElement("div");
          card.className = p === this.you ? "fly-card mine" : "fly-card";
          this.later(
            () =>
              this.fly(
                card,
                [c0[0] + (round ? 3 : -3), c0[1]],
                mid(target),
                TUNE.ms.card + 60,
                TUNE.ease.snap,
                { s0: 0.6 },
              ),
            round * 40 + k * 6,
          );
        });
      }
      // Your two land, bump, and turn over together.
      this.later(
        () => {
          this.bump(this.$(".hole"), 1.04, 180);
          this.later(() => play("flip"), 220 + TUNE.ms.flip / 2);
        },
        40 + 6 * order.length + TUNE.ms.card + 60,
      );
    }, 320);
  }

  // ---- the pieces: a label, a chip, a flight, a bump ----

  /** A label springs in over the seat, holds, rises and fades (1C's `say`). */
  private say(
    player: string,
    kind: string,
    text: string,
    figure?: number | null,
    hold: number = TUNE.ms.hold,
    after = "",
    bold?: string,
  ) {
    const av = this.avEl(player);
    const seat = this.seatEl(player);
    if (!av || !seat) return;
    this.fx.querySelector(`.say[data-who="${quote(player)}"]`)?.remove();
    const el = document.createElement("div");
    el.className = "say";
    el.dataset.k = kind;
    el.dataset.who = player;
    el.append(text);
    if (figure !== undefined && figure !== null) {
      const b = document.createElement("b");
      b.textContent = dollars(figure);
      el.append(b);
    }
    if (bold) {
      const b = document.createElement("b");
      b.textContent = bold;
      el.append(b);
    }
    if (after) el.append(after);
    this.fx.appendChild(el);
    const you = player === this.you;
    const under = kind === "hand" || kind === "win";
    const hole = this.$(".hole");
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const r = rect(av);
    const cx = you && under && hole ? mid(hole)[0] : mid(av)[0];
    const x = Math.max(6, Math.min(innerWidth - w - 6, cx - w / 2));
    const y = you
      ? under && hole
        ? rect(hole).top - h - 8
        : rect(seat).top - h - 6
      : under
        ? rect(seat).bottom + 2
        : r.top + r.height / 2 - h / 2;
    const at = (s: number) => `translate(${x}px,${y}px) scale(${s})`;
    el.style.transform = at(1);
    if (!has(el)) return;
    if (reducedMotion())
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: "forwards" });
    else
      el.animate(
        [
          { opacity: 0, transform: at(0.5) },
          { opacity: 1, transform: at(1.1), offset: 0.6 },
          { opacity: 1, transform: at(1) },
        ],
        { duration: TUNE.ms.pop, easing: "ease-out", fill: "forwards" },
      );
    if (hold !== Number.POSITIVE_INFINITY) {
      // Not a timeline step: a label outlives the next update, and leaves on its own.
      setTimeout(() => {
        if (!el.isConnected) return;
        el.animate(
          [
            { opacity: 1, transform: at(1) },
            {
              opacity: 0,
              transform: `translate(${x}px,${y - (reducedMotion() ? 0 : 8)}px) scale(1)`,
            },
          ],
          { duration: 180, easing: TUNE.ease.in, fill: "forwards" },
        ).finished.then(
          () => el.remove(),
          () => el.remove(),
        );
      }, hold);
    }
  }

  /** Flies an element from a to b; with reduced motion it fades in at b. */
  private fly(
    el: HTMLElement,
    a: Pt,
    b: Pt,
    ms: number,
    ease: string,
    o: { s0?: number; s1?: number; o0?: number; o1?: number } = {},
  ) {
    this.fx.appendChild(el);
    if (typeof el.animate !== "function") {
      el.remove();
      return;
    }
    const kf = reducedMotion()
      ? [
          { transform: `translate(${b[0]}px,${b[1]}px)`, opacity: 0 },
          { transform: `translate(${b[0]}px,${b[1]}px)`, opacity: 1 },
        ]
      : [
          { transform: `translate(${a[0]}px,${a[1]}px) scale(${o.s0 ?? 1})`, opacity: o.o0 ?? 1 },
          { transform: `translate(${b[0]}px,${b[1]}px) scale(${o.s1 ?? 1})`, opacity: o.o1 ?? 1 },
        ];
    el.animate(kf, { duration: ms, easing: ease, fill: "forwards" }).finished.then(
      () => el.remove(),
      () => el.remove(),
    );
  }

  private bump(el: Element | null, s = 1.08, ms: number = TUNE.ms.pop) {
    if (!has(el) || reducedMotion()) return;
    el.animate([{ scale: "1" }, { scale: String(s), offset: 0.4 }, { scale: "1" }], {
      duration: ms,
      easing: "ease-out",
    });
  }
}

/** Between one payer's chips and the next's in a settle-up, in ms (moments.ts counts on it). */
const TRANSFER_GAP = 140;

/** Who pays in a settle-up, in order. */
const payers = (transfers: { from: string | null }[]) => [
  ...new Set(transfers.flatMap((t) => (t.from ? [t.from] : []))),
];

function chip() {
  const c = document.createElement("div");
  c.className = "chip";
  return c;
}

/** A bump anywhere on the table (the heartbeat's plate thump, a badge). */
export function bumpEl(el: Element | null, s = 1.08, ms: number = TUNE.ms.pop) {
  if (!has(el) || reducedMotion()) return;
  el.animate([{ scale: "1" }, { scale: String(s), offset: 0.4 }, { scale: "1" }], {
    duration: ms,
    easing: "ease-out",
  });
}
