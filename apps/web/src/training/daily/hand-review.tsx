/**
 * A hand gone over: the table with their cards face up, then street by street the four questions
 * asked of the spot you were really in, how your answer did, and what the other answers would have
 * done. It ends on the plan and something to chew on.
 */
import type { StackReviewHand } from "@home-game/protocol";
import { whyLine } from "@home-game/training/bots";
import {
  type CoachChoice,
  type Graded,
  profilesOf,
  runDeal,
  type StackStreet,
} from "@home-game/training/stack";
import { type ReactNode, useMemo, useState } from "react";
import { Callout } from "../blocks";
import { Icon } from "../icons";
import { money, seatId } from "../kit/spot";
import { Grid } from "../range-grid";
import { Cards, Inline, Prose } from "../text";
import { ThinkLabel } from "../think";
import { sizeText } from "../words";
import { longDay, PAGE, toneOf, upDown } from "./data";
import { LiveTable } from "./live-table";
import { Frame, GRADES, GradeMark } from "./parts";
import { choicesAfter, partsOf, rangesAt, type SeatRange } from "./read";

const STREETS: Record<StackStreet, string> = {
  pre: "Before the flop",
  flop: "The flop",
  turn: "The turn",
  river: "The river",
};

export function HandReview({
  hand,
  graded,
  date,
  nav,
  practice = false,
}: {
  /** With the actions to go over: what they did on the day, or just now for practice. */
  hand: StackReviewHand;
  /** Null while it's being worked out. */
  graded: Graded[] | null;
  date: string;
  /** What to do next, at the foot. */
  nav: ReactNode;
  practice?: boolean;
}) {
  const run = useMemo(
    () =>
      hand.actions ? runDeal({ deal: hand.deal, dice: hand.dice, actions: hand.actions }) : null,
    [hand],
  );
  if (!run) return null;
  const { deal, coach } = hand;
  const { played, decisions } = run;
  const streets = [...new Set(decisions.map((d) => d.street))];
  const net = played.over?.net ?? 0;
  const unseen = deal.runout.split(" ").slice(played.board.length);

  return (
    <Frame
      title={`${practice ? "Practice" : longDay(date)} · hand ${hand.hand + 1}`}
      back={`${PAGE}/${date}`}
    >
      <div className="sb-review">
        <div className="sb-replay">
          <LiveTable played={played} holds={deal.holds} />
        </div>
        <div className="sb-words">
          <header>
            <h1>{hand.title}</h1>
            <p className="sb-came">
              <b className="fig" data-tone={toneOf(net)}>
                {upDown(net)}
              </b>
              {Object.entries(deal.holds).map(([seat, cards]) => (
                <span key={seat}>
                  {seat} had <Cards cards={(cards ?? "").split(" ")} />
                </span>
              ))}
            </p>
          </header>
          <Prose text={coach.about} />

          {streets.map((street) => (
            <Street key={street} street={street} hand={hand} run={run} graded={graded} />
          ))}

          {unseen.length > 0 && (
            <p className="tr-foot-note sb-unseen">
              It never got there, but the rest of the board was <Cards cards={unseen} />
            </p>
          )}
          {coach.luck && (
            <section className="tr-reason">
              <h2>How it fell today</h2>
              <Prose text={coach.luck} />
            </section>
          )}
          <Callout block={{ kind: "callout", tone: "key", title: "The plan", text: coach.plan }} />
          <section className="sb-whatif">
            <h2>What if?</h2>
            {coach.whatIf.map((w) => (
              <details key={w.ask}>
                <summary>
                  <span>
                    <Inline text={w.ask} plain />
                  </span>
                  <Icon name="down" />
                </summary>
                <Prose text={w.think} />
              </details>
            ))}
          </section>
          <nav className="sb-nav">{nav}</nav>
        </div>
      </div>
    </Frame>
  );
}

type Run = ReturnType<typeof runDeal>;
type Hand = StackReviewHand;

