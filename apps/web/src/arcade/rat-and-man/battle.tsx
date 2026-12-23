/** The battle and everything around the field: how it's going, orders, powers and who to send. */
import { ratAndMan as g } from "@home-game/arcade";
import { useEffect, useRef, useState } from "react";
import { loadArt, path } from "./art";
import { Portrait } from "./portrait";
import { setSound, soundOn, stopSound, wakeSound } from "./sfx";
import { COLORS, type Hud, Stage } from "./stage";

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

const LEARNED = "rat-and-man:learned";
const learned = () => {
  try {
    return localStorage.getItem(LEARNED) === "yes";
  } catch {
    return false;
  }
};

/** Where a pointer is on the canvas. */
function at(e: React.PointerEvent<HTMLCanvasElement>): [number, number] {
  const box = e.currentTarget.getBoundingClientRect();
  return [e.clientX - box.left, e.clientY - box.top];
}

/** A battle that's run by the server: where commands go, and where the field comes from. */
export interface Link {
  send: (c: g.Command) => void;
  /** Hears each new picture of the field, and each refusal. Returns how to stop. */
  listen: (on: { world: (w: g.World) => void; no: (why: string) => void }) => () => void;
}

export function Battle({
  open,
  me = 0,
  names,
  labels,
  title,
  badge,
  link,
  quit,
  onOver,
  onLeave,
}: {
  /** The battle as it starts (or as it is, joining one). */
  open: () => g.World;
  me?: g.Side;
  names: Record<string, string>;
  /** What each side is called, by seat. */
  labels: string[];
  title: { title: string; small: string };
  badge: string;
  link?: Link;
  /** What giving up says on its button. */
  quit: string;
  /** Won, lost or gave up: how the battle stands. */
  onOver: (world: g.World) => void;
  /** Off to another page, from the menu. */
  onLeave: (to: string, world: g.World) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const fingers = useRef(new Map<number, [number, number]>());
  /** The view is being moved, so lifting a finger isn't a tap. */
  const moving = useRef(false);
  const over = useRef(onOver);
  over.current = onOver;
  const [hud, setHud] = useState<Hud | null>(null);
  const [paused, setPaused] = useState(false);
  const [sounds, setSounds] = useState(soundOn);
  const [note, setNote] = useState<string | null>(null);
  const [teach] = useState(() => !learned());

  // One battle per mount: the page gives a new `key` for a new run.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a run keeps what it started with.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    let s: Stage | null = null;
    let deaf: (() => void) | undefined;
    const world = open();
    const finish = () => {
      if (gone) return;
      try {
        localStorage.setItem(LEARNED, "yes");
      } catch {
        // They'll see the tips again.
      }
      over.current(s?.world ?? world);
    };
    // Everyone who could turn up, and who the powers bring.
    const cast = new Set([
      ...world.sides.flatMap((side) => side.pack),
      ...world.fighters.map((f) => f.character),
      "rat",
      "wolf",
      "bus",
    ]);
    Promise.all([loadArt([...cast]), document.fonts?.load("40px Shrikhand").catch(() => {})]).then(
      () => {
        if (gone) return;
        s = new Stage(
          el,
          world,
          me,
          labels,
          names,
          title,
          () => ({
            top: top.current?.offsetHeight ?? 0,
            bottom: bottom.current?.offsetHeight ?? 0,
          }),
          setHud,
          finish,
          link?.send ?? null,
        );
        stage.current = s;
        s.start();
        s.overview(map.current);
        deaf = link?.listen({ world: (w) => s?.hear(w), no: setNote });
      },
    );
    // Scrolling moves the view; a pinch on a trackpad (or Ctrl and the wheel) zooms. Not passive, so
    // the page itself stays put.
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const box = el.getBoundingClientRect();
      if (e.ctrlKey)
        s?.zoomBy(Math.exp(-e.deltaY * 0.01), e.clientX - box.left, e.clientY - box.top);
      else s?.pan(-e.deltaX, -e.deltaY);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    const resize = () => s?.resize();
    const hide = () => {
      // A battle with friends doesn't wait.
      if (document.hidden && s && !link && world.winner === null) {
        s.paused = true;
        setPaused(true);
        stopSound();
      }
    };
    // The bars around the field grow as they fill in, and the field gives them room.
    const watch = new ResizeObserver(resize);
    for (const part of [el, top.current, bottom.current]) if (part) watch.observe(part);
    document.addEventListener("visibilitychange", hide);
    return () => {
      gone = true;
      s?.stop();
      deaf?.();
      stage.current = null;
      stopSound();
      el.removeEventListener("wheel", wheel);
      watch.disconnect();
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), 1500);
    return () => clearTimeout(timer);
  }, [note]);

  const pause = (on: boolean) => {
    if (stage.current && !link) stage.current.paused = on;
    if (on) stopSound();
    setPaused(on);
  };
  const order = (o: g.Order) => {
    wakeSound();
    stage.current?.order(o);
  };

  const goTo = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = at(e);
    stage.current?.goTo(x / e.currentTarget.clientWidth, y / e.currentTarget.clientHeight);
  };
  const picked = hud?.picked;
  const someone = !!picked?.ids.length;
  const who =
    picked && picked.characters.length === 1
      ? `${g.character(picked.characters[0] as string).name}${picked.ids.length > 1 ? ` ×${picked.ids.length}` : ""}`
      : `${picked?.ids.length ?? 0} picked`;
  const tip = !hud
    ? null
    : hud.placing
      ? `Tap where ${g.character(hud.placing).name.replace(/^The /, "the ")} should land`
      : !teach || hud.seconds > 90
        ? null
        : someone
          ? "Drag them, or tap where to go or who to fight"
          : !hud.sent
            ? "Pick a card, then tap where they land"
            : hud.seconds > 8
              ? "Drag a box around your guys to pick them"
              : null;
  const plan = {
    castle: "They're going for your castle",
    patches: "They're after the token piles",
    home: "They're defending",
  };

  return (
    <div className={"rm-battle"}>
      <canvas
        ref={canvas}
        aria-label="The battlefield"
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          wakeSound();
          e.currentTarget.setPointerCapture(e.pointerId);
          fingers.current.set(e.pointerId, at(e));
          // A second finger, or the other mouse buttons, move the view instead.
          if (fingers.current.size > 1 || e.button !== 0) {
            stage.current?.cancel();
            moving.current = true;
          } else {
            moving.current = false;
            stage.current?.press(...at(e));
          }
        }}
        onPointerMove={(e) => {
          const before = fingers.current.get(e.pointerId);
          if (!before) return;
          const now = at(e);
          if (!moving.current) return stage.current?.move(...now);
          const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
          fingers.current.set(e.pointerId, now);
          const n = fingers.current.size;
          stage.current?.pan((now[0] - before[0]) / n, (now[1] - before[1]) / n);
          if (!other) return;
          const apart = (p: [number, number]) => Math.hypot(p[0] - other[0], p[1] - other[1]);
          stage.current?.zoomBy(
            apart(now) / Math.max(1, apart(before)),
            (now[0] + other[0]) / 2,
            (now[1] + other[1]) / 2,
          );
        }}
        onPointerUp={(e) => {
          fingers.current.delete(e.pointerId);
          if (!moving.current) setNote(stage.current?.release(...at(e)) ?? null);
        }}
        onPointerCancel={(e) => {
          fingers.current.delete(e.pointerId);
          stage.current?.cancel();
        }}
      />
      <div className="rm-top" ref={top} data-war={(hud?.rivals.length ?? 1) > 1}>
        <button type="button" className="rm-round" aria-label="Pause" onClick={() => pause(true)}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M6 4v12M14 4v12" />
          </svg>
        </button>
        {hud && (
          <>
            <Pile label="You" gold={hud.gold} allIn={hud.allIn} bust={hud.bust} side={me} />
            <div className="rm-time">
              <strong>{clock(hud.seconds)}</strong>
              <span>{badge}</span>
            </div>
            <div className="rm-rivals" data-many={hud.rivals.length > 2}>
              {hud.rivals.map((r) => (
                <Pile key={r.side} {...r} theirs />
              ))}
            </div>
          </>
        )}
      </div>

      {hud?.plan && <p className="rm-after">{plan[hud.plan]}</p>}

      {!hud && <p className="rm-loading">Waking the lion…</p>}

      {hud && (
        <div className="rm-powers">
          {hud.powers.map((p) => {
            const c = g.character(p.character);
            return (
              <button
                type="button"
                key={p.character}
                className="rm-power"
                data-ready={p.ready > 0}
                style={{ "--charge": `${p.charge * 360}deg` } as React.CSSProperties}
                aria-label={`${c.name}: ${c.power?.name}${p.ready ? "" : ", not ready"}`}
                onClick={() => {
                  wakeSound();
                  stage.current?.power(p.character);
                }}
              >
                <Portrait id={p.character} claimed={names[p.character]} />
                <small>{c.power?.name}</small>
              </button>
            );
          })}
        </div>
      )}

      <div className="rm-bottom" ref={bottom}>
        <div className="rm-over-map">
          <canvas
            ref={map}
            aria-label="The whole field: touch it to look there"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              goTo(e);
            }}
            onPointerMove={(e) => e.buttons > 0 && goTo(e)}
          />
        </div>
        <div className="rm-zoom">
          <button type="button" aria-label="Closer" onClick={() => stage.current?.zoomBy(1.4)}>
            +
          </button>
          <button type="button" aria-label="Further" onClick={() => stage.current?.zoomBy(1 / 1.4)}>
            −
          </button>
        </div>
        <p className="rm-note" aria-live="polite">
          {note ?? tip ?? ""}
        </p>
        <div className="rm-orders">
          {(someone || (hud?.rivals.length ?? 1) < 2) && (
            <span className="rm-who">{someone ? who : "Everyone"}</span>
          )}
          <button type="button" onClick={() => order({ kind: "defend" })}>
            Defend
          </button>
          {hud && hud.rivals.length > 1 ? (
            hud.rivals.map((r) =>
              r.bust ? null : (
                <button
                  type="button"
                  key={r.side}
                  className="rm-at"
                  style={{ background: COLORS[r.side] }}
                  aria-label={`Attack ${r.label}`}
                  onClick={() => order({ kind: "siege", side: r.side })}
                >
                  {hud.rivals.length > 2 ? r.label.slice(0, 2) : `Hit ${r.label}`}
                </button>
              ),
            )
          ) : (
            <button type="button" onClick={() => order({ kind: "siege" })}>
              Attack
            </button>
          )}
          <button type="button" onClick={() => order({ kind: "mine" })}>
            Tokens
          </button>
          {someone ? (
            <button type="button" className="rm-quiet" onClick={() => stage.current?.pick([])}>
              Done
            </button>
          ) : (
            <button type="button" className="rm-quiet" onClick={() => stage.current?.pickAll()}>
              Pick all
            </button>
          )}
        </div>
        {hud && (
          <div className="rm-hand">
            {hud.pack.map((id) => {
              const c = g.character(id);
              return (
                <button
                  type="button"
                  key={id}
                  className="rm-send"
                  data-short={hud.gold < c.cost}
                  aria-pressed={hud.placing === id}
                  aria-label={`Send ${c.name}, ${c.cost} tokens`}
                  onClick={() => {
                    wakeSound();
                    if (hud.gold < c.cost) setNote("Not enough tokens.");
                    else stage.current?.place(id);
                  }}
                >
                  <Portrait id={id} claimed={names[id]} />
                  <span className="rm-cost">{c.cost}</span>
                  {!!hud.counts[id] && <span className="rm-out">{hud.counts[id]}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {paused && (
        <div className="rm-pause" role="dialog" aria-label="Paused">
          <h2>{link ? "Still going…" : "Paused"}</h2>
          <button type="button" className="rm-big" onClick={() => pause(false)}>
            Back to it
          </button>
          <button
            type="button"
            className="rm-plain"
            onClick={() => {
              setSound(!sounds);
              setSounds(!sounds);
            }}
          >
            Sound is {sounds ? "on" : "off"}
          </button>
          <button
            type="button"
            className="rm-plain"
            onClick={() => stage.current && onOver(stage.current.world)}
          >
            {quit}
          </button>
          <div className="rm-ways">
            {(
              [
                ["/mini-games/rat-and-man", "Back to the game page"],
                ["/", "Home"],
              ] as const
            ).map(([to, label]) => (
              <button
                type="button"
                className="rm-plain"
                key={to}
                onClick={() => stage.current && onLeave(to, stage.current.world)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** A side's gold, which is also their life. */
function Pile({
  label,
  gold,
  allIn,
  bust,
  side,
  theirs,
}: {
  label: string;
  gold: number;
  allIn: boolean;
  bust?: boolean;
  side: g.Side;
  theirs?: boolean;
}) {
  return (
    <div className={`rm-pile ${theirs ? "theirs" : ""}`} data-low={gold < 100} data-bust={bust}>
      <span>
        <i style={{ background: COLORS[side] }} />
        {label}
      </span>
      <strong>
        <img src={path("gold")} alt="" />
        {bust ? "Bust" : allIn ? "All in!" : gold}
      </strong>
    </div>
  );
}
