/**
 * One question: the prompt, then a way to answer it, then what came of it. You always answer
 * first; only then do the verdict, the reason for your choice, the full reasoning and the other
 * options' reasons show. `given` undefined is still asking, null was passed over.
 */
import type { Question } from "@home-game/training";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { AskAct, AskChoice, AskNumber, AskPick, AskSay, AskSize } from "./ask";
import { AskRange, RangeResult } from "./ask-range";
import { AskSort, SortResult } from "./ask-sort";
import { Icon } from "./icons";
import { actAmounts, type PlayedSpot, sizeToAmount } from "./kit/spot";
import {
  answerWords,
  bandAt,
  bestWords,
  type Given,
  type Mark,
  markOf,
  verdictWords,
} from "./marks";
import { Inline, Prose } from "./text";
import { ThinkLabel } from "./think";

/** The dollars behind an act's buttons and a size's slider, when there's a table to size against. */
export function useAmounts(question: Question, played: PlayedSpot | null) {
  return useMemo(() => {
    const labels: Record<string, { label: string; size: string }> = {};
    let dollars: ((share: number) => number) | undefined;
    if (played?.heroToAct) {
      try {
        if (question.kind === "act")
          for (const a of actAmounts(played, question))
            labels[a.id] = { label: a.label, size: a.size };
        if (question.kind === "size") {
          sizeToAmount(played, question.from);
          dollars = (share) => sizeToAmount(played, share);
        }
      } catch {
        // A spot that can't be sized against is asked in shares of the pot.
        dollars = undefined;
      }
    }
    if (question.kind === "act")
      for (const o of question.options)
        labels[o.id] ??= { label: o.act.charAt(0).toUpperCase() + o.act.slice(1), size: "" };
    const words = Object.fromEntries(
      Object.entries(labels).map(([id, l]) => [id, l.size ? `${l.label}, ${l.size}` : l.label]),
    );
    return { labels, words, dollars };
  }, [question, played]);
}
export type Amounts = ReturnType<typeof useAmounts>;

export function QuestionCard({
  question,
  played,
  given,
  onAnswer,
  onSkip,
}: {
  question: Question;
  played: PlayedSpot | null;
  given: Given | null | undefined;
  onAnswer: (given: Given, mark: Mark) => void;
  onSkip?: () => void;
}) {
  const amounts = useAmounts(question, played);
  const [hint, setHint] = useState(false);
  const asking = given === undefined;
  // Only a question answered while it's on screen brings its result up to meet you.
  const [asked] = useState(asking);
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = result.current;
    if (asking || !asked || !el?.scrollIntoView) return;
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight * 0.55 || r.top < 60)
      el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [asking, asked]);

  const answer = (g: Given) => onAnswer(g, markOf(question, g));
  const dead = useMemo(() => [...(played?.heroCards ?? []), ...(played?.board ?? [])], [played]);
  return (
    <section
      className="tr-q"
      data-kind={question.kind}
      data-dock={asking ? "" : undefined}
      aria-label="Question"
    >
      <ThinkLabel think={question.think} />
      <Prose text={question.prompt} className="ask" />
      {asking ? (
        <>
          <Ask question={question} amounts={amounts} dead={dead} onAnswer={answer} />
          <div className="tr-q-foot">
            {question.hint && !hint && (
              <button type="button" className="tr-quiet" onClick={() => setHint(true)}>
                Give me a hint
              </button>
            )}
            {onSkip && question.kind !== "say" && (
              <button type="button" className="tr-quiet skip" onClick={onSkip}>
                Show me instead
              </button>
            )}
          </div>
          {hint && question.hint && (
            <p className="tr-hint" role="status">
              <Inline text={question.hint} />
            </p>
          )}
        </>
      ) : (
        <div className="tr-result" ref={result}>
          <Result question={question} given={given} amounts={amounts} dead={dead} fresh={asked} />
        </div>
      )}
    </section>
  );
}

