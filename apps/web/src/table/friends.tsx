/**
 * The friends you can send to a seat: characters from A Song of Rat and Man, with the art they have
 * there, plus the table's own acts (public/friends). Each visits a seat, does their bit
 * and goes. One at a time, and they take no taps. Rat Jack also opens ¡Destino!.
 */
import type { Friend } from "@home-game/dealer";
import { ART, type Clip, path } from "../arcade/rat-and-man/art";
import { play } from "./sound";
import { reducedMotion } from "./tune";

interface Strip {
  src: string;
  frames: number;
  /** Milliseconds a frame. */
  ms: number;
  /** How far down the picture the ground is. */
  ground: number;
}

const strip = (clip: Clip | undefined): Strip => {
  if (!clip) throw new Error("A friend's art is missing.");
  return { ...clip, src: path(clip.file) };
};
const JACK_RIDES = strip(ART.jack?.walk);
const JACK_SITS = strip(ART.jack?.busy);
const SOL_CRAWLS = strip(ART.sol?.walk);
const SOL_SLEEPS = strip(ART.sol?.sleep);
const SAM_MARCHES = strip(ART.sam?.walk);
const SAM_EATS = strip(ART.sam?.sleep);
const CONNOR_STRUTS = strip(ART.connor?.walk);
const CONNOR_FANS = strip(ART.connor?.power);
const HUNTER_WALKS = strip(ART.hunter?.walk);
const HUNTER_ROARS = strip(ART.hunter?.power);
const HUNTER_POUNCES: Strip = {
  src: "/friends/hunter-pounce.webp",
  frames: 6,
  ms: 150,
  ground: 0.96,
};
const DUMPLING_STEAMS: Strip = {
  src: "/friends/dumpling-steam.webp",
  frames: 12,
  ms: 180,
  ground: 0.98,
};
const DUMPLING_SKIPS: Strip = {
  src: "/friends/dumpling-skip.webp",
  frames: 12,
  ms: 130,
  ground: 0.96,
};
const ANGST_SLOUCHES: Strip = {
  src: "/friends/angst-walk.webp",
  frames: 4,
  ms: 135,
  ground: 0.97,
};
/** Milliseconds per pose. Hold the scowl with both eyes clear before he brushes his hair back. */
const ANGST_TIMING = [140, 120, 140, 80, 100, 720, 110, 120, 150, 130];
const ANGST_SCOWL = 5;
const ANGST_FLIPS: Strip = {
  src: "/friends/angst-flip.webp",
  frames: ANGST_TIMING.length,
  ms: 0,
  ground: 0.97,
};
/** His head alone: all of him is too small to know on a button. */
const ANGST_FACE: Strip = { src: "/friends/angst-face.webp", frames: 1, ms: 0, ground: 1 };
const SANDWORM: Strip = { src: "/friends/sandworm.webp", frames: 6, ms: 0, ground: 0.95 };
const CHILLY: Strip = { src: "/friends/chilly.webp", frames: 6, ms: 0, ground: 0.97 };
const CHILLY_FACE: Strip = { src: "/friends/chilly-face.webp", frames: 1, ms: 0, ground: 1 };
const FROZEN = 4;
const VACUUM: Strip = { src: "/friends/vacuum.webp", frames: 4, ms: 0, ground: 0.98 };
const SLOTH: Strip = { src: "/friends/sloth.webp", frames: 6, ms: 0, ground: 1 };
const WING = path("wing");

/** Where a strip's picture sits to show one frame. */
const at = (s: Strip, frame: number) => `${(frame / Math.max(1, s.frames - 1)) * 100}% 0`;

/** The frame each one holds on the buttons. */
const FACE: Record<Friend, [Strip, number]> = {
  jack: [JACK_SITS, 0],
  sol: [SOL_CRAWLS, 0],
  dumpling: [DUMPLING_STEAMS, 7],
  sam: [SAM_EATS, 0],
  connor: [CONNOR_FANS, 3],
  hunter: [HUNTER_ROARS, 2],
  angst: [ANGST_FACE, 0],
  sandworm: [SANDWORM, 3],
  chilly: [CHILLY_FACE, 0],
  vacuum: [VACUUM, 2],
  sloth: [SLOTH, 3],
};

