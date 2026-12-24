/**
 * The day's hand on the real table: the same felt, seats, chips and moments as a game, fed the
 * frames the Worker dealt (or this browser, going over an old one). It plays the hand to your
 * turn, brings up the real bet control, and carries on from there with what everybody did. Over a
 * finished hand it's a replay: back, forward, and their cards face up.
 */
import type { Action, TableView } from "@home-game/dealer";
import { DEFAULT_PLAYER_SETTINGS, type PublicPlayer } from "@home-game/protocol";
import type { Holds, StackPlayed } from "@home-game/training/stack";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useMe } from "../../me";
import { playFor } from "../../money";
import "../../styles/table-2g.css";
import { quickSizes, spotFrom } from "../../table/bet";
import { BetControl } from "../../table/bet-control";
import { CountPlans, PlansContext } from "../../table/count";
import { Director } from "../../table/director";
import { Felt } from "../../table/felt";
import { results } from "../../table/hands";
import { fitTable, placesFor } from "../../table/layout";
import { shownNames } from "../../table/log-view";
import { configureSound, unlockOnFirstTap } from "../../table/sound";
import { reducedMotion } from "../../table/tune";
import { Icon } from "../icons";
import { money, type SpotFrame } from "../kit/spot";
import { PlayerSheet } from "../player-sheet";
import { Story } from "../spot-table";
import { stopsOf } from "../story";
import { typeFace } from "../type-badge";
import { sizeText } from "../words";

const PHONE = "(max-width:760px)";
function usePhone() {
  const [on, setOn] = useState(() => matchMedia(PHONE).matches);
  useEffect(() => {
    const m = matchMedia(PHONE);
    const change = () => setOn(m.matches);
    m.addEventListener("change", change);
    return () => m.removeEventListener("change", change);
  }, []);
  return on;
}

const potOf = (v: TableView) => (v.hand && v.hand.phase !== "done" ? v.hand.pot : 0);
const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const has = (f: SpotFrame | undefined, type: string) => !!f?.events.some((e) => e.type === type);

/** How long a frame holds, playing through. Folds that were always coming fly by. */
function holdFor(frame: SpotFrame, next: SpotFrame | undefined): number {
  if (frame.auto && next?.auto) return 110;
  if (has(frame, "hand-start")) return 850;
  if (has(frame, "board")) return 1350;
  return frame.auto ? 240 : 800;
}

/** The view with everybody's cards turned up, for going over a hand that's done. */
function faceUp(view: TableView, holds: Holds | null): TableView {
  if (!holds || !view.hand) return view;
  return {
    ...view,
    hand: {
      ...view.hand,
      seats: view.hand.seats.map((s) => {
        const cards = holds[s.id.slice("seat:".length) as keyof Holds];
        return cards ? { ...s, shown: s.shown ?? cards.split(" ") } : s;
      }),
    },
  };
}

