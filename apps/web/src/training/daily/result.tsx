/** How a day went: the stack through five hands, the best and worst of it, each hand, and everybody else. */
import type { StackResult, StackReview } from "@home-game/protocol";
import { type Graded, highlights, START } from "@home-game/training/stack";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Av } from "../../avatars";
import { useMe } from "../../me";
import { Icon } from "../icons";
import { money } from "../kit/spot";
import { Cards, Inline } from "../text";
import { sizeText } from "../words";
import { longDay, PAGE, toneOf, upDown } from "./data";
import { Frame, GRADES, GradeMark, StackLine } from "./parts";

export function ResultPage({
  review,
  grades,
  date,
}: {
  review: StackReview;
  grades: (Graded[] | null)[];
  date: string;
}) {
  const { run, done, hands, board } = review;
  const played = run?.score !== null && run !== null;
  const ready = played && hands.every((_, i) => grades[i]);
  const { best, leak } = useMemo(
    () =>
      highlights(
        grades.flatMap((g, hand) => (g ?? []).map((graded, at) => ({ graded, hand, at }))),
      ),
    [grades],
  );
  return (
    <Frame title={longDay(date)}>
      {played ? (
        <section className="sb-score">
          <p className="tr-kicker">You finished with</p>
          <h1 className="fig">{money(run.score ?? 0)}</h1>
          <p className="tr-lead">
            {run.staked > 0
              ? `${money(run.stack)} in front of you, less the ${money(run.staked)} you were staked.`
              : (run.score ?? 0) >= START
                ? `${upDown((run.score ?? 0) - START)} on the day.`
                : `You sat down with ${money(START)}.`}
          </p>
          <StackLine stacks={done.map((h) => h.end)} start={START} />
        </section>
      ) : (
        <section className="sb-score">
          <h1>You weren't there</h1>
          <p className="tr-lead">
            So it doesn't count, for or against. Play the hands for practice, then see what the
            coach says.
          </p>
        </section>
      )}

      {played && (
        <section className="sb-high" aria-label="The best and worst of it">
          {!ready ? (
            <p className="tr-foot-note" role="status">
              Going back over your decisions…
            </p>
          ) : (
            <>
              {best && <Moment title="Best decision" item={best} date={date} />}
              {leak ? (
                <Moment title="Biggest leak" item={leak} date={date} />
              ) : (
                <p className="none">
                  <b>No leaks today.</b> Whatever the stack says, you played it well.
                </p>
              )}
            </>
          )}
        </section>
      )}

      <section className="sb-hands" aria-labelledby="sb-hands-h">
        <h2 id="sb-hands-h">The hands</h2>
        <ol>
          {hands.map((h, i) => {
            const mine = done.find((d) => d.hand === h.hand);
            const net = mine ? mine.end - mine.start : 0;
            return (
              <li key={h.hand}>
                <Link to={mine ? `${PAGE}/${date}/${i + 1}` : `${PAGE}/${date}/${i + 1}/again`}>
                  <Cards cards={h.deal.spot.cards.split(" ")} />
                  <span className="w">
                    <b>{mine ? h.title : `Hand ${i + 1}`}</b>
                    <span className="marks">
                      {mine ? (
                        (grades[i] ?? []).map((g, n) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: decisions are in order.
                          <GradeMark key={n} grade={g.grade} />
                        ))
                      ) : (
                        <small>Play it</small>
                      )}
                    </span>
                  </span>
                  {mine && (
                    <b className="fig" data-tone={toneOf(net)}>
                      {upDown(net)}
                    </b>
                  )}
                  <Icon name="next" />
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <Board board={board} />
    </Frame>
  );
}

function Moment({
  title,
  item: { graded, hand },
  date,
}: {
  title: string;
  item: { graded: Graded; hand: number };
  date: string;
}) {
  return (
    <Link className="sb-moment" data-v={GRADES[graded.grade].v} to={`${PAGE}/${date}/${hand + 1}`}>
      <h2>
        <GradeMark grade={graded.grade} />
        {title}
      </h2>
      <b>
        Hand {hand + 1}, {graded.street === "pre" ? "before the flop" : `the ${graded.street}`}.{" "}
        {sizeText(graded.text)}
      </b>
      {graded.say ? (
        <p>
          <Inline text={graded.say} plain />
        </p>
      ) : (
        graded.better && <p>{graded.better.label} looks better.</p>
      )}
    </Link>
  );
}

/** Everybody who's finished. A tap opens what they did. */
function Board({ board }: { board: StackResult[] }) {
  const { me } = useMe();
  const [open, setOpen] = useState<string | null>(null);
  if (!board.length) return null;
  return (
    <section className="sb-board" aria-labelledby="sb-board-h">
      <h2 id="sb-board-h">Around the table</h2>
      <ol>
        {board.map((p, i) => (
          <li key={p.username} data-me={p.username === me?.username || undefined}>
            <button
              type="button"
              aria-expanded={open === p.username}
              onClick={() => setOpen(open === p.username ? null : p.username)}
            >
              <span className="n fig">{i + 1}</span>
              <Av name={p.avatar} size="s" />
              <span className="w">
                <b>{p.username === me?.username ? "You" : p.displayName}</b>
                {p.staked > 0 && <small>staked {money(p.staked)}</small>}
              </span>
              <b className="fig">{money(p.score)}</b>
              <Icon name={open === p.username ? "up" : "down"} />
            </button>
            {open === p.username && (
              <ol className="did">
                {p.lines.map((line, n) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: hands are in order.
                  <li key={n}>
                    <span className="fig">{n + 1}</span>
                    <p>{didText(line)}</p>
                    <b className="fig">{money(p.stacks[n] ?? 0)}</b>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
      {board.length === 1 && board[0]?.username === me?.username && (
        <p className="tr-foot-note">You're first. The others will turn up here.</p>
      )}
    </section>
  );
}

/** "You bet $75 (half pot)", "You call $90" as "Bet $75, call $90". */
export function didText(line: string[]): string {
  const said = line.map((l) => l.replace(/ \([^)]*\)/, "").replace(/^You(?:'re)? /, "")).join(", ");
  return said.charAt(0).toUpperCase() + said.slice(1);
}