function Street({
  street,
  hand,
  run,
  graded,
}: {
  street: StackStreet;
  hand: Hand;
  run: Run;
  graded: Graded[] | null;
}) {
  const note = hand.coach.streets[street];
  const { played, decisions } = run;
  const history = played.history.find((h) => h.street === street);
  const mine = decisions.flatMap((d, i) =>
    d.street === street ? [{ d, graded: graded?.[i] }] : [],
  );
  const first = mine[0]?.d;
  const ranges = useMemo(() => (first ? rangesAt(hand.deal, first) : []), [hand, first]);
  const cards =
    street === "pre"
      ? played.heroCards
      : played.board.slice(0, { flop: 3, turn: 4, river: 5 }[street]);
  return (
    <section className="sb-street" aria-label={STREETS[street]}>
      <div className="head">
        <h2>{STREETS[street]}</h2>
        <Cards cards={cards} />
      </div>
      <p className="did">{history?.lines.map((l) => sizeText(l)).join(" · ")}</p>

      {note && (
        <>
          <ThinkLabel think="read" />
          <Prose text={note.they} />
        </>
      )}
      {ranges.map((r) => (
        <Range key={r.seat} range={r} many={ranges.length > 1} />
      ))}
      {note && (
        <>
          <ThinkLabel think="goal" />
          <Prose text={note.want} />
        </>
      )}
      <ThinkLabel think="predict" />
      {mine.map(({ d, graded: g }, i) => (
        <Decision
          // biome-ignore lint/suspicious/noArrayIndexKey: decisions are in order.
          key={i}
          graded={g}
          text={d.text}
          all={note?.choices ?? []}
          choices={others(note?.choices ?? [], d, g)}
        />
      ))}
      <Theirs street={street} hand={hand} run={run} />
    </section>
  );
}

/** What else you could have done there, with what the coach has to say about each. */
function others(
  choices: readonly CoachChoice[],
  d: Run["decisions"][number],
  g: Graded | undefined,
): CoachChoice[] {
  const facing = d.toCall === 0 ? null : d.raises >= 2 ? "raise" : "bet";
  return choices.filter((c) => {
    if (c.say === g?.say) return false;
    if (facing === null) return c.act === "check" || c.act === "bet";
    return c.act !== "check" && c.act !== "bet" && (!c.facing || c.facing === facing);
  });
}

function Decision({
  graded,
  text,
  all,
  choices,
}: {
  graded: Graded | undefined;
  text: string;
  /** Everything the coach has for the street, to know what "any other size" is other than. */
  all: readonly CoachChoice[];
  choices: CoachChoice[];
}) {
  return (
    <>
      <div className="tr-verdict" data-v={graded ? GRADES[graded.grade].v : "none"}>
        {graded && <GradeMark grade={graded.grade} />}
        <div>
          <h3>{graded ? GRADES[graded.grade].says : "Working it out…"}</h3>
          <p className="you">
            <b>{sizeText(text)}</b>
          </p>
          {graded?.say && <Prose text={graded.say} />}
          {graded && !graded.say && graded.better && (
            <p>
              Played out against everything they could have, <b>{lower(graded.better.label)}</b>{" "}
              does better.
            </p>
          )}
        </div>
      </div>
      {(choices.length > 0 || graded) && (
        <section className="tr-others">
          <h4>The others</h4>
          {choices.map((c) => (
            <details key={c.say}>
              <summary>
                {c.grade ? <GradeMark grade={c.grade} /> : <NoMark />}
                <span className="l">{choiceWords(c, all)}</span>
                <small>{c.grade ? GRADES[c.grade].says : "It depends"}</small>
                <Icon name="down" />
              </summary>
              <Prose text={c.say} />
            </details>
          ))}
          {graded && <Estimate graded={graded} />}
        </section>
      )}
    </>
  );
}

/** Keeps the column where a grade would be. */
const NoMark = () => <span className="tr-mark sb-nomark" aria-hidden="true" />;

const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const ACTS = { fold: "Fold", check: "Check", call: "Call", bet: "Bet", raise: "Raise" } as const;

