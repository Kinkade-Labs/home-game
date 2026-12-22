/**
 * Start a sit and go: one screen, with a preview that follows every change (how long it's likely
 * to run and what it pays, for however many you expect). It opens with the settings you used last.
 * The rules and the sums are the dealer's (packages/dealer/src/tournament.ts).
 */
import {
  estimateMinutes,
  GAME_TYPES,
  LEVEL_MINUTES,
  prizesFor,
  STARTING_STACKS,
  sitAndGoSettings,
  TOURNAMENT_GAMES,
  type TournamentSettings,
  tournamentProblem,
} from "@home-game/dealer";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { post } from "../api";
import { chipText, dollars, toCents } from "../money";
import { duration, ordinal, plural } from "./format";
import { Group, Money, Opt, Stepper } from "./new-game";
import { errorText, Icon, Msg } from "./ui";

const LAST_KEY = "home-game.sit-and-go";
const SPEEDS = [
  { minutes: 3, name: "Turbo" },
  { minutes: 5, name: "Fast" },
  { minutes: 10, name: "Slow" },
];
const SPLITS: { name: string; small: string; payouts: number[] | null }[] = [
  { name: "Standard", small: "by how many enter", payouts: null },
  { name: "Winner takes all", small: "100%", payouts: [100] },
  { name: "Top 2", small: "65 / 35", payouts: [65, 35] },
  { name: "Top 3", small: "50 / 30 / 20", payouts: [50, 30, 20] },
];

export interface SitAndGoDraft {
  /** The entry fee as typed, in dollars. */
  entry: string;
  startingStack: number;
  levelMinutes: number;
  payouts: number[] | null;
  /** The split is the host's own, typed place by place. */
  custom: boolean;
  game: string;
  seats: number;
  turnSeconds: number;
  /** How many the preview is for. */
  expecting: number;
}

const START: SitAndGoDraft = {
  entry: "20",
  startingStack: 1_500,
  levelMinutes: 5,
  payouts: null,
  custom: false,
  game: "nlhe",
  seats: 9,
  turnSeconds: 20,
  expecting: 6,
};

/** The last sit and go this browser started, or the usual one. */
function lastDraft(): SitAndGoDraft {
  try {
    const saved = JSON.parse(localStorage.getItem(LAST_KEY) ?? "null") as SitAndGoDraft | null;
    if (!saved) return START;
    const d = { ...START, ...saved };
    return problemOf(d) ? START : d;
  } catch {
    return START;
  }
}

export function tournamentOf(d: SitAndGoDraft): TournamentSettings {
  return {
    entry: toCents(d.entry) ?? 0,
    startingStack: d.startingStack,
    levelMinutes: d.levelMinutes,
    payouts: d.payouts,
  };
}

function problemOf(d: SitAndGoDraft): string | null {
  if (!((toCents(d.entry) ?? 0) > 0)) return "Check the entry fee: dollars, like 20.";
  return tournamentProblem(tournamentOf(d));
}