function Ask({
  question,
  amounts,
  dead,
  onAnswer,
}: {
  question: Question;
  amounts: Amounts;
  dead: string[];
  onAnswer: (given: Given) => void;
}) {
  switch (question.kind) {
    case "choice":
      return <AskChoice question={question} onAnswer={onAnswer} />;
    case "act":
      return <AskAct question={question} labels={amounts.labels} onAnswer={onAnswer} />;
    case "pick":
      return <AskPick question={question} onAnswer={onAnswer} />;
    case "size":
      return <AskSize question={question} dollars={amounts.dollars} onAnswer={onAnswer} />;
    case "number":
      return <AskNumber question={question} onAnswer={onAnswer} />;
    case "sort":
      return <AskSort question={question} dead={dead} onAnswer={onAnswer} />;
    case "range":
      return <AskRange question={question} onAnswer={onAnswer} />;
    case "say":
      return <AskSay question={question} onAnswer={onAnswer} />;
  }
}

export function VerdictMark({ verdict }: { verdict: Mark["verdict"] }) {
  return (
    <span className="tr-mark" data-v={verdict} aria-hidden="true">
      <Icon name={verdict === "best" ? "check" : verdict === "fine" ? "half" : "close"} />
    </span>
  );
}

const SHORT = { best: "Best", fine: "Fine", wrong: "Not here" } as const;

function Result({
  question,
  given,
  amounts,
  dead,
  fresh,
}: {
  question: Question;
  given: Given | null;
  amounts: Amounts;
  dead: string[];
  fresh: boolean;
}) {
  const mark = given ? markOf(question, given) : null;
  const yours = given ? answerWords(question, given, amounts.words, amounts.dollars) : "";
  const best = bestWords(question, amounts.words, amounts.dollars);
  const why = given ? yourWhy(question, given) : null;
  return (
    <>
      <div
        className="tr-verdict"
        data-v={mark?.verdict ?? "none"}
        data-fresh={fresh || undefined}
        role={fresh ? "status" : undefined}
      >
        {mark && <VerdictMark verdict={mark.verdict} />}
        <div>
          <h3>{mark ? verdictWords(question, mark) : "Here's how it goes"}</h3>
          {(yours || !mark) && question.kind !== "say" && (
            <p className="you">
              {mark ? "You: " : best ? "Best: " : ""}
              <b>
                <Inline text={mark ? yours : best} plain />
              </b>
              {question.kind === "number" && mark && mark.verdict !== "best" && (
                <>
                  {" "}
                  · it's <b>{best}</b>
                </>
              )}
            </p>
          )}
          {why && <Prose text={why} />}
        </div>
      </div>
      <Shown question={question} given={given} dead={dead} />
      <section className="tr-reason">
        <h4>The thinking</h4>
        <Prose text={question.explain} />
      </section>
      <Others question={question} given={given} amounts={amounts} />
    </>
  );
}

function yourWhy(question: Question, given: Given): string | null {
  if (question.kind === "choice" || question.kind === "act") {
    const options: { id: string; why: string }[] = question.options;
    return "option" in given ? (options.find((o) => o.id === given.option)?.why ?? null) : null;
  }
  if (question.kind === "size" && given.kind === "size")
    return bandAt(question, given.share)?.why ?? null;
  return null;
}

/** The answer drawn again with what was right and what wasn't, for the kinds with parts. */
function Shown({
  question,
  given,
  dead,
}: {
  question: Question;
  given: Given | null;
  dead: string[];
}): ReactNode {
  switch (question.kind) {
    case "sort":
      return (
        <SortResult question={question} at={given?.kind === "sort" ? given.at : null} dead={dead} />
      );
    case "range":
      return (
        <RangeResult question={question} cells={given?.kind === "range" ? given.cells : null} />
      );
    case "size":
      return null;
    case "say": {
      const hits = given?.kind === "say" ? given.hits : [];
      const text = given?.kind === "say" ? given.text.trim() : "";
      return (
        <>
          {text && (
            <section className="tr-said">
              <h4>What you said</h4>
              <p>{text}</p>
            </section>
          )}
          <section className="tr-reason">
            <h4>How I'd say it</h4>
            <Prose text={question.model} />
          </section>
          <ul className="tr-points done">
            {question.points.map((p, i) => (
              <li key={p} data-on={hits.includes(i) || undefined}>
                <i>{hits.includes(i) ? <Icon name="check" /> : null}</i>
                <span>
                  <Inline text={p} />
                  {given && !hits.includes(i) && <small> (missed)</small>}
                </span>
              </li>
            ))}
          </ul>
        </>
      );
    }
    default:
      return null;
  }
}