export function LiveTable({
  played,
  from = 0,
  error,
  tries = 0,
  onAct,
  onSettled,
  holds = null,
  children,
}: {
  played: StackPlayed;
  /** Coming back to a hand halfway: frames before this have been seen. */
  from?: number;
  /** Your last move didn't go in: said where the action is, and the buttons come back (`tries`). */
  error?: string | null;
  tries?: number;
  /** Your move. Without it the table is a replay. */
  onAct?: (action: Action) => void;
  /** The last of the hand has played, the pot included. */
  onSettled?: () => void;
  holds?: Holds | null;
  /** Under the table when it isn't your turn. */
  children?: ReactNode;
}) {
  const { me } = useMe();
  const phone = usePhone();
  const root = useRef<HTMLDivElement>(null);
  const space = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const director = useRef<Director | null>(null);
  const [plans] = useState(() => new CountPlans());
  const [turn, setTurn] = useState<string | null>(null);
  const [awardStep, setAward] = useState<string | null>(null);
  const [note, setNote] = useState<{ text: string; err: boolean } | null>(null);
  const replay = !onAct;

  const { frames } = played;
  const last = frames.length - 1;
  const [step, setStep] = useState(() =>
    reducedMotion() || replay ? last : Math.min(last, Math.max(0, from)),
  );
  const [playing, setPlaying] = useState(() => step < last);
  const at = Math.min(step, last);
  const frame = frames[at] as SpotFrame;
  const ended = at >= last;
  const view = useMemo(() => faceUp(frame.view, holds), [frame.view, holds]);

  playFor("dollars");
  const settings = me?.settings ?? DEFAULT_PLAYER_SETTINGS;
  const { sound, volume, vibrate } = settings;
  useEffect(() => configureSound({ sound, volume, vibrate }), [sound, volume, vibrate]);
  useEffect(() => unlockOnFirstTap(), []);

  useEffect(() => {
    if (!root.current || !fx.current) return;
    const d = new Director(root.current, fx.current, plans, {
      you: () => "you",
      setTurn,
      setAward,
      potOf,
      handName: shownNames,
      offset: () => 0,
    });
    director.current = d;
    return () => {
      d.destroy();
      director.current = null;
    };
  }, [plans]);

  const go = useCallback(
    (to: number, keep = false) => {
      const next = Math.max(0, Math.min(last, to));
      const target = frames[next];
      if (!target) return;
      const forward = next === at + 1;
      director.current?.prepare(
        forward ? faceUp(frame.view, holds) : null,
        faceUp(target.view, holds),
        forward ? target.events : [],
      );
      setStep(next);
      setPlaying(keep && next < last);
    },
    [frames, frame, at, last, holds],
  );
  useLayoutEffect(() => {
    void view;
    director.current?.play();
  }, [view]);

  // More of the hand has come: carry on from where the table is.
  const seen = useRef(last);
  useEffect(() => {
    if (last === seen.current) return;
    const grown = last > seen.current;
    seen.current = last;
    setNote(null);
    if (!grown) {
      setStep(last);
      return;
    }
    if (reducedMotion()) go(last);
    else go(at + 1, true);
  }, [last, at, go]);
  useEffect(() => {
    if (!playing || at >= last) return;
    const timer = setTimeout(
      () => go(at + 1, true),
      at === 0 ? 260 : holdFor(frame, frames[at + 1]),
    );
    return () => clearTimeout(timer);
  }, [playing, at, last, frame, frames, go]);
  useEffect(() => {
    if (!playing) setTurn(view.hand?.phase === "done" ? null : (view.hand?.toAct ?? null));
  }, [playing, view]);

  // ---- the end ----
  const over = played.over !== null && ended;
  const settled = useRef(onSettled);
  settled.current = onSettled;
  const paid = awardStep !== null && awardStep !== "";
  useEffect(() => {
    if (!over) return;
    // The pot going over is the last thing to see. If it never does, don't keep them waiting.
    const wait = reducedMotion() ? 500 : paid ? 900 : 9000;
    const timer = setTimeout(() => settled.current?.(), wait);
    return () => clearTimeout(timer);
  }, [over, paid]);
  const awards = useMemo(() => {
    if (view.hand?.phase !== "done") return [];
    const log = frames.slice(0, at + 1).flatMap((f) => f.events.map((event) => ({ event })));
    const all = results(view.hand, log);
    return all.filter((a) => a.step === (awardStep ?? all[0]?.step));
  }, [view, frames, at, awardStep]);

  // ---- size ----
  const seats = view.seats.length;
  useLayoutEffect(() => {
    const el = space.current;
    if (!el) return;
    const size = () => {
      const f = fitTable(el.clientWidth, el.clientHeight, phone);
      if (!f.width) return;
      el.style.setProperty("--table-width", `${f.width}px`);
      el.style.setProperty("--table-height", `${f.height}px`);
      el.style.setProperty("--table-scale", String(f.scale));
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(el);
    return () => observer.disconnect();
  }, [phone]);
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
  }, [played.players, me?.avatar]);

  // ---- your turn ----
  const hand = view.hand;
  const options = hand?.options?.kind === "bet" ? hand.options : null;
  const yours = !!onAct && ended && !played.over && turn === "you" && !!options;
  const bar = useMemo(() => {
    if (!options || !hand) return null;
    const mine = hand.seats.find((s) => s.id === "you")?.committed ?? 0;
    // More than anybody could call is the same bet, so that's where the slider ends.
    const reach = Math.max(
      ...hand.seats.filter((s) => s.id !== "you" && !s.folded).map((s) => s.committed + s.stack),
    );
    const capped = { ...options, maxTo: Math.min(options.maxTo, Math.max(options.minTo, reach)) };
    const { smallBlind, bigBlind } = view.settings.stakes;
    const spot = spotFrom(capped, mine, smallBlind);
    const preflop = !hand.boards[0]?.length;
    const sizes = quickSizes(spot, preflop ? settings.preflopSizes : settings.postflopSizes, {
      preflop,
      bigBlind,
      potTotal: hand.potTotal,
    });
    return { spot, sizes, step: settings.stepBigBlinds * bigBlind };
  }, [options, hand, view.settings, settings]);

  const [who, setWho] = useState<string | null>(null);
  const [story, setStory] = useState(false);
  const stops = useMemo(() => stopsOf(frames), [frames]);
  const prev = [...stops].reverse().find((i) => i < at);
  const next = stops.find((i) => i > at);
  const again = () => {
    go(1);
    setPlaying(true);
  };

  const failed = yours && error;
  const saying = failed
    ? error
    : note?.text
      ? note.text
      : yours && options
        ? options.toCall > 0
          ? `${money(options.toCall / 100)} to call, ${money((hand?.potTotal ?? 0) / 100)} in the middle`
          : "Your move"
        : sizeText(frame.text);

  return (
    <section
      className="room tr-room sb-room"
      data-turn={yours ? "you" : "none"}
      data-over={(over && !replay) || undefined}
      data-felt={settings.felt}
      data-back={settings.cardBack}
      data-suits={settings.fourColour ? "four" : "two"}
      aria-label="The table"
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
            awards={awards}
            pot={potOf(view)}
            onSeat={setWho}
            onEmpty={() => {}}
            onMine={() => setWho("you")}
          />
        </PlansContext.Provider>
      </div>
      <div className="fx" ref={fx} aria-hidden="true" />
      <div className="tr-bar">
        {replay ? (
          <button
            type="button"
            className="tr-ib"
            aria-label="Back one action"
            disabled={prev === undefined}
            onClick={() => prev !== undefined && go(prev)}
          >
            <Icon name="stepBack" />
          </button>
        ) : (
          <span className="sb-gap" />
        )}
        <button
          type="button"
          className="tr-now"
          aria-label="The action so far"
          onClick={() => setStory(true)}
        >
          <span className="sb-say" data-err={failed || note?.err || undefined}>
            {saying}
            <Icon name="list" />
          </span>
        </button>
        {!ended && playing ? (
          <button type="button" className="tr-hurry" onClick={() => go(last)}>
            Skip
          </button>
        ) : replay && ended ? (
          <button type="button" className="tr-ib" aria-label="Play the hand again" onClick={again}>
            <Icon name="replay" />
          </button>
        ) : replay ? (
          <button
            type="button"
            className="tr-ib"
            aria-label="Forward one action"
            onClick={() => next !== undefined && go(next)}
          >
            <Icon name="stepOn" />
          </button>
        ) : (
          <span className="sb-gap" />
        )}
      </div>
      {onAct && (
        <div className="dock sb-dock">
          {yours && bar ? (
            <BetControl
              key={`${played.frames.length}:${last}:${tries}`}
              spot={bar.spot}
              sizes={bar.sizes}
              step={bar.step}
              active
              onNote={setNote}
              onAct={onAct}
            />
          ) : (
            children
          )}
        </div>
      )}
      {story && <Story played={played} onClose={() => setStory(false)} />}
      {who && played.players[who] && (
        <PlayerSheet played={played} id={who} onClose={() => setWho(null)} />
      )}
    </section>
  );
}
