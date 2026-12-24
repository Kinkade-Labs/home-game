/**
 * The session so far, and the way out: how it went, how you played, who paid whom, who the
 * strangers were, and two or three lessons that go with what happened.
 */
import type { PrivateEvent } from "@home-game/dealer";
import type { ArenaReveal } from "@home-game/protocol";
import { PLAYERS } from "@home-game/training/players";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { get } from "../../api";
import { Av } from "../../avatars";
import { errorText } from "../../home/ui";
import { signed } from "../../money";
import { lessonPath, useContent } from "../content";
import { Icon } from "../icons";
import { useProgress } from "../progress";
import { Inline } from "../text";
import { plural } from "../words";
import { findingsOf, suggest } from "./lessons";
import { flowsOf, netOf, numbersOf } from "./numbers";
import { Meters } from "./person-panel";
import type { AtTable } from "./table";
import { aType, bb, upOrDown } from "./words";

export function SessionPanel({ at }: { at: AtTable }) {
  const navigate = useNavigate();
  const { modules, glossary } = useContent();
  const progress = useProgress();
  const { hands, you, bots, nameOf, data } = at;
  const done = hands.filter((h) => h.done && h.players.some((p) => p.player === you));
  const net = netOf(done, you);
  const big = data.view.settings.stakes.bigBlind;
  const flows = Object.entries(flowsOf(done, you))
    .filter(([, n]) => Math.abs(n) >= big / 2)
    .sort((a, b) => b[1] - a[1]);
  const most = Math.max(1, ...flows.map(([, n]) => Math.abs(n)));

  const next = useMemo(
    () =>
      suggest(
        findingsOf({
          hands: done,
          you,
          mine: holes(data.mine),
          typeOf: (p) => bots.get(p)?.type ?? null,
          name: nameOf,
          stack: at.stack,
        }),
        modules,
        (lesson) => !!progress.lessons[lesson]?.doneAt,
      ),
    [done, you, data.mine, bots, nameOf, at.stack, modules, progress.lessons],
  );

  const leave = () => navigate("/training/arena");
  return (
    <>
      <div className="ar-body ar-session">
        <p className="ar-kick">{at.name}</p>
        {done.length === 0 ? (
          <p className="tr-lead">Nothing to add up yet. Play a hand.</p>
        ) : (
          <>
            <div className="ar-result">
              <b className="fig" data-n={Math.sign(net)}>
                {upOrDown(net)}
              </b>
              <span>
                {bb(net / big)} over {plural(done.length, "hand")}
                {done.length < 200 && (
                  <small>Mostly cards, over this few. How you played says more.</small>
                )}
              </span>
            </div>

            <Meters numbers={numbersOf(done, you)} against="reg" whose="You" />

            {flows.length > 0 && (
              <section className="ar-flows">
                <h3>Who paid whom</h3>
                <ul>
                  {flows.map(([p, n]) => {
                    const type = bots.get(p)?.type;
                    return (
                      <li key={p}>
                        <button type="button" onClick={() => at.onView({ t: "player", player: p })}>
                          <Av name={at.faceOf(p)} size="s" />
                          <span className="who">
                            {nameOf(p)}
                            {type && <small>{PLAYERS[type].name}</small>}
                          </span>
                          <span className="bar" data-n={Math.sign(n)} aria-hidden="true">
                            <i style={{ width: `${(50 * Math.abs(n)) / most}%` }} />
                          </span>
                          <b className="fig" data-n={Math.sign(n)}>
                            {signed(Math.round(n / 100) * 100)}
                          </b>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </>
        )}

        <Strangers at={at} />

        {done.length > 0 && next.length > 0 && (
          <section className="ar-next">
            <h3>Worth a look after that</h3>
            <ul>
              {next.map(({ finding, found, concept }) => {
                const entry = glossary.find((e) => e.id === concept);
                return (
                  <li key={finding.id}>
                    <p>{finding.says}</p>
                    {found ? (
                      <Link className="tr-link" to={lessonPath(found.module.id, found.lesson.id)}>
                        <span>
                          {found.lesson.title}
                          <small>{found.module.title}</small>
                        </span>
                        <Icon name="next" />
                      </Link>
                    ) : (
                      entry && (
                        <p className="tr-foot-note">
                          Look up <Inline text={`{${entry.id}|${entry.term}}`} />.
                        </p>
                      )
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
      <footer className="ar-foot">
        <button type="button" className="tr-btn" onClick={leave}>
          Leave
        </button>
        <button type="button" className="tr-btn primary" onClick={at.onClose}>
          Keep playing
        </button>
      </footer>
    </>
  );
}

/** Your own cards, by hand. */
function holes(mine: Record<number, PrivateEvent[]>) {
  return Object.fromEntries(
    Object.entries(mine).flatMap(([n, events]) => {
      const hole = events.find((e) => e.type === "hole");
      return hole?.type === "hole" ? [[Number(n), hole.cards]] : [];
    }),
  );
}

/** Anybody you haven't been told about, and how your guesses are going. */
function Strangers({ at }: { at: AtTable }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const all = [...at.bots.values()];
  const left = all.filter((b) => b.type === null);
  const guessed = all.filter((b) => b.guess !== null);
  const hidden = new Set(
    at.data.practice?.arena?.bots.filter((b) => b.type === null).map((b) => b.player),
  );
  const strangers = all.filter((b) => hidden.has(b.player) || b.type === null || b.guess !== null);
  if (!strangers.length) return null;
  const right = guessed.filter((b) => b.guess === b.type).length;
  const reveal = async () => {
    setBusy(true);
    setError(null);
    try {
      const { bots } = await get<{ bots: ArenaReveal[] }>(`/api/practice/${at.table}/reveal`);
      at.onTold(bots);
    } catch (e) {
      setError(errorText(e));
    }
    setBusy(false);
  };
  return (
    <section className="ar-strangers">
      <h3>
        Who's who
        {guessed.length > 0 && (
          <span className="fig">
            {right} of {guessed.length} right
          </span>
        )}
      </h3>
      <ul>
        {strangers.map((b) => (
          <li key={b.player}>
            <button type="button" onClick={() => at.onView({ t: "player", player: b.player })}>
              <Av name={at.faceOf(b.player)} size="s" />
              <span className="who">
                {b.name}
                <small>
                  {b.type === null
                    ? "Not worked out"
                    : b.guess === null
                      ? PLAYERS[b.type].name
                      : b.guess === b.type
                        ? `${PLAYERS[b.type].name}, as you said`
                        : `${PLAYERS[b.type].name}. You said ${aType(PLAYERS[b.guess].name)}`}
                </small>
              </span>
              <Icon name="next" />
            </button>
          </li>
        ))}
      </ul>
      {left.length > 0 && (
        <button type="button" className="tr-quiet" disabled={busy} onClick={reveal}>
          Just tell me who they are
        </button>
      )}
      {error && (
        <p className="ar-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
