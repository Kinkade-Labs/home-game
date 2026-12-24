/**
 * The frame every run is played in: the way out and how far along you are at the top, the table,
 * the words, and the dock under your thumb. On a phone the table sits above the words and shrinks
 * to a strip when it scrolls away; on a desktop it stands on the left while the words run past.
 */
import type { Question, SpotAt } from "@home-game/training";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import { useMe } from "../me";
import { DockProvider, useDocked } from "./dock";
import { Icon } from "./icons";
import { type PlayedSpot, playSpot } from "./kit/spot";
import { SpotStrip, SpotTable } from "./spot-table";
import type { Change } from "./story";
import { TypeSprite } from "./type-badge";

const dealt = new WeakMap<SpotAt, PlayedSpot | Error>();
/** A spot, dealt once and kept: the same `SpotAt` is always the same table. */
export function played(at: SpotAt | undefined): PlayedSpot | null {
  if (!at) return null;
  let out = dealt.get(at);
  if (!out) {
    try {
      out = playSpot(at);
    } catch (error) {
      out = error as Error;
      console.error(error);
    }
    dealt.set(at, out);
  }
  return out instanceof Error ? null : out;
}

const stops = new WeakMap<Question, SpotAt>();
/** The table a question is asked at: its own stop in the hand (`at`), or the table as it's given. */
export function askedAt(question: Question | undefined, table: SpotAt | undefined) {
  if (!question?.at || !table) return table;
  let stop = stops.get(question);
  if (stop?.spot !== table.spot) {
    stop = { spot: table.spot, at: question.at };
    stops.set(question, stop);
  }
  return stop;
}

/** What the button says when the next question is further on in the same hand. */
export function onTo(from: PlayedSpot | null, to: PlayedSpot | null): string | null {
  // Two questions can stop at the same place: that's only the next question.
  if (!from || !to || from.frames.length === to.frames.length) return null;
  const card = { pre: "", flop: "See the flop", turn: "See the turn", river: "See the river" };
  return from.board.length < to.board.length ? card[to.street] : "Play on";
}

export interface Shown {
  played: PlayedSpot;
  change?: Change | null;
}
const StageContext = createContext<(shown: Shown | null) => void>(() => {});

/** Puts something else on the table while mounted (a what-if's own spot). */
export function useStage(shown: Shown | null) {
  const set = useContext(StageContext);
  useLayoutEffect(() => {
    if (!shown) return;
    set(shown);
  }, [set, shown]);
  useLayoutEffect(() => () => set(null), [set]);
}

interface StageProps {
  /** Where the way out goes. */
  exit: string;
  title: ReactNode;
  /** Steps in all, and the one you're on (0 is before the first). */
  steps: number;
  at: number;
  /** The table for this step. */
  table: PlayedSpot | null;
  /** Changes when the words are a new page: back to the top. */
  page: string;
  /** What the dock does when nothing's being asked. */
  next: { label: string; run: () => void; quiet?: boolean } | null;
  second?: ReactNode;
  back?: () => void;
  children: ReactNode;
}

export function Stage(props: StageProps) {
  return (
    <DockProvider>
      <StageIn {...props} />
    </DockProvider>
  );
}

