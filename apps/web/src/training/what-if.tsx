/**
 * What if: the spot stays put and one thing changes. You answer the first one; then that one thing
 * turns over on the table, what you said before sits beside the new question, and once you've
 * answered it says what moved in the thinking and what didn't. At the end, the run on one page:
 * each change, and what it did to the answer.
 */
import type { Question, WhatIf } from "@home-game/training";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDock } from "./dock";
import { Icon } from "./icons";
import { answerWords, bestWords, type Given, type Mark, markOf } from "./marks";
import { QuestionCard, useAmounts, VerdictMark } from "./question";
import { played, useStage } from "./stage";
import { type Change, changeOf, MOVED } from "./story";
import { Inline, Prose } from "./text";
import { plural } from "./words";

export function WhatIfRun({
  whatIf,
  answers,
  onAnswer,
  seen,
  onSeen,
}: {
  whatIf: WhatIf;
  /** By question id; null was passed over. */
  answers: Record<string, Given | null>;
  onAnswer: (question: Question, given: Given | null, mark: Mark | null) => void;
  /** Been through to the end: the run's page shows. */
  seen: boolean;
  onSeen: () => void;
}) {
  const { start, twists } = whatIf;
  const stages = useMemo(
    () => [{ id: whatIf.id, table: start.table, question: start.question }, ...twists],
    [whatIf.id, start, twists],
  );
  // Comes back to where you left it: the last one answered, or the first that isn't.
  const [at, setAt] = useState(() => {
    const first = stages.findIndex((s) => answers[s.question.id] === undefined);
    return first < 0 ? stages.length - 1 : first;
  });
  const [over, setOver] = useState(seen);
  const [seenBefore] = useState(seen);
  const stage = stages[at] as (typeof stages)[number];
  const twist = at > 0 ? twists[at - 1] : undefined;
  const fromAt = twist?.from === "start" ? 0 : Math.max(0, at - 1);
  const before = stages[fromAt] as (typeof stages)[number];

  const shown = useMemo(() => {
    const now = played(stage.table);
    const was = twist ? played(before.table) : null;
    if (!now) return null;
    return { played: now, change: twist && was ? changeOf(was, now, twist.changes) : null };
  }, [stage, twist, before]);
  useStage(shown);

  const given = answers[stage.question.id];
  const answered = given !== undefined;
  const last = at >= stages.length - 1;
  useDock(
    over || !answered
      ? null
      : {
          label: last
            ? "See the whole run"
            : at === 0
              ? "Now change one thing"
              : "Change something else",
          ready: true,
          run: () => {
            if (last) {
              setOver(true);
              onSeen();
            } else {
              setAt(at + 1);
              // At once, so you're looking at the table when it turns over.
              if (typeof scrollTo === "function" && !navigator.userAgent.includes("jsdom"))
                scrollTo(0, 0);
            }
          },
        },
  );

  if (over)
    return (
      <Run
        whatIf={whatIf}
        answers={answers}
        fresh={!seenBefore}
        again={() => {
          setOver(false);
          setAt(0);
        }}
      />
    );
  return (
    <section className="tr-whatif" aria-label={`What if: ${whatIf.title}`}>
      <header>
        <h2>
          <span>What if</span>
          <Inline text={whatIf.title} />
        </h2>
        <ol aria-label={`${at + 1} of ${stages.length}`}>
          {stages.map((s, i) => (
            <li
              key={s.id}
              data-on={i <= at || undefined}
              data-now={i === at || undefined}
              data-v={markFor(s.question, answers)?.verdict}
            />
          ))}
        </ol>
      </header>
      {twist && shown?.change && <Changed say={twist.say} change={shown.change} />}
      {twist && (
        <Before
          question={before.question}
          at={before.table}
          answers={answers}
          first={fromAt === 0}
        />
      )}
      <QuestionCard
        key={stage.question.id}
        question={stage.question}
        played={shown?.played ?? null}
        given={given}
        onAnswer={(g, m) => onAnswer(stage.question, g, m)}
        onSkip={() => onAnswer(stage.question, null, null)}
      />
      {twist && answered && (
        <section className="tr-shift">
          <h3>
            <Icon name="swap" />
            What moved
          </h3>
          <Prose text={twist.shift} />
        </section>
      )}
    </section>
  );
}

