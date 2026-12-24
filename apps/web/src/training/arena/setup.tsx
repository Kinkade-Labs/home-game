/**
 * /training/arena: put a table together and sit down. The table is the control: tap a chair to
 * fill it, tap a person to change them. A night made up already is one tap, and it opens on the
 * last one you played.
 */
import type { PlayerType } from "@home-game/training";
import { PLAYERS, TENDENCIES } from "@home-game/training/players";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { post } from "../../api";
import { Av } from "../../avatars";
import { errorText } from "../../home/ui";
import { useMe } from "../../me";
import { Icon } from "../icons";
import { Sheet } from "../sheet";
import { Inline } from "../text";
import { TypeBadge, TypeSprite, typeFace } from "../type-badge";
import {
  type Chosen,
  DEPTHS,
  type Kind,
  keepNight,
  keepTable,
  lastNight,
  lastTable,
  MOST_TENDENCIES,
  type Night,
  PRESETS,
  type Preset,
  SEATABLE,
  seat,
  seated,
  toggleTendency,
  toSetup,
} from "./setup-model";
import { upOrDown } from "./words";
import "../../styles/training-arena.css";

export const kindName = (k: Kind) => (k === "mystery" ? "Mystery" : PLAYERS[k].name);
const face = (k: Kind) => typeFace(k === "mystery" ? "unknown" : k);
const MYSTERY_LINE = "Somebody. You find out who by playing them.";

/** What each depth does to a hand. */
const DEPTH_LINES: Record<number, string> = {
  40: "Two good bets and it's all in.",
  100: "A normal night. Three streets of betting.",
  200: "Room for a mistake on the river.",
  300: "One pair is a small hand down here.",
};

