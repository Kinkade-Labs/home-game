/**
 * The lineup (2A, agreed): what's played in the coming hands, steered by the host. A sheet from the
 * host's Lineup button (a bottom sheet on the phone, the right panel on desktop, like chat): the
 * main game, what's coming up with the hands each line covers (reorder, remove), + Add to the
 * lineup (what, how long, when it starts), a bomb pot once or every N hands, and the repeating
 * bomb pots ("every so often"), and a hand of ¡Destino! for a stake (5A: the stake, quick stakes,
 * when). Never a special hand (¡Destino!) as a game to line up or the main game: it has its own
 * entry. Everyone sees the Next strip under the title; the host can tap it
 * to open the lineup. Taps only: amounts move in steps.
 */
import type { GameChoice, GameType } from "@home-game/dealer";
import { type ReactNode, useEffect, useState } from "react";
import { tableAmount } from "../money";
import { BackIcon, ChevronIcon, CloseIcon, DownIcon, UpIcon } from "./icons";
import {
  type AddBomb,
  type AddDestino,
  type AddGame,
  type AddSpec,
  addSummary,
  bombDetail,
  DESTINO_DETAIL,
  destinoTitle,
  handsLabel,
  type Length,
  type LineupShow,
  nextLine,
  type RepeatRow,
  type Start,
} from "./lineup-model";
import { play } from "./sound";

type Page = "list" | "add" | "bomb" | "destino" | "main";

export function LineupSheet({
  show,
  games: allGames,
  bombGames: allBombGames,
  mainChoice,
  bigBlind,
  bombAnte,
  stakesLine,
  onAdd,
  onMove,
  onRemove,
  onRemoveRepeat,
  onMain,
  onClose,
}: {
  show: LineupShow;
  /** The game types the host can line up (special hands, ¡Destino!, are left out here). */
  games: GameType[];
  /** The game types a bomb pot can be played as. */
  bombGames: GameType[];
  mainChoice: GameChoice;
  bigBlind: number;
  /** The table's bomb pot ante, to start from. */
  bombAnte: number;
  /** "$1/$2 blinds · straddles: off", under the main game. */
  stakesLine: string;
  /** `replace`: the repeating bomb pot this one replaces (its id). */
  onAdd: (spec: AddSpec, replace?: string) => void;
  /** Moves a line to index `to` (0 is next). */
  onMove: (id: string, to: number) => void;
  onRemove: (id: string) => void;
  onRemoveRepeat: (id: string) => void;
  onMain: (choice: GameChoice) => void;
  onClose: () => void;
}) {
  // ¡Destino! is never a game to line up or the main game: it has its own entry.
  const games = allGames.filter((g) => !g.special);
  const bombGames = allBombGames.filter((g) => !g.special);
  const [page, setPage] = useState<Page>("list");
  // A repeating bomb pot being changed: saving replaces it.
  const [editing, setEditing] = useState<RepeatRow | null>(null);
  const go = (p: Page) => {
    play("ui");
    setPage(p);
  };
  const name = (id: string | null) =>
    id
      ? (games.find((g) => g.id === id)?.short ?? bombGames.find((g) => g.id === id)?.short ?? id)
      : "";
  const title =
    page === "add"
      ? "Add to the lineup"
      : page === "bomb"
        ? "Bomb pot"
        : page === "destino"
          ? "¡Destino!"
          : page === "main"
            ? "Main game"
            : "Lineup";

  return (
    <section className="sheet panel" id="sh-lineup" aria-label="Lineup">
      <div className="grab" />
      <div className="sh-h">
        {page === "list" ? (
          <h2>Lineup</h2>
        ) : (
          <>
            <button
              type="button"
              className="ib"
              aria-label="Back to the lineup"
              style={{ border: 0 }}
              onClick={() => {
                setEditing(null);
                go("list");
              }}
            >
              <BackIcon />
            </button>
            <h2>{title}</h2>
          </>
        )}
        {page === "list" ? (
          <button type="button" className="btn ghost done" onClick={onClose}>
            Done
          </button>
        ) : (
          <button
            type="button"
            className="ib"
            aria-label="Close the lineup"
            style={{ border: 0 }}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        )}
      </div>
      <div className="sh-b set lu" key={page} data-page={page}>
        {page === "list" ? (
          <ListPage
            show={show}
            stakesLine={stakesLine}
            onMain={() => go("main")}
            onAdd={() => go("add")}
            onBomb={() => {
              setEditing(null);
              go("bomb");
            }}
            onEditRepeat={(r) => {
              setEditing(r);
              go("bomb");
            }}
            onMove={onMove}
            onRemove={onRemove}
            onRemoveRepeat={onRemoveRepeat}
          />
        ) : null}
        {page === "add" ? (
          <AddPage
            show={show}
            games={games}
            name={name}
            onBomb={() => go("bomb")}
            onDestino={() => go("destino")}
            onAdd={(spec) => {
              onAdd(spec);
              go("list");
            }}
          />
        ) : null}
        {page === "destino" ? (
          <DestinoPage
            show={show}
            bigBlind={bigBlind}
            onAdd={(spec) => {
              onAdd(spec);
              go("list");
            }}
          />
        ) : null}
        {page === "bomb" ? (
          <BombPage
            show={show}
            games={bombGames}
            name={name}
            bigBlind={bigBlind}
            ante={editing?.ante ?? bombAnte}
            editing={editing}
            onAdd={(spec) => {
              onAdd(spec, editing?.id);
              setEditing(null);
              go("list");
            }}
          />
        ) : null}
        {page === "main" ? (
          <MainPage
            games={games}
            choice={mainChoice}
            stakesLine={stakesLine}
            onSave={(c) => {
              onMain(c);
              go("list");
            }}
          />
        ) : null}
      </div>
    </section>
  );
}