/** "Bet small", "Raise to $70 to $130". */
function choiceWords(c: CoachChoice, all: readonly CoachChoice[]): string {
  const word = ACTS[c.act];
  if (c.to) {
    const [from, to] = c.to;
    // The top of a range that only means "or more".
    return to > from * 5
      ? `${word} to ${money(from)} or more`
      : `${word} to ${money(from)} to ${money(to)}`;
  }
  if (c.size) {
    const [from, to] = c.size;
    if (from <= 0.05) return `${word} small, up to ${share(to)}`;
    return `${word} ${share(from)} to ${share(to)}`;
  }
  const sized = all.some((x) => x !== c && x.act === c.act && (x.size || x.to));
  return sized ? `${word}, any other size` : word;
}
const share = (s: number) =>
  Math.abs(s - 1) < 0.12
    ? "the pot"
    : Math.abs(s - 0.5) < 0.07
      ? "half pot"
      : `${Math.round(s * 100)}% of the pot`;

/** The numbers, for anybody who wants them, and what they are. */
function Estimate({ graded }: { graded: Graded }) {
  return (
    <details className="sb-estimate">
      <summary>
        <Icon name="list" />
        <span className="l">What each is worth</span>
        <small>An estimate</small>
        <Icon name="down" />
      </summary>
      <ul>
        {graded.options.map((o) => (
          <li key={o.label} data-made={o.made || undefined}>
            <span>{sizeText(o.label)}</span>
            <b className="fig">{upDown(Math.round(o.worth / 100))}</b>
          </li>
        ))}
      </ul>
      <p className="tr-foot-note">
        Compared with folding, on average, over a few hundred deals of what they could have had,
        played out by our bots. Good for a big difference, no use for a small one.
      </p>
    </details>
  );
}

/** What they had at the time, as a bar of what it is, and the hands themselves behind a tap. */
function Range({ range, many }: { range: SeatRange; many: boolean }) {
  const [open, setOpen] = useState(false);
  const parts = partsOf(range.holds);
  return (
    <figure className="sb-range">
      <figcaption>
        <b>{many ? `What ${range.seat} could have` : "What the bots would have here"}</b>
        <span className="fig">{range.combos} combos</span>
      </figcaption>
      {parts.length > 0 && (
        <>
          <div className="strip" aria-hidden="true">
            {parts.map((p) => (
              <span key={p.label} data-tone={p.kind} style={{ flexGrow: p.share }} />
            ))}
          </div>
          <ul>
            {parts.map((p) => (
              <li key={p.label}>
                <i data-tone={p.kind} />
                {p.label} <b className="fig">{Math.round(p.share * 100)}%</b>
              </li>
            ))}
          </ul>
        </>
      )}
      <button
        type="button"
        className="tr-quiet"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "Hide the hands" : "See the hands"}
      </button>
      {open && (
        <Grid
          label={`What ${range.seat} could have`}
          look={(name) => {
            const w = range.cells[name] ?? 0;
            return w < 0.02 ? {} : { tone: range.kinds[name] ?? "accent", weight: Math.min(1, w) };
          }}
        />
      )}
    </figure>
  );
}

/** Why they did what they did, now that you can see their cards. */
function Theirs({ street, hand, run }: { street: StackStreet; hand: Hand; run: Run }) {
  const lines = useMemo(() => {
    const profiles = profilesOf(hand.deal);
    const place = { pre: 0, flop: 1, turn: 2, river: 3 }[street];
    // From where you took over: before that they were following the script.
    const from = run.decisions[0]?.log.length ?? 0;
    return Object.entries(hand.deal.holds).flatMap(([seat, cards]) => {
      const id = seatId(seat as never, hand.deal.spot.hero);
      const profile = profiles[id];
      if (!profile || !cards) return [];
      return choicesAfter(run.log, id, from)
        .filter((d) => d.situation.street === place)
        .map((d) => ({ seat, text: whyLine(profile, d.situation, cards, d.did) }));
    });
  }, [street, hand, run]);
  if (!lines.length) return null;
  return (
    <div className="tr-example sb-theirs">
      <span>What they were thinking</span>
      {lines.map((l, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a hand that's over never changes.
        <p key={i}>
          <b>{l.seat}</b> {l.text}
        </p>
      ))}
    </div>
  );
}
