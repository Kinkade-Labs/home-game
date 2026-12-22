/**
 * The sit and go at the table: the blind clock over the felt, the entry dialog, and its part of
 * Game info (the blinds, the prizes, who's out, and the host's changes). Entries and prizes are
 * dollars; everything else at the table is chips.
 */
import {
  estimateMinutes,
  type Finish,
  LEVEL_MINUTES,
  prizesFor,
  STARTING_STACKS,
  type TableView,
  type TournamentView,
} from "@home-game/dealer";
import type { ClientCommand, PublicPlayer } from "@home-game/protocol";
import { duration, ordinal } from "../home/format";
import { chipText, dollars, stakes } from "../money";
import { useLeft } from "./clock";
import { firstName } from "./log-view";

/** "4:05". */
export function mmss(ms: number): string {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export const finishOf = (view: TableView, player: string | null): Finish | undefined =>
  view.tournament?.finished.find((f) => f.player === player);

/** "in 3:12", "next hand" once the level's over, "paused at 3:12", or nothing before the start. */
function useBlindsUp(t: TournamentView, offset: number): string {
  const left = useLeft(t.levelEndsAt, offset);
  if (t.pausedLeft !== null) return `paused at ${mmss(t.pausedLeft)}`;
  if (left === null) return "";
  return left > 0 ? `in ${mmss(left)}` : "next hand";
}

/** The blind clock. `compact`: in the phone's title, where the blinds already show. */
export function BlindClock({
  t,
  offset,
  compact = false,
}: {
  t: TournamentView;
  offset: number;
  compact?: boolean;
}) {
  const up = useBlindsUp(t, offset);
  if (compact) {
    return (
      <span className="side-chip" data-id="blinds">
        {up ? (
          <>
            <span>Up</span> <b>{up}</b>
          </>
        ) : (
          <b>{t.entrants} in</b>
        )}
      </span>
    );
  }
  return (
    <section className="strip" aria-label="Sit and go">
      {up ? (
        <span className="side-chip" data-id="blinds">
          <span>Blinds {stakes(t.next, chipText)}</span> <b>{up}</b>
        </span>
      ) : null}
      <span className="side-chip">
        <span>Players</span>{" "}
        <b>{t.left === t.entrants ? t.entrants : `${t.left} of ${t.entrants}`}</b>
      </span>
      {t.entrants > 1 ? (
        <span className="side-chip">
          <span>Pays</span> <b>{t.prizes.map((p) => dollars(p)).join(" / ")}</b>
        </span>
      ) : null}
    </section>
  );
}

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);
const ENTRIES = [500, 1_000, 2_000, 2_500, 4_000, 5_000, 10_000];
const SPLITS: (number[] | null)[] = [null, [100], [65, 35], [50, 30, 20], [40, 30, 20, 10]];
const splitName = (p: number[] | null) =>
  p === null ? "Standard" : p.length === 1 ? "Winner takes all" : p.join(" / ");

/** One setting the host picks from a list. */
function Pick<T>({
  label,
  small,
  value,
  options,
  text,
  onPick,
}: {
  label: string;
  small?: string;
  value: T;
  options: readonly T[];
  text: (v: T) => string;
  onPick: (v: T) => void;
}) {
  const now = JSON.stringify(value);
  const all = options.some((o) => JSON.stringify(o) === now) ? options : [value, ...options];
  return (
    <div className="opt">
      <span className="grow">
        {label}
        {small ? <small>{small}</small> : null}
      </span>
      <select
        className="field"
        aria-label={label}
        value={now}
        onChange={(e) => onPick(JSON.parse(e.target.value) as T)}
      >
        {all.map((o) => (
          <option key={JSON.stringify(o)} value={JSON.stringify(o)}>
            {text(o)}
          </option>
        ))}
      </select>
    </div>
  );
}

function Fact({ label, small, value }: { label: string; small?: string; value: string }) {
  return (
    <div className="opt">
      <span className="grow">
        {label}
        {small ? <small>{small}</small> : null}
      </span>
      <span className="soft fig">{value}</span>
    </div>
  );
}

export function SitAndGoInfo({
  view,
  you,
  players,
  offset,
  onCommand,
}: {
  view: TableView;
  you: string | null;
  players: Record<string, PublicPlayer>;
  offset: number;
  onCommand: (cmd: ClientCommand) => void;
}) {
  const t = view.tournament as TournamentView;
  const up = useBlindsUp(t, offset);
  const waiting = !view.started;
  const host = you === view.host && view.status === "open";
  const paid = Object.keys(view.ledger).some((p) => p !== you);
  const change = (changes: Extract<ClientCommand, { type: "tournament" }>["changes"]) =>
    onCommand({ type: "tournament", changes });
  const count = Math.max(2, t.entrants);
  const time = estimateMinutes(t, count);
  const minutes = (n: number) => `${n} min`;
  return (
    <>
      <h3>Sit &amp; go</h3>
      {host && waiting && !paid ? (
        <Pick
          label="Entry fee"
          small="Fixed once anyone else has entered"
          value={t.entry}
          options={ENTRIES}
          text={dollars}
          onPick={(entry) => change({ entry })}
        />
      ) : (
        <Fact label="Entry fee" value={dollars(t.entry)} />
      )}
      {host && waiting ? (
        <Pick
          label="Starting chips"
          value={t.startingStack}
          options={STARTING_STACKS}
          text={chipText}
          onPick={(startingStack) => change({ startingStack })}
        />
      ) : (
        <Fact label="Starting chips" value={chipText(t.startingStack)} />
      )}
      {host ? (
        <Pick
          label="Blind levels"
          small="You can change this while it's running"
          value={t.levelMinutes}
          options={range(LEVEL_MINUTES.min, LEVEL_MINUTES.max)}
          text={minutes}
          onPick={(levelMinutes) => change({ levelMinutes })}
        />
      ) : (
        <Fact label="Blind levels" value={minutes(t.levelMinutes)} />
      )}
      {host && waiting ? (
        <Pick
          label="Payouts"
          value={t.payouts}
          options={SPLITS}
          text={splitName}
          onPick={(payouts) => change({ payouts })}
        />
      ) : null}
      {waiting ? (
        <Fact
          label="How long it takes"
          small={`With ${count} players, usually ${duration(time.from * 60_000)} to ${duration(time.to * 60_000)}`}
          value={`About ${duration(time.about * 60_000)}`}
        />
      ) : null}
      <h3>Blinds</h3>
      <Fact label={`Level ${t.level}`} value={stakes(t.blinds, chipText)} />
      <Fact label="Next" small={up || undefined} value={stakes(t.next, chipText)} />
      <h3>Prizes{waiting ? ` with ${count} players` : ""}</h3>
      {(waiting ? prizesFor(t, count) : t.prizes).map((prize, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a place is its number.
        <Fact key={i} label={ordinal(i + 1)} value={dollars(prize)} />
      ))}
      {t.finished.length ? (
        <>
          <h3>Out</h3>
          {[...t.finished].reverse().map((f) => (
            <Fact
              key={f.player}
              label={f.player === you ? "You" : firstName(players, f.player)}
              value={`${ordinal(f.place)}${f.prize ? ` · ${dollars(f.prize)}` : ""}`}
            />
          ))}
        </>
      ) : null}
      <p className="fine">
        No rebuys. Sit out or drop off and the table still deals you in, and checks or folds for
        you.
      </p>
    </>
  );
}