const markFor = (q: Question, answers: Record<string, Given | null>) => {
  const g = answers[q.id];
  return g ? markOf(q, g) : null;
};

/** The one thing that's different, said and drawn, matching what just turned over on the table. */
function Changed({ say, change }: { say: string; change: Change }) {
  return (
    <div className="tr-changed" data-twist role="status">
      <Prose text={say} />
      <p className="swap">
        <em>{MOVED[change.moved]}</em>
        <s>
          <Inline text={change.from} plain />
        </s>
        <Icon name="next" />
        <b>
          <Inline text={change.to} plain />
        </b>
      </p>
    </div>
  );
}

function Before({
  question,
  at,
  answers,
  first,
}: {
  question: Question;
  at: WhatIf["start"]["table"];
  answers: Record<string, Given | null>;
  first: boolean;
}) {
  const spot = played(at);
  const amounts = useAmounts(question, spot);
  const given = answers[question.id];
  const mark = markFor(question, answers);
  const words = given
    ? answerWords(question, given, amounts.words, amounts.dollars)
    : bestWords(question, amounts.words, amounts.dollars);
  if (!words) return null;
  return (
    <p className="tr-before">
      {mark && <VerdictMark verdict={mark.verdict} />}
      <span>
        {given ? (first ? "At first you said " : "Last time you said ") : "Before, it was "}
        <b>
          <Inline text={words} plain />
        </b>
      </span>
    </p>
  );
}

/** The run on one page: what changed each time, and where the answer went. */
function Run({
  whatIf,
  answers,
  fresh,
  again,
}: {
  whatIf: WhatIf;
  answers: Record<string, Given | null>;
  /** Just finished, not come back to: it starts from its top. */
  fresh: boolean;
  again: () => void;
}) {
  const top = useRef<HTMLElement>(null);
  useEffect(() => {
    if (fresh) top.current?.scrollIntoView?.({ block: "start" });
  }, [fresh]);
  useStage(
    useMemo(() => {
      const p = played(whatIf.start.table);
      return p ? { played: p } : null;
    }, [whatIf]),
  );
  return (
    <section ref={top} className="tr-whatif done" aria-label={`What if: ${whatIf.title}`}>
      <header>
        <h2>
          <span>What if</span>
          <Inline text={whatIf.title} />
        </h2>
        <button type="button" className="tr-quiet" onClick={again}>
          Look back
        </button>
      </header>
      <ol className="tr-run">
        <RunRow
          title="The first one"
          question={whatIf.start.question}
          at={whatIf.start.table}
          answers={answers}
        />
        {whatIf.twists.map((t) => (
          <RunRow
            key={t.id}
            title={t.say}
            question={t.question}
            at={t.table}
            answers={answers}
            from={t.from === "start" ? "from the first one" : undefined}
          />
        ))}
      </ol>
      <div className="tr-lesson">
        <h3>{plural(whatIf.twists.length, "change")}, one idea</h3>
        <Prose text={whatIf.lesson} />
      </div>
    </section>
  );
}

function RunRow({
  title,
  question,
  at,
  answers,
  from,
}: {
  title: string;
  question: Question;
  at: WhatIf["start"]["table"];
  answers: Record<string, Given | null>;
  from?: string;
}) {
  const amounts = useAmounts(question, played(at));
  const given = answers[question.id];
  const mark = markFor(question, answers);
  const best = bestWords(question, amounts.words, amounts.dollars);
  const said = given ? answerWords(question, given, amounts.words, amounts.dollars) : "";
  return (
    <li>
      <p>
        <Inline text={title} plain />
        {from && <small> ({from})</small>}
      </p>
      <div className="go">
        {best && (
          <b>
            <Inline text={best} plain />
          </b>
        )}
        <span className="you">
          {mark && <VerdictMark verdict={mark.verdict} />}
          {given ? (
            mark?.verdict === "best" || !best ? (
              best ? (
                "You had it"
              ) : (
                <Inline text={said} plain />
              )
            ) : (
              <>
                You: <Inline text={said} plain />
              </>
            )
          ) : (
            "Looked"
          )}
        </span>
      </div>
    </li>
  );
}
