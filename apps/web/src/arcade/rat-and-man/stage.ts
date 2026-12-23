/**
 * The battle on screen: steps the world in real time and draws it on a canvas. Taps on the field
 * come through `tap`; everything around the field (cards, orders, powers) is battle.tsx, which
 * hears how things stand through `onHud`. Nothing here decides anything about the game.
 */
import { ratAndMan as g } from "@home-game/arcade";
import * as art from "./art";
import { type Mark, MOVES, pose, STRIKE, WIND } from "./moves";
import { snore, sound } from "./sfx";

export interface PowerButton {
  character: string;
  ready: number;
  /** 0 to 1: how far the soonest one is from ready. */
  charge: number;
}
export interface Hud {
  seconds: number;
  gold: number;
  /** The others, left to right. */
  rivals: { side: g.Side; label: string; gold: number; allIn: boolean; bust: boolean }[];
  /** Out of it, and watching the rest. */
  bust: boolean;
  /** Out of gold, with somebody still out there. */
  allIn: boolean;
  plan: g.Plan | null;
  counts: Record<string, number>;
  powers: PowerButton[];
  picked: { ids: number[]; characters: string[] };
  sent: number;
  /** Who can be sent out, foot soldiers first. */
  pack: string[];
  /** The card in hand, waiting for a spot. */
  placing: string | null;
}

/** What a fighter looks like between steps. */
interface Look {
  x: number;
  y: number;
  px: number;
  py: number;
  lungeAt: number;
  lungeX: number;
  lungeY: number;
  hitAt: number;
  powerAt: number;
  busySince: number;
  arrivedAt: number;
  words: string;
  wordsUntil: number;
  shownHp: number;
}
interface Bit {
  kind:
    | "text"
    | "puff"
    | "ring"
    | "shot"
    | "coin"
    | "fallen"
    | "mark"
    | "wave"
    | "taco"
    | "feather"
    | "lob"
    | "blast"
    | "penny";
  x: number;
  y: number;
  tx: number;
  ty: number;
  text: string;
  color: string;
  size: number;
  at: number;
  life: number;
  character?: string;
  mark?: Mark;
  fallen?: g.Fighter;
}

const FONT = '"Barlow Semi Condensed", system-ui, sans-serif';
/** Each seat's colour: whose ring, flag and patch it is, whatever kingdom they play. */
export const COLORS = ["#3f8cff", "#e8483c", "#ffb02e", "#b06cff", "#22cfae"] as const;
export const COLOR_NAMES = ["Blue", "Red", "Amber", "Violet", "Teal"] as const;
/** The ground picture: how much field it covers, and how far above the field it starts. */
const GROUND = { w: 1800, h: 1250, top: 80 };
const EDGE = 26;

