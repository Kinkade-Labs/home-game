/**
 * Reps: spots one after another, each its own short run of questions (and a what-if, when it has
 * one), then how it went by idea, and the ones you missed again. Give it any list of drills: a
 * lesson's, a module's checkpoint, or a session picked some other way.
 */
import type { DrillItem, Question } from "@home-game/training";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMe } from "../me";
import { useContent } from "./content";
import type { Given, Mark } from "./marks";
import { answerWords } from "./marks";
import { GoContext, newGo } from "./order";
import { type KeptDrills, keepDrills, readDrills, useProgress } from "./progress";
import { QuestionCard, useAmounts, VerdictMark } from "./question";
import { askedAt, onTo, played, Stage } from "./stage";
import { Inline } from "./text";
import { WhatIfRun } from "./what-if";
import { plural } from "./words";

export interface DrillRun {
  title: string;
  /** Their ids are what the answers are kept under (`drillKey`), so unique across the curriculum. */
  items: DrillItem[];
  /** Where leaving goes. */
  exit: string;
  /** After the score: where to next. */
  then?: { label: string; to: string };
  /** Said under the score: where this is on a route. */
  note?: string;
  /** What a run left halfway is kept as in this browser, and which one it was if that name's shared. */
  keep?: { as: string; of?: string };
  /** Got to an item; `done` once they've all been through. For a checkpoint's progress. */
  onReach?: (item: number, done: boolean) => void;
}

interface Result {
  item: DrillItem;
  marks: { concepts: string[]; mark: Mark }[];
}

const scoreOf = (r: Result) =>
  r.marks.length ? r.marks.reduce((sum, m) => sum + m.mark.score, 0) / r.marks.length : 0;
const missed = (r: Result) => r.marks.length === 0 || scoreOf(r) < 0.75;

/** The run as it was left, if every hand in it is still here. */
function leftAt(kept: KeptDrills | null, items: DrillItem[]) {
  const find = (id: string) => items.find((i) => i.id === id);
  if (!kept || kept.items.join() !== items.map((i) => i.id).join()) return null;
  return {
    ...kept,
    queue: kept.queue.flatMap((id) => find(id) ?? []),
    results: kept.results.flatMap(({ id, marks }) => {
      const item = find(id);
      return item ? [{ item, marks }] : [];
    }),
  };
}

export function DrillPlayer({ title, items, exit, then, note, keep, onReach }: DrillRun) {
  const { me } = useMe();
  const who = me?.username ?? "";
  const [left] = useState(() => (keep ? leftAt(readDrills(who, keep.as, keep.of), items) : null));
  const [queue, setQueue] = useState(left?.queue ?? items);
  const [round, setRound] = useState(left?.round ?? 0);
  const [at, setAt] = useState(left?.at ?? 0);
  const [q, setQ] = useState(left?.q ?? 0);
  const [answers, setAnswers] = useState<Record<string, Given | null>>(left?.answers ?? {});
  const [marks, setMarks] = useState<Result["marks"]>(left?.marks ?? []);
  const [results, setResults] = useState<Result[]>(left?.results ?? []);
  const [ran, setRan] = useState(left?.ran ?? false);
  const progress = useProgress();
  const navigate = useNavigate();
  const since = useRef(Date.now());
  const [go] = useState(() => left?.go ?? newGo());

  // Leaving halfway (a call, a reload, the back button) comes back to the same hand.
  const slot = keep?.as;
  const which = keep?.of;
  useEffect(() => {
    if (!slot) return;
    const begun = at > 0 || round > 0 || Object.keys(answers).length > 0;
    if (at >= queue.length) keepDrills(who, slot, null);
    else if (begun)
      keepDrills(who, slot, {
        of: which,
        items: items.map((i) => i.id),
        queue: queue.map((i) => i.id),
        results: results.map((r) => ({ id: r.item.id, marks: r.marks })),
        round,
        at,
        q,
        answers,
        marks,
        ran,
        go,
      });
  }, [who, slot, which, items, queue, results, round, at, q, answers, marks, ran, go]);

  const item = queue[at];
  // Each question at its own point in the hand.
  const table = played(askedAt(item?.questions[q], item?.table));

  if (!items.length)
    return (
      <Stage
        exit={exit}
        title={title}
        steps={0}
        at={0}
        table={null}
        page="none"
        next={{ label: "Back", run: () => navigate(exit) }}
      >
        <p className="tr-lead">No drills here yet.</p>
      </Stage>
    );

  if (!item) {
    const again = results.filter(missed).map((r) => r.item);
    const redo = () => {
      setQueue(again);
      setRound(round + 1);
      setAt(0);
      setQ(0);
      setAnswers({});
      setMarks([]);
      setResults([]);
      setRan(false);
    };
    return (
      <Stage
        exit={exit}
        title={title}
        steps={queue.length}
        at={queue.length}
        table={null}
        page={`score${round}`}
        next={
          again.length
            ? {
                label: `Redo the ${again.length === 1 ? "one" : again.length} you missed`,
                run: redo,
              }
            : then
              ? { label: then.label, run: () => navigate(then.to) }
              : { label: "Done", run: () => navigate(exit) }
        }
        second={
          again.length ? (
            <button type="button" className="tr-btn" onClick={() => navigate(then?.to ?? exit)}>
              {then?.label ?? "Done"}
            </button>
          ) : undefined
        }
      >
        <Score results={results} round={round} />
        {note && <p className="tr-foot-note">{note}</p>}
      </Stage>
    );
  }

  const question = item.questions[q];
  const answered = question ? answers[question.id] !== undefined : true;
  const moreAsked = q < item.questions.length - 1;
  const whatIfNow = !!item.whatIf && !question;
  const after = played(askedAt(item.questions[q + 1], item.table));

  const finish = () => {
    const result = { item, marks };
    if (marks.length)
      progress.answer(
        {
          item: item.id,
          kind: "drill",
          concepts: [...new Set(marks.flatMap((m) => m.concepts))].slice(0, 8),
          score: Number(scoreOf(result).toFixed(3)),
        },
        Math.min(300 * marks.length, (Date.now() - since.current) / 1000),
      );
    since.current = Date.now();
    onReach?.(at + 1, at + 1 >= queue.length);
    setResults([...results, result]);
    setAnswers({});
    setMarks([]);
    setRan(false);
    setQ(0);
    setAt(at + 1);
  };
  const answer = (asked: Question, given: Given | null, mark: Mark | null) => {
    setAnswers((a) => ({ ...a, [asked.id]: given }));
    if (mark) setMarks((m) => [...m, { concepts: asked.concepts, mark }]);
  };

  return (
    <Stage
      exit={exit}
      title={title}
      steps={queue.length}
      at={at + 1}
      table={table}
      page={`${round}.${at}.${whatIfNow ? "w" : q}`}
      next={
        whatIfNow && !ran
          ? null
          : {
              label:
                moreAsked || (item.whatIf && !whatIfNow)
                  ? moreAsked
                    ? (onTo(table, after) ?? "Next question")
                    : "What if…"
                  : at + 1 >= queue.length
                    ? "How did I do?"
                    : "Next hand",
              run: () => (moreAsked || (item.whatIf && !whatIfNow) ? setQ(q + 1) : finish()),
            }
      }
    >
      {item.questions.slice(0, q).map((asked) => (
        <Said key={asked.id} question={asked} given={answers[asked.id] ?? null} item={item} />
      ))}
      <GoContext.Provider value={`${go}${round}|${item.id}`}>
        {question && (
          <QuestionCard
            key={question.id}
            question={question}
            played={table}
            given={answers[question.id]}
            onAnswer={(g, m) => answer(question, g, m)}
            onSkip={answered ? undefined : () => answer(question, null, null)}
          />
        )}
        {whatIfNow && item.whatIf && (
          <WhatIfRun
            whatIf={item.whatIf}
            answers={answers}
            onAnswer={answer}
            seen={ran}
            onSeen={() => setRan(true)}
          />
        )}
      </GoContext.Provider>
    </Stage>
  );
}

