/**
 * Somebody at the table: what they've done so far against what's usual for their type, what that
 * means for you, and what they've turned over. A stranger's page is the numbers and the
 * showdowns; try a type on them, see what fits, and say so.
 */
import type { ArenaReveal } from "@home-game/protocol";
import type { PlayerType } from "@home-game/training";
import { PLAYERS, TENDENCIES } from "@home-game/training/players";
import { useState } from "react";
import { post } from "../../api";
import { Av } from "../../avatars";
import { errorText } from "../../home/ui";
import { dollars } from "../../money";
import { Cards, Inline } from "../text";
import { TypeBadge } from "../type-badge";
import { plural } from "../words";
import {
  couldBe,
  gaveAway,
  metersOf,
  type Numbers,
  numbersOf,
  shortHanded,
  turnedOver,
  turnedText,
  usualAt,
} from "./numbers";
import { SEATABLE } from "./setup-model";
import type { AtTable } from "./table";
import { aType, cap } from "./words";

export function PersonPanel({ at, player }: { at: AtTable; player: string }) {
  const bot = at.bots.get(player);
  const numbers = numbersOf(at.hands, player);
  const shows = turnedOver(at.hands, player);
  const [trying, setTrying] = useState<PlayerType | null>(null);
  /** Told just now, by saying what they are. */
  const [answer, setAnswer] = useState<ArenaReveal | null>(null);
  if (!bot) return null;
  const type = bot.type;
  const stack = at.data.view.seats.find((s) => s?.player === player)?.stack ?? 0;
  const guide = type ? PLAYERS[type] : null;

  return (
    <div className="ar-body">
      <div className="tr-who">
        <Av
          name={at.faceOf(player)}
          size="l"
          key={type ?? "?"}
          className={answer ? "turned" : ""}
        />
        <p>
          {guide ? <b>{guide.title}</b> : <b>Who's this?</b>}
          <small>
            {guide ? <Inline text={guide.picture} /> : "Watch what they do, then have a guess."}
          </small>
          <small>
            <b className="fig">{dollars(stack)}</b> in front of them
          </small>
        </p>
      </div>

      {answer && <Answer answer={answer} numbers={numbers} shows={shows} />}
      {type && !answer && bot.guess && (
        <p className="tr-foot-note">
          You said {aType(PLAYERS[bot.guess].name)}
          {bot.guess === type ? ", and they are." : "."}
        </p>
      )}

      {bot.tendencies.length > 0 && (
        <section className="tr-noticed">
          <h3>And they…</h3>
          {bot.tendencies.map((t) => (
            <p key={t}>
              <b>{TENDENCIES[t].name}.</b> <Inline text={TENDENCIES[t].so} />
            </p>
          ))}
        </section>
      )}

      <Meters numbers={numbers} against={type ?? trying} />

      {!type && (
        <Guess
          at={at}
          player={player}
          trying={trying}
          onTry={setTrying}
          onTold={(told) => {
            setAnswer(told);
            at.onTold([told]);
          }}
        />
      )}

      {guide && (
        <section className="ar-you">
          <h3>What that means for you</h3>
          {guide.beats.slice(0, 2).map((b) => (
            <p key={b}>
              <Inline text={b} />
            </p>
          ))}
          <details>
            <summary>What each thing they do means</summary>
            <dl className="tr-means">
              {(["bet", "call", "check", "raise"] as const).map((k) => (
                <div key={k}>
                  <dt>{cap(k)}</dt>
                  <dd>
                    <Inline text={guide.means[k]} />
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        </section>
      )}

      <section className="ar-shows">
        <h3>What they've turned over</h3>
        {shows.length === 0 ? (
          <p className="tr-foot-note">
            Nothing yet. One showdown can be worth more than thirty folds.
          </p>
        ) : (
          <ul>
            {shows.slice(0, 6).map((s) => (
              <li key={s.hand}>
                <button
                  type="button"
                  onClick={() => at.onView({ t: "hand", hand: s.hand, player })}
                >
                  <Cards cards={s.cards} />
                  <span>
                    {turnedText(s)}
                    <small>
                      Hand {s.hand}
                      {s.board.length > 0 && (
                        <>
                          {" · "}
                          <Cards cards={s.board} />
                        </>
                      )}
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/**
 * Three habits on a scale of none to all: the shaded block is what's usual for a type, the line is
 * where theirs could be from the hands you've seen, and it closes in as you see more.
 */
export function Meters({
  numbers,
  against,
  whose = "They",
}: {
  numbers: Numbers;
  against: PlayerType | null;
  whose?: "They" | "You";
}) {
  const meters = metersOf(numbers);
  const early = numbers.hands < 20;
  return (
    <section className="ar-meters" aria-label="So far">
      <h3>
        So far
        <span className="fig">{plural(numbers.hands, "hand")}</span>
      </h3>
      {meters.map((m) => {
        const [from, to] = couldBe(m.times, m.of);
        const band = against && usualAt(against, m.id, numbers);
        const pct = m.of ? Math.round((100 * m.times) / m.of) : null;
        return (
          <div className="ar-meter" key={m.id}>
            <span className="name">{whose === "You" ? YOURS[m.id] : m.name}</span>
            <span className="n">
              <b className="fig">{pct === null ? "–" : `${pct}%`}</b>
              <small className="fig">
                {m.times} of {m.of}
              </small>
            </span>
            <span className="track" aria-hidden="true">
              {band && (
                <i
                  className="band"
                  style={{ left: `${band[0]}%`, width: `${band[1] - band[0]}%` }}
                />
              )}
              {m.of > 0 && (
                <>
                  <i className="could" style={{ left: `${from}%`, width: `${to - from}%` }} />
                  <i className="dot" style={{ left: `${pct}%` }} />
                </>
              )}
            </span>
            {band && against && (
              <span className="sr">
                Usual for {aType(PLAYERS[against].name)}: {band[0]} to {band[1]}%
              </span>
            )}
          </div>
        );
      })}
      <p className="tr-foot-note ar-key">
        {against && (
          <span>
            <i className="band" /> usual for {aType(PLAYERS[against].name)}
          </span>
        )}
        <span>
          <i className="could" /> where {whose === "You" ? "yours" : "theirs"} could be
          {early ? ", this early" : ""}
        </span>
      </p>
      {against && shortHanded(numbers) && (
        <p className="tr-foot-note">
          With {Math.round(numbers.around)} of you there's no usual number before the flop.
          Everybody plays more hands.
        </p>
      )}
    </section>
  );
}
const YOURS = {
  vpip: "You put money in",
  pfr: "You raised before the flop",
  aggression: "You bet instead of calling",
};

/** Try a type on them: its usual numbers go up behind theirs. Then lock one in, once. */
function Guess({
  at,
  player,
  trying,
  onTry,
  onTold,
}: {
  at: AtTable;
  player: string;
  trying: PlayerType | null;
  onTry: (t: PlayerType) => void;
  onTold: (told: ArenaReveal) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lock = async () => {
    setBusy(true);
    setError(null);
    try {
      onTold(await post<ArenaReveal>(`/api/practice/${at.table}/guess`, { player, type: trying }));
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  return (
    <section className="ar-guess">
      <h3>I think they're a…</h3>
      <div className="faces">
        {SEATABLE.map((t) => (
          <button type="button" key={t} aria-pressed={trying === t} onClick={() => onTry(t)}>
            <TypeBadge type={t} />
            <span>{PLAYERS[t].name}</span>
          </button>
        ))}
      </div>
      {trying ? (
        <>
          <p>
            <Inline text={PLAYERS[trying].picture} />
          </p>
          <button type="button" className="tr-btn primary" disabled={busy} onClick={lock}>
            {cap(aType(PLAYERS[trying].name))}. Lock it in
          </button>
        </>
      ) : (
        <p className="tr-foot-note">
          Tap one to hold their usual numbers up against these. You only get one answer.
        </p>
      )}
      {error && (
        <p className="ar-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

function Answer({
  answer,
  numbers,
  shows,
}: {
  answer: ArenaReveal;
  numbers: Numbers;
  shows: ReturnType<typeof turnedOver>;
}) {
  const guess = answer.guess;
  return (
    <section className="ar-answer" data-right={answer.right || undefined} role="status">
      <h3>
        {answer.right
          ? `Yes. ${answer.name} is ${aType(PLAYERS[answer.type].name)}.`
          : `${answer.name} is ${aType(PLAYERS[answer.type].name)}.${
              guess ? ` You said ${PLAYERS[guess].name.toLowerCase()}.` : ""
            }`}
      </h3>
      <p className="sub">What gave it away</p>
      <ul>
        {gaveAway(answer.type, guess, numbers, shows).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}
