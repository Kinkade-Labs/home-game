/**
 * Bubbles at the speaker's seat, and reactions flying across the table: 2G's script, kept as it
 * places them. At most two bubbles at once. Each finds a spot that covers no other seat, the dealer
 * button, the board, your cards or plate, the bars, or an open sheet; a seat under a sheet stays
 * quiet. They fade after 8 seconds (the `.bub` animation), and re-place when the table moves.
 *
 * It works on the page's DOM (the table's root element), as 2G's script does: seats carry
 * `data-p` (their username) and your own seat is `.plate`.
 */

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** The sheets that are right panels on desktop and push the table over (2G's chat, log, settings). */
export const PANELS = ["chat", "log", "settings", "info"];

const rect = (el: Element) => el.getBoundingClientRect();
const overlap = (a: Box, b: Box) => {
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return w > 0 && h > 0 ? w * h : 0;
};
const pad = (r: Box, p: number): Box => ({
  left: r.left - p,
  top: r.top - p,
  right: r.right + p,
  bottom: r.bottom + p,
});

type Bub = HTMLDivElement & { _t?: ReturnType<typeof setTimeout> };

export class Bubbles {
  private timers = new Set<ReturnType<typeof setTimeout>>();

  constructor(
    private root: HTMLElement,
    private fx: HTMLElement,
    private you: () => string | null,
    private phone: () => boolean,
  ) {}

  private $(q: string) {
    return this.root.querySelector<HTMLElement>(q);
  }
  private $$(q: string) {
    return [...this.root.querySelectorAll<HTMLElement>(q)];
  }
  private state() {
    return this.root.dataset.state ?? "";
  }
  private later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
    return t;
  }

  private seatEl(who: string) {
    return this.$$(".seat").find((s) => s.dataset.p === who) ?? null;
  }
  private anchorOf(who: string) {
    if (who === this.you()) return this.$(".plate .av");
    return this.seatEl(who)?.querySelector<HTMLElement>(".av") ?? null;
  }
  private seatOf(who: string) {
    if (who === this.you()) return this.$(".plate");
    return this.seatEl(who);
  }

  private openSheet(): HTMLElement | null {
    const s = this.state();
    if (PANELS.includes(s)) return this.$(`#sh-${s}`);
    if (s === "player") return this.$("#pm");
    if (s === "type" && this.phone()) return this.$("#kp");
    if (s === "dlg") return this.$(".pop.open");
    return null;
  }
  private shown(el: HTMLElement | null): el is HTMLElement {
    return !!el && getComputedStyle(el).display !== "none";
  }

  private obstacles(who: string, self: HTMLElement): Box[] {
    const list: Box[] = [];
    for (const s of this.$$(".seat")) if (s.dataset.p !== who) list.push(pad(rect(s), 2));
    for (const k of this.$$(".seat:not(.folded) .backs, .seat .shown")) list.push(pad(rect(k), 3));
    const plate = this.$(".plate");
    if (who !== this.you() && plate) list.push(pad(rect(plate), 2));
    for (const q of [".dbtn", ".hole", ".board", ".pot"]) {
      for (const el of this.$$(q)) list.push(pad(rect(el), 4));
    }
    for (const b of this.$$(".bub:not(.out)")) if (b !== self) list.push(pad(rect(b), 6));
    const sh = this.openSheet();
    if (this.shown(sh)) list.push(pad(rect(sh), 8));
    return list;
  }

  private bounds(): Box {
    const head = this.$(".strip") ?? this.$(".practice") ?? this.$(".top");
    const top = (head ? rect(head).bottom : 0) + 6;
    const bar = this.$(".betbar") ?? this.$(".waitbar");
    let bottom = (bar ? rect(bar).top : innerHeight) - 6;
    const sh = this.openSheet();
    if (this.shown(sh) && this.phone()) bottom = Math.min(bottom, rect(sh).top - 8);
    const right = innerWidth - 8 - (!this.phone() && PANELS.includes(this.state()) ? 380 : 0);
    return { top, bottom, left: 8, right };
  }

  private place(b: HTMLElement): boolean {
    const who = b.dataset.who as string;
    const a = this.anchorOf(who);
    const seat = this.seatOf(who);
    if (!a || !seat) return false;
    const A = rect(a);
    const S = rect(seat);
    const w = b.offsetWidth;
    const h = b.offsetHeight;
    const cx = A.left + A.width / 2;
    const cy = A.top + A.height / 2;
    const B = this.bounds();
    // A seat hidden under a sheet doesn't speak over it.
    const sh = this.openSheet();
    if (this.shown(sh) && overlap(pad(A, 0), rect(sh)) > A.width * A.height * 0.3) return false;
    const c = [
      { x: cx - w / 2, y: A.top - h - 10, t: "up" },
      { x: cx - w + 22, y: A.top - h - 10, t: "up" },
      { x: cx - 22, y: A.top - h - 10, t: "up" },
      { x: A.right + 12, y: cy - h / 2, t: "tr" },
      { x: A.left - w - 12, y: cy - h / 2, t: "tl" },
      { x: cx - w / 2, y: S.bottom + 10, t: "down" },
      { x: cx - w + 22, y: S.bottom + 10, t: "down" },
      { x: cx - 22, y: S.bottom + 10, t: "down" },
    ];
    const obs = this.obstacles(who, b);
    let best: { x: number; y: number; t: string; score: number } | null = null;
    for (const k of c) {
      const x = Math.max(B.left, Math.min(k.x, B.right - w));
      const y = k.y;
      if (y < B.top || y + h > B.bottom) continue;
      if (k.t === "tr" && x < A.right + 4) continue;
      if (k.t === "tl" && x + w > A.left - 4) continue;
      const R = { left: x, top: y, right: x + w, bottom: y + h };
      const score = obs.reduce((n, o) => n + overlap(R, o), 0);
      if (!best || score < best.score) best = { x, y, t: k.t, score };
      if (score === 0) break;
    }
    if (!best || best.score > w * h * 0.15) return false;
    b.classList.remove("below", "tl", "tr");
    if (best.t === "down") b.classList.add("below");
    if (best.t === "tl" || best.t === "tr") b.classList.add(best.t);
    b.style.left = `${best.x}px`;
    b.style.top = `${best.y}px`;
    b.style.setProperty("--tail", `${Math.max(14, Math.min(w - 14, cx - best.x))}px`);
    b.style.setProperty("--tailY", `${Math.max(12, Math.min(h - 12, cy - best.y))}px`);
    return true;
  }

  private fade(b: Bub) {
    b.classList.add("out");
    if (b._t) clearTimeout(b._t);
    this.later(() => b.remove(), 200);
  }

  /** A bubble at `who`'s seat; `ev` for a game event (a win, a bounty, a rat) rather than chat. */
  bubble(who: string, text: string, ev = false) {
    const live = this.$$(".bub:not(.out)") as Bub[];
    if (live.length >= 2 && live[0]) this.fade(live[0]);
    const b = document.createElement("div") as Bub;
    b.className = ev ? "bub ev" : "bub";
    b.textContent = text;
    b.dataset.who = who;
    b.style.visibility = "hidden";
    this.fx.appendChild(b);
    if (!this.place(b)) {
      // Make room: let the older bubble go first, then try once more.
      const older = (this.$$(".bub:not(.out)") as Bub[]).filter((x) => x !== b);
      if (older[0]) this.fade(older[0]);
      if (!this.place(b)) {
        b.remove();
        return;
      }
    }
    b.style.visibility = "";
    b._t = this.later(() => this.fade(b), 8000);
  }

  /** Puts every bubble back by its seat (after the table moves, a sheet opens, a resize). */
  replaceAll() {
    requestAnimationFrame(() => {
      for (const b of this.$$(".bub:not(.out)")) b.style.visibility = this.place(b) ? "" : "hidden";
    });
  }

  /** A reaction flies from the thrower's seat to the target's, then pops a bubble there. */
  throwAt(emoji: string, from: string, to: string, fromName: string) {
    const target = this.anchorOf(to);
    if (!target) return;
    const source = this.anchorOf(from);
    const stage = this.$(".stage");
    const f = source
      ? rect(source)
      : stage
        ? (() => {
            const r = rect(stage);
            return { left: r.left + r.width / 2, top: r.bottom - 40, width: 0, height: 0 };
          })()
        : { left: innerWidth / 2, top: innerHeight - 40, width: 0, height: 0 };
    const t = rect(target);
    const el = document.createElement("div");
    el.className = "thrown";
    el.textContent = emoji;
    this.fx.appendChild(el);
    const s = 38 / 2;
    const x0 = f.left + f.width / 2 - s;
    const y0 = f.top + f.height / 2 - s;
    const x1 = t.left + t.width / 2 - s + 10;
    const y1 = t.top - s - 2;
    const mx = (x0 + x1) / 2 + (this.phone() ? 60 : 140);
    const my = Math.min(y0, y1) + (y0 - y1) * 0.35;
    if (!el.animate) {
      el.remove();
      this.bubble(to, `${emoji} from ${fromName}`, true);
      return;
    }
    const anim = el.animate(
      [
        { transform: `translate(${x0}px,${y0}px) rotate(0) scale(.7)`, opacity: 0 },
        {
          transform: `translate(${x0}px,${y0 - 20}px) rotate(-30deg) scale(1)`,
          opacity: 1,
          offset: 0.08,
        },
        { transform: `translate(${mx}px,${my}px) rotate(260deg) scale(1.25)`, offset: 0.5 },
        { transform: `translate(${x1}px,${y1}px) rotate(540deg) scale(1)`, offset: 1 },
      ],
      { duration: 640, easing: "cubic-bezier(.3,.1,.3,1)", fill: "forwards" },
    );
    anim.onfinish = () => {
      el.animate(
        [
          { transform: `translate(${x1}px,${y1}px) rotate(540deg) scale(1.15)` },
          { transform: `translate(${x1}px,${y1}px) rotate(540deg) scale(1)`, offset: 0.15 },
          {
            transform: `translate(${x1}px,${y1}px) rotate(540deg) scale(1)`,
            opacity: 1,
            offset: 0.8,
          },
          { transform: `translate(${x1}px,${y1 + 6}px) rotate(540deg) scale(.9)`, opacity: 0 },
        ],
        { duration: 2400, fill: "forwards" },
      ).onfinish = () => el.remove();
      this.bubble(to, `${emoji} from ${fromName}`, true);
    };
  }

  destroy() {
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
    this.fx.replaceChildren();
  }
}