const WHEN = {
  pre: "Before the flop",
  flop: "On the flop",
  turn: "On the turn",
  river: "On the river",
};

/** A question earlier in the same hand, in one line. */
function Said({
  question,
  given,
  item,
}: {
  question: Question;
  given: Given | null;
  item: DrillItem;
}) {
  const spot = played(askedAt(question, item.table));
  const amounts = useAmounts(question, spot);
  const words = given ? answerWords(question, given, amounts.words) : "";
  if (!words) return null;
  return (
    <p className="tr-before">
      <span>
        {question.at && spot && item.questions.length > 1
          ? `${WHEN[spot.street]} you said `
          : "You said "}
        <b>
          <Inline text={words} plain />
        </b>
      </span>
    </p>
  );
}

function Score({ results, round }: { results: Result[]; round: number }) {
  const { glossary } = useContent();
  const ideas = useMemo(() => {
    const by = new Map<string, { score: number; of: number }>();
    for (const r of results)
      for (const { concepts, mark } of r.marks)
        for (const c of concepts) {
          const was = by.get(c) ?? { score: 0, of: 0 };
          by.set(c, { score: was.score + mark.score, of: was.of + 1 });
        }
    return [...by].sort((a, b) => a[1].score / a[1].of - b[1].score / b[1].of);
  }, [results]);
  const right = results.filter((r) => !missed(r)).length;
  const all = right === results.length;
  return (
    <div className="tr-score">
      <p className="tr-kicker">{round ? "Second look" : "That's the set"}</p>
      <h1>
        <b className="fig">{right}</b> of <b className="fig">{results.length}</b>
      </h1>
      <p className="tr-lead">
        {all
          ? "Every one. Come back to these in a few days and see if they stuck."
          : right === 0
            ? "A rough run. Read the reasons once more, then go again."
            : "The misses are the useful part. Go again while they're fresh."}
      </p>
      <ul className="hands" aria-label="Hand by hand">
        {results.map((r, i) => {
          const s = scoreOf(r);
          return (
            <li key={r.item.id}>
              <VerdictMark verdict={!missed(r) ? "best" : s >= 0.4 ? "fine" : "wrong"} />
              <span className="fig">{i + 1}</span>
            </li>
          );
        })}
      </ul>
      {ideas.length > 0 && (
        <section>
          <h2>By idea</h2>
          <ul className="ideas">
            {ideas.map(([id, { score, of }]) => {
              const share = score / of;
              const term = glossary.find((g) => g.id === id)?.term ?? id.replaceAll("-", " ");
              return (
                <li key={id}>
                  <span>{term.charAt(0).toUpperCase() + term.slice(1)}</span>
                  {/* One or two answers don't say anything about you. */}
                  <small>
                    {of < 3
                      ? ""
                      : share >= 0.85
                        ? "Solid"
                        : share >= 0.5
                          ? "Coming along"
                          : "Needs work"}
                  </small>
                  <b className="fig">
                    {Number(score.toFixed(1))}/{of}
                  </b>
                  <i style={{ "--pct": `${share * 100}%` } as React.CSSProperties} />
                </li>
              );
            })}
          </ul>
          <p className="tr-foot-note">Counted across {plural(results.length, "hand")}.</p>
        </section>
      )}
    </div>
  );
}