/** The options that weren't picked, best first, each with its reason behind a tap. */
function Others({
  question,
  given,
  amounts,
}: {
  question: Question;
  given: Given | null;
  amounts: Amounts;
}) {
  type Row = {
    id: string;
    label: ReactNode;
    tag: string;
    verdict: Mark["verdict"];
    why?: string;
    open?: boolean;
  };
  let rows: Row[] = [];
  let title = "The others";
  if (question.kind === "choice" || question.kind === "act") {
    const picked = given && "option" in given ? given.option : null;
    const options: { id: string; verdict: Mark["verdict"]; why: string; label?: string }[] =
      question.options;
    const missed = picked !== null && options.find((o) => o.id === picked)?.verdict !== "best";
    const rank = { best: 0, fine: 1, wrong: 2 };
    rows = options
      .filter((o) => o.id !== picked)
      .sort((a, b) => rank[a.verdict] - rank[b.verdict])
      .map((o) => ({
        id: o.id,
        label:
          question.kind === "act" ? (
            <span className="fig-label">{amounts.words[o.id]}</span>
          ) : (
            <Inline text={o.label ?? ""} plain />
          ),
        tag: SHORT[o.verdict],
        verdict: o.verdict,
        why: o.why,
        open: missed && o.verdict === "best",
      }));
  } else if (question.kind === "pick") {
    title = "One at a time";
    const chosen = given?.kind === "pick" ? given.options : null;
    rows = question.options.map((o) => {
      const on = chosen?.includes(o.id);
      const ok = chosen === null || on === o.right;
      return {
        id: o.id,
        label: <Inline text={o.label} plain />,
        tag: `${o.right ? "Yes" : "No"}${chosen === null ? "" : ok ? ", you had it" : on ? ", you picked it" : ", you left it out"}`,
        verdict: ok ? "best" : "wrong",
        why: o.why,
        open: !ok,
      };
    });
  } else if (question.kind === "size") {
    title = "Up and down the slider";
    const mine = given?.kind === "size" ? bandAt(question, given.share) : null;
    rows = question.bands.map((b, i) => {
      const from = question.bands[i - 1]?.upTo ?? question.from;
      return {
        id: String(b.upTo),
        label: <span className="fig-label">{bandWords(from, b.upTo, amounts.dollars)}</span>,
        tag: b === mine ? `${SHORT[b.verdict]}, yours` : SHORT[b.verdict],
        verdict: b.verdict,
        why: b === mine ? undefined : b.why,
        open: mine !== null && mine?.verdict !== "best" && b.verdict === "best",
      };
    });
  }
  if (!rows.length) return null;
  return (
    <section className="tr-others">
      <h4>{title}</h4>
      {rows.map((r) =>
        r.why ? (
          <details key={r.id} open={r.open}>
            <summary>
              <VerdictMark verdict={r.verdict} />
              <span className="l">{r.label}</span>
              <small>{r.tag}</small>
              <Icon name="down" />
            </summary>
            <Prose text={r.why} />
          </details>
        ) : (
          <div className="flat" key={r.id}>
            <VerdictMark verdict={r.verdict} />
            <span className="l">{r.label}</span>
            <small>{r.tag}</small>
          </div>
        ),
      )}
    </section>
  );
}

function bandWords(from: number, to: number, dollars?: (share: number) => number) {
  const pct = `${Math.round(from * 100)}% to ${Math.round(to * 100)}%`;
  return dollars ? `$${dollars(from)} to $${dollars(to)}` : `${pct} of the pot`;
}
