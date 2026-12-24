/** /training/daily: today's five, who's played them, the days you've been, and the last week. */
import type { StackHome, StackRunSummary } from "@home-game/protocol";
import { addDays, HANDS, STAKE, START } from "@home-game/training/stack";
import { Link } from "react-router-dom";
import { Av } from "../../avatars";
import { useMe } from "../../me";
import { Icon } from "../icons";
import { money } from "../kit/spot";
import { plural } from "../words";
import { dayNumber, longDay, names, PAGE, shortDay, useToday, weekday } from "./data";
import { Frame, Problem, short } from "./parts";

/** Two weeks fit across a phone. */
const STRIP = 14;

export function TodayPage() {
  const { data, error, reload } = useToday();
  if (!data)
    return error ? (
      <Problem text={error} onRetry={reload} />
    ) : (
      <p className="tr tr-wait">Dealing…</p>
    );
  return (
    <Frame title="Stack Builder" back="/training" close>
      <Today home={data} />
      {data.open && (
        <Link className="sb-open" to={`${PAGE}/${data.open.date}/play`}>
          <span>
            <b>Yesterday's is still open</b>
            <small>
              {plural(HANDS - data.open.hand, "hand")} left, {money(data.open.stack)} in front of
              you. It closes at midnight, New York time.
            </small>
          </span>
          Finish it
        </Link>
      )}
      <Days home={data} />
      <Week home={data} />
      <details className="sb-how">
        <summary>
          How it works
          <Icon name="down" />
        </summary>
        <ul>
          <li>
            Five hands a day, the same five for everybody. You start with {money(START)} and carry
            what you have from hand to hand. What's left at the end is your score.
          </li>
          <li>
            The blinds go up as your stack does, so a hand is as deep as it was meant to be. Nobody
            can win more from you than the hand is played for.
          </li>
          <li>
            Go broke and you're staked back up to {money(STAKE)} for the next hand. The stake comes
            off your score.
          </li>
          <li>
            Everybody who plays a hand the same way gets the same answer. The people in it lean the
            way their type leans, and they really have cards.
          </li>
          <li>One run a day counts. Afterwards you can play any hand again for practice.</li>
        </ul>
      </details>
    </Frame>
  );
}

function Today({ home: { date, run, finished } }: { home: StackHome }) {
  const { me } = useMe();
  const others = finished.filter((p) => p.username !== me?.username);
  const done = run?.score !== null && run?.score !== undefined;
  return (
    <section className="tr-lit sb-today">
      <p className="tr-kicker">{longDay(date)}</p>
      {done ? (
        <>
          <h1 className="fig">{money(run.score ?? 0)}</h1>
          <p className="tr-lead">That's today's done. New hands at midnight.</p>
        </>
      ) : run ? (
        <>
          <h1 className="fig">{money(run.stack)}</h1>
          <p className="tr-lead">
            {run.hand === 0
              ? "You're sat down and the first hand's waiting."
              : `${plural(run.hand, "hand")} played, ${HANDS - run.hand} to go.`}
          </p>
        </>
      ) : (
        <>
          <h1>Five hands. One stack.</h1>
          <p className="tr-lead">
            Everybody gets the same cards and starts with {money(START)}. Play them your way.
          </p>
        </>
      )}
      <Ticks run={run} />
      <div className="go">
        <Link className="tr-btn primary" to={done ? `${PAGE}/${date}` : `${PAGE}/play`}>
          {done ? "See how it went" : run ? "Carry on" : "Sit down"}
        </Link>
      </div>
      <p className="sb-played">
        {others.length > 0 && (
          <span className="faces" aria-hidden="true">
            {others.slice(0, 5).map((p) => (
              <Av key={p.username} name={p.avatar} size="s" />
            ))}
          </span>
        )}
        <span>
          {others.length === 0
            ? done
              ? "Nobody else has played yet."
              : run
                ? "Nobody has finished it yet."
                : "Nobody has played it yet."
            : `${names(others)} ${others.length === 1 ? "has" : "have"} played.${done ? "" : " You'll see how once you have."}`}
        </span>
      </p>
    </section>
  );
}

function Ticks({ run }: { run: StackRunSummary | null }) {
  const at = run?.hand ?? 0;
  return (
    <span className="tr-steps" role="img" aria-label={`${at} of ${HANDS} hands played`}>
      {Array.from({ length: HANDS }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: dashes, always the same ones.
        <i key={i} data-on={i < at || undefined} data-now={(i === at && !!run) || undefined} />
      ))}
    </span>
  );
}

function Days({ home: { date, days } }: { home: StackHome }) {
  const scores = new Map(days.map((d) => [d.date, d.score]));
  const strip = Array.from({ length: STRIP }, (_, i) => addDays(date, i - STRIP + 1));
  return (
    <section className="sb-days" aria-labelledby="sb-days-h">
      <h2 id="sb-days-h">Your days</h2>
      <ol>
        {strip.map((d) => {
          const score = scores.get(d);
          const inside = (
            <>
              <small>{weekday(d)}</small>
              <b className="fig">{dayNumber(d)}</b>
            </>
          );
          return (
            <li
              key={d}
              data-on={score !== undefined || undefined}
              data-today={d === date || undefined}
            >
              {score === undefined ? (
                <span title={shortDay(d)}>{inside}</span>
              ) : (
                <Link to={`${PAGE}/${d}`} aria-label={`${longDay(d)}: ${money(score)}`}>
                  {inside}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <p className="tr-foot-note">
        {days.length === 0
          ? "The days you play light up. A day off costs nothing."
          : "Tap a day to go over it. A day off costs nothing."}
      </p>
    </section>
  );
}

function Week({ home: { week, date } }: { home: StackHome }) {
  const { me } = useMe();
  if (!week.length) return null;
  const most = Math.max(...week.flatMap((p) => p.scores.map((s) => s ?? 0)), 1);
  const days = week[0]?.scores.map((_, i, all) => addDays(date, i - all.length + 1)) ?? [];
  return (
    <section className="sb-week" aria-labelledby="sb-week-h">
      <h2 id="sb-week-h">The last seven days</h2>
      <ol>
        {week.map((p) => {
          const played = p.scores.filter((s) => s !== null).length;
          return (
            <li key={p.username} data-me={p.username === me?.username || undefined}>
              <Av name={p.avatar} size="s" />
              <span className="w">
                <b>{p.displayName}</b>
                <small>{plural(played, "day")}</small>
              </span>
              <span
                className="bars"
                role="img"
                aria-label={p.scores
                  .map((s, i) => `${shortDay(days[i] ?? date)} ${s === null ? "off" : money(s)}`)
                  .join(", ")}
              >
                {p.scores.map((s, i) => (
                  <i
                    key={days[i]}
                    title={`${shortDay(days[i] ?? date)}: ${s === null ? "off" : money(s)}`}
                    data-off={s === null || undefined}
                    style={s === null ? undefined : { height: `${Math.max(8, (100 * s) / most)}%` }}
                  />
                ))}
              </span>
              <b className="fig avg">{short(p.average)}</b>
            </li>
          );
        })}
      </ol>
      <p className="tr-foot-note">
        By average score over the days they played. Today's scores turn up once you've finished.
      </p>
    </section>
  );
}
