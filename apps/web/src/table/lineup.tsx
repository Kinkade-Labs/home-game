/**
 * The lineup (2A, agreed): what's played in the coming hands, steered by the host. A sheet from the
 * host's Lineup button (a bottom sheet on the phone, the right panel on desktop, like chat): the
 * main game, what's coming up with the hands each line covers (reorder, remove), + Add to the
 * lineup (what, how long, when it starts, and whether its hands count for the bounty, the nit game
 * and streaks: off unless it's ticked), bomb pots for as long or every N hands, and the repeating
 * bomb pots ("every so often"), and a hand of ¡Destino! for a stake (5A: the stake, quick stakes,
 * when). Never a special hand (¡Destino!) as a game to line up or the main game: it has its own
 * entry. Everyone sees the Next strip under the title; anyone seated can tap it to open the lineup.
 * A player who isn't the host sees it without the controls, and asks the host for an addition with
 * the same pages; the ideas waiting are listed for everyone, and the host says yes or no. Taps only: amounts move in steps.
 */
import { type GameChoice, type GameType, menuBomb, menuOptions } from "@home-game/dealer";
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
  bombTitle,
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

/** A player's idea for the lineup, waiting for the host. */
export interface IdeaRow {
  id: string;
  /** "Marcus", or "You". */
  who: string;
  mine: boolean;
  /** "An orbit of PLO". */
  title: string;
  /** "Next hand". */
  when: string;
}