/** One of them standing still, for the buttons. */
export const FriendFace = ({ friend }: { friend: Friend }) => {
  const [s, frame] = FACE[friend];
  return (
    <span
      className="friend-face"
      aria-hidden="true"
      style={{
        backgroundImage: `url(${s.src})`,
        backgroundSize: `${s.frames * 100}% 100%`,
        backgroundPosition: at(s, frame),
      }}
    />
  );
};

/**
 * ¡Destino!'s opening: Rat Jack rolls the cart in over the title as the offer goes up, then sits and
 * shakes the maracas while everyone decides. All in CSS (table-2g.css), so with reduced motion he's
 * simply there.
 */
export const FiestaJack = () => (
  <div className="fiesta-jack" aria-hidden="true">
    <div className="jack riding">
      <i style={{ backgroundImage: `url(${JACK_RIDES.src})` }} />
    </div>
    <div className="jack sitting">
      <i style={{ backgroundImage: `url(${JACK_SITS.src})` }} />
      <b className="left">🪇</b>
      <b className="right">🪇</b>
    </div>
  </div>
);

const loaded = (src: string) => {
  const image = new Image();
  image.src = src;
  return image.decode().catch(() => {});
};
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** One friend's visit: their picture, and the moves the acts below are made of. */
class Visit {
  readonly el = document.createElement("div");
  readonly body = document.createElement("i");
  private frames: Animation | null = null;

  constructor(
    readonly size: number,
    readonly x: number,
    readonly y: number,
    /** Reduced motion: they're simply there, in their best pose. */
    readonly still: boolean,
    /** You called them over to your own seat. */
    readonly own: boolean,
    /** The seat they're visiting. */
    readonly seat: HTMLElement,
  ) {
    this.el.className = "friend";
    this.el.style.width = this.el.style.height = `${size}px`;
    this.el.style.transform = this.spot();
    this.el.append(this.body);
  }

  /** Their place by the seat, or that far away from it. */
  spot(dx = 0, dy = 0) {
    return `translate(${this.x + dx}px,${this.y + dy}px)`;
  }

  /** Holds one frame. */
  hold(s: Strip, frame: number) {
    this.frames?.cancel();
    this.frames = null;
    const style = this.body.style;
    style.backgroundImage = `url(${s.src})`;
    style.backgroundSize = `${s.frames * 100}% 100%`;
    style.backgroundPosition = at(s, frame);
    style.top = `${(1 - s.ground) * 100}%`;
  }

  /** Plays a strip round and round. */
  loop(s: Strip) {
    this.hold(s, 0);
    if (this.still) return;
    this.frames = this.body.animate(
      [{ backgroundPosition: at(s, 0) }, { backgroundPosition: at(s, s.frames - 1) }],
      {
        duration: s.frames * s.ms,
        iterations: Number.POSITIVE_INFINITY,
        easing: `steps(${s.frames}, jump-none)`,
      },
    );
  }

  /** Something drawn with them, in front of them or behind. */
  prop(className: string, behind = false) {
    const el = document.createElement("div");
    el.className = className;
    if (behind) this.el.prepend(el);
    else this.el.append(el);
    return el;
  }

  /** Moves something, and leaves it where it ends up. */
  async move(el: HTMLElement, frames: Keyframe[], duration: number, easing = "ease-out") {
    if (!el.isConnected) return;
    await el.animate(frames, { duration, easing, fill: "forwards" }).finished.catch(() => {});
  }

  /** In from the left edge to the seat. */
  async enter(s: Strip) {
    this.loop(s);
    if (this.still) return;
    await this.move(
      this.el,
      [{ transform: `translate(${-this.size}px,${this.y}px)` }, { transform: this.spot() }],
      Math.max(900, Math.min(2200, (this.x + this.size) * 4)),
    );
  }

  fade = (ms = 300) => this.move(this.el, [{ opacity: 1 }, { opacity: 0 }], ms);

