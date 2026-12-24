/**
 * The spot on the real table: the same felt, seats, cards and moments as a game (../table), fed
 * the frames `playSpot` dealt. It plays the hand to the decision and stops there; the bar under it
 * steps back and forward through the action, and the whole story is one tap away. In a what-if,
 * the one thing that changed turns over in place and stays lit.
 *
 * Off the top of a phone's screen, `SpotStrip` stands in: your cards, the board, the pot and
 * what's behind.
 */
import type { PublicPlayer } from "@home-game/protocol";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useMe } from "../me";
import { playFor } from "../money";
import type { PlayedSpot } from "./kit/spot";
import { money } from "./kit/spot";
import "../styles/table-2g.css";
import { CountPlans, PlansContext } from "../table/count";
import { Director } from "../table/director";
import { Felt } from "../table/felt";
import { fitTable, placesFor } from "../table/layout";
import { configureSound, unlockOnFirstTap } from "../table/sound";
import { reducedMotion, TUNE } from "../table/tune";
import { Icon } from "./icons";
import { PlayerSheet } from "./player-sheet";
import { Sheet } from "./sheet";
import { type Change, decisionText, holdFor, readOf, sharedFrame, stopsOf, turnOf } from "./story";
import { Cards, Inline } from "./text";
import { typeFace } from "./type-badge";
import { sizeText } from "./words";

const PHONE = "(max-width:760px)";

function useMedia(query: string) {
  const [on, setOn] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const change = () => setOn(m.matches);
    change();
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, [query]);
  return on;
}

/** A lesson's table is shorter than a game's: on a phone it leaves half the screen for the words. */
function lessonSize(width: number, height: number, phone: boolean, seats: number) {
  if (!phone) return fitTable(width, height, false);
  if (width <= 0 || height <= 0) return { scale: 1, width: 0, height: 0 };
  const base = seats > 7 ? 356 : 318;
  const scale = Math.min(width / 380, height / base, 1.25);
  return { scale, width: Math.min(width / scale, 480), height: Math.min(height / scale, 520) };
}

/** What the last table showed, so the next one carries on from there instead of from the deal. */
let lastPlayed: PlayedSpot | null = null;