function StageIn({
  exit,
  title,
  steps,
  at,
  table,
  page,
  next,
  second,
  back,
  children,
}: StageProps) {
  const { me } = useMe();
  const [over, setOver] = useState<Shown | null>(null);
  const shown = useMemo<Shown | null>(
    () => over ?? (table ? { played: table } : null),
    [over, table],
  );
  const pane = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const on = shown !== null;

  // The strip stands in once most of the table has gone under the top bar.
  useEffect(() => {
    const el = pane.current;
    if (!on || !el || typeof IntersectionObserver !== "function") {
      setAway(false);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) =>
        setAway(!!entry && entry.intersectionRatio < 0.3 && entry.boundingClientRect.top < 0),
      { threshold: [0, 0.3, 0.6], rootMargin: "-52px 0px 0px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [on]);

  useLayoutEffect(() => {
    void page;
    if (!navigator.userAgent.includes("jsdom")) scrollTo(0, 0);
  }, [page]);

  const { shown: docked, run } = useDocked();
  // What the dock would answer is still under the fold: it takes you there first.
  const words = useRef<HTMLElement>(null);
  const [below, setBelow] = useState(false);
  const asked = docked?.label;
  useEffect(() => {
    void page;
    void asked;
    const look = () => {
      const el = words.current?.querySelector("[data-dock]");
      setBelow(!!el && el.getBoundingClientRect().top > innerHeight - 170);
    };
    look();
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    return () => {
      removeEventListener("scroll", look);
      removeEventListener("resize", look);
    };
  }, [page, asked]);
  const readOn = () =>
    words.current
      ?.querySelector("[data-dock]")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });

  const main = docked ?? (next ? { label: next.label, ready: true } : null);
  const press = docked ? (below ? readOn : run) : next?.run;

  const keys = useRef({ press, ready: main?.ready, back });
  keys.current = { press, ready: (docked && below) || main?.ready, back };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      // The slider keeps its arrows; Enter there means that's the size.
      const slid = e.key === "Enter" && t?.matches?.("input[type=range]");
      if (!slid && t?.matches?.("input, textarea, select")) return;
      const k = keys.current;
      // Enter on a button is that button's own, once: on the answer you've already picked, it's in.
      const own = t?.closest?.("button, a, summary");
      const picked = own?.matches('[role="radio"][aria-checked="true"]');
      if ((e.key === "Enter" && (!own || picked)) || e.key === "ArrowRight") {
        if (k.ready) {
          e.preventDefault();
          k.press?.();
        }
      } else if (e.key === "ArrowLeft" && k.back) {
        e.preventDefault();
        k.back();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  return (
    <div
      className="tr tr-play"
      data-table={on || undefined}
      data-suits={me?.settings?.fourColour ? "four" : "two"}
    >
      <TypeSprite />
      <header className="tr-top">
        <Link className="tr-ib" to={exit} aria-label="Leave">
          <Icon name="close" />
        </Link>
        <div className="mid">
          <b>{title}</b>
          <div
            className="tr-steps"
            role="progressbar"
            aria-label="How far along"
            aria-valuemin={0}
            aria-valuemax={steps}
            aria-valuenow={at}
          >
            {Array.from({ length: steps }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: dashes, always the same ones.
              <i key={i} data-on={i < at || undefined} data-now={i === at - 1 || undefined} />
            ))}
          </div>
        </div>
        <span className="of fig">
          {Math.min(Math.max(at, 0), steps)}/{steps}
        </span>
      </header>
      {on && away && (
        <SpotStrip played={shown.played} onClick={() => scrollTo({ top: 0, behavior: "smooth" })} />
      )}
      <div className="tr-cols">
        {on && (
          <div className="tr-pane" ref={pane}>
            <SpotTable played={shown.played} change={shown.change} />
          </div>
        )}
        <main className="tr-words" ref={words}>
          <StageContext.Provider value={setOver}>
            <div className="tr-page" key={page}>
              {children}
            </div>
          </StageContext.Provider>
          <div className="tr-dock">
            {back ? (
              <button type="button" className="tr-ib" aria-label="Back" onClick={back}>
                <Icon name="back" />
              </button>
            ) : (
              <span />
            )}
            {docked && below ? (
              <button type="button" className="tr-btn on" onClick={readOn}>
                Read on
                <Icon name="down" />
              </button>
            ) : (
              main &&
              (docked?.quiet ? (
                <span className="tr-dock-says">{docked.label}</span>
              ) : (
                <button
                  type="button"
                  className={next?.quiet && !docked ? "tr-btn" : "tr-btn primary"}
                  disabled={!main.ready}
                  onClick={press}
                >
                  {main.label}
                </button>
              ))
            )}
            {second}
          </div>
        </main>
      </div>
    </div>
  );
}