  /** Sol's wings, one each side of him, beating. */
  wings() {
    for (const side of ["far", "near"]) {
      const wing = this.prop(`wing ${side}`, side === "far");
      wing.style.backgroundImage = `url(${WING})`;
      const lean = side === "far" ? 7 : -7;
      const open = `rotate(${lean + 9}deg) scaleX(-.94)`;
      wing.style.transform = open;
      if (!this.still)
        wing.animate([{ transform: `rotate(${lean - 9}deg) scaleX(-.38)` }, { transform: open }], {
          duration: 260,
          iterations: Number.POSITIVE_INFINITY,
          direction: "alternate",
          easing: "ease-in-out",
        });
    }
  }
}

interface Act {
  /** Pictures to have ready before they come in. */
  needs: (own: boolean) => string[];
  /** How big, beside the others. */
  scale?: number;
  /** How far over their head they reach (wings, a sign), as a share of their size. */
  over?: number;
  run: (v: Visit) => Promise<void>;
  /** With reduced motion: how they stand while they're there. */
  pose: (v: Visit) => void;
}

const ACTS: Record<Friend, Act> = {
  /** Pushes his taco cart in, sits down with a taco between two shaking maracas. */
  jack: {
    needs: () => [JACK_RIDES.src, JACK_SITS.src],
    run: async (v) => {
      await v.enter(JACK_RIDES);
      v.loop(JACK_SITS);
      for (const side of ["left", "right"]) v.prop(`maraca ${side}`).textContent = "🪇";
      await wait(2700);
      await v.fade();
    },
    pose: (v) => {
      v.hold(JACK_SITS, 0);
      for (const side of ["left", "right"]) v.prop(`maraca ${side}`).textContent = "🪇";
    },
  },

  /** Crawls in, nods off, crumbles to ash, and rises out of it with wings. */
  sol: {
    needs: () => [SOL_CRAWLS.src, SOL_SLEEPS.src, WING],
    over: 0.35,
    run: async (v) => {
      await v.enter(SOL_CRAWLS);
      v.loop(SOL_SLEEPS);
      await wait(1300);
      const ash = v.prop("ash");
      play("crumble");
      void v.move(ash, [{ opacity: 0, transform: "scale(.6,0)" }, { opacity: 1 }], 600);
      await v.move(
        v.body,
        [
          { filter: "grayscale(0) brightness(1)", opacity: 1, transform: "none" },
          { filter: "grayscale(1) brightness(.4)", opacity: 1, offset: 0.45 },
          { filter: "grayscale(1) brightness(.2)", opacity: 0, transform: "scale(1.05,.1)" },
        ],
        800,
        "ease-in",
      );
      ash.classList.add("lit");
      await wait(500);
      v.wings();
      v.hold(SOL_CRAWLS, 0);
      v.el.classList.add("risen");
      play("rise");
      // The wings and he come up together; the ash stays down.
      const parts = [...v.el.querySelectorAll<HTMLElement>(".wing"), v.body];
      for (const el of parts)
        void v.move(
          el,
          el === v.body
            ? [
                { opacity: 0, transform: "translateY(25%)", filter: "brightness(3)" },
                { opacity: 1, transform: "none", filter: "brightness(1)" },
              ]
            : [{ opacity: 0 }, { opacity: 1 }],
          700,
        );
      await wait(700);
      void v.move(ash, [{ opacity: 1 }, { opacity: 0 }], 500);
      await wait(1000);
      await v.move(
        v.el,
        [
          { transform: v.spot() },
          { transform: v.spot(v.size * 0.4, 12), offset: 0.25 },
          { transform: `translate(${innerWidth + v.size}px,${-v.size}px)` },
        ],
        1500,
        "ease-in",
      );
    },
    pose: (v) => {
      v.hold(SOL_CRAWLS, 0);
      v.wings();
    },
  },

  /** Thrown: steams in his basket until he blows. Your own seat: skips in laughing. */
  dumpling: {
    needs: (own) => [own ? DUMPLING_SKIPS.src : DUMPLING_STEAMS.src],
    run: async (v) => {
      if (v.own) {
        await v.enter(DUMPLING_SKIPS);
        await wait(DUMPLING_SKIPS.frames * DUMPLING_SKIPS.ms * 1.5);
        await v.fade();
        return;
      }
      v.hold(DUMPLING_STEAMS, 0);
      await v.move(
        v.el,
        [
          { transform: v.spot(0, -90), opacity: 0 },
          { transform: v.spot(), opacity: 1, offset: 0.6 },
          { transform: v.spot(0, -12), offset: 0.8 },
          { transform: v.spot() },
        ],
        420,
        "ease-in",
      );
      v.loop(DUMPLING_STEAMS);
      // The steam blasts out on the eighth and ninth frames, each time round.
      const blast = DUMPLING_STEAMS.ms * 7;
      const round = DUMPLING_STEAMS.ms * DUMPLING_STEAMS.frames;
      for (let i = 0; i < 2; i++) {
        await wait(blast);
        if (!v.el.isConnected) return;
        play("steam");
        v.body.animate(
          [-2, 2, -2, 2, 0].map((x) => ({ translate: `${x}px 0` })),
          { duration: 90, iterations: 4 },
        );
        await wait(round - blast);
      }
      await v.fade();
    },
    pose: (v) => (v.own ? v.hold(DUMPLING_SKIPS, 3) : v.hold(DUMPLING_STEAMS, 7)),
  },

  /** The Rat King marches in with his scepter and eats his cheese at them. */
  sam: {
    needs: () => [SAM_MARCHES.src, SAM_EATS.src],
    run: async (v) => {
      play("royal");
      await v.enter(SAM_MARCHES);
      v.loop(SAM_EATS);
      // He bites on the third frame.
      for (let i = 0; i < 2; i++) {
        await wait(SAM_EATS.ms * 2);
        if (!v.el.isConnected) return;
        play("munch");
        await wait(SAM_EATS.ms * 2);
      }
      await v.fade();
    },
    pose: (v) => v.hold(SAM_EATS, 0),
  },

  /** A closet (it says so) turns up by the seat, he struts out of it, and up goes the tail. */
  connor: {
    needs: () => [CONNOR_STRUTS.src, CONNOR_FANS.src],
    over: 0.3,
    run: async (v) => {
      const closet = v.prop("closet", true);
      const sign = document.createElement("div");
      sign.className = "sign";
      sign.textContent = "Closet";
      closet.append(sign);
      const doors = v.prop("closet doors");
      const door = (side: string) => {
        const el = document.createElement("div");
        el.className = side;
        doors.append(el);
        return el;
      };
      const left = door("left");
      const right = door("right");
      v.hold(CONNOR_STRUTS, 0);
      v.body.style.transformOrigin = "50% 96%";
      v.body.style.transform = "scale(.72)";
      await v.move(
        v.el,
        [
          { transform: `${v.spot()} scale(.3)`, opacity: 0 },
          { transform: `${v.spot()} scale(1.06)`, opacity: 1, offset: 0.7 },
          { transform: v.spot() },
        ],
        360,
      );
      await wait(450);
      play("creak");
      void v.move(left, [{ transform: "none" }, { transform: "rotateY(-115deg)" }], 650);
      await v.move(right, [{ transform: "none" }, { transform: "rotateY(115deg)" }], 650);
      // Out he comes: the doors are behind him now.
      closet.after(doors);
      v.loop(CONNOR_STRUTS);
      await v.move(
        v.body,
        [{ transform: "scale(.72)" }, { transform: "scale(1)" }],
        CONNOR_STRUTS.frames * CONNOR_STRUTS.ms,
        "linear",
      );
      play("tada");
      for (let i = 0; i < CONNOR_FANS.frames; i++) {
        v.hold(CONNOR_FANS, i);
        await wait(CONNOR_FANS.ms);
      }
      await wait(1600);
      await v.fade();
    },
    pose: (v) => v.hold(CONNOR_FANS, 3),
  },

  /** The lion stalks, springs onto the avatar and roars. */
  hunter: {
    needs: () => [HUNTER_WALKS.src, HUNTER_POUNCES.src, HUNTER_ROARS.src],
    scale: 1.25,
    run: async (v) => {
      // Approach from the side with room to crouch, even for a seat against the rail.
      const fromLeft = v.x + v.size / 2 >= innerWidth / 2;
      const side = fromLeft ? -1 : 1;
      const room = fromLeft ? v.x : innerWidth - v.x - v.size;
      const start = side * Math.min(room, 1.8 * v.size);
      if (!fromLeft) v.body.style.scale = "-1 1";
      v.loop(HUNTER_WALKS);
      await v.move(
        v.el,
        [{ transform: v.spot(side * (room + v.size)) }, { transform: v.spot(start) }],
        Math.min(1400, 550 + (room - Math.abs(start)) * 2),
      );
      if (!v.el.isConnected) return;
      v.hold(HUNTER_POUNCES, 0);
      await wait(140);
      v.hold(HUNTER_POUNCES, 1);
      await wait(280);
      if (!v.el.isConnected) return;

      // Aim the front paws at the avatar. At your own seat, stay above the cards.
      const land = side * 0.3 * v.size;
      const rise = v.own ? 0 : v.size * 0.24;
      const height = Math.min(v.size * 0.55, v.y + v.size * 0.25 - rise);
      const flight = 3 * HUNTER_POUNCES.ms;
      v.hold(HUNTER_POUNCES, 2);
      v.body.animate(
        [
          { backgroundPosition: at(HUNTER_POUNCES, 2) },
          { backgroundPosition: at(HUNTER_POUNCES, 4) },
        ],
        { duration: flight, easing: "steps(3, jump-none)" },
      );
      await v.move(
        v.el,
        [0, 0.25, 0.5, 0.75, 1].map((t) => ({
          transform: v.spot(start + (land - start) * t, -rise * t - 4 * height * t * (1 - t)),
        })),
        flight,
        "linear",
      );
      if (!v.el.isConnected) return;
      v.hold(HUNTER_POUNCES, 5);
      if (v.seat.isConnected)
        v.seat.animate(
          ["0 0", "0 7px", "-4px -2px", "3px 1px", "-2px 0", "0 0"].map((translate) => ({
            translate,
          })),
          { duration: 360 },
        );
      await wait(160);
      if (!v.el.isConnected) return;
      // Stay low until he's back at seat level so the mane clears the top edge.
      v.hold(HUNTER_WALKS, 0);
      await v.move(v.el, [{ transform: v.spot(land, -rise) }, { transform: v.spot() }], 180);
      v.hold(HUNTER_ROARS, 1);
      await wait(160);
      if (!v.el.isConnected) return;
      v.hold(HUNTER_ROARS, 2);
      play("roar");
      await v.move(
        v.body,
        [{ transform: "none" }, { transform: "scale(1.08)", offset: 0.2 }, { transform: "none" }],
        1100,
      );
      v.hold(HUNTER_ROARS, 3);
      await wait(550);
      await v.fade();
    },
    pose: (v) => v.hold(HUNTER_ROARS, 2),
  },

  /** Stomps in, flips his hair, scowls at the table and sweeps it back on his way out. */
  angst: {
    needs: () => [ANGST_SLOUCHES.src, ANGST_FLIPS.src],
    scale: 1.25,
    run: async (v) => {
      await v.enter(ANGST_SLOUCHES);
      for (const [frame, ms] of ANGST_TIMING.entries()) {
        if (!v.el.isConnected) return;
        v.hold(ANGST_FLIPS, frame);
        if (frame === 2) play("hairFlip");
        await wait(ms);
      }
      if (!v.el.isConnected) return;
      v.loop(ANGST_SLOUCHES);
      const distance = innerWidth - v.el.getBoundingClientRect().left;
      await v.move(
        v.el,
        [{ transform: v.spot() }, { transform: v.spot(distance) }],
        Math.max(450, Math.min(1400, distance * 3)),
        "linear",
      );
    },
    pose: (v) => v.hold(ANGST_FLIPS, ANGST_SCOWL),
  },

  /** Charlie rides in, salutes the player at the crest and dives back under the felt. */
  sandworm: {
    needs: () => [SANDWORM.src],
    scale: 1.45,
    run: async (v) => {
      // Keep the sand at the seat's baseline, even when diving above your own cards.
      v.el.style.clipPath = "inset(0 -50% 0)";
      const fromLeft = v.x + v.size / 2 >= innerWidth / 2;
      if (!fromLeft) v.body.style.scale = "-1 1";
      const start = fromLeft ? -v.size : innerWidth;
      const ride = Math.min(1200, 500 + Math.abs(start - v.x));
      v.hold(SANDWORM, 0);
      // Surface and dip through the sand twice on the way in.
      v.body.animate([{ translate: "0 0" }, { translate: "0 22%" }, { translate: "0 0" }], {
        duration: ride / 2,
        iterations: 2,
        easing: "ease-in-out",
      });
      await v.move(
        v.el,
        [{ transform: `translate(${start}px,${v.y}px)` }, { transform: v.spot() }],
        ride,
      );
      for (const [frame, ms] of [
        [1, 150],
        [2, 180],
        [3, 900],
        [2, 140],
        [4, 180],
        [5, 170],
      ] as const) {
        if (!v.el.isConnected) return;
        v.hold(SANDWORM, frame);
        if (frame === 3) v.prop("sand-cloud", true);
        await wait(ms);
      }
      if (!v.el.isConnected) return;
      play("crumble");
      await v.move(
        v.body,
        [{ transform: "none" }, { transform: "translate(32%,105%) rotate(34deg)" }],
        420,
        "ease-in",
      );
    },
    pose: (v) => v.hold(SANDWORM, 3),
  },

  /** Surfs in on ice, shivers, freezes solid and breaks into tumbling cubes. */
  chilly: {
    needs: () => [CHILLY.src],
    scale: 1.35,
    run: async (v) => {
      const fromLeft = v.x + v.size / 2 >= innerWidth / 2;
      const side = fromLeft ? -1 : 1;
      const start = fromLeft ? -v.size : innerWidth;
      v.hold(CHILLY, 0);
      const trail = v.prop("ice-trail", true);
      if (!fromLeft) {
        v.body.style.scale = "-1 1";
        trail.style.scale = "-1 1";
      }
      const brake = v.spot(side * v.size * 0.44);
      await v.move(
        v.el,
        [{ transform: `translate(${start}px,${v.y}px)` }, { transform: brake }],
        Math.min(880, 360 + Math.abs(start - v.x) * 0.65),
        "ease-in",
      );
      if (!v.el.isConnected) return;
      v.hold(CHILLY, 1);
      void v.move(trail, [{ opacity: 1 }, { opacity: 0, transform: "scaleX(.15)" }], 340);
      await v.move(v.el, [{ transform: brake }, { transform: v.spot() }], 230);
      for (const frame of [2, 3]) {
        if (!v.el.isConnected) return;
        v.hold(CHILLY, frame);
        await v.body
          .animate(
            [0, -2, 2, 0].map((x) => ({ translate: `${x}px 0` })),
            { duration: 90, iterations: 4 },
          )
          .finished.catch(() => {});
      }
      v.hold(CHILLY, FROZEN);
      await wait(1050);
      if (!v.el.isConnected) return;
      v.hold(CHILLY, 5);
      await wait(230);
      if (!v.el.isConnected) return;
      v.body.style.visibility = "hidden";
      // Scatter from his silhouette, landing level with his boots, above your own cards.
      await Promise.all(
        Array.from({ length: 18 }, (_, i) => {
          const cube = v.prop("ice-cube");
          const size = v.size * (0.07 + (i % 4) * 0.025);
          cube.style.width = cube.style.height = `${size}px`;
          const x = ((i % 3) - 1) * 0.14;
          const y = 0.09 + Math.floor(i / 3) * 0.14;
          const drift = (i % 2 ? 1 : -1) * (0.16 + (i % 5) * 0.18);
          const lift = 1.15 + (i % 4) * 0.22;
          const arc = Array.from({ length: 9 }, (_, step) => {
            const t = step / 8;
            const left = (x + drift * t) * v.size;
            const top = (y + (1 - y) * t - lift * t * (1 - t)) * v.size;
            return {
              transform: `translate(${left}px,${top}px) rotate(${drift * 650 * t}deg)`,
              opacity: Math.min(1, (1 - t) * 4),
            };
          });
          return v.move(cube, arc, 460 + (i % 5) * 52, "linear");
        }),
      );
    },
    pose: (v) => v.hold(CHILLY, FROZEN),
  },

  /** Face the middle of the table, leaving room for chips to fly into the nozzle. */
  vacuum: {
    needs: () => [VACUUM.src],
    scale: 1.3,
    run: async (v) => {
      const dir = v.x + v.size / 2 < innerWidth / 2 ? 1 : -1;
      const edge = dir === 1 ? -v.size : innerWidth;
      const off = `translate(${edge}px,${v.y}px)`;
      if (dir < 0) v.body.style.scale = "-1 1";
      v.hold(VACUUM, 0);
      await v.move(v.el, [{ transform: off }, { transform: v.spot() }], 520);
      if (!v.el.isConnected) return;
      v.hold(VACUUM, 1);
      v.body.animate([{ rotate: "-1deg" }, { rotate: "1deg" }], {
        duration: 60,
        iterations: 24,
        direction: "alternate",
      });
      // These are props. The pot and the player's stack stay where they are.
      for (let i = 0; i < 10; i++) {
        if (!v.el.isConnected) return;
        if (i === 6) v.hold(VACUUM, 2);
        const chip = v.prop("suction-chip");
        const x = dir * v.size;
        const lift = v.size * (0.18 + (i % 4) * 0.13);
        void v.move(
          chip,
          [
            { transform: `translate(${x * 1.65}px,0)`, opacity: 0 },
            {
              transform: `translate(${x * 1.4}px,-${lift}px) rotate(120deg)`,
              opacity: 1,
              offset: 0.32,
            },
            {
              transform: `translate(${x * 0.55}px,-${lift * 0.4}px) rotate(320deg)`,
              opacity: 1,
              offset: 0.84,
            },
            { transform: `translate(${x * 0.28}px,0) rotate(400deg) scale(.2)`, opacity: 0 },
          ],
          480,
          "ease-in",
        );
        await wait(100);
      }
      await wait(390);
      if (!v.el.isConnected) return;
      v.hold(VACUUM, 3);
      await v.move(
        v.body,
        [0, -10, 4, -3, 0].map((a) => ({ rotate: `${a * dir}deg` })),
        440,
      );
      await wait(330);
      await v.move(v.el, [{ transform: v.spot() }, { transform: off }], 480, "ease-in");
    },
    pose: (v) => v.hold(VACUUM, 2),
  },

  /** Checks the time, gives the player a long look and falls asleep waiting. */
  sloth: {
    needs: () => [SLOTH.src],
    scale: 1.35,
    run: async (v) => {
      const above = v.spot(0, -v.y - v.size);
      v.hold(SLOTH, 0);
      v.body.style.transformOrigin = "50% 10%";
      v.body.animate([{ rotate: "-8deg" }, { rotate: "5deg" }, { rotate: "0deg" }], {
        duration: 1000,
        easing: "ease-in-out",
      });
      await v.move(v.el, [{ transform: above }, { transform: v.spot() }], 480);
      for (const [frame, ms] of [250, 320, 460, 850, 560, 800].entries()) {
        if (!v.el.isConnected) return;
        v.hold(SLOTH, frame);
        if (frame === 5) v.prop("snooze").textContent = "Zzz";
        await wait(ms);
      }
      await v.move(v.el, [{ transform: v.spot() }, { transform: above }], 420, "ease-in");
    },
    pose: (v) => v.hold(SLOTH, 3),
  },
};

