/**
 * Plays the table's moments (moments.ts) as 1C does: a label that springs in at the seat that
 * acted, a sound that says which action, chips that snap to where they went, cards dealt in one
 * burst and turned over, the pot gathered and pushed, the stacks counting; a nit button popping
 * onto its taker's seat, and a settle-up's chips going from stack to stack. Stud's streets fly to
 * each seat's row and its up cards turn together (3A); a draw's cards go out and come back, and
 * each draw round pops on the track (4A); ¡Destino!'s fiesta bursts in with papel picado and
 * confetti, its cards turn one by one and the lead jumps lanes (5A).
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
import type { LogEvent, TableView, Transfer } from "@home-game/dealer";
import { tableAmount } from "../money";
import { rankText, suitOf, suitSymbol } from "./cards";
import type { CountPlans } from "./count";
import { actionLabelPosition } from "./layout";
import {
  fitShowdown,
  lengthOf,
  type Moment,
  momentsFor,
  type Timed,
  timeline,
  winIntensity,
} from "./moments";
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
  bring: "call",
  complete: "raise",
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
  /** Empty during the reveal, then one public award key. Null on a static snapshot. */
  setAward: (step: string | null) => void;
  /** A side game was won or settled: who pays whom, for the banner. */
  onPayout?: (game: string, payments: Transfer[]) => void;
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
  /** When what's running will have played (performance.now()). */
  private busyUntil = 0;
  private lastButton: Box | null = null;
  private you: string | null = null;
  private intensity = 0;

  constructor(
    private root: HTMLElement,
    private fx: HTMLElement,
    private plans: CountPlans,
    private hooks: DirectorHooks,
  ) {}

  // ---- the update ----

  /** Before React draws `next`: works out the moments, plans the counts, places the turn. */
  prepare(prev: TableView | null, next: TableView, events: LogEvent[]) {
    // Chat, reactions and seat updates between hands must not cancel a running showdown.
    if (
      prev?.hand?.phase === "done" &&
      next.hand?.number === prev.hand.number &&
      next.hand.phase === "done" &&
      this.running.some((t) => t.m.k === "win") &&
      performance.now() < this.busyUntil
    )
      return;
    if (prev?.hand?.number !== next.hand?.number)
      this.fx.querySelectorAll(".replacement").forEach((el) => {
        el.remove();
      });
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
    const over = next.hand?.phase === "done" ? next.hand : null;
    const pot = Object.values(over?.won ?? {}).reduce((sum, amount) => sum + amount, 0);
    const stakes = over ? next.stakesByGame?.[over.game] : undefined;
    const blind = over
      ? (stakes?.blinds?.big ?? stakes?.smallBet ?? next.settings.stakes.bigBlind)
      : 1;
    const tl = timeline(moments, pot / blind);
    // Once the pots are paid the last one stays up until the next hand (a side game may still pay).
    const sameEnd =
      prev?.hand?.phase === "done" &&
      next.hand?.phase === "done" &&
      prev.hand.number === next.hand.number;
    if (moments.some((m) => m.k === "win")) this.hooks.setAward("");
    else if (!sameEnd) this.hooks.setAward(null);
    if (over) {
      this.intensity = winIntensity(pot, blind);
      if (next.nextDealAt !== null)
        fitShowdown(tl, next.nextDealAt - Date.now() - this.hooks.offset());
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
      const last = tl.at(-1) as Timed;
      this.busyUntil = performance.now() + last.at + lengthOf(last.m, false);
      this.holdBack(tl);
      for (const t of tl) {
        if (t.at <= 0) this.run(t.m, t);
        else this.later(() => this.run(t.m, t), t.at);
      }
      this.suspense(tl);
    }
    const b = this.root.querySelector(".dbtn");
    this.lastButton = b ? rect(b) : null;
  }

  /** A long wait for a card in a runout has a heartbeat under it, the last of it. */
  private suspense(tl: Timed[]) {
    tl.forEach((t, i) => {
      const before = tl[i - 1];
      if (t.m.k !== "board" || before?.m.k !== "board" || t.at - before.at < 2_400) return;
      for (const ms of [1_500, 700]) this.later(() => play("heartbeat"), t.at - ms);
    });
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
    this.fx
      .querySelectorAll(".say,.chip,.fly-card,.nit-fly,.ghost,.bit,.replacement")
      .forEach((e) => {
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
    return (
      (p === this.you ? this.$(".plate") : this.$(`.seat[data-p="${quote(p)}"]`)) ??
      this.$(`.lane[data-p="${quote(p)}"]`)
    );
  }
  private avEl(p: string) {
    return (
      (p === this.you ? this.$(".plate .av") : this.$(`.seat[data-p="${quote(p)}"] .av`)) ??
      this.$(`.lane[data-p="${quote(p)}"] .av`)
    );
  }
  /** Where cards come from: the board, or the middle of the table without one. */
  private middle() {
    return (
      this.$(".center .board") ?? this.$(".center .pot") ?? this.$("#potv") ?? this.$(".center")
    );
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
    const reveal = tl.findLast((t) => t.m.k === "win");
    if (reveal) {
      for (const row of this.$$(".winner")) {
        this.hold(row, reveal.at, { opacity: 0 }, [{ opacity: 0 }, { opacity: 1 }], 150);
      }
    }
    const RM = reducedMotion();
    // New cards still to place on each board: several streets can come in one update.
    const fresh = new Map<number, number>();
    for (const { m } of tl)
      if (m.k === "board") fresh.set(m.board, (fresh.get(m.board) ?? 0) + m.cards.length);
    let secondOut = false;
    for (const { at, m } of tl) {
      if (m.k === "board") {
        const board = this.boardEl(m.board);
        if (!board) continue;
        if (m.second && !secondOut) {
          secondOut = true;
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
        const left = fresh.get(m.board) ?? 0;
        const first = cards.length - left;
        fresh.set(m.board, left - m.cards.length);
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
        const cards = this.$$(`.seat[data-p="${quote(m.player)}"] :is(.shown .pc, .ups .pc.was)`);
        cards.forEach((el, i) => {
          this.flipAt(el, at + i * TUNE.ms.showGap, RM);
        });
      } else if (m.k === "gather") {
        // The bets the view has already swept up stay drawn until they go.
        for (const [p, amount] of Object.entries(m.bets)) this.ghost(p, amount);
      } else if (m.k === "deal") {
        this.holdDeal(m, at, RM);
      } else if (m.k === "street") {
        this.holdStreet(m, at, RM);
      } else if (m.k === "lanes") {
        this.holdLanes(m, at, RM);
      } else if (m.k === "flip") {
        // Each card turns over in its lane at its moment (the opening rolls round the table).
        const lane = this.$(`.lane[data-p="${quote(m.player)}"]`);
        const faces = lane ? [...lane.querySelectorAll<HTMLElement>(".cards .pc:not(.back)")] : [];
        const first = faces.length - m.cards.length;
        const li = m.opening ? this.$$(".lane").indexOf(lane as HTMLElement) : 0;
        m.cards.forEach((_, i) => {
          const el = faces[first + i];
          if (el) this.flipAt(el, at + (m.opening ? li * 40 + i * TUNE.destino.openGap : 0), RM);
        });
      } else if (m.k === "draw" && m.received.length) {
        // Your new cards arrive face down and turn over (4A).
        for (const el of this.$$(".hole .pc")) {
          const card = el.dataset.c ?? "";
          if (!m.received.includes(card)) continue;
          this.hold(
            el,
            at,
            { opacity: 0 },
            [{ opacity: 0 }, { opacity: 1 }],
            RM ? 150 : 1,
            "linear",
          );
          this.flipAt(el, at + TUNE.draw.out + TUNE.draw.in, RM);
        }
      }
    }
  }

  /** Stud: the street's new backs and up cards wait for the cards that fly to them. */
  private holdStreet(m: Extract<Moment, { k: "street" }>, at: number, RM: boolean) {
    const land = at + (RM ? 0 : 3 * 70 + m.to.length * 8 + TUNE.ms.card + 60);
    for (const p of m.to) {
      // A runout can deliver several streets in one update. Match the public cards of
      // this street instead of repeatedly flipping the final card in the rendered row.
      const dealtUp = (el: HTMLElement) => m.up[p]?.includes(el.dataset.c ?? "");
      if (p === this.you) {
        // slice(-0) would turn every old down card over again on an up-only street.
        const downs = m.down ? this.$$("#h-down .cards .pc").slice(-m.down) : [];
        const ups = this.$$("#h-up .cards .pc").filter(dealtUp);
        for (const el of [...downs, ...ups]) {
          this.hold(
            el,
            land,
            { opacity: 0 },
            [{ opacity: 0 }, { opacity: 1 }],
            RM ? 150 : 1,
            "linear",
          );
        }
        // Yours turn up for you (the up card for everyone, your downs for you only).
        ups.forEach((el) => {
          this.flipAt(el, land + 120, RM);
        });
        downs.forEach((el, i) => {
          this.flipAt(el, land + 400 + i * 60, RM);
        });
        continue;
      }
      const seat = this.$(`.seat[data-p="${quote(p)}"]`);
      if (!seat) continue;
      // Who acts first is known once the cards are seen.
      const why = seat.querySelector(".why");
      if (why)
        this.hold(why, land + 240, { opacity: 0 }, [{ opacity: 0 }, { opacity: 1 }], 150, "linear");
      const backs = m.down
        ? [...seat.querySelectorAll<HTMLElement>(".ups .dn i")].slice(-m.down)
        : [];
      const ups = [...seat.querySelectorAll<HTMLElement>(".ups .uc .pc")].filter(dealtUp);
      for (const el of [...backs, ...ups]) {
        this.hold(
          el,
          land,
          { opacity: 0 },
          [{ opacity: 0 }, { opacity: 1 }],
          RM ? 150 : 1,
          "linear",
        );
      }
      // Every up card turns over together, with one snap.
      ups.forEach((el) => {
        this.flipAt(el, land + 120, RM);
      });
    }
  }

  /** ¡Destino!'s deal: every lane's cards come in from the pot, a lane at a time. */
  private holdLanes(_m: Extract<Moment, { k: "lanes" }>, at: number, RM: boolean) {
    const from = this.$("#potv");
    const lanes = this.$$(".lane");
    lanes.forEach((lane, li) => {
      [...lane.querySelectorAll<HTMLElement>(".cards .pc")].forEach((c, i) => {
        if (RM || !from) {
          this.hold(c, at, { opacity: 0 }, [{ opacity: 0 }, { opacity: 1 }], 150, "linear");
          return;
        }
        const [fx, fy] = mid(from);
        const [cx, cy] = mid(c);
        this.hold(
          c,
          at + i * 28 + li * 9,
          { opacity: 0, transform: `translate(${fx - cx}px,${fy - cy}px) scale(.5)` },
          [
            { opacity: 0, transform: `translate(${fx - cx}px,${fy - cy}px) scale(.5)` },
            { opacity: 1, offset: 0.2 },
            { opacity: 1, transform: "none" },
          ],
          TUNE.ms.card + 120,
          TUNE.ease.snap,
        );
      });
    });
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
    if (!this.you || !m.to.includes(this.you)) return;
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
        this.say(m.player, "post", "Post", undefined, 650);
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
        if (!this.betEl(m.player)?.querySelector(".tagged"))
          this.say(m.player, "straddle", "Straddle", undefined, 650);
        this.bump(this.avEl(m.player), 1.08);
        this.chips(m.player, 3);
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
        if (m.second && this.running.find((t) => t.m.k === "board" && t.m.second)?.m === m) {
          this.hooks.setAward("");
          this.later(() => play("again"), 280);
          return;
        }
        m.cards.forEach((_, i) => {
          this.later(() => play("flip"), (m.second ? 280 : 0) + i * TUNE.ms.boardGap);
        });
        return;
      case "show":
        if (m.flip && m.player !== you) {
          m.cards.forEach((_, i) => {
            this.later(() => play("flip"), TUNE.ms.flip / 2 + i * TUNE.ms.showGap);
          });
        }
        return;
      case "names":
        if (!this.running.some((t) => t.m.k === "win"))
          for (const [p, name] of Object.entries(m.names))
            this.say(p, "hand", name, undefined, 820);
        return;
      case "win":
        this.hooks.setAward(m.step);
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
      case "side-win": {
        const av = this.avEl(m.player);
        if (!av) return;
        // Their chips went in on earlier hands: they fly now, out of the seats that fed it.
        const fed = Object.entries(m.paidIn ?? {}).filter(([, amount]) => amount > 0);
        this.hooks.onPayout?.(
          m.game,
          fed.length
            ? fed.map(([from, amount]) => ({ from, to: m.player, amount }))
            : [{ from: null, to: m.player, amount: m.amount }],
        );
        fed.forEach(([from], j) => {
          const a = this.avEl(from);
          if (!a || from === m.player) return;
          this.later(() => {
            this.fly(chip(), mid(a), mid(av), TUNE.ms.winChip, TUNE.ease.snap, { s1: 0.85 });
          }, j * TRANSFER_GAP);
        });
        this.bump(this.$(`.side-chip[data-id="${m.game}"]`), 1.14, 380);
        this.bump(av, 1.18, 400);
        const [x, y] = mid(av);
        this.confetti(20, x, y, { up: y > innerHeight / 2, v: 98, fall: 110 });
        play("winSoft");
        return;
      }
      case "nit-button":
        return this.nitButton(m.player);
      case "transfers":
        return this.transfers(m);
      case "street":
        return this.street(m);
      case "replacement":
        return this.replacement(m);
      case "draw":
        return this.draw(m);
      case "round":
        play("drawRound");
        this.bump(this.$(".steps .now"), 1.4, 260);
        this.bump(this.$(".rl"), 1.06, 200);
        return;
      case "fiesta":
        return this.fiesta(m);
      case "opt":
        play(m.inn ? "optIn" : "pass");
        this.bump(this.$(`.dc:nth-child(${this.decider(m.player)})`), 1.15, 240);
        return;
      case "lanes":
        play("dealTen");
        return;
      case "flip":
        if (m.opening) {
          // One rolling sound for the whole opening (played with the first lane's five).
          if (this.running.find((x) => x.m.k === "flip")?.m === m) play("opening");
        } else this.later(() => play("flip"), TUNE.ms.flip / 2);
        return;
      case "lead":
        return this.lead(m);
      case "out":
        play("out");
        this.sayLane(m.player, "out", "Out", 1200);
        return;
      case "bank":
        play("bank");
        this.say(m.player, "sit", "Time bank", undefined, 1600);
        if (m.player === you) buzz("yourTurn");
        return;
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

  private clearActionLabels() {
    this.fx.querySelectorAll(".say[data-bet]").forEach((el) => {
      el.remove();
    });
  }

  private act(m: Extract<Moment, { k: "act" }>) {
    this.clearActionLabels();
    play(SND[m.kind] as SoundName);
    const label = {
      check: "Check",
      fold: "Fold",
      call: "Call",
      bet: "Bet",
      raise: "Raise",
      bring: "Bring-in",
      complete: "Complete",
      allin: "All in",
    };
    this.say(m.player, m.kind, label[m.kind], undefined, 650);
    this.bump(
      this.avEl(m.player),
      m.kind === "allin" ? 1.12 : m.kind === "raise" || m.kind === "complete" ? 1.1 : 1.06,
    );
    if (m.kind === "fold") {
      if (m.player === this.you) return;
      // Stud: the row's cards go face down to the middle (3A); otherwise the backs.
      const row = this.$(`.seat[data-p="${quote(m.player)}"] .ups`);
      const aw = row ?? this.$(`.seat[data-p="${quote(m.player)}"] .aw`);
      const board = this.middle();
      if (!aw || !board || reducedMotion()) return;
      const r = rect(aw);
      const from: Pt = row ? mid(row) : [r.right - 4, r.bottom - 8];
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
      m.kind === "allin"
        ? 4
        : m.kind === "raise" || m.kind === "bet" || m.kind === "complete"
          ? 3
          : 2,
    );
  }

  /** Chips from a player to their bet; the bet bumps as they land. */
  private chips(player: string, n: number) {
    const av = this.avEl(player);
    const bet = this.betEl(player);
    if (!av || !bet) return;
    const from = mid(av);
    // Land on the chip stack at the leading edge, even for wide bet amounts.
    const dest = mid(bet);
    const bounds = rect(bet);
    const stackX = bet.classList.contains("off")
      ? dest[0] - 10
      : bounds.left + Math.min(7, bounds.height / 3);
    for (let i = 0; i < n; i++) {
      this.later(
        () =>
          this.fly(
            chip(),
            from,
            [stackX + (i % 2) * 2, dest[1] - i * 2],
            TUNE.ms.chip,
            TUNE.ease.snap,
            { s0: 1.25, s1: 0.85 },
          ),
        i * 30,
      );
    }
    this.later(() => {
      // holdBack owns temporary bets. A late chip must never recreate a gathered bet.
      const target = this.ghosts.get(player) ?? (bet.classList.contains("off") ? null : bet);
      this.bump(target, 1.15, 180);
    }, TUNE.ms.chip);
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
    b.textContent = tableAmount(amount);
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
    this.clearActionLabels();
    const fig = this.$(".pot .fig");
    if (!fig) {
      for (const ghost of this.ghosts.values()) ghost.remove();
      this.ghosts.clear();
      return;
    }
    play("gather");
    const pot = mid(fig);
    const RM = reducedMotion();
    Object.keys(m.bets).forEach((p, i) => {
      const g = this.ghosts.get(p) ?? this.ghost(p, m.bets[p] as number);
      if (!g) return;
      const at = mid(g);
      this.ghosts.delete(p);
      if (RM || !has(g)) g.remove();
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
    const fig = this.$(".pot .fig") ?? this.$("#potv");
    const av = this.avEl(m.player);
    if (!fig || !av) return;
    const half = this.$(".center.twice") !== null;
    const you = m.player === this.you;
    play("gather");
    const pot = mid(fig);
    const dest = mid(av);
    const n = Math.round(3 + this.intensity * (half ? 8 : 12));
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
      play(
        you ? "youWin" : half && m.board === 1 ? "winSoft" : "win",
        0,
        1,
        0.68 + this.intensity * 0.52,
      );
      play("count", 0.12);
      const scale = 1.04 + this.intensity * 0.12;
      if (you) {
        buzz("youWin");
        this.bump(this.$(".plate"), scale, 320);
        const stk = this.$(".plate .fig");
        stk?.classList.add("won");
        this.later(() => stk?.classList.remove("won"), half ? 1600 : 1800);
      } else this.bump(this.seatEl(m.player)?.querySelector(".shown") ?? av, scale, 320);
      // Hands won and the streak count the first run only.
      if (m.board === 0) this.later(() => this.badges(m.player), TUNE.ms.count * 0.6);
    }, TUNE.ms.winChip + 40);
  }

  /** A nit button flies from the strip to the taker's seat; their count pops. */
  private nitButton(player: string) {
    const host =
      player === this.you ? this.$(".plate") : this.$(`.seat[data-p="${quote(player)}"]`);
    const badge = host?.querySelector<HTMLElement>(".nitb") ?? null;
    const av = this.avEl(player);
    if (!av) return;
    play("nitButton");
    this.say(player, "nit", "Nit button", undefined, 1100);
    const from = this.$('.side-chip[data-id="nit"]') ?? this.$(".pot");
    const land = () => {
      const [x, y] = mid(badge ?? av);
      this.confetti(9, x, y, { up: true, v: 60, fall: 85 });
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
    this.hooks.onPayout?.(m.game, m.transfers);
    if (m.game !== "nit") {
      this.bump(this.$(`.side-chip[data-id="${m.game}"]`), 1.14, 380);
      play("winSoft");
      for (const winner of new Set(m.transfers.map((t) => t.to))) {
        const av = winner && this.avEl(winner);
        if (!av) continue;
        const [x, y] = mid(av);
        this.confetti(20, x, y, { up: y > innerHeight / 2, v: 98, fall: 110 });
      }
    }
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
          this.later(
            () => {
              got.set(to, (got.get(to) ?? 0) + t.amount);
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
    this.bump(host.querySelector(".wins"), 1.25, 220);
    const st = host.querySelector<HTMLElement>(".streak");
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
      const board = this.middle();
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

  // ---- stud, the draw, Destino ----

  /** Stud: one riffle, the street's cards fly to every row (and yours); the up cards turn. */
  private street(m: Extract<Moment, { k: "street" }>) {
    play("deal");
    const origin = this.middle();
    if (!origin || reducedMotion()) {
      this.later(() => play("flip"), 200);
      return;
    }
    const c0 = mid(origin);
    const rounds = m.down + (Object.values(m.up)[0]?.length ?? 0);
    m.to.forEach((p, k) => {
      for (let round = 0; round < rounds; round++) {
        const up = round >= m.down;
        const target =
          p === this.you
            ? this.$(up ? "#h-up .cards" : "#h-down .cards")
            : (this.$(`.seat[data-p="${quote(p)}"] .ups ${up ? ".uc" : ".dn"}`) ??
              this.$(`.seat[data-p="${quote(p)}"] .aw`));
        if (!target) continue;
        const r = rect(target);
        const dest: Pt = [r.width ? r.right - 8 : r.left + 8, r.top + r.height / 2];
        const card = document.createElement("div");
        card.className = p === this.you ? "fly-card mine" : "fly-card";
        this.later(
          () => this.fly(card, c0, dest, TUNE.ms.card + 60, TUNE.ease.snap, { s0: 0.6 }),
          rounds > 1 ? round * 70 + k * 8 : k * 45,
        );
      }
    });
    const land = (rounds > 1 ? 2 * 70 + m.to.length * 8 : m.to.length * 45) + TUNE.ms.card + 60;
    if (Object.keys(m.up).length) this.later(() => play("flip"), land + 120);
    if (m.to.includes(this.you ?? "") && m.down) this.later(() => play("flip"), land + 400);
  }

  /** Only the public replacement travels here, including after a rejection. Like a
   * seat label it survives unrelated updates, even if the next player acts at once. */
  private replacement(m: Extract<Moment, { k: "replacement" }>) {
    const anchor = this.avEl(m.player);
    if (!anchor) return;
    const selector = `.replacement[data-who="${quote(m.player)}"]`;
    const prev = this.fx.querySelector<HTMLElement>(selector);
    const now = performance.now();
    const arrival = m.action === "face-up";
    const rejected = m.action === "reject";
    const start = prev && !arrival ? Number(prev.dataset.start) : now;
    prev?.remove();
    const el = document.createElement("div");
    el.className = "replacement";
    el.dataset.who = m.player;
    el.dataset.start = String(start);
    const card = document.createElement("span");
    card.className = "pc";
    card.dataset.s = suitOf(m.card);
    const suit = document.createElement("i");
    suit.textContent = suitSymbol(m.card);
    card.append(rankText(m.card), suit);
    const label = document.createElement("b");
    label.textContent = arrival ? "Face up" : rejected ? "Rejected" : "Kept";
    el.append(card, label);
    this.fx.appendChild(el);
    const [x, y] = mid(anchor);
    el.style.left = `${Math.max(4, Math.min(innerWidth - el.offsetWidth - 4, x - el.offsetWidth / 2))}px`;
    el.style.top = `${Math.max(4, y - el.offsetHeight / 2)}px`;
    if (arrival) {
      play("flip");
      this.bump(card, 1.12);
    }
    // A quick tap still leaves time to see the card and read the decision.
    const delay = arrival
      ? TUNE.draw.faceUp
      : Math.max(TUNE.draw.decision, start + TUNE.draw.faceUp - now);
    if (typeof el.animate !== "function") {
      setTimeout(() => el.remove(), delay);
      return;
    }
    const away = rejected && !reducedMotion();
    el.animate(
      [
        { opacity: 1 },
        { opacity: 0, transform: away ? "translateY(-48px) rotate(18deg) scale(.6)" : "none" },
      ],
      {
        delay,
        duration: away ? TUNE.draw.reject : TUNE.ms.out,
        easing: TUNE.ease.in,
        fill: "forwards",
      },
    ).onfinish = () => el.remove();
  }

  /** A draw: the count at the seat, cards out to the middle and back (yours turn over). */
  private draw(m: Extract<Moment, { k: "draw" }>) {
    const mine = m.player === this.you;
    play(mine ? "draw" : "drawOther");
    this.say(
      m.player,
      "draw",
      m.count ? "Draws " : "Stands pat",
      null,
      TUNE.ms.hold,
      "",
      m.count ? String(m.count) : undefined,
    );
    this.bump(this.avEl(m.player), 1.06);
    if (!m.count || reducedMotion()) return;
    const origin = this.middle();
    if (!origin) return;
    const c0 = mid(origin);
    if (mine) {
      // The thrown cards leave for the middle (the new ones are held back to arrive).
      const hole = this.$(".hole");
      if (!hole) return;
      const [x, y] = mid(hole);
      for (let k = 0; k < m.count; k++) {
        const c = document.createElement("div");
        c.className = "fly-card mine";
        this.later(
          () =>
            this.fly(
              c,
              [x, y],
              [x + (c0[0] - x) * 0.55, y + (c0[1] - y) * 0.55],
              TUNE.draw.out,
              TUNE.ease.in,
              {
                o1: 0,
                s1: 0.5,
              },
            ),
          k * TUNE.draw.gap,
        );
      }
      return;
    }
    const backs = this.$(`.seat[data-p="${quote(m.player)}"] .backs`);
    if (!backs) return;
    const from = mid(backs);
    for (let k = 0; k < m.count; k++) {
      const out = document.createElement("div");
      out.className = "fly-card";
      this.later(
        () =>
          this.fly(
            out,
            from,
            [from[0] + (c0[0] - from[0]) * 0.5, from[1] + (c0[1] - from[1]) * 0.5],
            TUNE.ms.card,
            TUNE.ease.in,
            {
              o1: 0,
              s1: 0.8,
            },
          ),
        k * TUNE.draw.gap,
      );
      const back = document.createElement("div");
      back.className = "fly-card";
      this.later(
        () => this.fly(back, c0, from, TUNE.ms.card + 40, TUNE.ease.snap, { s0: 0.6 }),
        TUNE.ms.card + m.count * TUNE.draw.gap + 40 + k * TUNE.draw.gap,
      );
    }
  }

  /** The place of a player among the offer's deciders (1-based, for :nth-child). */
  private decider(player: string): number {
    const cards = this.$$(".deciders .dc");
    const i = cards.findIndex(
      (el) =>
        el.textContent === (player === this.you ? "You" : el.textContent) &&
        el.dataset.p === player,
    );
    return i >= 0 ? i + 1 : 0;
  }

  /** ¡Destino!'s fiesta: bursting in with the offer, flaring again for the winner. */
  private fiesta(m: Extract<Moment, { k: "fiesta" }>) {
    const F = TUNE.destino.fiesta;
    const RM = reducedMotion();
    if (m.win) {
      play("winFiesta");
      if (m.player === this.you) buzz("destinoWin");
    } else {
      play("fiesta");
      // Rat Jack's maracas, as he sits down (rat-jack.tsx, FiestaJack).
      this.later(() => play("maracas"), 1500);
    }
    this.glow(F.burst, 160);
    this.later(() => this.glow(F.settle, 900), F.hold);
    const picado = this.$(".picado");
    if (!picado || RM) return;
    const flags = [...picado.querySelectorAll<HTMLElement>(".flag")];
    flags.forEach((f, i) => {
      f.animate(
        m.win
          ? [
              { transform: "rotate(0)" },
              { transform: `rotate(${i % 2 ? 10 : -10}deg) translateY(3px)`, offset: 0.3 },
              { transform: `rotate(${i % 2 ? -6 : 6}deg)`, offset: 0.6 },
              { transform: "rotate(0)" },
            ]
          : [
              { transform: `translateY(-60px) rotate(${i % 2 ? 8 : -8}deg)`, opacity: 0 },
              { transform: "translateY(4px) rotate(0)", opacity: 1, offset: 0.7 },
              { transform: "translateY(0)", opacity: 1 },
            ],
        { duration: m.win ? 700 : 520, delay: i * (m.win ? 25 : 35), easing: "ease-out" },
      );
    });
    const r = rect(picado);
    const n = m.win ? F.winConfetti : F.confetti;
    for (let k = 0; k < 5; k++) {
      this.confetti(Math.round(n / 5), r.left + r.width * (0.1 + 0.2 * k), r.top + 20, {
        spread: 1.6,
        v: 70,
        fall: 520 + (k % 2) * 120,
      });
    }
  }

  /** ¡Destino!: the lead changes (or the opening's leader is known). */
  private lead(m: Extract<Moment, { k: "lead" }>) {
    const you = m.player === this.you;
    const short = m.hand.split(",")[0] ?? m.hand;
    this.sayLane(m.player, "lead", `${you ? "You lead" : "Leads"} · ${short}`, 1800);
    const lane = this.$(`.lane[data-p="${quote(m.player)}"]`);
    this.bump(lane, 1.03, 260);
    if (m.first) {
      play("lead");
      return;
    }
    play(you ? "youLead" : "lead");
    if (you) buzz("lead");
    if (lane) {
      const r = rect(lane);
      this.confetti(you ? 26 : 14, r.left + r.width - 40, r.top + 10, {
        up: true,
        v: 110,
        fall: 240,
        spread: 1.8,
      });
    }
    this.glow(0.5, 160);
    this.later(() => this.glow(TUNE.destino.fiesta.settle, 900), 700);
  }

  /** A label at a lane's top right (5A's say, placed at the lane). */
  private sayLane(player: string, kind: string, text: string, hold: number) {
    const lane = this.$(`.lane[data-p="${quote(player)}"]`);
    if (!lane) return;
    this.fx.querySelector(`.say[data-who="${quote(player)}"]`)?.remove();
    const el = document.createElement("div");
    el.className = "say";
    el.dataset.k = kind;
    el.dataset.who = player;
    el.textContent = text;
    this.fx.appendChild(el);
    const L = rect(lane);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const x = Math.max(6, L.right - w - 8);
    const y = L.top - h / 2 + 2;
    const at = (s: number) => `translate(${x}px,${y}px) scale(${s})`;
    el.style.transform = at(1);
    if (!has(el)) return;
    el.animate(
      reducedMotion()
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: at(0.5) },
            { opacity: 1, transform: at(1.1), offset: 0.6 },
            { opacity: 1, transform: at(1) },
          ],
      { duration: TUNE.ms.pop, easing: "ease-out", fill: "forwards" },
    );
    setTimeout(() => {
      if (!el.isConnected) return;
      el.animate(
        [
          { opacity: 1, transform: at(1) },
          { opacity: 0, transform: `translate(${x}px,${y - 8}px)` },
        ],
        { duration: 180, easing: TUNE.ease.in, fill: "forwards" },
      ).finished.then(
        () => el.remove(),
        () => el.remove(),
      );
    }, hold);
  }

  /** The room's fiesta glow (5A's --fiesta, 0 to 1), eased to `to` over `ms`. */
  private glow(to: number, ms: number) {
    const root = this.root;
    const from = Number.parseFloat(getComputedStyle(root).getPropertyValue("--fiesta")) || 0;
    if (reducedMotion() || typeof requestAnimationFrame !== "function") {
      root.style.setProperty("--fiesta", String(to));
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = 1 - (1 - k) ** 3;
      root.style.setProperty("--fiesta", String(from + (to - from) * e));
      if (k < 1 && root.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /** Marigold petals and paper (5A): a burst from (x, y). */
  private confetti(
    n: number,
    x: number,
    y: number,
    o: { up?: boolean; spread?: number; v?: number; fall?: number } = {},
  ) {
    if (reducedMotion()) return;
    const colours = ["#f7a81b", "#f26a2e", "#e8357f", "#1eb7b0", "#a2d23c", "#f7a81b", "#8c5ad8"];
    const H = innerHeight;
    for (let i = 0; i < n; i++) {
      const b = document.createElement("div");
      const petal = Math.random() < 0.45;
      b.className = petal ? "bit petal" : "bit";
      b.style.background = petal
        ? Math.random() < 0.7
          ? "#f7a81b"
          : "#f26a2e"
        : (colours[i % colours.length] as string);
      this.fx.appendChild(b);
      const a = (o.up ? -Math.PI / 2 : Math.PI / 2) + (Math.random() - 0.5) * (o.spread ?? 2.4);
      const v = (o.v ?? 150) * (0.5 + Math.random() * 0.8);
      const x1 = x + Math.cos(a) * v;
      const y1 = y + Math.sin(a) * v;
      const x2 = x1 + (Math.random() - 0.5) * 120;
      const y2 = Math.min(H + 20, y1 + (o.fall ?? 380) * (0.6 + Math.random() * 0.6));
      const r = (Math.random() - 0.5) * 900;
      if (typeof b.animate !== "function") {
        b.remove();
        continue;
      }
      b.animate(
        [
          { transform: `translate(${x}px,${y}px) rotate(0) scale(.4)`, opacity: 1 },
          {
            transform: `translate(${x1}px,${y1}px) rotate(${r * 0.3}deg) scale(1)`,
            opacity: 1,
            offset: 0.28,
          },
          { transform: `translate(${x2}px,${y2}px) rotate(${r}deg) scale(.9)`, opacity: 0 },
        ],
        {
          duration: 1500 + Math.random() * 1300,
          delay: Math.random() * 160,
          easing: "cubic-bezier(.15,.6,.35,1)",
          fill: "both",
        },
      ).finished.then(
        () => b.remove(),
        () => b.remove(),
      );
    }
  }

  // ---- the pieces: a label, a chip, a flight, a bump ----

  /** Betting actions appear where the chips land. Other labels stay by the seat. */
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
      b.textContent = tableAmount(figure);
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
    const bet = [
      "post",
      "straddle",
      "call",
      "bet",
      "raise",
      "allin",
      "check",
      "fold",
      "complete",
      "bring",
    ].includes(kind)
      ? this.betEl(player)
      : null;
    if (bet) el.dataset.bet = "true";
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const r = rect(av);
    const cx = bet ? mid(bet)[0] : you && under && hole ? mid(hole)[0] : mid(av)[0];
    const x = Math.max(6, Math.min(innerWidth - w - 6, cx - w / 2));
    const y = bet
      ? mid(bet)[1] - h / 2
      : you
        ? under && hole
          ? rect(hole).top - h - 8
          : rect(seat).top - h - 6
        : under
          ? rect(seat).bottom + 2
          : r.top + r.height / 2 - h / 2;
    const amount = this.ghosts.get(player) ?? bet;
    if (bet && amount) {
      // The dock changes height as the turn passes. Follow the live chip position
      // during the badge's brief lifetime, without restarting its animation.
      let previous: DOMRect | undefined;
      const follow = () => {
        const box = amount.getBoundingClientRect();
        if (
          !previous ||
          box.left !== previous.left ||
          box.top !== previous.top ||
          box.width !== previous.width ||
          box.height !== previous.height
        ) {
          previous = box;
          const obstacles = this.$$(
            ".seat .nm,.seat-stack,.seat .av,.seat-hand,.badges,.board,.pot,.hole,.plate,.dbtn,.bet:not(.off),.tagged,.say[data-bet]",
          )
            .filter((node) => node !== el && node !== amount)
            .map(rect);
          const [left, top] = amount.classList.contains("off")
            ? [box.left + (box.width - w) / 2, box.top + (box.height - h) / 2]
            : actionLabelPosition(box, w, h, obstacles, [innerWidth, innerHeight]);
          el.style.translate = `${left - x}px ${top - y}px`;
        }
        if (el.isConnected && amount.isConnected && typeof requestAnimationFrame === "function")
          requestAnimationFrame(follow);
      };
      follow();
    }
    const at = (s: number) => `translate(${x}px,${y}px) scale(${s})`;
    el.style.transform = at(1);
    if (typeof el.animate !== "function") {
      if (Number.isFinite(hold)) setTimeout(() => el.remove(), hold);
      return;
    }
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
              transform: `translate(${x}px,${y - (bet || reducedMotion() ? 0 : 8)}px) scale(1)`,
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
const TRANSFER_GAP = TUNE.ms.payGap;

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