// ---- the lineup -----------------------------------------------------------------------------

function ListPage({
  show,
  stakesLine,
  onMain,
  onAdd,
  onBomb,
  onEditRepeat,
  onMove,
  onRemove,
  onRemoveRepeat,
}: {
  show: LineupShow;
  stakesLine: string;
  onMain: () => void;
  onAdd: () => void;
  onBomb: () => void;
  onEditRepeat: (r: RepeatRow) => void;
  onMove: (id: string, to: number) => void;
  onRemove: (id: string) => void;
  onRemoveRepeat: (id: string) => void;
}) {
  return (
    <>
      <h3>
        Main game <span className="lu-note">plays when the lineup is empty</span>
      </h3>
      <button type="button" className="lu-item main" onClick={onMain}>
        <span className="lu-what">
          <b>{show.main.title}</b>
          <small>{show.main.detail || stakesLine}</small>
        </span>
        <span className="lu-go">
          Change <ChevronIcon />
        </span>
      </button>

      <h3>Coming up</h3>
      {show.rows.length === 0 ? (
        <p className="lu-empty">Nothing lined up: the main game plays.</p>
      ) : (
        <ol className="lu-list">
          {show.rows.map((r, i) => {
            const [when, hands] = handsLabel(r, show.next);
            return (
              <li
                key={r.id}
                className={r.bomb ? "lu-item bomb" : r.destino ? "lu-item destino" : "lu-item"}
                data-id={r.id}
              >
                <span className="lu-when">
                  {when}
                  <b className="fig">{hands}</b>
                </span>
                <span className="lu-what">
                  <b>{r.title}</b>
                  <small>{r.detail}</small>
                </span>
                <span className="lu-ctl">
                  <button
                    type="button"
                    aria-label={`Move ${r.title} up`}
                    disabled={i === 0}
                    onClick={() => onMove(r.id, i - 1)}
                  >
                    <UpIcon />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${r.title} down`}
                    disabled={i === show.rows.length - 1}
                    onClick={() => onMove(r.id, i + 1)}
                  >
                    <DownIcon />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${r.title}`}
                    onClick={() => onRemove(r.id)}
                  >
                    <CloseIcon />
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <button type="button" className="btn lu-add" onClick={onAdd}>
        + Add to the lineup
      </button>

      <h3>Every so often</h3>
      {show.repeats.map((r) => (
        <div className="lu-item rule" key={r.id}>
          <span className="lu-what">
            <b>{r.title}</b>
            <small>{r.detail}</small>
          </span>
          <span className="lu-ctl">
            <button type="button" className="txt" onClick={() => onEditRepeat(r)}>
              Edit
            </button>
            <button
              type="button"
              aria-label={`Stop ${r.title}`}
              onClick={() => onRemoveRepeat(r.id)}
            >
              <CloseIcon />
            </button>
          </span>
        </div>
      ))}
      <button type="button" className="btn ghost lu-add sm" onClick={onBomb}>
        + {show.repeats.length ? "A bomb pot" : "A bomb pot, once or every N hands"}
      </button>
    </>
  );
}

// ---- add a game -----------------------------------------------------------------------------

function AddPage({
  show,
  games,
  name,
  onBomb,
  onDestino,
  onAdd,
}: {
  show: LineupShow;
  games: GameType[];
  name: (id: string | null) => string;
  onBomb: () => void;
  onDestino: () => void;
  onAdd: (spec: AddGame) => void;
}) {
  const [game, setGame] = useState(games[0]?.id ?? "");
  const [length, setLength] = useState<Length>({ kind: "orbit" });
  const [few, setFew] = useState(3);
  const [start, setStart] = useState<Start>(
    show.rows.length ? { kind: "after" } : { kind: "next" },
  );
  const [wait, setWait] = useState(2);
  const len: Length = length.kind === "hands" ? { kind: "hands", n: few } : length;
  const st: Start = start.kind === "in" ? { kind: "in", n: wait } : start;
  const spec: AddGame = { kind: "game", game, length: len, start: st };
  const full = (id: string | null) => games.find((g) => g.id === id)?.name ?? name(id);
  return (
    <>
      <h3>What</h3>
      <div className="lu-opts">
        {games.map((g) => (
          <Choice key={g.id} on={game === g.id} onClick={() => setGame(g.id)}>
            {g.name}
          </Choice>
        ))}
        <Choice on={false} onClick={onBomb} small="once, or every N hands">
          Bomb pot…
        </Choice>
        <Choice on={false} onClick={onDestino} small="one hand for a stake, winner takes all">
          ¡Destino!…
        </Choice>
      </div>
      <h3>How long</h3>
      <div className="lu-opts">
        <Choice on={length.kind === "hand"} onClick={() => setLength({ kind: "hand" })}>
          One hand
        </Choice>
        <Choice on={length.kind === "hands"} onClick={() => setLength({ kind: "hands", n: few })}>
          A few hands
          <Steps value={few} min={2} max={20} set={setFew} label="hands" />
        </Choice>
        <Choice
          on={length.kind === "orbit"}
          onClick={() => setLength({ kind: "orbit" })}
          small={`${show.orbit} hands, one each on the button`}
        >
          An orbit
        </Choice>
        <Choice
          on={length.kind === "main"}
          onClick={() => setLength({ kind: "main" })}
          small="becomes the main game"
        >
          From now on
        </Choice>
      </div>
      <h3>Starts</h3>
      <div className="lu-opts">
        <Choice on={start.kind === "next"} onClick={() => setStart({ kind: "next" })}>
          Next hand
        </Choice>
        <Choice on={start.kind === "in"} onClick={() => setStart({ kind: "in", n: wait })}>
          In a few hands
          <Steps value={wait} min={1} max={20} set={setWait} label="hands from now" />
        </Choice>
        {show.rows.length ? (
          <Choice
            on={start.kind === "after"}
            onClick={() => setStart({ kind: "after" })}
            small={`hand ${show.after}`}
          >
            After the lineup
          </Choice>
        ) : null}
      </div>
      <p className="lu-sum" aria-live="polite">
        {addSummary(spec, show, full)}
      </p>
      <button
        type="button"
        className="btn primary lu-go-btn"
        disabled={!game}
        onClick={() => onAdd(spec)}
      >
        Add
      </button>
    </>
  );
}

// ---- a bomb pot -----------------------------------------------------------------------------

function BombPage({
  show,
  games,
  name,
  bigBlind,
  ante: firstAnte,
  editing,
  onAdd,
}: {
  show: LineupShow;
  games: GameType[];
  name: (id: string | null) => string;
  bigBlind: number;
  ante: number;
  editing: RepeatRow | null;
  onAdd: (spec: AddBomb) => void;
}) {
  const [game, setGame] = useState<string | null>(
    editing ? editing.game : (games.find((g) => g.id === "plo")?.id ?? null),
  );
  const [twoBoards, setTwoBoards] = useState(editing?.twoBoards ?? true);
  const [ante, setAnte] = useState(firstAnte);
  const [when, setWhen] = useState<"next" | "in" | "every">(editing ? "every" : "next");
  const [wait, setWait] = useState(2);
  const [every, setEvery] = useState(editing?.every ?? 10);
  // The ante moves in big blinds (half a big blind under one).
  const step = ante <= bigBlind ? Math.max(1, Math.round(bigBlind / 2)) : bigBlind;
  const start: AddBomb["start"] =
    when === "every"
      ? { kind: "every", n: every }
      : when === "in"
        ? { kind: "in", n: wait }
        : { kind: "next" };
  const spec: AddBomb = { kind: "bomb", game, twoBoards, ante, start };
  useEffect(() => setAnte(firstAnte), [firstAnte]);
  return (
    <>
      <h3>Game</h3>
      <div className="lu-opts">
        <Choice on={game === null} onClick={() => setGame(null)} small="whatever's on">
          The game in play
        </Choice>
        {games.map((g) => (
          <Choice key={g.id} on={game === g.id} onClick={() => setGame(g.id)}>
            {g.name}
          </Choice>
        ))}
      </div>
      <h3>Boards</h3>
      <div className="lu-opts">
        <Choice on={!twoBoards} onClick={() => setTwoBoards(false)}>
          One
        </Choice>
        <Choice on={twoBoards} onClick={() => setTwoBoards(true)} small="the pot splits">
          Two
        </Choice>
      </div>
      <h3>Ante</h3>
      <div className="lu-item lu-ante">
        <span className="lu-what">
          <b className="fig">{tableAmount(ante)}</b>
          <small>each player</small>
        </span>
        <span className="lu-ctl">
          <button
            type="button"
            aria-label="Smaller ante"
            disabled={ante - step < 1}
            onClick={() => setAnte((a) => Math.max(step, a - step))}
          >
            −
          </button>
          <button type="button" aria-label="Bigger ante" onClick={() => setAnte((a) => a + step)}>
            +
          </button>
        </span>
      </div>
      <h3>When</h3>
      <div className="lu-opts">
        <Choice on={when === "next"} onClick={() => setWhen("next")}>
          Next hand
        </Choice>
        <Choice on={when === "in"} onClick={() => setWhen("in")}>
          In a few hands
          <Steps value={wait} min={1} max={20} set={setWait} label="hands from now" />
        </Choice>
        <Choice on={when === "every"} onClick={() => setWhen("every")} small="keeps coming back">
          Every N hands
          <Steps value={every} min={2} max={100} set={setEvery} label="hands between" />
        </Choice>
      </div>
      <p className="lu-sum" aria-live="polite">
        {addSummary(spec, show, (id) => games.find((g) => g.id === id)?.short ?? name(id))}
      </p>
      <p className="lu-fine">{bombDetail(twoBoards, ante)}</p>
      <button type="button" className="btn primary lu-go-btn" onClick={() => onAdd(spec)}>
        {editing ? "Save" : when === "every" ? "Add repeating bomb pot" : "Add bomb pot"}
      </button>
    </>
  );
}

// ---- ¡Destino! ------------------------------------------------------------------------------

/** The quick stakes (5A): $10, $20, $50, $100. */
const DESTINO_STAKES = [1_000, 2_000, 5_000, 10_000];

function DestinoPage({
  show,
  bigBlind,
  onAdd,
}: {
  show: LineupShow;
  bigBlind: number;
  onAdd: (spec: AddDestino) => void;
}) {
  // Ten big blinds to start ($20 at $1/$2); the stake moves in big blinds, or a quick stake.
  const [stake, setStake] = useState(Math.max(1, bigBlind * 10));
  const [when, setWhen] = useState<"next" | "in" | "after">("next");
  const [wait, setWait] = useState(2);
  const step = Math.max(1, bigBlind);
  const start: Start =
    when === "in"
      ? { kind: "in", n: wait }
      : when === "after"
        ? { kind: "after" }
        : { kind: "next" };
  const spec: AddDestino = { kind: "destino", stake, start };
  const whenText =
    when === "next" ? "next hand" : when === "in" ? `in ${wait} hands` : "after the lineup";
  return (
    <>
      <div className="lu-item destino">
        <span className="lu-what">
          <b>¡Destino!</b>
          <small>One hand. Everyone has to opt in; winner takes all.</small>
        </span>
      </div>
      <h3>Stake each</h3>
      <div className="lu-opts">
        {DESTINO_STAKES.map((c) => (
          <Choice key={c} on={stake === c} onClick={() => setStake(c)}>
            <span className="fig">{tableAmount(c)}</span>
          </Choice>
        ))}
      </div>
      <div className="lu-item lu-ante">
        <span className="lu-what">
          <b className="fig">{tableAmount(stake)}</b>
          <small>each player in</small>
        </span>
        <span className="lu-ctl">
          <button
            type="button"
            aria-label="Smaller stake"
            disabled={stake - step < 1}
            onClick={() => setStake((a) => Math.max(step, a - step))}
          >
            −
          </button>
          <button type="button" aria-label="Bigger stake" onClick={() => setStake((a) => a + step)}>
            +
          </button>
        </span>
      </div>
      <h3>When</h3>
      <div className="lu-opts">
        <Choice on={when === "next"} onClick={() => setWhen("next")}>
          Next hand
        </Choice>
        <Choice on={when === "in"} onClick={() => setWhen("in")}>
          In a few hands
          <Steps value={wait} min={1} max={20} set={setWait} label="hands from now" />
        </Choice>
        {show.rows.length ? (
          <Choice
            on={when === "after"}
            onClick={() => setWhen("after")}
            small={`hand ${show.after}`}
          >
            After the lineup
          </Choice>
        ) : null}
      </div>
      <p className="lu-sum" aria-live="polite">
        {addSummary(spec, show, () => "")}
      </p>
      <p className="lu-fine">
        Agreed in chat. 52 ÷ players cards each, at most ten. {DESTINO_DETAIL}.
      </p>
      <button type="button" className="btn primary lu-go-btn" onClick={() => onAdd(spec)}>
        Set {destinoTitle(stake)} for {whenText}
      </button>
    </>
  );
}

// ---- the main game --------------------------------------------------------------------------

function MainPage({
  games,
  choice,
  stakesLine,
  onSave,
}: {
  games: GameType[];
  choice: GameChoice;
  stakesLine: string;
  onSave: (c: GameChoice) => void;
}) {
  const [pick, setPick] = useState<GameChoice>(choice);
  // Dealer's choice keeps its menu, or offers every game.
  const menu = choice.mode === "dealers-choice" ? choice.gameTypes : games.map((g) => g.id);
  const same =
    pick.mode === choice.mode &&
    (pick.mode !== "fixed" || choice.mode !== "fixed" || pick.gameType === choice.gameType);
  return (
    <>
      <div className="lu-opts">
        {games.map((g) => (
          <Choice
            key={g.id}
            on={pick.mode === "fixed" && pick.gameType === g.id}
            onClick={() => setPick({ mode: "fixed", gameType: g.id })}
          >
            {g.name}
          </Choice>
        ))}
        <Choice
          on={pick.mode === "dealers-choice"}
          onClick={() => setPick({ mode: "dealers-choice", gameTypes: menu })}
          small="the button picks an orbit, which joins the lineup"
        >
          Dealer's choice
        </Choice>
      </div>
      <h3>Stakes</h3>
      <div className="opt">
        <span className="grow">
          <span className="fig">{stakesLine.split(" · ")[0]}</span>
          <small>{stakesLine.split(" · ").slice(1).join(" · ")}</small>
        </span>
      </div>
      <p className="lu-fine">
        Each game's amounts are worked out from the blinds. The new main game starts with the next
        hand the lineup leaves free.
      </p>
      <button
        type="button"
        className="btn primary lu-go-btn"
        disabled={same}
        onClick={() => onSave(pick)}
      >
        Save
      </button>
    </>
  );
}

// ---- pieces ---------------------------------------------------------------------------------

function Choice({
  on,
  onClick,
  small,
  children,
}: {
  on: boolean;
  onClick: () => void;
  small?: string;
  children: ReactNode;
}) {
  return (
    // A div that acts as a button: it can hold the stepper's own buttons.
    // biome-ignore lint/a11y/useSemanticElements: see above.
    <div
      role="button"
      tabIndex={0}
      className="pick lu-pick"
      aria-pressed={on}
      onClick={() => {
        if (!on) play("ui");
        onClick();
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {children}
      {small ? <small>{small}</small> : null}
    </div>
  );
}

/** − 3 + inside a choice: tapping it picks the choice too. */
function Steps({
  value,
  min,
  max,
  set,
  label,
}: {
  value: number;
  min: number;
  max: number;
  set: (n: number) => void;
  label: string;
}) {
  return (
    <span className="lu-steps">
      <button
        type="button"
        aria-label={`Fewer ${label}`}
        disabled={value <= min}
        onClick={() => set(Math.max(min, value - 1))}
      >
        −
      </button>
      <b className="fig">{value}</b>
      <button
        type="button"
        aria-label={`More ${label}`}
        disabled={value >= max}
        onClick={() => set(Math.min(max, value + 1))}
      >
        +
      </button>
    </span>
  );
}

/** Under the title, for everyone: what's next. The host taps it to open the lineup. */
export function NextStrip({
  show,
  host,
  onOpen,
}: {
  show: LineupShow | null;
  host: boolean;
  onOpen: () => void;
}) {
  const line = show ? nextLine(show) : null;
  if (!line) return null;
  const body = (
    <>
      <span className="nx-lbl">{line.label}</span>
      <b>{line.what}</b>
      {line.more ? <span className="nx-then">{line.more}</span> : null}
      {host ? <ChevronIcon /> : null}
    </>
  );
  return host ? (
    <button
      type="button"
      className="nextup"
      aria-label={`${line.label}: ${line.what}. Open the lineup`}
      onClick={onOpen}
    >
      {body}
    </button>
  ) : (
    <section className="nextup" aria-label={line.label}>
      {body}
    </section>
  );
}