/** Where a friend stands: centred on `x`, their feet at `bottom` (page pixels), kept on screen. */
export function standing(friend: Friend, to: { x: number; bottom: number }, size: number) {
  const act = ACTS[friend];
  const wide = size * (act.scale ?? 1);
  const left = Math.max(4, Math.min(to.x - wide / 2, innerWidth - wide - 4));
  const y = Math.max(4, to.bottom - wide);
  return { left, y, top: y - wide * (act.over ?? 0), right: left + wide, bottom: y + wide };
}

/** Brings a friend over to stand there. */
export async function visit(
  fx: HTMLElement,
  friend: Friend,
  spot: ReturnType<typeof standing>,
  seat: HTMLElement,
  own: boolean,
) {
  if (fx.querySelector(".friend") || typeof fx.animate !== "function") return;
  const act = ACTS[friend];
  const v = new Visit(spot.right - spot.left, spot.left, spot.y, reducedMotion(), own, seat);
  v.el.classList.add(friend);
  v.el.style.visibility = "hidden";
  fx.append(v.el);
  // Their pictures load the first time they're called.
  await Promise.all(act.needs(own).map(loaded));
  if (!v.el.isConnected) return;
  v.el.style.visibility = "";
  try {
    if (v.still) {
      act.pose(v);
      await wait(3000);
    } else await act.run(v);
  } finally {
    v.el.remove();
  }
}
