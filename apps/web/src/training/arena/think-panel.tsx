/**
 * "Think it through", on your turn: the four questions about this decision, with the counting done
 * for you and none of the answering. What you say they have is kept for the hand's review.
 */
import type { Think } from "@home-game/training";
import { PLAYERS } from "@home-game/training/players";
import { type ReactNode, useState } from "react";
import { Av } from "../../avatars";
import { dollars } from "../../money";
import { Icon } from "../icons";
import { Cards, Inline } from "../text";
import { Tally } from "../think";
import { percent, THINKS } from "../words";
import { STREET_NAMES } from "./story";
import type { AtTable } from "./table";
import { betsText, boardText, type Facts, factsOf, picksFor, type Rival, wetText } from "./think";
import { aType, holding } from "./words";

const GOALS: { id: string; label: string }[] = [
  { id: "value", label: "Get called by worse" },
  { id: "fold", label: "Get something better to fold" },
  { id: "cheap", label: "See the next card cheaply" },
  { id: "showdown", label: "Get to the end without a big pot" },
  { id: "out", label: "Lose as little as possible" },
];

/** A phone fits three or four of them: whoever it opens on is in sight. */
const toChosen = (row: HTMLElement | null) => {
  const chip = row?.querySelector<HTMLElement>("[aria-checked=true]");
  if (row && chip) row.scrollLeft = chip.offsetLeft - row.offsetLeft - 48;
};