export function SpotTable({
  played,
  change = null,
}: {
  played: PlayedSpot;
  /** What a what-if just changed: the table arrives at the decision and turns that one thing over. */
  change?: Change | null;
}) {
  const { me } = useMe();
  const phone = useMedia(PHONE);
  const root = useRef<HTMLDivElement>(null);
  const space = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const director = useRef<Director | null>(null);
  const [plans] = useState(() => new CountPlans());
  const [turn, setTurn] = useState<string | null>(null);

  const { frames } = played;
  const last = frames.length - 1;
  const stops = useMemo(() => stopsOf(frames), [frames]);
  /** Where this spot opens: after what the last one already showed, or right at the decision. */
  const opening = () => {
    if (change || reducedMotion()) return last;
    const shared = sharedFrame(lastPlayed, played);
    return shared >= last ? last : Math.max(1, shared);
  };
  const [at, setAt] = useState<{ spot: PlayedSpot; step: number; playing: boolean }>(() => {
    const step = opening();
    return { spot: played, step, playing: step < last };
  });
  // Another spot, or the same one changed: drawn in the same pass, so nothing old is ever shown.
  const now =
    at.spot === played
      ? at
      : (() => {
          const step = opening();
          const next = { spot: played, step, playing: step < last };
          setAt(next);
          return next;
        })();
  const { step, playing } = now;
  const frame = frames[Math.min(step, last)] as (typeof frames)[number];
  const { view } = frame;
  useEffect(() => {
    lastPlayed = played;
  }, [played]);

  // Money at a lesson's table is always dollars, whatever was on show before.
  playFor("dollars");

  const settings = me?.settings;
  useEffect(() => {
    if (settings)
      configureSound({ sound: settings.sound, volume: settings.volume * 0.7, vibrate: false });
    return () => {
      if (settings) configureSound(settings);
    };
  }, [settings]);
  useEffect(() => unlockOnFirstTap(), []);

  useEffect(() => {
    if (!root.current || !fx.current) return;
    const d = new Director(root.current, fx.current, plans, {
      you: () => "you",
      setTurn,
      setAward: () => {},
      potOf: (v) => v.hand?.pot ?? 0,
      handName: () => "",
      offset: () => 0,
    });
    director.current = d;
    // What's flying is placed on the screen, not the page: scrolling lets go of it.
    const moved = () => d.destroy();
    addEventListener("scroll", moved, { passive: true });
    return () => {
      removeEventListener("scroll", moved);
      d.destroy();
      director.current = null;
    };
  }, [plans]);

  /** Moves the table a frame on (its moments play) or anywhere else (it's simply there). */
  const go = useCallback(
    (to: number, keep = false) => {
      const next = Math.max(0, Math.min(last, to));
      const target = frames[next];
      const from = frames[step];
      if (!target) return;
      const forward = next === step + 1;
      director.current?.prepare(
        forward ? (from?.view ?? null) : null,
        target.view,
        forward ? target.events : [],
      );
      setAt({ spot: played, step: next, playing: keep && next < last });
    },
    [frames, step, last, played],
  );
  useLayoutEffect(() => {
    void view;
    director.current?.play();
  }, [view]);
  // Arriving at a table with nothing to play: whose turn it is, at once.
  useEffect(() => {
    if (!playing) setTurn(frame.view.hand?.toAct ?? null);
  }, [playing, frame]);
  useEffect(() => {
    if (!playing || step >= last) return;
    const timer = setTimeout(
      () => go(step + 1, true),
      step <= 1 ? 420 : holdFor(frame, frames[step + 1]),
    );
    return () => clearTimeout(timer);
  }, [playing, step, last, frame, frames, go]);

  // ---- the one thing a what-if changed ----
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const lit = (change?.spots ?? []).flatMap((q) => [...el.querySelectorAll<HTMLElement>(q)]);
    for (const x of lit) x.setAttribute("data-changed", "");
    if (change && !reducedMotion()) turnOver(change, lit);
    return () => {
      for (const x of lit) x.removeAttribute("data-changed");
    };
  }, [change]);

  // ---- size ----
  const seats = view.seats.length;
  useLayoutEffect(() => {
    const el = space.current;
    if (!el) return;
    const size = () => {
      const f = lessonSize(el.clientWidth, el.clientHeight, phone, seats);
      if (!f.width) return;
      el.style.setProperty("--table-width", `${f.width}px`);
      el.style.setProperty("--table-height", `${f.height}px`);
      el.style.setProperty("--table-scale", String(f.scale));
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(el);
    return () => observer.disconnect();
  }, [phone, seats]);

  const hero = view.seats.findIndex((s) => s?.player === "you");
  const places = useMemo(() => placesFor(seats, Math.max(0, hero), phone), [seats, hero, phone]);
  const players = useMemo(() => {
    const out: Record<string, PublicPlayer> = {};
    for (const [id, p] of Object.entries(played.players)) {
      const typed = !p.hero && p.type !== "unknown";
      out[id] = {
        username: id,
        displayName: p.hero ? "You" : typed ? `${p.position} ${capital(p.type)}` : p.position,
        name: p.name,
        venmo: "",
        avatar: (p.hero ? (me?.avatar ?? "fox") : typeFace(p.type)) as PublicPlayer["avatar"],
      };
    }
    return out;
  }, [played, me?.avatar]);

  const [who, setWho] = useState<string | null>(null);
  const [story, setStory] = useState(false);
  const prev = [...stops].reverse().find((i) => i < step);
  const next = stops.find((i) => i > step);
  const ended = step >= last;

  // Desktop: , and . step through the hand; R plays it again.
  const play = useCallback(() => {
    if (ended) {
      go(1);
      setAt({ spot: played, step: 1, playing: true });
    } else setAt({ spot: played, step, playing: !playing });
  }, [ended, go, played, playing, step]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || t?.matches?.("input, textarea, select")) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "," && prev !== undefined) go(prev);
      else if (e.key === "." && next !== undefined) go(next);
      else if (e.key.toLowerCase() === "r") play();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [go, prev, next, play]);

  const street = frame.street;
  return (
    <section className="tr-spot" aria-label="The table">
      <div
        className="room tr-room"
        data-turn={turn === "you" && ended ? "you" : "none"}
        data-felt={settings?.felt ?? "midnight"}
        data-back={settings?.cardBack ?? "midnight"}
        data-suits={settings?.fourColour ? "four" : "two"}
        ref={root}
      >
        <div className="table-space" ref={space} data-seats={seats}>
          <PlansContext.Provider value={plans}>
            <Felt
              view={view}
              you="you"
              players={players}
              places={places}
              acting={turn}
              sec={null}
              note={null}
              pot={view.hand?.pot ?? 0}
              onSeat={setWho}
              onEmpty={() => {}}
              onMine={() => setWho("you")}
            />
          </PlansContext.Provider>
        </div>
        <div className="fx" ref={fx} aria-hidden="true" />
      </div>
      <Reads played={played} change={change} onSeat={setWho} />
      <div className="tr-bar" data-street={street}>
        <button
          type="button"
          className="tr-ib"
          aria-label="Back one action"
          disabled={prev === undefined}
          onClick={() => prev !== undefined && go(prev)}
        >
          <Icon name="stepBack" />
        </button>
        <button
          type="button"
          className="tr-now"
          aria-label="The action so far"
          onClick={() => setStory(true)}
        >
          <Streets stops={stops} step={step} frames={frames} />
          <span className="say">
            {ended ? decisionText(played) : sizeText(frame.text)}
            <Icon name="list" />
          </span>
        </button>
        {ended ? (
          <button type="button" className="tr-ib" aria-label="Play the hand again" onClick={play}>
            <Icon name="replay" />
          </button>
        ) : playing ? (
          <button
            type="button"
            className="tr-hurry"
            aria-label="Skip to the decision"
            onClick={() => go(last)}
          >
            Skip
          </button>
        ) : (
          <button
            type="button"
            className="tr-ib"
            aria-label="Forward one action"
            onClick={() => next !== undefined && go(next)}
          >
            <Icon name="stepOn" />
          </button>
        )}
      </div>
      {story && <Story played={played} onClose={() => setStory(false)} />}
      {who && played.players[who] && (
        <PlayerSheet played={played} id={who} onClose={() => setWho(null)} />
      )}
    </section>
  );
}

