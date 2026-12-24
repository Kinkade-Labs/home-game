/**
 * Math reps, one after another for as long as you like: a tap or the keypad, the worked answer, the
 * slip that got you there if it's a known one, and the next. The hands are dealt by the worker, a
 * couple ahead, so "next" is always there.
 */
import type { Card } from "@home-game/dealer";
import {
  DRILL_KINDS,
  type DrillKind,
  type DrillLevel,
  type MathDrill,
} from "@home-game/training/poker";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMe } from "../../me";
import { Icon } from "../icons";
import { type Given, type Mark, markOf, unitText, verdictWords } from "../marks";
import { useProgress } from "../progress";
import { VerdictMark } from "../question";
import { Cards, Inline, Prose } from "../text";
import { work } from "../tools/work";
import { plural } from "../words";

// ---- what to deal ----

export interface MathSet {
  /** None: a bit of everything. */
  kinds: DrillKind[];
  level: DrillLevel;
  timer: boolean;
}
export const LEVELS: { id: DrillLevel; label: string }[] = [
  { id: 1, label: "Easy" },
  { id: 2, label: "Normal" },
  { id: 3, label: "Tricky" },
];
const KINDS = DRILL_KINDS.map((d) => d.kind);
const titleOf = (kind: DrillKind) => DRILL_KINDS.find((d) => d.kind === kind)?.title ?? kind;
const KEPT = "training:math";

export function setIn(q: URLSearchParams): MathSet {
  const kinds = (q.get("k") ?? "")
    .split(".")
    .filter((k): k is DrillKind => KINDS.includes(k as DrillKind));
  const level = Number(q.get("l"));
  return { kinds, level: level === 2 || level === 3 ? level : 1, timer: q.has("t") };
}
const queryOf = (s: MathSet) => {
  const q = new URLSearchParams({ l: String(s.level) });
  if (s.kinds.length) q.set("k", s.kinds.join("."));
  if (s.timer) q.set("t", "1");
  return q.toString();
};
export const mathPath = (s: MathSet) => `/training/drills/math?${queryOf(s)}`;
/** What they had last time. */
export function readMath(): MathSet {
  try {
    return setIn(new URLSearchParams(localStorage.getItem(KEPT) ?? ""));
  } catch {
    return setIn(new URLSearchParams());
  }
}