export function SitAndGoSheet({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [d, setD] = useState(lastDraft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (changes: Partial<SitAndGoDraft>) => {
    setError(null);
    setD((x) => {
      const next = { ...x, ...changes };
      return { ...next, expecting: Math.min(next.expecting, next.seats) };
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  const start = async () => {
    const problem = problemOf(d);
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    try {
      const { id } = await post<{ id: string }>("/api/games", {
        name: "",
        settings: sitAndGoSettings({
          tournament: tournamentOf(d),
          gameType: d.game,
          seats: d.seats,
          turnSeconds: d.turnSeconds,
        }),
      });
      try {
        localStorage.setItem(LAST_KEY, JSON.stringify(d));
      } catch {
        // Next time starts from the usual settings, then.
      }
      navigate(`/g/${id}`);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  const split = d.payouts ?? [];
  const setPlace = (i: number, v: number) =>
    set({ payouts: split.map((p, k) => (k === i ? v : p)) });
  const total = split.reduce((a, b) => a + b, 0);

  return (
    // Escape closes too (the keydown listener above); a click on the dimmed page is a shortcut.
    // biome-ignore lint/a11y/noStaticElementInteractions: see above.
    <div
      className="scrim"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet ng sng" role="dialog" aria-modal="true" aria-labelledby="sng-title">
        <header className="ng-head">
          <div className="ng-row">
            <h2 id="sng-title">Start a sit &amp; go</h2>
            <button type="button" className="btn ghost sm" onClick={onClose}>
              Close
            </button>
          </div>
          <p className="ng-step">
            Everyone pays the same entry and plays until one player has all the chips.
          </p>
        </header>

        <div className="ng-body">
          <div className="ng-pane">
            <Group label="Entry and seats">
              <div className="ng-pair">
                <Money label="Entry fee" value={d.entry} set={(entry) => set({ entry })} />
                <Stepper
                  label="Seats"
                  value={d.seats}
                  min={2}
                  max={10}
                  set={(seats) => set({ seats })}
                />
              </div>
            </Group>

            <Group
              label="Blind levels"
              help={`Blinds start at 10/20 and go up every ${plural(d.levelMinutes, "minute")}.`}
            >
              <div className="opts three">
                {SPEEDS.map((s) => (
                  <Opt
                    key={s.name}
                    on={d.levelMinutes === s.minutes}
                    onClick={() => set({ levelMinutes: s.minutes })}
                    small={`${s.minutes} min`}
                  >
                    {s.name}
                  </Opt>
                ))}
              </div>
              <Stepper
                label="Minutes a level"
                value={d.levelMinutes}
                min={LEVEL_MINUTES.min}
                max={LEVEL_MINUTES.max}
                set={(levelMinutes) => set({ levelMinutes })}
              />
            </Group>

            <Group label="Starting chips" help="More chips means more play before the blinds bite.">
              <div className="opts">
                {STARTING_STACKS.map((n) => (
                  <Opt
                    key={n}
                    on={d.startingStack === n}
                    onClick={() => set({ startingStack: n })}
                    small={`${n / 20} big blinds`}
                  >
                    {chipText(n)}
                  </Opt>
                ))}
              </div>
            </Group>

            <Group label="Payouts">
              <div className="opts">
                {SPLITS.map((s) => (
                  <Opt
                    key={s.name}
                    on={!d.custom && JSON.stringify(d.payouts) === JSON.stringify(s.payouts)}
                    onClick={() => set({ custom: false, payouts: s.payouts })}
                    small={s.small}
                  >
                    {s.name}
                  </Opt>
                ))}
                <Opt
                  on={d.custom}
                  onClick={() =>
                    set({ custom: true, payouts: d.payouts?.length ? d.payouts : [60, 30, 10] })
                  }
                  small="set each place"
                >
                  Your own
                </Opt>
              </div>
              {d.custom ? (
                <div className="sub">
                  <div className="ng-pair">
                    {split.map((p, i) => (
                      <Stepper
                        // biome-ignore lint/suspicious/noArrayIndexKey: a place is its number.
                        key={i}
                        label={ordinal(i + 1)}
                        value={p}
                        min={5}
                        max={100}
                        by={5}
                        unit="%"
                        set={(v) => setPlace(i, v)}
                      />
                    ))}
                  </div>
                  <span className={total === 100 ? "help" : "help off"}>
                    Adds up to {total}%{total === 100 ? "" : ": it needs to be 100%"}
                  </span>{" "}
                  <button
                    type="button"
                    className="linkish"
                    disabled={split.length >= 6}
                    onClick={() => set({ payouts: [...split, 5] })}
                  >
                    Add a place
                  </button>{" "}
                  <button
                    type="button"
                    className="linkish"
                    disabled={split.length <= 1}
                    onClick={() => set({ payouts: split.slice(0, -1) })}
                  >
                    Remove the last
                  </button>
                </div>
              ) : null}
            </Group>

            <Group label="Game and clock">
              <div className="opts">
                {TOURNAMENT_GAMES.map((g) => (
                  <Opt key={g} on={d.game === g} onClick={() => set({ game: g })}>
                    {GAME_TYPES[g]?.name}
                  </Opt>
                ))}
              </div>
              <Stepper
                label="Turn timer"
                value={d.turnSeconds}
                min={5}
                max={120}
                by={5}
                unit="s"
                set={(turnSeconds) => set({ turnSeconds })}
              />
            </Group>
          </div>
        </div>

        <footer className="ng-foot">
          <SitAndGoPreview d={d} set={set} />
          <Msg error={error} />
          <div className="ng-acts">
            <button type="button" className="btn lg" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn primary lg" disabled={busy} onClick={start}>
              <Icon name="plus" />
              Open the table
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

/** "About 45 min" and the prizes, for the number of players on the stepper. */
function SitAndGoPreview({
  d,
  set,
}: {
  d: SitAndGoDraft;
  set: (changes: Partial<SitAndGoDraft>) => void;
}) {
  const t = tournamentOf(d);
  const ok = !problemOf(d);
  const time = estimateMinutes(t, d.expecting);
  return (
    <section className="sng-preview" aria-label="Preview">
      <Stepper
        label="If this many play"
        value={d.expecting}
        min={2}
        max={d.seats}
        set={(expecting) => set({ expecting })}
      />
      <div aria-live="polite">
        <b>About {duration(time.about * 60_000)}</b>
        <small>
          usually {duration(time.from * 60_000)} to {duration(time.to * 60_000)}
        </small>
        <span className="sng-pays">
          {ok
            ? prizesFor(t, d.expecting)
                .map((p, i) => `${ordinal(i + 1)} ${dollars(p)}`)
                .join(" · ")
            : "—"}
        </span>
      </div>
    </section>
  );
}