/**
 * What you've noticed about whoever's still in, where you can see it: two spots in three turn on
 * it. The whole read is behind it, as it is behind their seat.
 */
function Reads({
  played,
  change,
  onSeat,
}: {
  played: PlayedSpot;
  change: Change | null;
  onSeat: (id: string) => void;
}) {
  const { live } = played;
  const known = Object.entries(played.players)
    .filter(([, p]) => !p.hero && live.includes(p.position) && readOf(p))
    .sort(([, a], [, b]) => turnOf(a.position) - turnOf(b.position));
  if (!known.length) return null;
  return (
    <ul className="tr-reads" aria-label="What you've noticed">
      {known.map(([id, p]) => (
        <li key={id}>
          <button
            type="button"
            data-changed={
              (["player", "read"].includes(change?.moved ?? "") &&
                change?.spots.some((s) => s.includes(`"${id}"`))) ||
              undefined
            }
            onClick={() => onSeat(id)}
          >
            <b>
              {p.position}
              {p.type !== "unknown" && ` ${capital(p.type)}`}
            </b>{" "}
            <Inline text={readOf(p)} plain />
          </button>
        </li>
      ))}
    </ul>
  );
}

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** A dash for each action, in its street: where you are in the hand. */
function Streets({
  stops,
  step,
  frames,
}: {
  stops: number[];
  step: number;
  frames: PlayedSpot["frames"];
}) {
  const streets = [...new Set(stops.map((i) => frames[i]?.street ?? "pre"))];
  return (
    <span className="tr-streets" aria-hidden="true">
      {streets.map((s) => (
        <span key={s}>
          {stops
            .filter((i) => frames[i]?.street === s)
            .map((i) => (
              <i key={i} data-on={i <= step || undefined} />
            ))}
        </span>
      ))}
    </span>
  );
}