/** Deals two ahead. The kinds take turns, so one doesn't come twice running if there's a choice. */
function useDeal({ kinds, level }: MathSet) {
  const key = `${kinds.join()}/${level}`;
  const [now, setNow] = useState<{ drill: MathDrill; n: number } | null>(null);
  const round = useRef<DrillKind[]>([]);
  const lastKind = useRef<DrillKind | null>(null);
  const ahead = useRef<Promise<MathDrill>[]>([]);
  const turn = useRef(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` is the kinds and the level.
  const fill = useCallback(() => {
    while (ahead.current.length < 2) {
      if (!round.current.length) {
        const from = [...(kinds.length ? kinds : KINDS)];
        for (let i = from.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [from[i], from[j]] = [from[j] as DrillKind, from[i] as DrillKind];
        }
        if (from.length > 1 && from[0] === lastKind.current) from.push(from.shift() as DrillKind);
        round.current = from;
      }
      const kind = round.current.shift() as DrillKind;
      lastKind.current = kind;
      ahead.current.push(work("drill", kind, level, Math.floor(Math.random() * 2 ** 31)));
    }
  }, [key]);
  const next = useCallback(async () => {
    const mine = ++turn.current;
    fill();
    const drill = await (ahead.current.shift() as Promise<MathDrill>);
    fill();
    if (mine === turn.current) setNow((was) => ({ drill, n: (was?.n ?? 0) + 1 }));
  }, [fill]);
  useEffect(() => {
    round.current = [];
    ahead.current = [];
    next();
  }, [next]);
  return { now, next };
}

// ---- the run ----

interface Tally {
  kind: DrillKind;
  score: number;
}
const RIGHT = 0.75;
/** What the clock gives you: about what a table does before somebody sighs. */
const CLOCK = 20;

export function MathRun() {
  const { me } = useMe();
  const [q] = useSearchParams();
  const [set] = useState(() => setIn(q));
  useEffect(() => {
    try {
      localStorage.setItem(KEPT, queryOf(set));
    } catch {
      // Not kept: they pick again next time.
    }
  }, [set]);
  const { now, next } = useDeal(set);
  const { answer: keep } = useProgress();
  const [done, setDone] = useState<Tally[]>([]);
  const [over, setOver] = useState(false);
  const streak = (() => {
    const miss = done.findLastIndex((d) => d.score < RIGHT);
    return done.length - 1 - miss;
  })();
  const title = set.kinds.length === 1 ? titleOf(set.kinds[0] as DrillKind) : "Quick math";
  return (
    <div className="tr tr-play dh-run" data-suits={me?.settings?.fourColour ? "four" : "two"}>
      <header className="tr-top">
        <Link className="tr-ib" to="/training/drills" aria-label="Leave">
          <Icon name="close" />
        </Link>
        <div className="mid">
          <b>{title}</b>
        </div>
        {done.length > 0 && !over && (
          <span className="dh-streak" role="status">
            {streak >= 2 ? (
              <>
                <b className="fig">{streak}</b> in a row
              </>
            ) : (
              <>
                <b className="fig">{done.filter((d) => d.score >= RIGHT).length}</b> of{" "}
                <span className="fig">{done.length}</span>
              </>
            )}
          </span>
        )}
      </header>
      <div className="tr-words">
        {over ? (
          <Summary
            done={done}
            again={() => {
              setDone([]);
              setOver(false);
              next();
            }}
          />
        ) : now ? (
          <Rep
            key={now.n}
            drill={now.drill}
            clock={set.timer}
            named={set.kinds.length !== 1}
            onAnswer={(mark, seconds) => {
              const { kind, question } = now.drill;
              setDone((d) => [...d, { kind, score: mark?.score ?? 0 }]);
              if (mark)
                keep(
                  {
                    item: `math:${kind}`,
                    kind: "drill",
                    concepts: question.concepts,
                    score: Number(mark.score.toFixed(3)),
                  },
                  Math.min(120, seconds),
                );
            }}
            onNext={next}
            onStop={done.length ? () => setOver(true) : undefined}
          />
        ) : (
          <p className="tr-wait">Dealing…</p>
        )}
      </div>
    </div>
  );
}

function Rep({
  drill,
  clock,
  named,
  onAnswer,
  onNext,
  onStop,
}: {
  drill: MathDrill;
  clock: boolean;
  /** Says which kind it is: the title already does when there's only one. */
  named: boolean;
  onAnswer: (mark: Mark | null, seconds: number) => void;
  onNext: () => void;
  onStop?: () => void;
}) {
  const { question } = drill;
  const [given, setGiven] = useState<Given | null | undefined>(undefined);
  const [text, setText] = useState("");
  const [hint, setHint] = useState(false);
  const [late, setLate] = useState(false);
  const [took, setTook] = useState(0);
  const since = useRef(performance.now());
  const answered = given !== undefined;
  const mark = given ? markOf(question, given) : null;

  const answer = (g: Given | null) => {
    if (answered) return;
    const seconds = (performance.now() - since.current) / 1000;
    setTook(seconds);
    setGiven(g);
    onAnswer(g ? markOf(question, g) : null, seconds);
  };
  const type = (k: string) =>
    setText((t) =>
      k === "back" ? t.slice(0, -1) : k === "." && t.includes(".") ? t : (t + k).slice(0, 6),
    );
  const lock = () => {
    const value = Number.parseFloat(text);
    if (Number.isFinite(value)) answer({ kind: "number", value });
  };

  useEffect(() => {
    if (!clock || answered) return;
    const t = setTimeout(() => setLate(true), CLOCK * 1000);
    return () => clearTimeout(t);
  }, [clock, answered]);

  const run = useRef<(e: KeyboardEvent) => void>(() => {});
  run.current = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
    const onButton = (e.target as HTMLElement | null)?.closest?.("button, a, summary");
    if (answered) {
      if ((e.key === "Enter" && !onButton) || e.key === "ArrowRight") {
        e.preventDefault();
        onNext();
      }
    } else if (question.kind === "choice") {
      const o = question.options[Number(e.key) - 1] ?? question.options["abcdef".indexOf(e.key)];
      if (o) answer({ kind: "choice", option: o.id });
    } else if (question.kind === "number") {
      if (/^[\d.]$/.test(e.key)) type(e.key);
      else if (e.key === "Backspace") type("back");
      else if (e.key === "Enter" && !onButton) {
        e.preventDefault();
        lock();
      }
    }
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => run.current(e);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  // The answer starts at its top, not wherever the options were.
  useEffect(() => {
    if (!navigator.userAgent.includes("jsdom")) scrollTo(0, 0);
  }, []);

  return (
    <>
      {clock && !answered && (
        <div className="dh-clock" aria-hidden="true">
          <i style={{ animationDuration: `${CLOCK}s` }} />
        </div>
      )}
      <div className="tr-page">
        <section className="tr-q" data-asking={!answered || undefined} aria-label="Question">
          {named && <p className="tr-kicker">{titleOf(drill.kind)}</p>}
          <Shown show={drill.show} prompt={question.prompt} />
          <Prose text={question.prompt} className="ask" />
          {!answered && (
            <>
              {question.kind === "choice" ? (
                <div
                  className="dh-options"
                  data-short={question.options.every((o) => o.label.length < 9) || undefined}
                >
                  {question.options.map((o) => (
                    <button
                      type="button"
                      key={o.id}
                      onClick={() => answer({ kind: "choice", option: o.id })}
                    >
                      <Inline text={o.label} plain />
                    </button>
                  ))}
                </div>
              ) : question.kind === "number" ? (
                <Keypad text={text} unit={question.unit} type={type} lock={lock} />
              ) : null}
              <div className="tr-q-foot">
                {question.hint && !hint && (
                  <button type="button" className="tr-quiet" onClick={() => setHint(true)}>
                    Give me a hint
                  </button>
                )}
                <button type="button" className="tr-quiet skip" onClick={() => answer(null)}>
                  Show me instead
                </button>
              </div>
              {(hint || late) && (
                <p className="tr-hint" role="status">
                  {hint && question.hint ? (
                    <Inline text={question.hint} />
                  ) : (
                    "That's about as long as a table gives you. Finish it anyway."
                  )}
                </p>
              )}
            </>
          )}
          {answered && (
            <Worked drill={drill} given={given} mark={mark} took={clock && mark ? took : null} />
          )}
        </section>
      </div>
      {answered && (
        <div className="tr-dock">
          <button type="button" className="tr-btn primary" onClick={onNext}>
            Next
          </button>
          {onStop && (
            <button type="button" className="tr-btn" onClick={onStop}>
              That'll do
            </button>
          )}
        </div>
      )}
    </>
  );
}

/** The slip that leads to what they said, if it's one people make. */
export function slipOf(drill: MathDrill, given: Given): string | null {
  const { question, traps } = drill;
  if (question.kind === "choice" && given.kind === "choice") {
    const o = question.options.find((x) => x.id === given.option);
    return o && o.verdict !== "best" ? o.why : null;
  }
  if (question.kind !== "number" || given.kind !== "number") return null;
  if (markOf(question, given).verdict === "best") return null;
  const near = Math.max(question.within, 0.5);
  const [slip] = traps
    .filter((t) => typeof t.value === "number" && Math.abs(t.value - given.value) <= near)
    .sort(
      (a, b) => Math.abs(Number(a.value) - given.value) - Math.abs(Number(b.value) - given.value),
    );
  return slip?.mistake ?? null;
}

function Worked({
  drill,
  given,
  mark,
  took,
}: {
  drill: MathDrill;
  given: Given | null;
  mark: Mark | null;
  took: number | null;
}) {
  const { question } = drill;
  const right: ReactNode =
    question.kind === "number" ? (
      unitText(question.answer, question.unit)
    ) : question.kind === "choice" ? (
      <Inline text={question.options.find((o) => o.verdict === "best")?.label ?? ""} plain />
    ) : null;
  const said: ReactNode =
    given?.kind === "number" && question.kind === "number" ? (
      unitText(given.value, question.unit)
    ) : given?.kind === "choice" && question.kind === "choice" ? (
      <Inline text={question.options.find((o) => o.id === given.option)?.label ?? ""} plain />
    ) : null;
  const slip = given ? slipOf(drill, given) : null;
  return (
    <div className="tr-result">
      <div className="tr-verdict" data-v={mark?.verdict ?? "none"} data-fresh role="status">
        {mark && <VerdictMark verdict={mark.verdict} />}
        <div>
          <h3>
            {mark ? (
              question.kind === "choice" ? (
                mark.verdict === "best" ? (
                  "That's it"
                ) : (
                  "Not this one"
                )
              ) : (
                verdictWords(question, mark)
              )
            ) : (
              <>It's {right}</>
            )}
          </h3>
          {mark && (
            <p className="you">
              You: <b>{said}</b>
              {(mark.verdict !== "best" || question.kind === "number") && (
                <>
                  {" "}
                  · it's <b>{right}</b>
                </>
              )}
              {took !== null && <> · {plural(Math.max(1, Math.round(took)), "second")}</>}
            </p>
          )}
          {slip && <Prose text={slip} />}
        </div>
      </div>
      <section className="tr-reason">
        <h4>How it works out</h4>
        <Prose text={question.explain} />
      </section>
    </div>
  );
}

/** The cards, large, when the question doesn't already have them in it. */
function Shown({ show, prompt }: { show: MathDrill["show"]; prompt: string }) {
  if (!show) return null;
  const all = [show.hand, show.villain, show.board].flatMap((c) => c ?? []);
  if (all.every((c) => prompt.includes(c)) && (!show.range || prompt.includes(show.range)))
    return null;
  const rows: [string, Card[] | undefined][] = [
    ["You", show.hand],
    ["Them", show.villain],
    ["Board", show.board],
  ];
  if (!rows.some(([, c]) => c?.length) && !show.range) return null;
  return (
    <div className="dh-show">
      {rows.map(([label, cards]) =>
        cards?.length ? (
          <p key={label}>
            <small>{label}</small>
            <Cards cards={cards} />
          </p>
        ) : null,
      )}
      {show.range && (
        <p className="range">
          <small>Their range</small>
          <span className="fig">{show.range}</span>
        </p>
      )}
    </div>
  );
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"];
const UNIT: Record<string, string> = { "%": "%", ":1": "to 1", bb: "big blinds" };

function Keypad({
  text,
  unit,
  type,
  lock,
}: {
  text: string;
  unit: string;
  type: (key: string) => void;
  lock: () => void;
}) {
  return (
    <div className="dh-pad">
      <p className="out" aria-live="polite">
        {unit === "$" && <span>$</span>}
        <b className="fig" data-empty={!text || undefined}>
          {text || "0"}
        </b>
        {unit !== "$" && unit && <span>{UNIT[unit] ?? unit}</span>}
      </p>
      <div className="keys">
        {KEYS.map((k) => (
          <button
            type="button"
            key={k}
            aria-label={k === "back" ? "Delete" : k === "." ? "Point" : k}
            onClick={() => type(k)}
          >
            {k === "back" ? <Icon name="back" /> : k}
          </button>
        ))}
      </div>
      <button type="button" className="tr-btn primary" disabled={!text} onClick={lock}>
        Lock it in
      </button>
    </div>
  );
}

function Summary({ done, again }: { done: Tally[]; again: () => void }) {
  const right = done.filter((d) => d.score >= RIGHT).length;
  let [best, run] = [0, 0];
  for (const d of done) {
    run = d.score >= RIGHT ? run + 1 : 0;
    best = Math.max(best, run);
  }
  const by = new Map<DrillKind, { right: number; of: number }>();
  for (const d of done) {
    const was = by.get(d.kind) ?? { right: 0, of: 0 };
    by.set(d.kind, { right: was.right + (d.score >= RIGHT ? 1 : 0), of: was.of + 1 });
  }
  const rows = [...by].sort((a, b) => a[1].right / a[1].of - b[1].right / b[1].of);
  return (
    <>
      <div className="tr-page">
        <div className="tr-score">
          <p className="tr-kicker">That'll do</p>
          <h1>
            <b className="fig">{right}</b> of <b className="fig">{done.length}</b>
          </h1>
          <p className="tr-lead">
            {best > 1 ? `Best run: ${best} in a row. ` : ""}
            {right === done.length
              ? "Try it a level up."
              : "Whatever's at the top of this list is what to do more of."}
          </p>
          <section>
            <h2>By kind</h2>
            <ul className="ideas">
              {rows.map(([kind, r]) => (
                <li key={kind}>
                  <span>{titleOf(kind)}</span>
                  <small />
                  <b className="fig">
                    {r.right}/{r.of}
                  </b>
                  <i style={{ "--pct": `${(r.right / r.of) * 100}%` } as React.CSSProperties} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <div className="tr-dock">
        <button type="button" className="tr-btn primary" onClick={again}>
          Keep going
        </button>
        <Link className="tr-btn" to="/training/drills">
          Done
        </Link>
      </div>
    </>
  );
}