export default function ArenaSetupPage() {
  const { me } = useMe();
  const navigate = useNavigate();
  const [night, setNight] = useState<Night>(lastNight);
  const [open, setOpen] = useState<number | "heads-up" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [table] = useState(lastTable);
  useEffect(() => {
    document.title = "Arena · Home Game";
  }, []);

  const people = seated(night);
  const mysteries = people.filter((p) => p.type === "mystery").length;
  /** Any change of your own and it isn't Friday any more. */
  const change = (c: Partial<Night>) => {
    setError(null);
    setNight((n) => ({ ...n, name: "Your own table", ...c }));
  };
  const setSeat = (i: number, who: Chosen | null) =>
    change({ seats: night.seats.map((s, n) => (n === i ? who : s)) });
  const use = (p: Preset) => {
    setError(null);
    setNight(p.night);
    if (p.id === "heads-up") setOpen("heads-up");
  };

  const sit = async () => {
    setBusy(true);
    setError(null);
    try {
      const { id } = await post<{ id: string }>("/api/practice", { arena: toSetup(night) });
      keepNight(night);
      keepTable({ id, name: night.name, hands: 0, net: 0 });
      navigate(`/practice/${id}`);
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };

  const at = typeof open === "number" ? night.seats[open] : null;
  return (
    <div className="tr tr-play ar-setup" data-table>
      <TypeSprite />
      <header className="tr-top">
        <Link className="tr-ib" to="/training" aria-label="Back to Training">
          <Icon name="close" />
        </Link>
        <div className="mid">
          <b>Arena</b>
        </div>
      </header>
      <div className="tr-cols">
        <section className="tr-pane ar-pane" aria-label="The table">
          <div className="ar-table">
            <div className="ar-felt" aria-hidden="true" />
            <div className="ar-mid">
              <b>{night.name}</b>
              <span className="fig">
                {people.length + 1} players · {night.stack} bb
              </span>
            </div>
            {night.seats.map((who, i) => (
              <SeatButton
                // biome-ignore lint/suspicious/noArrayIndexKey: a chair is its place at the table.
                key={i}
                i={i}
                who={who}
                onClick={() => setOpen(i)}
              />
            ))}
            <div className="ar-seat you" style={placeOf(-1)}>
              <Av name={me?.avatar ?? "fox"} />
              <span>You</span>
            </div>
          </div>
        </section>
        <main className="tr-words">
          <div className="tr-page">
            {table && table.hands > 0 && (
              <Link className="ar-back" to={`/practice/${table.id}`}>
                <span>
                  <b>Your seat's still there</b>
                  <small>
                    {table.name} · {table.hands} {table.hands === 1 ? "hand" : "hands"} ·{" "}
                    {upOrDown(table.net)}
                  </small>
                </span>
                <span className="go">
                  Sit back down <Icon name="next" />
                </span>
              </Link>
            )}
            <section aria-labelledby="ar-nights">
              <h2 id="ar-nights">Nights</h2>
              <ul className="ar-nights">
                {PRESETS.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      aria-pressed={night.name.startsWith(p.night.name)}
                      onClick={() => use(p)}
                    >
                      <span className="faces" aria-hidden="true">
                        {seated(p.night).map((s, i) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: a picture that never changes.
                          <Av key={i} name={face(s.type)} size="s" />
                        ))}
                      </span>
                      <b>{p.name}</b>
                      <small>{p.about}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="ar-depth" className="ar-depth">
              <h2 id="ar-depth">Stacks, in big blinds</h2>
              <div role="radiogroup" aria-labelledby="ar-depth" className="ar-seg">
                {DEPTHS.map((d) => (
                  // biome-ignore lint/a11y/useSemanticElements: styled as a segment.
                  <button
                    type="button"
                    role="radio"
                    key={d}
                    aria-checked={night.stack === d}
                    onClick={() => change({ stack: d, name: night.name })}
                  >
                    <b className="fig">{d}</b>
                    <small className="fig">${d * 2}</small>
                  </button>
                ))}
              </div>
              <p className="tr-foot-note">{DEPTH_LINES[night.stack]}</p>
            </section>

            <section aria-label="Rules" className="ar-rules">
              <Switch
                on={night.showTypes}
                onChange={(showTypes) => change({ showTypes, name: night.name })}
                name="Say who's who"
                about={
                  night.showTypes
                    ? mysteries
                      ? "Everyone but the mysteries."
                      : "Each seat shows its type."
                    : "You know who came, not where they're sitting."
                }
              />
              <Switch
                on={night.matchStacks}
                onChange={(matchStacks) => change({ matchStacks, name: night.name })}
                name="They keep up with you"
                about="When you're winning, they buy more, so you stay this deep."
              />
              <Switch
                on={night.straddle && people.length > 1}
                disabled={people.length < 2}
                onChange={(straddle) => change({ straddle, name: night.name })}
                name="Straddles"
                about="First to act may put in $4 blind. Some of them love it."
              />
            </section>
          </div>
          <div className="tr-dock">
            {error && (
              <p className="ar-error" role="alert">
                {error}
              </p>
            )}
            <button
              type="button"
              className="tr-btn primary"
              disabled={busy || people.length === 0}
              onClick={sit}
            >
              {people.length === 0 ? "Seat somebody first" : busy ? "Shuffling…" : "Sit down"}
            </button>
          </div>
        </main>
      </div>
      {open !== null && (
        <Sheet
          title={
            open === "heads-up" ? "Heads-up against a…" : at ? "In this seat" : "Who sits here?"
          }
          onClose={() => setOpen(null)}
        >
          {open === "heads-up" ? (
            <Lines
              onPick={(type) => {
                setNight((n) => ({
                  ...n,
                  name: type === "mystery" ? "Heads-up" : `Heads-up: ${PLAYERS[type].name}`,
                  seats: seat([type]),
                }));
                setOpen(null);
              }}
            />
          ) : at ? (
            <Person
              who={at}
              onChange={(who) => setSeat(open, who)}
              onEmpty={() => {
                setSeat(open, null);
                setOpen(null);
              }}
              onDone={() => setOpen(null)}
            />
          ) : (
            <Lines
              onPick={(type) => {
                setSeat(open, { type, tendencies: [] });
                setOpen(null);
              }}
            />
          )}
        </Sheet>
      )}
    </div>
  );
}

/** Where a chair is: you're at the bottom, the rest go round clockwise from your left. */
function placeOf(i: number): CSSProperties {
  const angle = ((i + 1) / 9) * 2 * Math.PI;
  return {
    "--x": (-Math.sin(angle)).toFixed(4),
    "--y": Math.cos(angle).toFixed(4),
  } as CSSProperties;
}

function SeatButton({
  i,
  who,
  onClick,
}: {
  i: number;
  who: Chosen | null | undefined;
  onClick: () => void;
}) {
  const name = who ? kindName(who.type) : null;
  const noticed = who?.tendencies.length ?? 0;
  return (
    <button
      type="button"
      className={who ? "ar-seat" : "ar-seat empty"}
      style={placeOf(i)}
      aria-label={
        name
          ? `Seat ${i + 2}: ${name}${noticed ? `, ${noticed} tendencies` : ""}. Change`
          : `Seat ${i + 2}: empty. Add somebody`
      }
      onClick={onClick}
    >
      {who ? (
        <>
          <Av name={face(who.type)} key={who.type} />
          <span>
            {name}
            {noticed > 0 && <i aria-hidden="true">{"•".repeat(noticed)}</i>}
          </span>
        </>
      ) : (
        <span className="plus" aria-hidden="true">
          +
        </span>
      )}
    </button>
  );
}

/** The types, each with the line you'd know them by. */
function Lines({ onPick }: { onPick: (k: Kind) => void }) {
  return (
    <ul className="ar-lines">
      {[...SEATABLE, "mystery" as const].map((k) => (
        <li key={k}>
          <button type="button" onClick={() => onPick(k)}>
            <TypeBadge type={k === "mystery" ? "unknown" : k} />
            <span>
              <b>{kindName(k)}</b>
              <small>{k === "mystery" ? MYSTERY_LINE : PLAYERS[k].picture}</small>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Person({
  who,
  onChange,
  onEmpty,
  onDone,
}: {
  who: Chosen;
  onChange: (who: Chosen) => void;
  onEmpty: () => void;
  onDone: () => void;
}) {
  const type: PlayerType = who.type === "mystery" ? "unknown" : who.type;
  const full = who.tendencies.length >= MOST_TENDENCIES;
  return (
    <>
      <div className="tr-who">
        <TypeBadge type={type} size="l" />
        <p>
          <b>{kindName(who.type)}</b>
          <small>
            {who.type === "mystery" ? MYSTERY_LINE : <Inline text={PLAYERS[who.type].picture} />}
          </small>
        </p>
      </div>
      <fieldset className="ar-swap">
        <legend>Somebody else</legend>
        {[...SEATABLE, "mystery" as const].map((k) => (
          <button
            type="button"
            key={k}
            aria-pressed={k === who.type}
            onClick={() => onChange({ type: k, tendencies: k === "mystery" ? [] : who.tendencies })}
          >
            <TypeBadge type={k === "mystery" ? "unknown" : k} />
            <span>{kindName(k)}</span>
          </button>
        ))}
      </fieldset>
      {who.type === "mystery" ? (
        <p className="tr-foot-note">Habits would give them away, so a mystery hasn't any extra.</p>
      ) : (
        <fieldset className="ar-habits">
          <legend>And one habit, or a few</legend>
          {Object.values(TENDENCIES).map((t) => {
            const on = who.tendencies.includes(t.id);
            const next = toggleTendency(who.tendencies, t.id);
            return (
              <button
                type="button"
                key={t.id}
                aria-pressed={on}
                disabled={!on && full && next === who.tendencies}
                onClick={() => onChange({ ...who, tendencies: next })}
              >
                <i>{on && <Icon name="check" />}</i>
                <span>
                  {t.name}
                  {on && (
                    <small>
                      <Inline text={t.seen} plain />
                    </small>
                  )}
                </span>
              </button>
            );
          })}
        </fieldset>
      )}
      <div className="ar-foot">
        <button type="button" className="tr-btn" onClick={onEmpty}>
          Empty the seat
        </button>
        <button type="button" className="tr-btn primary" onClick={onDone}>
          Done
        </button>
      </div>
    </>
  );
}

function Switch({
  on,
  onChange,
  name,
  about,
  disabled,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  name: string;
  about: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      className="ar-switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
    >
      <span>
        <b>{name}</b>
        <small>{about}</small>
      </span>
      <i aria-hidden="true" />
    </button>
  );
}