/** The new thing turns over where it lies: cards flip, a seat's face swaps, chips and bets spring. */
function turnOver(change: Change, lit: HTMLElement[]) {
  const can = lit.filter((el) => typeof el.animate === "function");
  const flip = (el: HTMLElement, i: number) =>
    el.animate(
      [
        { transform: "rotateY(90deg) scale(1.08)", opacity: 0.2 },
        { transform: "rotateY(0) scale(1.08)", opacity: 1, offset: 0.6 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 460, delay: 280 + i * 90, easing: TUNE.ease.snap, fill: "backwards" },
    );
  if (change.moved === "cards")
    for (const el of can) [...el.querySelectorAll<HTMLElement>(".pc")].forEach(flip);
  else if (change.moved === "board") can.forEach(flip);
  else if (change.moved === "player" || change.moved === "read")
    for (const el of can) {
      const face = el.querySelector<HTMLElement>(".av");
      if (face) flip(face, 0);
    }
  else
    can.forEach((el, i) => {
      el.animate([{ scale: "0.7", opacity: 0.3 }, { scale: "1.18", opacity: 1 }, { scale: "1" }], {
        duration: 420,
        delay: 280 + i * 40,
        easing: TUNE.ease.spring,
        fill: "backwards",
      });
    });
}

const STREET_NAMES = { pre: "Preflop", flop: "Flop", turn: "Turn", river: "River" } as const;

/** The hand told street by street. */
export function Story({ played, onClose }: { played: PlayedSpot; onClose: () => void }) {
  const [small, big] = played.spot.blinds ?? [1, 2];
  return (
    <Sheet title="The action so far" onClose={onClose}>
      <ol className="tr-story">
        {played.history.map((s) => (
          <li key={s.street}>
            <div className="head">
              <b>{STREET_NAMES[s.street]}</b>
              {s.cards.length > 0 && <Cards cards={s.cards} />}
              <span className="fig">{money(s.pot)}</span>
            </div>
            <p>
              {s.lines
                .slice(0, -1)
                .map((l) => sizeText(l))
                .join(" · ") || "Nobody has acted yet"}
            </p>
          </li>
        ))}
      </ol>
      <p className="tr-foot-note">
        {money(small)}/{money(big)}
        {played.spot.bombPot !== undefined && `, ${money(played.spot.bombPot)} bomb pot`} ·{" "}
        {played.view.seats.length} players · {money(played.effective)} to play for
        {played.spr !== null && ` · ${Number(played.spr.toFixed(1))} times the pot behind`}
      </p>
    </Sheet>
  );
}

/** The table in one line, for when it's scrolled away. */
export function SpotStrip({ played, onClick }: { played: PlayedSpot; onClick: () => void }) {
  const mine = played.stacks[played.spot.hero] ?? 0;
  return (
    <button type="button" className="tr-strip" onClick={onClick} aria-label="Back to the table">
      <Cards cards={played.heroCards} />
      <span className="board">
        {played.board.length ? <Cards cards={played.board} /> : <small>Preflop</small>}
      </span>
      <span className="money">
        <span>
          Pot <b className="fig">{money(played.pot)}</b>
        </span>
        <span>
          {played.toCall > 0 ? (
            <>
              To call <b className="fig">{money(played.toCall)}</b>
            </>
          ) : (
            <>
              Behind <b className="fig">{money(mine)}</b>
            </>
          )}
        </span>
      </span>
      <Icon name="up" />
    </button>
  );
}
