/**
 * A lesson, a screen at a time: the question it answers, its steps, and what to take to the table.
 * What comes after a question waits until you've answered it. It remembers where you were.
 */
import type { Block, Lesson, Module, Question } from "@home-game/training";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMe } from "../me";
import { Callout, Compare, MathBlock, Spectrum, ToolBlock } from "./blocks";
import { lessonAfter, lessonPath, useContent } from "./content";
import type { Given, Mark } from "./marks";
import { GoContext, newGo } from "./order";
import { type Kept, keepRun, readRun, useProgress } from "./progress";
import { QuestionCard } from "./question";
import { RangeBlock } from "./range-grid";
import { keepRoute, onRoute, routePath, sayRoute, useRoute } from "./route";
import { askedAt, onTo, played, Stage } from "./stage";
import { Inline, Prose } from "./text";
import { Thinking } from "./think";
import { WhatIfRun } from "./what-if";
import { plural } from "./words";

export function LessonPlayer({ module, lesson }: { module: Module; lesson: Lesson }) {
  const { me } = useMe();
  const who = me?.username ?? "";
  const progress = useProgress();
  const navigate = useNavigate();
  const { modules } = useContent();
  const { steps } = lesson;
  /** 0 is the opening, 1 to n the steps, n + 1 the takeaways. */
  const end = steps.length + 1;

  const [run, setRun] = useState<Kept>(() => {
    const kept = readRun(who, lesson.id);
    if (kept) return { go: newGo(), ...kept, step: Math.min(kept.step, steps.length) };
    // Started on another device: carry on from there, answers aside.
    const there = progress.lessons[lesson.id];
    const step = there && !there.doneAt ? Math.min(there.step, steps.length) : 0;
    return { step, answers: {}, seen: [], go: newGo() };
  });
  const at = run.step;
  const step = steps[at - 1];
  const seen = run.seen ?? [];
  const since = useRef(Date.now());

  useEffect(() => {
    if (at < end) keepRun(who, lesson.id, run);
  }, [who, lesson.id, run, at, end]);

  const go = (to: number) => {
    const next = Math.max(0, Math.min(end, to));
    since.current = Date.now();
    setRun((r) => ({ ...r, step: next }));
    if (next > at) progress.reach(lesson.id, Math.min(next, steps.length), next === end);
    if (next === end) keepRun(who, lesson.id, null);
  };

  const answer = (q: Question, given: Given | null, mark: Mark | null) => {
    setRun((r) =>
      given
        ? { ...r, answers: { ...r.answers, [q.id]: given } }
        : { ...r, seen: [...(r.seen ?? []), `skip:${q.id}`] },
    );
    if (mark)
      progress.answer(
        {
          item: `${lesson.id}.${q.id}`,
          kind: "lesson",
          concepts: q.concepts.length ? q.concepts : lesson.teaches,
          score: Number(mark.score.toFixed(3)),
        },
        Math.min(300, (Date.now() - since.current) / 1000),
      );
    since.current = Date.now();
  };
  const see = (key: string) => setRun((r) => ({ ...r, seen: [...(r.seen ?? []), key] }));
  const answers = useMemo(() => {
    const out: Record<string, Given | null> = { ...run.answers };
    for (const k of run.seen ?? []) if (k.startsWith("skip:")) out[k.slice(5)] ??= null;
    return out;
  }, [run]);

  // On a route, everything goes by it: what's next, and where leaving goes.
  const on = useRoute(lesson.id);
  const route = on?.route;
  useEffect(() => {
    if (route) keepRoute(who, route.id);
  }, [who, route]);
  const exit = on ? "/training" : `/training/${module.id}`;
  const after = on ? on.next : lessonAfter(modules, lesson.id);
  const nextPath =
    after && (route ? routePath(route, after) : lessonPath(after.module.id, after.lesson.id));
  const drills = onRoute(`${lessonPath(module.id, lesson.id)}/drills`, route ?? null);

  if (at === 0)
    return (
      <Stage
        exit={exit}
        title={lesson.title}
        steps={steps.length}
        at={0}
        table={null}
        page="open"
        next={{ label: "Start", run: () => go(1) }}
      >
        <div className="tr-open">
          <p className="tr-kicker">
            {module.title}
            {on && <span> · {on.says}</span>}
          </p>
          <h1>“{lesson.asks}”</h1>
          <p className="tr-lead">
            <Inline text={lesson.summary} />
          </p>
          <p className="tr-foot-note">
            {plural(steps.length, "step")}
            {lesson.drills.length > 0 && `, then ${plural(lesson.drills.length, "drill")}`}
          </p>
          <p className="tr-foot-note tr-keys">
            On the keyboard: <kbd>1</kbd> to <kbd>9</kbd> answer, <kbd>Enter</kbd> goes on,{" "}
            <kbd>,</kbd> and <kbd>.</kbd> step through the hand.
          </p>
        </div>
      </Stage>
    );

  if (at >= end)
    return (
      <Stage
        exit={exit}
        title={lesson.title}
        steps={steps.length}
        at={steps.length}
        table={null}
        page="end"
        back={() => go(steps.length)}
        next={
          lesson.drills.length
            ? {
                label: `Drill it: ${plural(lesson.drills.length, "spot")}`,
                run: () => navigate(drills),
              }
            : nextPath
              ? { label: "Next lesson", run: () => navigate(nextPath) }
              : { label: "Done", run: () => navigate(exit) }
        }
      >
        <div className="tr-end">
          <p className="tr-kicker">“{lesson.asks}”</p>
          <h1>Take this to the table</h1>
          <ol className="tr-takeaways">
            {lesson.takeaways.map((t) => (
              <li key={t}>
                <Prose text={t} />
              </li>
            ))}
          </ol>
          {on && <p className="tr-foot-note">{sayRoute(on)}</p>}
          {lesson.drills.length > 0 &&
            (nextPath ? (
              <Link className="tr-link" to={nextPath}>
                Or go on to {after.lesson.title}
              </Link>
            ) : (
              on && (
                <Link className="tr-link" to={exit}>
                  Or back to the path
                </Link>
              )
            ))}
        </div>
      </Stage>
    );

  const page = step as NonNullable<typeof step>;
  // Everything up to the first thing still waiting on you.
  const waits = (b: Block, i: number) =>
    b.kind === "question"
      ? answers[b.question.id] === undefined
      : b.kind === "what-if"
        ? !seen.includes(b.whatIf.id)
        : b.kind === "math"
          ? b.lines.length > 1 && !seen.includes(`${page.id}:${i}`)
          : false;
  // A question further on in the hand waits for you to say so: you may still be reading this street.
  let asked: Question | undefined;
  let further: { question: Question; label: string } | null = null;
  let stop = page.blocks.length;
  for (const [i, b] of page.blocks.entries()) {
    if (b.kind === "question") {
      const label = asked
        ? onTo(played(askedAt(asked, page.table)), played(askedAt(b.question, page.table)))
        : null;
      if (label && !seen.includes(`on:${b.question.id}`)) {
        further = { question: b.question, label };
        stop = i;
        break;
      }
      asked = b.question;
    }
    if (waits(b, i)) {
      stop = i + 1;
      break;
    }
  }
  const blocks = page.blocks.slice(0, stop);
  // Before anything's asked the table's already where the first question stops: no peeking ahead.
  const first = page.blocks.find((b) => b.kind === "question");
  const table = played(
    askedAt(asked ?? (first?.kind === "question" ? first.question : undefined), page.table),
  );
  const next = further
    ? { label: further.label, run: () => see(`on:${further.question.id}`) }
    : { label: at === steps.length ? "Finish" : "Next", run: () => go(at + 1) };

  return (
    <Stage
      exit={exit}
      title={lesson.title}
      steps={steps.length}
      at={at}
      table={table}
      page={page.id}
      back={() => go(at - 1)}
      next={next}
    >
      {page.title && (
        <h1 className="tr-title">
          <Inline text={page.title} />
        </h1>
      )}
      <GoContext.Provider value={run.go ?? ""}>
        {blocks.map((b, i) => (
          <BlockView
            // biome-ignore lint/suspicious/noArrayIndexKey: a step's blocks never move.
            key={i}
            block={b}
            table={
              b.kind === "question" ? played(askedAt(b.question, page.table)) : played(page.table)
            }
            answers={answers}
            onAnswer={answer}
            seen={seen.includes(b.kind === "what-if" ? b.whatIf.id : `${page.id}:${i}`)}
            onSeen={() => see(b.kind === "what-if" ? b.whatIf.id : `${page.id}:${i}`)}
          />
        ))}
      </GoContext.Provider>
    </Stage>
  );
}