export function ThinkPanel({ at }: { at: AtTable }) {
  const hand = at.hands.at(-1);
  // Kept as it was when you opened it: the table waits for you, so nothing in it can change.
  const [f] = useState(() => (hand ? factsOf(at.data.view, hand, at.you) : null));
  const [who, setWho] = useState(f?.focus ?? "");
  const [goal, setGoal] = useState<string | null>(null);
  if (!f) return <p className="tr-wait">It isn't your turn.</p>;
  const rival = f.rivals.find((r) => r.player === who) ?? (f.rivals[0] as Rival);
  const type = at.bots.get(rival.player)?.type ?? null;
  const picks =
    at.reads.find((r) => r.hand === f.hand && r.street === f.street && r.player === rival.player)
      ?.picks ?? [];
  const kinds = picksFor(f.street);
  const toggle = (id: string) =>
    at.onRead({
      hand: f.hand,
      street: f.street,
      player: rival.player,
      picks: picks.includes(id) ? picks.filter((p) => p !== id) : [...picks, id],
    });

  return (
    <>
      <div className="ar-body ar-think">
        <p className="ar-spot">
          <Cards cards={f.mine} />
          {f.board.length > 0 ? <Cards cards={f.board} /> : <span>Before the flop</span>}
          <span>
            Pot <b className="fig">{dollars(f.pot)}</b>
          </span>
          {f.toCall > 0 && (
            <span>
              To call <b className="fig">{dollars(f.toCall)}</b>
            </span>
          )}
        </p>

        <Ask think="read">
          {f.rivals.length > 1 && (
            <div className="ar-people" role="radiogroup" aria-label="Who" ref={toChosen}>
              {f.rivals.map((r) => (
                // biome-ignore lint/a11y/useSemanticElements: styled as a chip.
                <button
                  type="button"
                  role="radio"
                  key={r.player}
                  aria-checked={r.player === rival.player}
                  onClick={() => setWho(r.player)}
                >
                  <Av name={at.faceOf(r.player)} size="s" />
                  {at.nameOf(r.player)}
                </button>
              ))}
            </div>
          )}
          <p>
            <b>{at.nameOf(rival.player)}</b>
            {type ? `, ${aType(PLAYERS[type].name)}` : ", who you haven't worked out yet"}.{" "}
            {rival.line.length === 0
              ? "Hasn't done anything yet."
              : rival.line.map((l) => `${STREET_NAMES[l.street]}: ${l.text}.`).join(" ")}
          </p>
          {f.board.length > 0 && (
            <p>
              <Inline text={wetText(f.board)} /> {boardText(f.board).join(" ")}
            </p>
          )}
          <Picks
            label={`What ${at.nameOf(rival.player)} can have`}
            hint="Tap everything you'd believe."
            kinds={kinds}
            on={picks}
            onToggle={toggle}
          />
        </Ask>

        <Ask think="goal">
          <p>{f.have ? `You have ${holding(f.have)}.` : <HoleText f={f} />}</p>
          <Picks
            label="What you're trying to do"
            kinds={GOALS}
            on={goal ? [goal] : []}
            onToggle={(id) => setGoal(goal === id ? null : id)}
            one
          />
        </Ask>

        <Ask think="predict">
          <dl className="ar-sums">
            {f.toCall > 0 && f.price !== null && (
              <div>
                <dt>Call {dollars(f.toCall)}</dt>
                <dd>
                  to win the {dollars(f.pot)} out there. It has to be good{" "}
                  <b className="fig">{percent(f.price)}</b> of the time.
                </dd>
              </div>
            )}
            <div>
              <dt>{f.toCall > 0 ? "After a call" : "Behind"}</dt>
              <dd>
                {f.toCall > 0 && <>the pot's {dollars(f.potThen)}, with </>}
                <b className="fig">{dollars(f.behind)}</b> {f.toCall > 0 ? "behind" : "each"}
                {f.behind > 0 &&
                  (f.street === "pre"
                    ? ` (${Math.round(f.behind / f.big)} big blinds)`
                    : f.street === "river"
                      ? ""
                      : `: ${betsText(f.behind, f.potThen)}`)}
                .
              </dd>
            </div>
            {f.after.length > 0 && (
              <div>
                <dt>Still to act</dt>
                <dd>{names(f.after.map(at.nameOf))}, after you.</dd>
              </div>
            )}
          </dl>
          {f.sizes.length > 0 && (
            <table className="ar-sizes">
              <thead>
                <tr>
                  <th scope="col">{f.toCall > 0 ? "If you raise" : "If you bet"}</th>
                  <th scope="col">With nothing, they must fold</th>
                  <th scope="col">Their price to call</th>
                </tr>
              </thead>
              <tbody>
                {f.sizes.map((s) => (
                  <tr key={s.to}>
                    <th scope="row">
                      <b className="fig">{dollars(s.to)}</b>
                      <small>{s.name}</small>
                    </th>
                    <td className="fig">{percent(s.folds)}</td>
                    <td className="fig">{percent(s.asks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="tr-foot-note">
            Now say it for {at.nameOf(rival.player)}: which of those hands calls, which one folds,
            and which one raises?
          </p>
        </Ask>

        <Ask think="choose">
          {picks.length > 0 || goal ? (
            <p>
              {picks.length > 0 &&
                `You put ${at.nameOf(rival.player)} on ${names(
                  picks.map((id) => lower(kinds.find((k) => k.id === id)?.label ?? id)),
                  "or",
                )}. `}
              {goal && `You want to ${lower(GOALS.find((g) => g.id === goal)?.label ?? "")}. `}
              Does your play do that?
            </p>
          ) : (
            <p>If you can't say what it's for, it's probably a check or a fold.</p>
          )}
        </Ask>
      </div>
      <footer className="ar-foot">
        <button type="button" className="tr-btn primary" onClick={at.onClose}>
          Back to the table
        </button>
      </footer>
    </>
  );
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const names = (all: string[], word = "and") =>
  all.length < 2 ? (all[0] ?? "") : `${all.slice(0, -1).join(", ")} ${word} ${all.at(-1)}`;

function Ask({ think, children }: { think: Think; children: ReactNode }) {
  return (
    <section data-think={think}>
      <h3>
        <Tally think={think} />
        {THINKS.find((t) => t.id === think)?.asks}
      </h3>
      {children}
    </section>
  );
}

function Picks({
  label,
  hint,
  kinds,
  on,
  onToggle,
  one = false,
}: {
  label: string;
  hint?: string;
  kinds: { id: string; label: string }[];
  on: string[];
  onToggle: (id: string) => void;
  one?: boolean;
}) {
  return (
    <fieldset className="ar-picks">
      <legend>{hint ?? label}</legend>
      {kinds.map((k) => (
        <button
          type="button"
          key={k.id}
          aria-pressed={on.includes(k.id)}
          data-one={one || undefined}
          onClick={() => onToggle(k.id)}
        >
          {on.includes(k.id) && <Icon name="check" />}
          {k.label}
        </button>
      ))}
    </fieldset>
  );
}

/** Before the flop your cards speak for themselves: how deep, and who's behind you, doesn't. */
function HoleText({ f }: { f: Facts }) {
  return (
    <>
      You have <Cards cards={f.mine} />
      {f.after.length > 0
        ? ` with ${f.after.length} still to act after you.`
        : ", and nobody left to act after you."}
    </>
  );
}