export function LineupSheet({
  show,
  host = true,
  hostName = "the host",
  ideas = [],
  onIdea,
  onWithdraw,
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
  /** Whether you're the host. Anyone else looks, and asks. */
  host?: boolean;
  hostName?: string;
  ideas?: IdeaRow[];
  /** The host's yes or no to an idea. */
  onIdea?: (id: string, yes: boolean) => void;
  /** Takes your own idea back. */
  onWithdraw?: () => void;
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
  /** `bombAnte`: the table's new bomb pot ante, when it changed (dealer's choice). */
  onMain: (choice: GameChoice, bombAnte?: number) => void;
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
      ? host
        ? "Add to the lineup"
        : `Ask ${hostName}`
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
            host={host}
            hostName={hostName}
            ideas={ideas}
            onIdea={onIdea}
            onWithdraw={onWithdraw}
            games={games.filter((g) => show.main.title !== g.name)}
            onAsk={(spec) => {
              play("ui");
              onAdd(spec);
            }}
            onDestino={() => go("destino")}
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
            ask={host ? null : hostName}
            games={games}
            bombAnte={bombAnte}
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
            ask={host ? null : hostName}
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
            ask={host ? null : hostName}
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
            bombAnte={bombAnte}
            bigBlind={bigBlind}
            stakesLine={stakesLine}
            onSave={(c, ante) => {
              if (ante === undefined) onMain(c);
              else onMain(c, ante);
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
  host,
  hostName,
  ideas,
  onIdea,
  onWithdraw,
  games,
  onAsk,
  onDestino,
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
  host: boolean;
  hostName: string;
  ideas: IdeaRow[];
  onIdea?: (id: string, yes: boolean) => void;
  onWithdraw?: () => void;
  games: GameType[];
  /** Asks the host for this, straight from the list. */
  onAsk: (spec: AddGame) => void;
  onDestino: () => void;
  stakesLine: string;
  onMain: () => void;
  onAdd: () => void;
  onBomb: () => void;
  onEditRepeat: (r: RepeatRow) => void;
  onMove: (id: string, to: number) => void;
  onRemove: (id: string) => void;
  onRemoveRepeat: (id: string) => void;
}) {
  const main = (
    <span className="lu-what">
      <b>{show.main.title}</b>
      <small>{show.main.detail || stakesLine}</small>
    </span>
  );
  const start: Start = show.rows.length ? { kind: "after" } : { kind: "next" };
  const when = show.rows.length ? "after the lineup" : "next hand";
  return (
    <>
      {host ? null : (
        <>
          <h3>
            Propose another game{" "}
            <span className="lu-note">
              {when}, if {hostName} says yes
            </span>
          </h3>
          <div className="lu-ask">
            {games.map((g) => (
              <button
                type="button"
                className="lu-item"
                key={g.id}
                aria-label={`Propose ${g.name}`}
                onClick={() =>
                  onAsk({ kind: "game", game: g.id, length: { kind: "orbit" }, start })
                }
              >
                <span className="lu-what">
                  <b>{g.name}</b>
                  <small>Propose an orbit</small>
                </span>
              </button>
            ))}
            <button type="button" className="lu-item" onClick={onBomb}>
              <span className="lu-what">
                <b>Bomb pot</b>
                <small>Choose…</small>
              </span>
            </button>
            <button type="button" className="lu-item destino" onClick={onDestino}>
              <span className="lu-what">
                <b>¡Destino!</b>
                <small>Choose…</small>
              </span>
            </button>
          </div>
          <button type="button" className="btn ghost lu-add sm" onClick={onAdd}>
            Something else: how long, and when
          </button>
        </>
      )}
      {ideas.length ? (
        <>
          <h3>{host ? "Waiting for your yes" : `Waiting for ${hostName}`}</h3>
          {ideas.map((idea) => (
            <div className="lu-item" key={idea.id} data-idea={idea.id}>
              <span className="lu-what">
                <b>{idea.title}</b>
                <small>
                  {idea.who} · {idea.when}
                </small>
              </span>
              <span className="lu-ctl">
                {host ? (
                  <>
                    <button
                      type="button"
                      className="txt"
                      aria-label={`No to ${idea.title}`}
                      onClick={() => onIdea?.(idea.id, false)}
                    >
                      No
                    </button>
                    <button
                      type="button"
                      className="txt yes"
                      aria-label={`Yes to ${idea.title}`}
                      onClick={() => onIdea?.(idea.id, true)}
                    >
                      Yes
                    </button>
                  </>
                ) : idea.mine ? (
                  <button type="button" className="txt" onClick={onWithdraw}>
                    Take back
                  </button>
                ) : null}
              </span>
            </div>
          ))}
        </>
      ) : null}
      <h3>
        Main game <span className="lu-note">plays when the lineup is empty</span>
      </h3>
      {host ? (
        <button type="button" className="lu-item main" onClick={onMain}>
          {main}
          <span className="lu-go">
            Change <ChevronIcon />
          </span>
        </button>
      ) : (
        <div className="lu-item">{main}</div>
      )}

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
                <span className="lu-ctl" hidden={!host}>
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
      {host ? (
        <button type="button" className="btn lu-add" onClick={onAdd}>
          + Add to the lineup
        </button>
      ) : null}
      {!host && ideas.some((i) => i.mine) ? (
        <p className="lu-fine">Asking again replaces what you've got waiting.</p>
      ) : null}

      {host || show.repeats.length ? <h3>Every so often</h3> : null}
      {show.repeats.map((r) => (
        <div className="lu-item rule" key={r.id}>
          <span className="lu-what">
            <b>{r.title}</b>
            <small>{r.detail}</small>
          </span>
          <span className="lu-ctl" hidden={!host}>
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
      {host ? (
        <button type="button" className="btn ghost lu-add sm" onClick={onBomb}>
          + {show.repeats.length ? "A bomb pot" : "A bomb pot, a few, or every N hands"}
        </button>
      ) : null}
    </>
  );
}

// ---- add a game -----------------------------------------------------------------------------

function AddPage({
  show,
  ask,
  games,
  bombAnte,
  name,
  onBomb,
  onDestino,
  onAdd,
}: {
  show: LineupShow;
  /** The host's name when you're asking them, or null when it's you. */
  ask: string | null;
  games: GameType[];
  bombAnte: number;
  name: (id: string | null) => string;
  onBomb: () => void;
  onDestino: () => void;
  onAdd: (spec: AddGame | AddBomb) => void;
}) {
  const [game, setGame] = useState(games[0]?.id ?? "");
  const [length, setLength] = useState<Length>({ kind: "hands", n: 3 });
  const [counts, setCounts] = useState(false);
  const [few, setFew] = useState(3);
  const [start, setStart] = useState<Start>(
    show.rows.length ? { kind: "after" } : { kind: "next" },
  );
  const [wait, setWait] = useState(2);
  const len: Length = length.kind === "hands" ? { kind: "hands", n: few } : length;
  const st: Start = start.kind === "in" ? { kind: "in", n: wait } : start;
  const rest = { length: len, start: st, ...countsOf(counts, len) };
  const spec: AddGame | AddBomb =
    game === DOUBLE_BOARD
      ? { kind: "bomb", game: "plo", twoBoards: true, ante: bombAnte, ...rest }
      : { kind: "game", game, ...rest };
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
        <Choice
          on={game === DOUBLE_BOARD}
          onClick={() => setGame(DOUBLE_BOARD)}
          small={`bomb pot, ${tableAmount(bombAnte)} ante`}
        >
          Double-board PLO
        </Choice>
        <Choice on={false} onClick={onBomb} small="choose the game, boards and ante">
          Bomb pot…
        </Choice>
        <Choice on={false} onClick={onDestino} small="one hand for a stake, winner takes all">
          ¡Destino!…
        </Choice>
      </div>
      <HowLong length={length} few={few} orbit={show.orbit} set={setLength} setFew={setFew} />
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
      {length.kind === "main" ? null : <CountsCheck on={counts} set={setCounts} />}
      <p className="lu-sum" aria-live="polite">
        {addSummary(spec, show, spec.kind === "bomb" ? name : full)}
      </p>
      <button
        type="button"
        className="btn primary lu-go-btn"
        disabled={!game}
        onClick={() => onAdd(spec)}
      >
        {ask ? `Ask ${ask}` : "Add"}
      </button>
    </>
  );
}

// ---- a bomb pot -----------------------------------------------------------------------------

function BombPage({
  show,
  ask,
  games,
  name,
  bigBlind,
  ante: firstAnte,
  editing,
  onAdd,
}: {
  show: LineupShow;
  ask: string | null;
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
  const [length, setLength] = useState<Length>({ kind: "hand" });
  const [few, setFew] = useState(3);
  const [counts, setCounts] = useState(editing?.counts ?? false);
  const [when, setWhen] = useState<"next" | "in" | "after" | "every">(editing ? "every" : "next");
  const [wait, setWait] = useState(2);
  const [every, setEvery] = useState(editing?.every ?? 10);
  const start: AddBomb["start"] =
    when === "every"
      ? { kind: "every", n: every }
      : when === "in"
        ? { kind: "in", n: wait }
        : { kind: when };
  // One every N hands is always a single hand.
  const len: Length =
    when === "every"
      ? { kind: "hand" }
      : length.kind === "hands"
        ? { kind: "hands", n: few }
        : length;
  const spec: AddBomb = {
    kind: "bomb",
    game,
    twoBoards,
    ante,
    start,
    ...(len.kind === "hand" ? {} : { length: len }),
    ...countsOf(counts, len),
  };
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
      <AnteRow ante={ante} bigBlind={bigBlind} set={setAnte} />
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
        {ask ? null : (
          <Choice on={when === "every"} onClick={() => setWhen("every")} small="keeps coming back">
            Every N hands
            <Steps value={every} min={2} max={100} set={setEvery} label="hands between" />
          </Choice>
        )}
      </div>
      {when === "every" ? null : (
        <HowLong length={length} few={few} orbit={show.orbit} set={setLength} setFew={setFew} />
      )}
      {len.kind === "main" ? null : <CountsCheck on={counts} set={setCounts} />}
      <p className="lu-sum" aria-live="polite">
        {addSummary(spec, show, (id) => games.find((g) => g.id === id)?.short ?? name(id))}
      </p>
      <p className="lu-fine">{bombDetail(twoBoards, ante)}</p>
      <button type="button" className="btn primary lu-go-btn" onClick={() => onAdd(spec)}>
        {ask
          ? `Ask ${ask}`
          : editing
            ? "Save"
            : when === "every"
              ? "Add repeating bomb pot"
              : len.kind === "hand"
                ? "Add bomb pot"
                : "Add bomb pots"}
      </button>
    </>
  );
}

// ---- ¡Destino! ------------------------------------------------------------------------------

/** The quick stakes (5A): $10, $20, $50, $100. */
const DESTINO_STAKES = [1_000, 2_000, 5_000, 10_000];

function DestinoPage({
  show,
  ask,
  bigBlind,
  onAdd,
}: {
  show: LineupShow;
  ask: string | null;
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
        {ask ? `Ask ${ask}` : `Set ${destinoTitle(stake)} for ${whenText}`}
      </button>
    </>
  );
}

// ---- the main game --------------------------------------------------------------------------

function MainPage({
  games,
  choice,
  bombAnte,
  bigBlind,
  stakesLine,
  onSave,
}: {
  games: GameType[];
  choice: GameChoice;
  bombAnte: number;
  bigBlind: number;
  stakesLine: string;
  onSave: (c: GameChoice, bombAnte?: number) => void;
}) {
  // What the menu's bomb pots play at: the table's bomb pot ante.
  const [ante, setAnte] = useState(bombAnte);
  const [pick, setPick] = useState<GameChoice>(choice);
  // Dealer's choice keeps its menu, or starts with everything on it.
  const options = menuOptions();
  const [menu, setMenu] = useState<string[]>(
    choice.mode === "dealers-choice" ? choice.gameTypes : options.map((g) => g.id),
  );
  const toggle = (id: string) => {
    const next = options
      .map((g) => g.id)
      .filter((x) => (x === id ? !menu.includes(x) : menu.includes(x)));
    setMenu(next);
    setPick({ mode: "dealers-choice", gameTypes: next });
  };
  const bombOf = (c: GameChoice) => (c.mode === "fixed" && c.bomb ? c.bomb : null);
  const key = (c: GameChoice) =>
    c.mode === "fixed"
      ? `${c.gameType} ${c.bomb?.boards ?? 0} ${c.bomb?.ante ?? 0}`
      : `${c.mode} ${[...c.gameTypes].sort().join(" ")}`;
  const tooFew = pick.mode === "dealers-choice" && menu.length < 2;
  const menuAnte = pick.mode === "dealers-choice" && menu.some((id) => menuBomb(id));
  const newAnte = menuAnte && ante !== bombAnte ? ante : undefined;
  const same = key(pick) === key(choice) && newAnte === undefined;
  // The same bomb pots whatever their ante: one line each, the main game's own first.
  const shape = (c: GameChoice) =>
    c.mode === "fixed" ? `${c.gameType} ${c.bomb?.boards ?? 0}` : c.mode;
  const pickBomb = bombOf(pick);
  // Double-board PLO bomb pots, and whatever bomb pots are the main game now.
  const doubleBoard: GameChoice = {
    mode: "fixed",
    gameType: "plo",
    bomb: { boards: 2, ante: bombAnte },
  };
  const bombs = [choice, doubleBoard].filter(
    (c, i, all) => bombOf(c) && all.findIndex((x) => shape(x) === shape(c)) === i,
  );
  return (
    <>
      <div className="lu-opts">
        {games.map((g) => (
          <Choice
            key={g.id}
            on={pick.mode === "fixed" && !pick.bomb && pick.gameType === g.id}
            onClick={() => setPick({ mode: "fixed", gameType: g.id })}
          >
            {g.name}
          </Choice>
        ))}
        {bombs.map((c) => {
          const bomb = bombOf(c);
          if (c.mode !== "fixed" || !bomb) return null;
          const short = games.find((g) => g.id === c.gameType)?.short ?? c.gameType;
          const on = shape(pick) === shape(c);
          return (
            <Choice
              key={shape(c)}
              on={on}
              onClick={() => {
                if (!on) setPick(c);
              }}
              small={bombDetail(bomb.boards === 2, (on && pickBomb?.ante) || bomb.ante)}
            >
              {bombTitle(short)}s
            </Choice>
          );
        })}
        <Choice
          on={pick.mode === "dealers-choice"}
          onClick={() => setPick({ mode: "dealers-choice", gameTypes: menu })}
          small="the button picks an orbit, which joins the lineup"
        >
          Dealer's choice
        </Choice>
      </div>
      {pick.mode === "fixed" && pickBomb ? (
        <>
          <h3>Ante</h3>
          <AnteRow
            ante={pickBomb.ante}
            bigBlind={bigBlind}
            set={(a) => setPick({ ...pick, bomb: { ...pickBomb, ante: a } })}
          />
        </>
      ) : null}
      {pick.mode === "dealers-choice" ? (
        <>
          <h3>On the menu</h3>
          <div className="lu-opts">
            {options.map((g) => (
              <Choice
                key={g.id}
                on={menu.includes(g.id)}
                onClick={() => toggle(g.id)}
                small={menuBomb(g.id) ? `${tableAmount(ante)} ante` : undefined}
              >
                {g.name}
              </Choice>
            ))}
          </div>
          {tooFew ? <p className="lu-fine">Put at least two games on the menu.</p> : null}
          {menuAnte ? (
            <>
              <h3>Bomb pot ante</h3>
              <AnteRow ante={ante} bigBlind={bigBlind} set={setAnte} />
              <p className="lu-fine">
                From the next pick. Bomb pots you line up start from it too.
              </p>
            </>
          ) : null}
        </>
      ) : null}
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
        disabled={same || tooFew}
        onClick={() => onSave(pick, newAnte)}
      >
        Save
      </button>
    </>
  );
}

// ---- pieces ---------------------------------------------------------------------------------

/** Double-board PLO bomb pots, picked straight from the list of games to line up. */
const DOUBLE_BOARD = "plo-double-board";

/** `counts` for a new line; from now on it's the main game, which always counts. */
const countsOf = (counts: boolean, length: Length): { counts?: true } =>
  counts && length.kind !== "main" ? { counts: true } : {};

/** A bomb pot's ante, moved in big blinds (half a big blind under one). */
function AnteRow({
  ante,
  bigBlind,
  set,
}: {
  ante: number;
  bigBlind: number;
  set: (ante: number) => void;
}) {
  const step = ante <= bigBlind ? Math.max(1, Math.round(bigBlind / 2)) : bigBlind;
  return (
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
          onClick={() => set(Math.max(step, ante - step))}
        >
          −
        </button>
        <button type="button" aria-label="Bigger ante" onClick={() => set(ante + step)}>
          +
        </button>
      </span>
    </div>
  );
}

/** One hand, a few, an orbit, or from now on. */
function HowLong({
  length,
  few,
  orbit,
  set,
  setFew,
}: {
  length: Length;
  few: number;
  orbit: number;
  set: (length: Length) => void;
  setFew: (n: number) => void;
}) {
  return (
    <>
      <h3>How long</h3>
      <div className="lu-opts">
        <Choice on={length.kind === "hand"} onClick={() => set({ kind: "hand" })}>
          One hand
        </Choice>
        <Choice on={length.kind === "hands"} onClick={() => set({ kind: "hands", n: few })}>
          A few hands
          <Steps value={few} min={2} max={20} set={setFew} label="hands" />
        </Choice>
        <Choice
          on={length.kind === "orbit"}
          onClick={() => set({ kind: "orbit" })}
          small={`${orbit} hands, one each on the button`}
        >
          An orbit
        </Choice>
        <Choice
          on={length.kind === "main"}
          onClick={() => set({ kind: "main" })}
          small="becomes the main game"
        >
          From now on
        </Choice>
      </div>
    </>
  );
}

/** Whether a new line's hands count for the bounty, the nit game and streaks. */
function CountsCheck({ on, set }: { on: boolean; set: (on: boolean) => void }) {
  return (
    <label className="lu-counts">
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
      Count these hands towards the bounty, nit and streaks
    </label>
  );
}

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

/** Under the title, for everyone: what's next. Anyone seated taps it to open the lineup. */
export function NextStrip({
  show,
  canOpen,
  onOpen,
}: {
  show: LineupShow | null;
  canOpen: boolean;
  onOpen: () => void;
}) {
  const line = show ? nextLine(show) : null;
  if (!line) return null;
  const body = (
    <>
      <span className="nx-lbl">{line.label}</span>
      <b>{line.what}</b>
      {line.more ? <span className="nx-then">{line.more}</span> : null}
      {canOpen ? <ChevronIcon /> : null}
    </>
  );
  return canOpen ? (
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