function BlockView({
  block,
  table,
  answers,
  onAnswer,
  seen,
  onSeen,
}: {
  block: Block;
  table: ReturnType<typeof played>;
  answers: Record<string, Given | null>;
  onAnswer: (q: Question, given: Given | null, mark: Mark | null) => void;
  seen: boolean;
  onSeen: () => void;
}) {
  switch (block.kind) {
    case "text":
      return <Prose text={block.text} />;
    case "callout":
      return <Callout block={block} />;
    case "thinking":
      return <Thinking block={block} />;
    case "range":
      return <RangeBlock block={block} />;
    case "spectrum":
      return <Spectrum block={block} />;
    case "compare":
      return <Compare block={block} />;
    case "math":
      return <MathBlock block={block} seen={seen} onSeen={onSeen} />;
    case "tool":
      return <ToolBlock block={block} />;
    case "question":
      return (
        <QuestionCard
          question={block.question}
          played={table}
          given={answers[block.question.id]}
          onAnswer={(g, m) => onAnswer(block.question, g, m)}
          onSkip={() => onAnswer(block.question, null, null)}
        />
      );
    case "what-if":
      return (
        <WhatIfRun
          whatIf={block.whatIf}
          answers={answers}
          onAnswer={onAnswer}
          seen={seen}
          onSeen={onSeen}
        />
      );
  }
}