export class Stage {
  private looks = new Map<number, Look>();
  private bits: Bit[] = [];
  private picked = new Set<number>();
  private frame = 0;
  private before = 0;
  private owed = 0;
  private clock = 0;
  private hudAt = 0;
  private were: g.Fighter[] = [];
  private shake = 0;
  /** Seconds the world holds still, so a big hit lands. */
  private held = 0;
  private banner = { text: "", small: "", at: -9 };
  private scale = 1;
  private left = 0;
  private top = 0;
  /** How far in the view is, and the middle of it on the field. 1 is the whole field. */
  private zoom = 1;
  private middle = { x: 0, y: 0 };
  /** True once they've moved the view themselves; until then it stays over home. */
  private aimed = false;
  private paths: HTMLCanvasElement | null = null;
  private readonly tints = new Map<string, HTMLCanvasElement>();
  private map: HTMLCanvasElement | null = null;
  private alarmed = -9;
  /** When the server's last picture of the battle came, on this clock. */
  private heardAt = 0;
  private fit = 1;
  private marker = { x: 0, y: 0, at: -9 };
  private readonly still =
    typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** A finger or mouse that's down: drawing a box, or pulling an order out of whoever's picked. */
  private drag: { kind: "box" | "order"; from: g.Point; to: g.Point; moved: boolean } | null = null;
  private lastTap = { id: -1, at: -9 };
  private cheerUntil = -9;
  paused = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    public world: g.World,
    /** Which seat is yours. */
    readonly me: g.Side,
    /** What each side is called, by seat. */
    private readonly labels: string[],
    /** Who's claimed which spot, by character. */
    private readonly names: Record<string, string>,
    private readonly intro: { title: string; small: string },
    private readonly room: () => { top: number; bottom: number },
    private readonly onHud: (hud: Hud) => void,
    private readonly onOver: () => void,
    /** Where commands go when the battle is run by the server; without it, it's run here. */
    private readonly send: ((c: g.Command) => void) | null = null,
  ) {
    this.middle = { ...g.placesOf(world, me).gate };
    for (const f of world.fighters) this.look(f);
    world.happened = [];
  }

  start() {
    this.resize();
    this.before = performance.now();
    this.announce(this.intro.title, this.intro.small);
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - this.before) / 1000);
      this.before = now;
      if (!this.paused) {
        this.clock += dt;
        this.edge(dt);
        if (this.send === null && this.world.winner === null) {
          const hold = Math.min(this.held, dt);
          this.held -= hold;
          this.owed += dt - hold;
          while (this.owed >= g.STEP) {
            this.owed -= g.STEP;
            this.stepOnce();
            if (this.world.winner !== null) break;
          }
        }
      }
      this.draw();
      if (now - this.hudAt > 120) {
        this.hudAt = now;
        this.drawMap();
        this.onHud(this.hud());
      }
    };
    this.onHud(this.hud());
    this.frame = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    const { top, bottom } = this.room();
    const tall = Math.max(200, h - top - bottom);
    const { field } = this.world;
    this.fit = Math.min(w / field.w, tall / (field.h + 36));
    if (!this.aimed && w > 0) {
      // Start close enough to see who's who, over your own castle.
      this.zoom = Math.max(1, Math.min(w / 430, tall / 640) / this.fit);
      this.middle = { ...g.placesOf(this.world, this.me).gate };
    }
    this.aim();
    this.overview(this.map);
  }

  /** Points the view, keeping the field in it. */
  private aim() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const { top, bottom } = this.room();
    const tall = Math.max(200, h - top - bottom);
    this.scale = this.fit * this.zoom;
    const half = { x: w / 2 / this.scale, y: tall / 2 / this.scale };
    const keep = (v: number, lo: number, hi: number) =>
      lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));
    this.middle = {
      x: keep(this.middle.x, half.x, this.world.field.w - half.x),
      y: keep(this.middle.y, half.y - 14, this.world.field.h + 22 - half.y),
    };
    this.left = w / 2 - this.middle.x * this.scale;
    this.top = top + tall / 2 - this.middle.y * this.scale;
  }

  /** Moves the view by so many pixels. */
  pan(dx: number, dy: number) {
    this.aimed = true;
    this.middle = { x: this.middle.x - dx / this.scale, y: this.middle.y - dy / this.scale };
    this.aim();
  }

  /** Closer or further, keeping what's at that point (or the middle) where it is. */
  zoomBy(by: number, cx = this.canvas.clientWidth / 2, cy = this.canvas.clientHeight / 2) {
    this.aimed = true;
    const at = this.point(cx, cy);
    this.zoom = Math.min(5, Math.max(1, this.zoom * by));
    this.aim();
    const now = this.point(cx, cy);
    this.middle = { x: this.middle.x + at.x - now.x, y: this.middle.y + at.y - now.y };
    this.aim();
  }

  // -------------------------------------------------------------------------------------------
  // What the player does
  // -------------------------------------------------------------------------------------------

  /** The server's picture of the battle, ten times a second: glide from the last to this. */
  hear(world: g.World) {
    this.were = this.world.fighters;
    for (const f of this.world.fighters) {
      const l = this.look(f);
      l.px = l.x;
      l.py = l.y;
    }
    this.world = world;
    this.heardAt = this.clock;
    this.take();
    this.tidy();
  }

  /** Does it, and says why not if it can't be done. */
  command(c: g.Command): string | null {
    if (this.paused) return null;
    if (this.send) {
      // The server says no if it has to (battle.tsx shows it).
      this.send(c);
      if (c.kind === "send") sound("send");
      return null;
    }
    const problem = g.command(this.world, c);
    if (problem) sound("no");
    else if (c.kind === "send") sound("send");
    this.take();
    this.onHud(this.hud());
    return problem;
  }

  private mine = () => this.world.fighters.filter((f) => f.side === this.me && g.up(f));

  /** Takes a card in hand (or puts it back): the next taps on the field land one each. */
  place(id: string) {
    this.placing = this.placing === id ? null : id;
    this.picked.clear();
    this.onHud(this.hud());
  }
  private placing: string | null = null;

  private land(id: string, at: g.Point): string | null {
    const problem = this.command({ kind: "send", character: id, at });
    // Keep dealing them out for as long as there's gold.
    if (g.sideOf(this.world, this.me).gold < g.character(id).cost) this.placing = null;
    this.onHud(this.hud());
    return problem;
  }

  pick(ids: number[]) {
    this.placing = null;
    this.picked = new Set(ids);
    this.onHud(this.hud());
  }

  /** Everyone who fights: the thieves have a job already. */
  private troops = () => this.mine().filter((f) => g.character(f.character).role !== "thief");
  pickAll = () => this.pick(this.troops().map((f) => f.id));

  private pickedNow = () => this.mine().filter((f) => this.picked.has(f.id));

  /** An order for whoever's picked (who stay picked), or for all the troops when nobody is. */
  order(order: g.Order) {
    const picked = this.pickedNow();
    const who = picked.length ? picked : this.troops();
    this.command({ kind: "order", ids: who.map((f) => f.id), order });
  }

  /** Uses this character's power, from the copy of them with the most to use it on. */
  power(id: string) {
    const ready = this.mine().filter((f) => f.character === id && g.powerReady(this.world, f));
    const crowd = (f: g.Fighter) => g.near(f, g.enemiesOf(this.world, f), 90).length;
    const best = ready.sort((a, b) => crowd(b) - crowd(a))[0];
    if (best) this.command({ kind: "power", id: best.id });
    else sound("no");
  }

  private point = (cx: number, cy: number): g.Point => ({
    x: (cx - this.left) / this.scale,
    y: (cy - this.top) / this.scale,
  });

  /** Who's under a finger. */
  private fighterAt(at: g.Point, mine: boolean, reach = Math.max(22, 22 / this.scale)) {
    return this.world.fighters
      .filter((f) => (f.side === this.me) === mine && g.up(f))
      .map((f) => ({
        f,
        d: g.distance(at, { x: f.x, y: f.y - art.sizeOf(f.character) * 0.35 }),
      }))
      .filter(({ f, d }) => d < Math.max(reach, art.sizeOf(f.character) * 0.4))
      .sort((a, b) => a.d - b.d)[0]?.f;
  }

  /** Finger or mouse down, moved and up, in CSS pixels from the canvas's corner. */
  press(cx: number, cy: number) {
    if (this.paused || this.world.winner !== null) return;
    const from = this.point(cx, cy);
    const friend = this.placing ? undefined : this.fighterAt(from, true);
    // From one of your own, a drag gives an order; from the grass, it draws a box.
    this.drag = { kind: friend ? "order" : "box", from, to: from, moved: false };
    if (friend) this.drag.from = { x: friend.x, y: friend.y };
    this.pressed = { cx, cy, friend: friend?.id ?? -1 };
  }
  private pressed = { cx: 0, cy: 0, friend: -1 };

  move(cx: number, cy: number) {
    const d = this.drag;
    if (!d) return;
    d.to = this.point(cx, cy);
    this.finger = { cx, cy };
    if (d.moved || Math.hypot(cx - this.pressed.cx, cy - this.pressed.cy) < 10) return;
    d.moved = true;
    const { friend } = this.pressed;
    if (d.kind === "order" && !this.picked.has(friend)) this.pick([friend]);
  }

  /** Says why not, if what was asked can't be done. */
  release(cx: number, cy: number): string | null {
    const d = this.drag;
    this.drag = null;
    if (!d || this.paused || this.world.winner !== null) return null;
    d.to = this.point(cx, cy);
    if (this.placing) return this.land(this.placing, d.to);
    if (!d.moved) this.tap(d.to);
    else if (d.kind === "box") this.pick(this.boxed(d).map((f) => f.id));
    else {
      const friend = this.fighterAt(d.to, true, 14);
      if (friend && !this.picked.has(friend.id) && !this.fighterAt(d.to, false)) {
        this.order({ kind: "guard", id: friend.id });
        this.said("Protect", d.to);
      } else this.orderTo(d.to);
    }
    return null;
  }

  cancel() {
    this.drag = null;
  }

  /** Who a box takes in. */
  private boxed({ from, to }: { from: g.Point; to: g.Point }) {
    const [x1, x2] = [Math.min(from.x, to.x), Math.max(from.x, to.x)];
    const [y1, y2] = [Math.min(from.y, to.y), Math.max(from.y, to.y)];
    return this.mine().filter((f) => {
      const middle = f.y - art.sizeOf(f.character) * 0.3;
      return f.x >= x1 - 8 && f.x <= x2 + 8 && middle >= y1 - 8 && middle <= y2 + 8;
    });
  }

  private tap(at: g.Point) {
    const friend = this.fighterAt(at, true);
    const foe = this.fighterAt(at, false);
    if (friend && !foe) {
      // Twice on the same one picks everyone like them.
      const again = this.lastTap.id === friend.id && this.clock - this.lastTap.at < 0.4;
      this.lastTap = { id: friend.id, at: this.clock };
      if (again)
        return this.pick(
          this.mine()
            .filter((f) => f.character === friend.character)
            .map((f) => f.id),
        );
      return this.pick(this.picked.size === 1 && this.picked.has(friend.id) ? [] : [friend.id]);
    }
    if (this.pickedNow().length) this.orderTo(at);
  }

  /** What going to a point means: whoever or whatever is there. */
  private meant(at: g.Point): { order: g.Order; word: string } {
    const foe = this.fighterAt(at, false);
    if (foe) return { order: { kind: "attack", id: foe.id }, word: "Attack!" };
    for (const side of g.rivals(this.world, this.me)) {
      const { store, castle } = g.placesOf(this.world, side);
      if (g.distance(at, store) < 34) return { order: { kind: "raid", side }, word: "Steal!" };
      if (Math.abs(at.y - castle.y) < 64 && Math.abs(at.x - castle.x) < 78)
        return { order: { kind: "siege", side }, word: "Attack!" };
    }
    return {
      order: { kind: "hold", ...this.within(at) },
      word: this.patchAt(at) ? "Dig!" : "Go",
    };
  }

  private within = ({ x, y }: g.Point): g.Point => ({
    x: Math.min(this.world.field.w - 14, Math.max(14, x)),
    y: Math.min(this.world.field.h - 24, Math.max(80, y)),
  });

  private patchAt = (at: g.Point) =>
    this.world.patches.find((p) => g.distance(p, at) < g.PATCH.radius);

  private orderTo(at: g.Point) {
    const { order, word } = this.meant(at);
    if (order.kind !== "hold") this.order(order);
    else {
      // A crowd sent to one spot fans out around it.
      const who = this.pickedNow();
      who.forEach((f, i) => {
        const a = i * 2.4;
        const r = i ? 13 * Math.sqrt(i) : 0;
        const spot = { x: order.x + Math.cos(a) * r, y: order.y + Math.sin(a) * r * 0.8 };
        const c = { kind: "hold", ...this.within(spot) } as const;
        const each: g.Command = { kind: "order", ids: [f.id], order: c };
        if (this.send) this.send(each);
        else g.command(this.world, each);
      });
      this.marker = { ...at, at: this.clock };
    }
    this.said(word, at);
  }

  private said(word: string, at: g.Point) {
    this.bit("text", at.x, at.y - 14, { text: word, size: 17, life: 0.7 });
    sound("order");
  }

  private hud(): Hud {
    const w = this.world;
    const home = g.sideOf(w, this.me);
    const mine = this.mine();
    const counts: Record<string, number> = {};
    for (const f of mine) counts[f.character] = (counts[f.character] ?? 0) + 1;
    const powers: PowerButton[] = home.pack.flatMap((id) => {
      const power = g.character(id).power;
      const copies = mine.filter((f) => f.character === id && !f.changed);
      if (!power || !copies.length) return [];
      const wait = Math.min(...copies.map((f) => Math.max(0, f.powerReadyAt - w.t)));
      return [
        {
          character: id,
          ready: copies.filter((f) => g.powerReady(w, f)).length,
          charge: 1 - Math.min(1, wait / power.cooldown),
        },
      ];
    });
    const picked = this.pickedNow();
    return {
      seconds: Math.floor(w.t),
      gold: Math.floor(home.gold),
      rivals: this.others().map((side) => ({
        side,
        label: this.labels[side] ?? "",
        gold: Math.floor(g.sideOf(w, side).gold),
        allIn: g.allIn(w, side),
        bust: g.sideOf(w, side).bust,
      })),
      bust: home.bust,
      allIn: g.allIn(w, this.me),
      // In a ground war there's too much going on for one line.
      plan: w.sides.length === 2 && w.t > 6 ? (w.sides[1]?.mind?.plan ?? null) : null,
      counts,
      powers,
      picked: {
        ids: picked.map((f) => f.id),
        characters: [...new Set(picked.map((f) => f.character))],
      },
      sent: home.tally.sent,
      pack: home.pack,
      placing: this.placing,
    };
  }

  // -------------------------------------------------------------------------------------------
  // What happened
  // -------------------------------------------------------------------------------------------

  private look(f: g.Fighter): Look {
    let l = this.looks.get(f.id);
    if (!l) {
      l = {
        x: f.x,
        y: f.y,
        px: f.x,
        py: f.y,
        lungeAt: -9,
        lungeX: 0,
        lungeY: 0,
        hitAt: -9,
        powerAt: -9,
        busySince: -1,
        arrivedAt: this.clock,
        words: "",
        wordsUntil: 0,
        shownHp: f.hp,
      };
      this.looks.set(f.id, l);
    }
    return l;
  }

  private stepOnce() {
    this.were = this.world.fighters;
    for (const f of this.world.fighters) {
      const l = this.look(f);
      l.px = f.x;
      l.py = f.y;
    }
    g.step(this.world);
    this.take();
    this.tidy();
  }

  /** Forgets whoever's gone. */
  private tidy() {
    const alive = new Set(this.world.fighters.map((f) => f.id));
    for (const id of this.looks.keys()) if (!alive.has(id)) this.looks.delete(id);
    for (const id of this.picked) if (!alive.has(id)) this.picked.delete(id);
  }

  private bit(kind: Bit["kind"], x: number, y: number, more: Partial<Bit> = {}) {
    if (this.bits.length > 160) this.bits.shift();
    this.bits.push({
      kind,
      x,
      y,
      tx: x,
      ty: y,
      text: "",
      color: "#fff",
      size: 12,
      at: this.clock,
      life: 0.7,
      ...more,
    });
  }

  /** What a power looks like, past its ring. */
  private flourish(id: string, x: number, y: number, radius: number, facing: number) {
    const around = (n: number, each: (dx: number, dy: number, i: number) => void) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        each(Math.cos(a) * radius, Math.sin(a) * radius * 0.7, i);
      }
    };
    if (id === "hunter" || id === "payton" || id === "bij" || id === "rooster")
      for (let i = 0; i < 4; i++)
        this.bit("wave", x + facing * 18, y - (id === "hunter" ? 66 : 38), {
          tx: facing,
          size: radius,
          at: this.clock + 0.35 + i * 0.13,
          life: 0.55,
          color: id === "hunter" ? "#ffe7ac" : "#ffffff",
        });
    if (id === "connor")
      around(16, (dx, dy, i) =>
        this.bit("feather", x, y - 30, {
          tx: x + dx,
          ty: y - 30 + dy,
          at: this.clock + 0.4 + (i % 3) * 0.06,
          life: 0.8,
        }),
      );
    if (id === "jack")
      for (let i = 0; i < 12; i++) {
        const [dx, dy] = [(Math.random() - 0.5) * radius * 1.6, (Math.random() - 0.5) * radius];
        this.bit("taco", x + dx, y + dy, { at: this.clock + i * 0.06, life: 0.9 });
      }
    if (id === "sam" || id === "mole")
      around(7, (dx, dy) => {
        for (let i = 0; i < 3; i++)
          this.bit("puff", x + dx + i * 5, y + dy, { color: "#7a5230", size: 13, life: 0.7 });
      });
    if (id === "skunk")
      around(14, (dx, dy, i) =>
        this.bit("puff", x + dx * (0.4 + (i % 3) * 0.25), y + dy * (0.4 + (i % 3) * 0.25), {
          color: "#9ccc3d",
          size: 24,
          life: 1.5,
        }),
      );
    if (id === "sol")
      around(12, (dx, dy) =>
        this.bit("mark", x + dx * 0.6, y - 24 + dy * 0.6, {
          mark: "stars",
          color: "#ffe9a0",
          size: 14,
          life: 0.8,
        }),
      );
  }

  private others = () => g.SEATS.filter((s) => s !== this.me && this.world.sides[s]);
  private color = (side: g.Side) => COLORS[side];
  private kingdom = (side: g.Side) => g.sideOf(this.world, side).kingdom;

  private announce(text: string, small = "") {
    this.banner = { text, small, at: this.clock };
  }

  /** Turns what the rules say happened into things to see and hear. */
  private take() {
    const w = this.world;
    // Whoever just fell is off the field already, so look among who was on it too.
    const find = (id: number) =>
      w.fighters.find((f) => f.id === id) ?? this.were.find((f) => f.id === id);
    for (const h of w.happened) {
      switch (h.type) {
        case "hit": {
          const l = this.looks.get(h.to);
          if (l) l.hitAt = this.clock;
          const from = h.from === null ? undefined : find(h.from);
          const by = from && this.look(from);
          if (from && by) {
            const d = Math.max(1, g.distance(from, h));
            Object.assign(by, {
              lungeAt: this.clock,
              lungeX: (h.x - from.x) / d,
              lungeY: (h.y - from.y) / d,
            });
          }
          if (h.amount >= 28)
            this.bit("text", h.x, h.y - 40, {
              text: String(Math.round(h.amount)),
              color: "#fff",
              size: Math.min(24, 12 + h.amount / 12),
            });
          const style = from && MOVES[from.character];
          if (style)
            this.bit("mark", h.x, h.y - 18, {
              mark: style.mark,
              color: style.color,
              tx: h.x + (from.x > h.x ? -1 : 1),
              size: g.isBig(from) ? 30 : 16,
              life: 0.3,
            });
          this.bit("puff", h.x, h.y - 8, { life: 0.3, size: 7, color: "#fff4d6" });
          if (h.amount > 40 && !this.still) {
            this.held = 0.05;
            this.shake = Math.max(this.shake, 0.35);
          }
          sound("hit", 0.09);
          break;
        }
        case "shot":
          this.bit("shot", h.x, h.y, {
            tx: h.tx,
            ty: h.ty,
            life: 0.22,
            color: h.look === "skunk" ? "#a5d84a" : h.look === "arrow" ? "#4d3520" : "#c79bff",
            size: h.look === "arrow" ? 2.5 : 6,
          });
          break;
        case "castle-hit": {
          const from = find(h.from);
          if (h.side === this.me) {
            this.shake = Math.min(1, this.shake + 0.12);
            this.alarmed = this.clock;
          }
          if (from) {
            const { castle, dir } = g.placesOf(w, h.side);
            const wall = castle.y + (dir === -1 ? -34 : 44);
            Object.assign(this.look(from), {
              lungeAt: this.clock,
              lungeX: from.x < castle.x ? 0.5 : -0.5,
              lungeY: -0.85 * dir,
            });
            const x = from.x + (castle.x - from.x) * 0.35;
            for (let i = 0; i < 3; i++)
              this.bit("puff", x + (Math.random() - 0.5) * 20, wall + (Math.random() - 0.5) * 14, {
                color: "#b9b2a4",
                size: 9,
                life: 0.5,
              });
            // Coins come loose and fly to whoever knocked them out.
            for (let i = 0; i < Math.min(4, Math.ceil(h.gold / 2)); i++)
              this.bit("penny", x + (Math.random() - 0.5) * 30, wall - 20, {
                tx: from.x + (Math.random() - 0.5) * 30,
                ty: from.y - 10,
                life: 0.5 + Math.random() * 0.25,
              });
          }
          sound(h.side === this.me ? "boom" : "coin", 0.3);
          break;
        }
        case "die":
          {
            // Knocked clean off the field, away from the middle of it.
            const f = find(h.id);
            if (f)
              this.bit("fallen", h.x, h.y, {
                fallen: { ...f, status: {}, doing: "idle" },
                tx: h.x + (h.x < w.field.w / 2 ? -1 : 1) * (50 + Math.random() * 60),
                life: 0.85,
              });
          }
          for (let i = 0; i < 5; i++)
            this.bit("puff", h.x + (Math.random() - 0.5) * 26, h.y - Math.random() * 24, {
              life: 0.5,
              size: 11,
              color: "#efe7d4",
            });
          sound("squeak", 0.15);
          break;
        case "say": {
          const f = find(h.id);
          const l = f && this.look(f);
          if (l) {
            l.words = h.text;
            l.wordsUntil = this.clock + 1.6 + h.text.length * 0.035;
          }
          break;
        }
        case "power": {
          const f = find(h.id);
          if (f) this.look(f).powerAt = this.clock;
          this.bit("ring", h.x, h.y, {
            size: h.radius,
            life: 0.6,
            color: h.character === "skunk" ? "#a5d84a" : "#ffe08a",
          });
          this.flourish(h.character, h.x, h.y, h.radius, f?.facing ?? 1);
          if (h.character === "hunter" || h.character === "owen" || h.character === "ben") {
            this.shake = 0.7;
            sound("roar", 0.3);
          } else sound("power", 0.1);
          break;
        }
        case "heal":
          {
            const f = find(h.id);
            if (f)
              this.bit("text", f.x, f.y - 46, {
                text: `+${Math.round(h.amount)}`,
                color: "#9df58b",
              });
          }
          break;
        case "gold":
          if (h.side !== this.me) break;
          this.bit("coin", h.x, h.y - 10, { text: `+${h.amount}`, life: h.stolen ? 1.6 : 0.9 });
          if (h.stolen || h.amount > 20) sound("coin", 0.1);
          break;
        case "bill":
          if (h.side === this.me)
            this.bit("text", h.x, h.y - 60, {
              text: `-${h.amount} Prozac`,
              color: "#ffb3a6",
              size: 15,
              life: 1.5,
            });
          break;
        case "robbed":
          this.bit("text", g.placesOf(w, h.side).store.x, g.placesOf(w, h.side).store.y - 32, {
            text: h.side === this.me ? `Robbed! -${h.amount}` : `Yoink! ${h.amount}`,
            color: "#ffd35c",
            size: 16,
            life: 1.6,
          });
          sound(h.side === this.me ? "no" : "coin", 0.3);
          break;
        case "boom":
          this.bit("blast", h.x, h.y, { size: h.radius, life: 0.55, character: "fire" });
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            this.bit("puff", h.x, h.y - 14, {
              tx: h.x + Math.cos(a) * h.radius,
              ty: h.y - 14 + Math.sin(a) * h.radius * 0.7,
              color: i % 2 ? "#ff7a2e" : "#ffd23f",
              size: 14,
              life: 0.6,
            });
          }
          this.shake = 1;
          sound("boom", 0.1);
          break;
        case "patch":
          this.bit("text", w.patches[h.patch]?.x ?? 200, (w.patches[h.patch]?.y ?? 300) - 32, {
            text: h.side === this.me ? "Ours!" : "Taken",
            color: this.color(h.side),
            size: 18,
            life: 1.2,
          });
          sound(h.side === this.me ? "coin" : "no", 0.2);
          break;
        case "lob":
          this.bit("lob", h.x, h.y - 60, {
            tx: h.tx,
            ty: h.ty,
            life: h.seconds,
            size: 44,
            character: this.kingdom(h.side),
          });
          sound("send");
          break;
        case "blast":
          this.bit("blast", h.x, h.y, {
            size: h.radius,
            life: 0.5,
            character: this.kingdom(h.side),
          });
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            this.bit("puff", h.x, h.y - 6, {
              tx: h.x + Math.cos(a) * h.radius,
              ty: h.y - 6 + Math.sin(a) * h.radius * 0.7,
              color: { rats: "#ffd23f", men: "#a9adb5", wild: "#a8713a" }[this.kingdom(h.side)],
              size: 9,
              life: 0.6,
            });
          }
          this.shake = Math.max(this.shake, 0.5);
          sound("boom", 0.1);
          break;
        case "arrive": {
          const f = find(h.id);
          if (f) this.look(f);
          break;
        }
        case "bust": {
          this.shake = 1;
          const done = w.winner !== null;
          if (h.side === this.me)
            this.announce("You're bust!", done ? "" : "Stick around and watch.");
          else {
            this.cheerUntil = this.clock + (done ? 9 : 2);
            const who = this.labels[h.side] ?? "They";
            const left = g.rivals(w, this.me).length;
            this.announce(
              `${who} is bust!`,
              done ? "" : left === 1 ? "One to go." : `${left} to go.`,
            );
          }
          sound(h.side === this.me ? "over" : "win");
          if (done) setTimeout(this.onOver, 2600);
          break;
        }
      }
    }
    w.happened = [];
  }

  // -------------------------------------------------------------------------------------------
  // Drawing
  // -------------------------------------------------------------------------------------------

  private draw() {
    const c = this.canvas.getContext("2d");
    if (!c) return;
    const dpr = this.canvas.width / Math.max(1, this.canvas.clientWidth);
    const k = this.scale * dpr;
    this.shake = Math.max(0, this.shake - 0.035);
    const jolt = this.still ? 0 : this.shake * 5;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#4e7a1d";
    c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(
      k,
      0,
      0,
      k,
      this.left * dpr + (Math.random() - 0.5) * jolt * dpr,
      this.top * dpr + (Math.random() - 0.5) * jolt * dpr,
    );
    const back = art.picture("ground");
    if (back.naturalWidth) {
      const x = this.world.field.w / 2 - GROUND.w / 2;
      c.drawImage(back, x, -GROUND.top, GROUND.w, GROUND.h);
      // Wider than the picture: carry on in its mirror image.
      if (this.left / this.scale > -x)
        for (const edge of [x, x + GROUND.w]) {
          c.save();
          c.translate(edge * 2, 0);
          c.scale(-1, 1);
          c.drawImage(back, x, -GROUND.top, GROUND.w, GROUND.h);
          c.restore();
        }
    }
    this.drawPaths(c);
    // A little evening over it, so the fighters stand out.
    c.fillStyle = "rgba(18, 30, 24, 0.2)";
    c.fillRect(-2000, -400, 5000, 2200);

    const w = this.world;
    const alpha = Math.min(1, this.send ? (this.clock - this.heardAt) / 0.11 : this.owed / g.STEP);
    const all = g.SEATS.filter((side) => w.sides[side]);
    const facesUp = (side: g.Side) => g.placesOf(w, side).dir === -1;
    for (const side of all) if (!facesUp(side)) this.building(c, side);
    for (const side of all) this.pile(c, side);
    if (this.placing) this.landing(c);
    for (const p of w.patches) this.patch(c, p);
    for (const f of w.fighters) this.under(c, f, alpha);
    for (const s of w.smoke) this.smoke(c, s);
    const order = w.fighters.filter(g.up).sort((a, b) => a.y - b.y);
    for (const f of order) this.fighter(c, f);
    for (const side of all) if (facesUp(side)) this.building(c, side);
    if (this.clock - this.marker.at < 0.6) {
      const u = (this.clock - this.marker.at) / 0.6;
      c.strokeStyle = `rgba(255,255,255,${1 - u})`;
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(this.marker.x, this.marker.y, 6 + u * 16, 4 + u * 9, 0, 0, 7);
      c.stroke();
    }
    this.drawBits(c);
    this.drawDrag(c);
    for (const f of order) this.bubble(c, f);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drawBanner(c);
  }

  private building(c: CanvasRenderingContext2D, side: g.Side) {
    const wide = 150;
    const s = g.sideOf(this.world, side);
    const { x, y } = s.places.castle;
    const base = s.places.dir === -1 ? y + 60 : y + 42;
    const img = art.picture(`castle-${s.kingdom}`);
    const tall = (wide * 200) / 260;
    if (s.bust) {
      c.save();
      c.filter = "grayscale(1) brightness(.45)";
    }
    if (img.naturalWidth) c.drawImage(img, x - wide / 2, base - tall, wide, tall);
    if (s.bust) c.restore();
    else this.standard(c, side, x + wide * 0.5 - 6, base - tall * 0.62);
    if (s.gold < 120) {
      // Running out of gold: on fire, and worse as it goes.
      const n = s.gold < 40 ? 6 : 3;
      for (let i = 0; i < n; i++) {
        const u = (this.clock * 0.9 + i * 0.37) % 1;
        c.fillStyle = `rgba(${u < 0.4 ? "255,150,40" : "60,55,60"},${0.75 * (1 - u)})`;
        c.beginPath();
        c.arc(
          x - 50 + i * 21 + Math.sin(u * 7 + i) * 4,
          base - tall * 0.55 - u * 44,
          5 + u * 9,
          0,
          7,
        );
        c.fill();
      }
    }
  }

  /** A flag in the seat's colour, big enough to find a castle by. */
  private standard(c: CanvasRenderingContext2D, side: g.Side, x: number, y: number) {
    const wave = Math.sin(this.clock * 4 + side) * 3;
    c.strokeStyle = "#3b2716";
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(x, y + 58);
    c.lineTo(x, y - 34);
    c.stroke();
    c.fillStyle = this.color(side);
    c.strokeStyle = "rgba(20,12,6,.6)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(x, y - 34);
    c.quadraticCurveTo(x + 16, y - 40 + wave, x + 34, y - 32 + wave);
    c.lineTo(x + 34, y - 10 + wave);
    c.quadraticCurveTo(x + 16, y - 18 + wave, x, y - 10);
    c.closePath();
    c.fill();
    c.stroke();
  }

  /**
   * A character's picture. When two sides play the same kingdom, each one's is washed in its
   * colour from the waist down, so the faces stay themselves.
   */
  private tinted(file: string, side: g.Side): CanvasImageSource | null {
    const img = art.picture(file);
    if (!img.naturalWidth) return null;
    const k = this.kingdom(side);
    if (this.world.sides.filter((s) => s.kingdom === k).length < 2) return img;
    const key = `${file}:${side}`;
    let made = this.tints.get(key);
    if (!made) {
      made = document.createElement("canvas");
      made.width = img.naturalWidth;
      made.height = img.naturalHeight;
      const c = made.getContext("2d");
      if (!c) return img;
      c.drawImage(img, 0, 0);
      const wash = c.createLinearGradient(0, made.height * 0.42, 0, made.height * 0.78);
      wash.addColorStop(0, `${this.color(side)}00`);
      wash.addColorStop(1, `${this.color(side)}8c`);
      c.globalCompositeOperation = "source-atop";
      c.fillStyle = wash;
      c.fillRect(0, 0, made.width, made.height);
      this.tints.set(key, made);
    }
    return made;
  }

  /** Worn tracks from every castle to the gold nearby, drawn once. */
  private drawPaths(c: CanvasRenderingContext2D) {
    const { field, sides, patches } = this.world;
    if (!this.paths) {
      this.paths = document.createElement("canvas");
      this.paths.width = field.w;
      this.paths.height = field.h;
      const p = this.paths.getContext("2d");
      if (!p) return;
      p.lineCap = "round";
      p.filter = "blur(5px)";
      const track = (a: g.Point, b: g.Point, i: number) => {
        const bend = (i % 2 ? 1 : -1) * 34;
        const d = g.distance(a, b) || 1;
        p.beginPath();
        p.moveTo(a.x, a.y);
        p.quadraticCurveTo(
          (a.x + b.x) / 2 + ((b.y - a.y) / d) * bend,
          (a.y + b.y) / 2 - ((b.x - a.x) / d) * bend,
          b.x,
          b.y,
        );
        p.strokeStyle = "#a08349";
        p.lineWidth = 24;
        p.stroke();
      };
      for (const s of sides) {
        const near = [...patches].sort(
          (a, b) => g.distance(a, s.places.gate) - g.distance(b, s.places.gate),
        );
        near.slice(0, 3).forEach((to, i) => {
          track(s.places.gate, to, i);
        });
        p.fillStyle = "#a08349";
        p.beginPath();
        p.ellipse(s.places.gate.x, s.places.gate.y + 6, 84, 30, 0, 0, 7);
        p.fill();
      }
    }
    c.globalAlpha = 0.62;
    c.drawImage(this.paths, 0, 0);
    c.globalAlpha = 1;
  }

  // -------------------------------------------------------------------------------------------
  // The overview map
  // -------------------------------------------------------------------------------------------

  /** Gives the stage a small canvas to keep the whole field on. */
  overview(canvas: HTMLCanvasElement | null) {
    this.map = canvas;
    if (!canvas) return;
    const { field } = this.world;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = ((canvas.clientWidth * field.h) / field.w) * dpr;
    canvas.style.height = `${(canvas.clientWidth * field.h) / field.w}px`;
    this.drawMap();
  }

  /** Goes to where the overview was touched: shares of its width and height. */
  goTo(x: number, y: number) {
    this.aimed = true;
    this.middle = { x: x * this.world.field.w, y: y * this.world.field.h };
    this.aim();
  }

  private drawMap() {
    const c = this.map?.getContext("2d");
    if (!c || !this.map) return;
    const w = this.world;
    const k = this.map.width / w.field.w;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.fillStyle = "#41631f";
    c.fillRect(0, 0, w.field.w, w.field.h);
    for (const p of w.patches) {
      c.fillStyle = p.owner === null ? "#d9c58c" : this.color(p.owner);
      c.beginPath();
      c.arc(p.x, p.y, 24, 0, 7);
      c.fill();
      c.strokeStyle = "#1c1408";
      c.lineWidth = 6;
      c.stroke();
    }
    for (const f of w.fighters) {
      c.fillStyle = this.color(f.side);
      c.beginPath();
      c.arc(f.x, f.y, g.isBig(f) ? 17 : 11, 0, 7);
      c.fill();
    }
    for (const side of g.SEATS) {
      const s = w.sides[side];
      if (!s) continue;
      const { x, y } = s.places.castle;
      c.fillStyle = s.bust ? "#555" : this.color(side);
      c.strokeStyle = "#fff";
      c.lineWidth = 7;
      c.fillRect(x - 34, y - 28, 68, 56);
      c.strokeRect(x - 34, y - 28, 68, 56);
      if (side === this.me && this.clock - this.alarmed < 1.2) {
        // Somebody's at the door.
        c.strokeStyle = "#ff3b2f";
        c.lineWidth = 12;
        c.beginPath();
        c.arc(x, y, 60 + ((this.clock * 3) % 1) * 50, 0, 7);
        c.stroke();
      }
    }
    const { top, bottom } = this.room();
    const tall = this.canvas.clientHeight - top - bottom;
    c.strokeStyle = "#fff";
    c.lineWidth = 8;
    c.strokeRect(
      -this.left / this.scale,
      (top - this.top) / this.scale,
      this.canvas.clientWidth / this.scale,
      tall / this.scale,
    );
  }

  /** A drag held at the edge of the screen moves the view along. */
  private edge(dt: number) {
    const d = this.drag;
    if (!d?.moved || this.placing) return;
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const { top, bottom } = this.room();
    const { cx, cy } = this.finger;
    const push = (v: number, lo: number, hi: number) =>
      v < lo + EDGE ? 1 : v > hi - EDGE ? -1 : 0;
    const [dx, dy] = [push(cx, 0, w), push(cy, top, h - bottom)];
    if (!dx && !dy) return;
    this.pan(dx * 420 * dt, dy * 420 * dt);
    d.to = this.point(cx, cy);
  }
  private finger = { cx: 0, cy: 0 };

  private smoke(c: CanvasRenderingContext2D, s: g.World["smoke"][number]) {
    const left = Math.min(1, (s.until - this.world.t) / 1.2);
    c.fillStyle = `rgba(226, 224, 232, ${0.5 * left})`;
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + this.clock * 0.7 + s.x;
      c.beginPath();
      c.arc(s.x + Math.cos(a) * 10, s.y - 14 + Math.sin(a) * 7, 13 + (1 - left) * 8, 0, 7);
      c.fill();
    }
  }

  private pile(c: CanvasRenderingContext2D, side: g.Side) {
    const s = g.sideOf(this.world, side);
    const at = s.places.store;
    if (s.bust) return;
    const full = Math.min(1, s.gold / 450);
    const wide = 30 + full * 26;
    const img = art.picture("gold");
    if (img.naturalWidth) c.drawImage(img, at.x - wide / 2, at.y - wide * 0.62, wide, wide * 0.7);
  }

  /** The ground they can be dropped on, lit up, with the rest of the field in shade. */
  private landing(c: CanvasRenderingContext2D) {
    const zones = g.ground(this.world, this.me);
    c.save();
    c.beginPath();
    c.rect(-2000, -400, 5000, 2200);
    for (const z of zones) {
      c.moveTo(z.x + z.r, z.y);
      c.arc(z.x, z.y, z.r, 0, Math.PI * 2, true);
    }
    c.fillStyle = "rgba(8, 14, 20, .42)";
    c.fill("evenodd");
    c.strokeStyle = this.color(this.me);
    c.lineWidth = 3;
    c.setLineDash([10, 7]);
    c.lineDashOffset = this.still ? 0 : -this.clock * 18;
    for (const z of zones) {
      c.beginPath();
      c.arc(z.x, z.y, z.r, 0, 7);
      c.stroke();
    }
    c.restore();
  }

  /** A patch of gold, whose it is, and how far through changing hands. */
  private patch(c: CanvasRenderingContext2D, p: g.Patch) {
    const color = p.owner === null ? "#fff3d9" : this.color(p.owner);
    const r = g.PATCH.radius;
    c.fillStyle = "rgba(96, 62, 24, .55)";
    c.beginPath();
    c.ellipse(p.x, p.y, r, r * 0.62, 0, 0, 7);
    c.fill();
    c.strokeStyle = color;
    c.globalAlpha = p.owner === null ? 0.5 : 0.95;
    c.lineWidth = 2.5;
    c.stroke();
    c.globalAlpha = 1;
    if (p.by !== null && p.hold > 0 && p.hold < 1) {
      c.strokeStyle = this.color(p.by);
      c.lineWidth = 6;
      c.beginPath();
      const turn = p.hold * Math.PI * 2;
      c.ellipse(p.x, p.y, r, r * 0.62, 0, -Math.PI / 2, turn - Math.PI / 2);
      c.stroke();
    }
    const img = art.picture("gold");
    if (img.naturalWidth) c.drawImage(img, p.x - 21, p.y - 22, 42, 30);
    if (p.owner !== null) {
      // Planted flag.
      c.strokeStyle = "#4b341f";
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(p.x + 20, p.y + 4);
      c.lineTo(p.x + 20, p.y - 36);
      c.stroke();
      const wave = Math.sin(this.clock * 5 + p.x) * 2.5;
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(p.x + 20, p.y - 36);
      c.quadraticCurveTo(p.x + 30, p.y - 38 + wave, p.x + 40, p.y - 33 + wave);
      c.lineTo(p.x + 20, p.y - 22);
      c.fill();
      // What it's paying.
      const u = (this.clock * 0.6 + p.x * 0.01) % 1;
      c.globalAlpha = 1 - u;
      this.coin(c, p.x - 4, p.y - 22 - u * 26, 4.5);
      c.globalAlpha = 1;
    }
  }

  private coin(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
    c.fillStyle = "#ffcf3f";
    c.strokeStyle = "#a66d10";
    c.lineWidth = 1.5;
    c.beginPath();
    c.ellipse(x, y, r * (0.5 + Math.abs(Math.sin(this.clock * 8 + x)) * 0.5), r, 0, 0, 7);
    c.fill();
    c.stroke();
  }

  /** Where they are between steps, their shadow, and whose they are. */
  private under(c: CanvasRenderingContext2D, f: g.Fighter, alpha: number) {
    const l = this.look(f);
    l.x = l.px + (f.x - l.px) * alpha;
    l.y = l.py + (f.y - l.py) * alpha;
    if (!g.up(f)) return;
    const wide = art.sizeOf(f.character) * 0.27;
    c.fillStyle = "rgba(10, 20, 8, 0.34)";
    c.beginPath();
    c.ellipse(l.x, l.y, wide, wide * 0.38, 0, 0, 7);
    c.fill();
    const box = !this.placing && this.drag?.kind === "box" && this.drag.moved ? this.drag : null;
    // A pool of their side's colour: whose they are has to read at a glance.
    c.fillStyle = this.color(f.side);
    c.globalAlpha = 0.38;
    c.fill();
    c.globalAlpha = 1;
    const picked = box ? this.boxed(box).includes(f) : this.picked.has(f.id);
    c.strokeStyle = picked ? "#fff" : this.color(f.side);
    c.globalAlpha = picked ? 1 : 0.9;
    c.lineWidth = picked ? 3.5 : 2.4;
    c.beginPath();
    c.ellipse(l.x, l.y, wide + 2, wide * 0.38 + 2, 0, 0, 7);
    c.stroke();
    c.globalAlpha = 1;
  }

  private fighter(c: CanvasRenderingContext2D, f: g.Fighter) {
    const w = this.world;
    const l = this.look(f);
    const who = g.numbers(f);
    const size = art.sizeOf(f.character) * Math.min(1.25, 1 + (f.level - 1) * 0.1);
    const has = (s: g.Status) => g.has(w, f, s);
    const down = has("sleep") || has("wall");
    const t = this.clock;

    if (f.character === "mole" && has("hidden")) {
      c.fillStyle = "#6d4a2a";
      c.beginPath();
      c.ellipse(l.x, l.y - 2, 13, 7 + Math.sin(t * 18) * 1.5, 0, Math.PI, 0);
      c.fill();
      return;
    }

    c.save();
    let up = 0;
    let turn = 0;
    let wide = 1;
    let tall = 1;
    const walking = f.doing === "walk";
    if (who.flies && !down) up = 12 + Math.sin(t * 4 + f.id) * 3;
    let dx = 0;
    let dy = 0;
    const strike = (t - l.lungeAt) / STRIKE;
    const until = f.nextAttackAt - w.t;
    const wind = f.doing === "fight" && until > 0 && until < WIND ? 1 - until / WIND : 0;
    if (strike < 1 || wind > 0) {
      const p = pose(MOVES[f.character]?.move ?? "jab", wind, strike, size);
      dx = l.lungeX * p.reach;
      dy = l.lungeY * p.reach * 0.7;
      up += p.up;
      turn = p.lean;
      wide = p.wide;
      tall = p.tall;
    }
    // A power without its own art is a big wind-up and a swing.
    const show = (t - l.powerAt) / 0.9;
    if (show < 1 && !art.ART[f.character]?.power && strike >= 1) {
      const p = pose(
        "swing",
        show < 0.4 ? show / 0.4 : 0,
        (show - 0.4) / 0.6 + (show < 0.4 ? 9 : 0),
        size,
      );
      dx += f.facing * p.reach;
      up += p.up + (show < 0.4 ? show * 24 : 10 * Math.max(0, 1 - show));
      turn += p.lean * 1.2;
    }
    // Everyone jumps for joy when the others go bust, and shuffles about otherwise.
    if (f.side === this.me && t < this.cheerUntil && !down)
      up += Math.abs(Math.sin(t * 9 + f.id)) * 15;
    else if (f.doing === "idle" && !down && !this.still) {
      const beat = (t * 0.45 + f.id * 0.37) % 1;
      if (beat < 0.12) up += Math.sin((beat / 0.12) * Math.PI) * 7;
      turn += Math.sin(t * 1.7 + f.id * 2) * 0.035;
    }
    // Rocked back by a hit.
    const rocked = (t - l.hitAt) / 0.2;
    if (rocked < 1 && strike >= 1 && !g.isBig(f)) turn -= Math.sin(rocked * Math.PI) * 0.16;
    const arrive = (t - l.arrivedAt) / 0.35;
    if (arrive < 1) {
      up += Math.sin(arrive * Math.PI) * 16;
      wide *= 0.6 + arrive * 0.4;
      tall *= 0.6 + arrive * 0.4;
    }
    const drawn = !art.ART[f.character];
    if (drawn && walking) {
      // One still picture each: they waddle.
      turn = Math.sin(t * 11 + f.id) * 0.07;
      up += Math.abs(Math.sin(t * 11 + f.id)) * 3;
    }
    // Everyone breathes, and leans into a walk.
    if (!walking && !down) tall *= 1 + Math.sin(t * 3 + f.id) * 0.018;
    if (!drawn && walking) {
      turn += 0.045 + Math.sin(t * 8 + f.id) * 0.025;
      up += Math.abs(Math.sin(t * 8 + f.id)) * 2.4;
      if (g.isBig(f) && Math.random() < 0.06)
        this.bit("puff", l.x - f.facing * 24, l.y, { size: 6, life: 0.45, color: "#cdb98c" });
    }
    if (f.changed && Math.random() < 0.25)
      this.bit("mark", l.x + (Math.random() - 0.5) * 34, l.y - 18, {
        mark: "stars",
        color: "#ffd98a",
        size: 6,
        life: 0.7,
      });
    if (has("stun") && f.character !== "possum") turn += Math.sin(t * 9) * 0.09;
    if (f.character === "possum" && has("hidden")) turn = -Math.PI / 2;
    if (f.character === "tortoise" && has("stun")) turn = Math.PI + Math.sin(t * 9) * 0.12;
    if (f.character === "payton" && has("stun")) turn = -1.45;
    if (f.charge) {
      // Rolling, barrelling or driving, with dust behind.
      if (f.character === "justin") turn = t * 24;
      else turn = f.character === "bus" ? Math.sin(t * 30) * 0.03 : 0.2 + Math.sin(t * 22) * 0.1;
      this.bit("puff", l.x - f.charge.dx * 20, l.y - f.charge.dy * 20, {
        size: 10,
        life: 0.5,
        color: "#d8c49a",
      });
    }
    if (has("sleep") && !art.ART[f.character]?.sleep) {
      tall *= 0.72 + Math.sin(t * 2) * 0.03;
      wide *= 1.1;
    }
    if (has("fear") && !this.still) dx += Math.sin(t * 50) * 1.2;

    c.translate(l.x + dx, l.y + dy - up);
    // Rolling over goes round the middle; leaning goes from the feet.
    const middle = Math.abs(turn) > 1.6 ? size * 0.45 : 0;
    c.scale(f.facing * wide, tall);
    c.translate(0, -middle);
    c.rotate(turn);
    c.translate(0, middle);
    if (has("hidden") && f.character === "raccoon") c.globalAlpha = 0.35;
    if (f.changed) this.wings(c, size, t + f.id, true);
    if (t - l.hitAt < 0.09) c.filter = "brightness(1.8)";
    this.picture(c, f, l, size);
    if (f.changed) this.wings(c, size, t + f.id, false);
    c.restore();

    this.trimmings(c, f, l, size + up);
  }

  private picture(c: CanvasRenderingContext2D, f: g.Fighter, l: Look, size: number) {
    const a = art.ART[f.character];
    const t = this.clock;
    if (!a) {
      const img = this.tinted(f.character, f.side);
      if (img) c.drawImage(img, -size / 2, -size * 0.94, size, size);
      const head = art.headOf(f.character);
      if (!head) return;
      c.save();
      c.translate((head.x - 0.5) * size, (head.y - 0.94) * size);
      // Letters read the right way round whichever way they face.
      c.scale(f.facing, 1);
      const name = this.names[f.character];
      c.fillStyle = "#ffc65c";
      c.font = `700 ${head.r * size * (name ? 1.3 : 2)}px ${FONT}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(name ? art.initials(name) : "?", 0, 0);
      c.restore();
      return;
    }
    const w = this.world;
    const asleep = g.has(w, f, "sleep") || g.has(w, f, "wall");
    const powering = a.power && t - l.powerAt < (a.power.frames * a.power.ms) / 1000 + 0.5;
    const busy = f.doing === "busy" && !g.has(w, f, "stun");
    let clip = a.walk;
    let since = t;
    const strike = (t - l.lungeAt) / STRIKE;
    const until = f.nextAttackAt - w.t;
    if (a.attack && f.doing === "fight" && (strike < 1 || until < WIND)) {
      // The clip's middle lands on the hit.
      const half = (a.attack.frames * a.attack.ms) / 2000;
      clip = { ...a.attack, loop: false };
      since = strike < 1 ? half + strike * half : half * Math.max(0, 1 - until / WIND);
    } else if (a.strike && !powering && strike < 0.6) {
      clip = { ...a.strike.clip, loop: false, ms: 1000 };
      since = a.strike.frame;
    } else if (powering && a.power) {
      clip = a.power;
      since = t - l.powerAt;
    } else if (asleep && a.sleep) clip = a.sleep;
    else if (busy && a.busy) {
      if (l.busySince < 0) l.busySince = t;
      clip = a.busy;
      since = t - l.busySince;
    }
    if (clip !== a.busy) l.busySince = -1;
    const n = Math.floor((since * 1000) / clip.ms + 1e-6);
    const moving = clip !== a.walk || f.doing === "walk" || f.changed;
    const frame = !moving ? 0 : clip.loop ? n % clip.frames : Math.min(n, clip.frames - 1);
    const s = size * (clip.scale ?? 1);
    const img = this.tinted(clip.file, f.side);
    if (img)
      c.drawImage(img, frame * art.CELL, 0, art.CELL, art.CELL, -s / 2, -s * clip.ground, s, s);
  }

  /** Sol, ascended: a wing on this side of him, and one behind. */
  private wings(c: CanvasRenderingContext2D, size: number, t: number, behind: boolean) {
    const img = art.picture("wing");
    if (!img.naturalWidth) return;
    const beat = Math.sin(t * 10);
    const s = size * 1.15;
    c.save();
    c.translate(-size * (behind ? 0.04 : 0.1), -size * 0.36);
    // Swept back over him, opening and closing.
    c.rotate((behind ? 0.12 : -0.12) + beat * 0.16);
    c.scale(-(0.66 + beat * 0.28), 1);
    if (behind) c.filter = "brightness(.7)";
    c.drawImage(img, -s * 0.316, -s * 0.845, s, s);
    c.restore();
  }

  /** What floats over them: health, sleep, stars, gold on their back. */
  private trimmings(c: CanvasRenderingContext2D, f: g.Fighter, l: Look, tall: number) {
    const w = this.world;
    const t = this.clock;
    const has = (s: g.Status) => g.has(w, f, s);
    const { x } = l;
    const y = l.y - tall * 0.92;
    l.shownHp += (f.hp - l.shownHp) * 0.2;
    if (f.hp < f.maxHp - 1 && !has("hidden")) {
      const wide = g.isBig(f) ? 44 : 26;
      c.fillStyle = "rgba(12,12,16,.75)";
      c.fillRect(x - wide / 2 - 1, y - 7, wide + 2, 6);
      c.fillStyle = f.side === this.me ? "#6fdc6a" : this.color(f.side);
      c.fillRect(x - wide / 2, y - 6, wide * Math.max(0, l.shownHp / f.maxHp), 4);
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    const cheese = f.character === "sam" && has("sleep");
    if ((has("sleep") && !cheese) || (has("wall") && f.character === "sol")) {
      if (f.character === "sol") snore();
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.5 + i / 3) % 1;
        c.fillStyle = `rgba(255,255,255,${1 - u})`;
        c.font = `700 ${9 + u * 9}px ${FONT}`;
        c.fillText("Z", x + 12 + u * 14 + Math.sin(u * 6) * 3, y + 4 - u * 26);
      }
    } else if (has("stun") && f.character !== "possum") {
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + (i * Math.PI * 2) / 3;
        c.fillStyle = "#ffe25e";
        c.font = `700 12px ${FONT}`;
        c.fillText("★", x + Math.cos(a) * 15, y + 3 + Math.sin(a) * 5);
      }
    } else if (has("fear")) {
      c.fillStyle = "#fff";
      c.font = `700 18px ${FONT}`;
      c.fillText("!!", x, y - 10);
    }
    if (f.character === "sol" && has("wall")) {
      // Rest, for whoever's beside him.
      const u = (t * 0.6 + f.id * 0.3) % 1;
      c.strokeStyle = `rgba(157,245,139,${0.7 * (1 - u)})`;
      c.lineWidth = 2.5;
      c.beginPath();
      c.ellipse(x, l.y, 75 * u, 50 * u, 0, 0, 7);
      c.stroke();
    }
    if (has("rage") || has("berserk")) {
      c.strokeStyle = `rgba(255,90,50,${0.55 + Math.sin(t * 12) * 0.3})`;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(x, l.y, 22, 10, 0, 0, 7);
      c.stroke();
    }
    if (has("poison")) {
      for (let i = 0; i < 2; i++) {
        const u = (t * 0.9 + i / 2) % 1;
        c.fillStyle = `rgba(165,216,74,${0.8 * (1 - u)})`;
        c.beginPath();
        c.arc(x - 8 + i * 15, l.y - 14 - u * 30, 3 + u * 3, 0, 7);
        c.fill();
      }
    }
    if (f.carrying) {
      const img = art.picture("gold");
      if (img.naturalWidth) c.drawImage(img, x - 13, y - 12, 26, 18);
    }
  }

  private bubble(c: CanvasRenderingContext2D, f: g.Fighter) {
    const l = this.look(f);
    if (this.clock > l.wordsUntil) return;
    c.font = `600 13px ${FONT}`;
    const wide = c.measureText(l.words).width + 14;
    // Kept on screen, whichever part of the field is showing.
    const from = -this.left / this.scale;
    const to = from + this.canvas.clientWidth / this.scale;
    if (l.x < from - 30 || l.x > to + 30) return;
    const x = Math.min(to - 2 - wide / 2, Math.max(from + 2 + wide / 2, l.x));
    const y = Math.max(6, l.y - art.sizeOf(f.character) * 0.98 - 20);
    c.globalAlpha = Math.min(1, (l.wordsUntil - this.clock) * 4);
    c.fillStyle = "#fffdf4";
    c.strokeStyle = "rgba(43,29,18,.85)";
    c.lineWidth = 1.5;
    c.beginPath();
    c.roundRect(x - wide / 2, y - 10, wide, 20, 9);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(l.x - 4, y + 9.5);
    c.lineTo(l.x, y + 16);
    c.lineTo(l.x + 4, y + 9.5);
    c.fill();
    c.fillStyle = "#2b1d12";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(l.words, x, y + 0.5);
    c.globalAlpha = 1;
  }

  private drawBits(c: CanvasRenderingContext2D) {
    this.bits = this.bits.filter((b) => this.clock - b.at < b.life);
    for (const b of this.bits) {
      const u = (this.clock - b.at) / b.life;
      if (u < 0) continue;
      c.globalAlpha = 1 - u * u;
      switch (b.kind) {
        case "text":
        case "coin": {
          const y = b.y - u * 30;
          c.font = `700 ${b.kind === "coin" ? 14 : b.size}px ${FONT}`;
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.lineWidth = 3.5;
          c.strokeStyle = "rgba(30,20,10,.85)";
          c.strokeText(b.text, b.x, y);
          c.fillStyle = b.kind === "coin" ? "#ffd84a" : b.color;
          c.fillText(b.text, b.x, y);
          break;
        }
        case "puff":
          c.fillStyle = b.color;
          c.beginPath();
          c.arc(
            b.x + (b.tx - b.x) * u,
            b.y + (b.ty - b.y) * u - u * 8,
            b.size * (0.5 + u * 0.7),
            0,
            7,
          );
          c.fill();
          break;
        case "ring":
          c.strokeStyle = b.color;
          c.lineWidth = 5 * (1 - u) + 1;
          c.beginPath();
          c.ellipse(b.x, b.y, b.size * u, b.size * u * 0.7, 0, 0, 7);
          c.stroke();
          c.globalAlpha *= 0.22;
          c.fillStyle = b.color;
          c.fill();
          break;
        case "shot": {
          const x = b.x + (b.tx - b.x) * u;
          const y = b.y + (b.ty - b.y) * u - Math.sin(u * Math.PI) * 14;
          c.globalAlpha = 1;
          c.fillStyle = b.color;
          c.beginPath();
          c.arc(x, y, b.size, 0, 7);
          c.fill();
          break;
        }
        case "fallen": {
          const f = b.fallen;
          if (!f) break;
          const size = art.sizeOf(f.character);
          c.save();
          c.translate(b.x + (b.tx - b.x) * u, b.y - Math.sin(u * Math.PI * 0.8) * 70 - size * 0.4);
          c.rotate((b.tx > b.x ? 1 : -1) * u * 7);
          c.scale(f.facing * (1 - u * 0.4), 1 - u * 0.4);
          c.translate(0, size * 0.4);
          this.picture(c, f, this.look(f), size);
          c.restore();
          this.looks.delete(f.id);
          break;
        }
        case "lob": {
          // Where it'll land, closing in as it falls.
          c.globalAlpha = 0.35 + u * 0.4;
          c.strokeStyle = "#ff4d3a";
          c.fillStyle = "rgba(255,77,58,.25)";
          c.lineWidth = 2.5;
          c.beginPath();
          c.ellipse(b.tx, b.ty, b.size, b.size * 0.7, 0, 0, 7);
          c.fill();
          c.stroke();
          c.beginPath();
          c.ellipse(b.tx, b.ty, b.size * (1 - u), b.size * 0.7 * (1 - u), 0, 0, 7);
          c.stroke();
          c.globalAlpha = 1;
          c.save();
          c.translate(b.x + (b.tx - b.x) * u, b.y + (b.ty - b.y) * u - Math.sin(u * Math.PI) * 120);
          c.rotate(u * 12);
          if (b.character === "rats") {
            c.fillStyle = "#f6bd2b";
            c.strokeStyle = "#8a5a10";
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(-15, 9);
            c.lineTo(15, 9);
            c.lineTo(9, -10);
            c.closePath();
            c.fill();
            c.stroke();
            c.fillStyle = "#c98a14";
            for (const [x, y, r] of [
              [-3, 4, 3],
              [6, 0, 2.4],
              [5, 6, 1.8],
            ] as const) {
              c.beginPath();
              c.arc(x, y, r, 0, 7);
              c.fill();
            }
          } else if (b.character === "wild") {
            // The Wild throws acorns.
            c.fillStyle = "#a8713a";
            c.strokeStyle = "#4b2f14";
            c.lineWidth = 2;
            c.beginPath();
            c.ellipse(0, 4, 9, 12, 0, 0, 7);
            c.fill();
            c.stroke();
            c.fillStyle = "#6b4520";
            c.beginPath();
            c.ellipse(0, -5, 12, 6, 0, 0, 7);
            c.fill();
            c.stroke();
          } else {
            // The Keep throws rocks.
            c.fillStyle = "#8f949c";
            c.strokeStyle = "#4a4d55";
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(-13, 3);
            c.lineTo(-7, -11);
            c.lineTo(6, -12);
            c.lineTo(14, -1);
            c.lineTo(8, 11);
            c.lineTo(-6, 12);
            c.closePath();
            c.fill();
            c.stroke();
          }
          c.restore();
          break;
        }
        case "penny":
          c.globalAlpha = 1;
          this.coin(
            c,
            b.x + (b.tx - b.x) * u,
            b.y + (b.ty - b.y) * u - Math.sin(u * Math.PI) * 34,
            5,
          );
          break;
        case "blast":
          c.fillStyle =
            b.character === "fire" ? "#ff5a24" : b.character === "rats" ? "#ffc93f" : "#c9ccd2";
          c.globalAlpha *= 0.55;
          c.beginPath();
          c.ellipse(b.x, b.y, b.size * (0.4 + u * 0.7), b.size * (0.3 + u * 0.5), 0, 0, 7);
          c.fill();
          break;
        case "mark":
          this.mark(c, b, u);
          break;
        case "wave": {
          // The roar itself, rolling out in front.
          const r = 14 + u * b.size;
          c.strokeStyle = b.color;
          c.lineWidth = 6 * (1 - u) + 1.5;
          c.beginPath();
          const middle = b.tx > 0 ? 0 : Math.PI;
          c.arc(b.x, b.y, r, middle - 0.75, middle + 0.75);
          c.stroke();
          break;
        }
        case "feather": {
          c.save();
          c.translate(b.x + (b.tx - b.x) * u, b.y + (b.ty - b.y) * u);
          c.rotate(Math.atan2(b.ty - b.y, b.tx - b.x));
          for (const [r, color] of [
            [9, "#1f7a4d"],
            [6, "#2fb6c9"],
            [3, "#1b2a80"],
          ] as const) {
            c.fillStyle = color;
            c.beginPath();
            c.ellipse(0, 0, r, r * 0.6, 0, 0, 7);
            c.fill();
          }
          c.restore();
          break;
        }
        case "taco": {
          const y = b.y - (1 - Math.min(1, u * 2)) * 130;
          c.save();
          c.translate(b.x, y);
          c.rotate(Math.sin(b.x + u * 5) * 0.5);
          c.fillStyle = "#5fae3b";
          c.beginPath();
          c.arc(0, -1.5, 9, Math.PI, 0);
          c.fill();
          c.fillStyle = "#c63b2b";
          c.beginPath();
          c.arc(2, -1, 7.5, Math.PI, 0);
          c.fill();
          c.fillStyle = "#f2b63c";
          c.beginPath();
          c.arc(0, 1.5, 9.5, Math.PI, 0);
          c.fill();
          c.restore();
          break;
        }
      }
    }
    c.globalAlpha = 1;
  }

  /** The box being drawn, or the order being pulled out to where it'll go. */
  private drawDrag(c: CanvasRenderingContext2D) {
    const d = this.drag;
    if (!d?.moved || this.placing) return;
    c.save();
    c.lineCap = "round";
    if (d.kind === "box") {
      c.fillStyle = "rgba(255,255,255,.14)";
      c.strokeStyle = "#fff";
      c.lineWidth = 2;
      c.setLineDash([7, 5]);
      c.beginPath();
      c.rect(d.from.x, d.from.y, d.to.x - d.from.x, d.to.y - d.from.y);
      c.fill();
      c.stroke();
    } else {
      const { order, word } = this.meant(d.to);
      const color = order.kind === "hold" ? "#fff" : "#ff5a44";
      c.strokeStyle = color;
      c.fillStyle = color;
      c.globalAlpha = 0.45;
      c.lineWidth = 2;
      for (const f of this.pickedNow()) {
        c.beginPath();
        c.moveTo(f.x, f.y);
        c.lineTo(d.to.x, d.to.y);
        c.stroke();
      }
      c.globalAlpha = 1;
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(d.to.x, d.to.y, 17, 12, 0, 0, 7);
      c.stroke();
      c.font = `700 17px ${FONT}`;
      c.textAlign = "center";
      c.lineWidth = 4;
      c.strokeStyle = "rgba(30,20,10,.85)";
      // Above the finger, where it can be read.
      c.strokeText(word, d.to.x, d.to.y - 34);
      c.fillText(word, d.to.x, d.to.y - 34);
    }
    c.restore();
  }

  /** What a hit leaves in the air for a moment. */
  private mark(c: CanvasRenderingContext2D, b: Bit, u: number) {
    const way = b.tx >= b.x ? 1 : -1;
    c.save();
    c.translate(b.x, b.y);
    c.scale(way, 1);
    c.strokeStyle = b.color;
    c.fillStyle = b.color;
    c.lineCap = "round";
    const r = b.size;
    if (b.mark === "claws") {
      // Three rakes, drawn top to bottom as the paw comes down.
      const to = Math.min(1, u * 2.6);
      for (const i of [-1, 0, 1]) {
        c.lineWidth = Math.max(0.8, (r / 7) * (1 - u));
        c.beginPath();
        c.moveTo(i * r * 0.36 + r * 0.3, -r * 0.8);
        c.quadraticCurveTo(
          i * r * 0.36 + r * 0.35,
          -r * 0.8 + r * 0.8 * to,
          i * r * 0.36 + r * 0.3 - r * 0.6 * to,
          -r * 0.8 + r * 1.6 * to,
        );
        c.stroke();
      }
    } else if (b.mark === "arc") {
      c.lineWidth = Math.max(1, (r / 3) * (1 - u));
      c.beginPath();
      c.arc(-r * 0.4, 0, r * 1.1, -1.3 + u, -1.3 + u + 1.7 * Math.min(1, u * 3));
      c.stroke();
    } else {
      const n = b.mark === "stars" ? 5 : 7;
      c.lineWidth = 2.2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.4;
        const from = r * (0.25 + u * 0.6);
        const x = Math.cos(a) * from;
        const y = Math.sin(a) * from;
        c.beginPath();
        if (b.mark === "stars") {
          const s = r * 0.2 * (1 - u) + 0.6;
          c.moveTo(x, y - s * 2);
          c.quadraticCurveTo(x, y, x + s * 2, y);
          c.quadraticCurveTo(x, y, x, y + s * 2);
          c.quadraticCurveTo(x, y, x - s * 2, y);
          c.quadraticCurveTo(x, y, x, y - s * 2);
          c.fill();
        } else {
          c.moveTo(x, y);
          c.lineTo(x * 1.6, y * 1.6);
          c.stroke();
        }
      }
    }
    c.restore();
  }

  private drawBanner(c: CanvasRenderingContext2D) {
    const u = this.clock - this.banner.at;
    const life = this.banner.small ? 3.2 : 1.6;
    if (u > life && this.world.winner === null) return;
    const pop = Math.min(1, u / 0.18);
    c.save();
    c.globalAlpha = this.world.winner !== null ? 1 : Math.min(1, (life - u) * 3);
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const wide = Math.min(560, w);
    c.translate(w / 2, h * 0.34);
    c.scale((0.7 + pop * 0.3) * (wide / 400), (0.7 + pop * 0.3) * (wide / 400));
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineJoin = "round";
    let size = 40;
    c.font = `${size}px Shrikhand, serif`;
    size = Math.min(size, (size * 370) / c.measureText(this.banner.text).width);
    c.font = `${size}px Shrikhand, serif`;
    c.lineWidth = 9;
    c.strokeStyle = "#2b1d12";
    c.strokeText(this.banner.text, 0, 0);
    c.fillStyle = "#ffd766";
    c.fillText(this.banner.text, 0, 0);
    if (this.banner.small) {
      c.font = `700 16px ${FONT}`;
      const fit = Math.min(1, 384 / c.measureText(this.banner.small).width);
      c.font = `700 ${16 * fit}px ${FONT}`;
      c.lineWidth = 5;
      c.strokeText(this.banner.small, 0, 32);
      c.fillStyle = "#fff";
      c.fillText(this.banner.small, 0, 32);
    }
    c.restore();
  }
}
