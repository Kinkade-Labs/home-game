/**
 * Start a game: a plain form over Home with every setting, in 1G's look. The design session will
 * design a step-by-step modal later. Defaults come from the dealer (defaultSettings, and each side
 * game's defaultConfig); amounts are typed in dollars and sent in cents.
 */
import {
  type BountyConfig,
  defaultSettings,
  GAME_TYPES,
  type SevenDeuceConfig,
  SIDE_GAMES,
  type SmallBlindBountyConfig,
  type TableSettings,
} from "@home-game/dealer";
import { type FormEvent, type ReactNode, useEffect, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { post } from "../api";
import { toCents } from "../money";
import { errorText, Icon, Msg } from "./ui";

const asDollars = (cents: number) =>
  (cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: cents % 100 ? 2 : 0,
    maximumFractionDigits: 2,
    useGrouping: false,
  });

const PLAYABLE = Object.values(GAME_TYPES);
/** Celestial's ante when the host hasn't typed one. */
const DEFAULT_ANTE = 100;

export function NewGameSheet({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const d = defaultSettings();
  const bounty = SIDE_GAMES.bounty?.defaultConfig as BountyConfig;
  const sb = SIDE_GAMES["sb-bounty"]?.defaultConfig as SmallBlindBountyConfig;
  const sevenDeuce = SIDE_GAMES["seven-deuce"]?.defaultConfig as SevenDeuceConfig;

  const [name, setName] = useState("");
  const [mode, setMode] = useState<"fixed" | "dealers-choice">("fixed");
  const [fixed, setFixed] = useState("nlhe");
  const [choices, setChoices] = useState<string[]>(PLAYABLE.map((g) => g.id));
  const [ante, setAnte] = useState(asDollars(DEFAULT_ANTE));
  const [bombAs, setBombAs] = useState<string | null>(d.bombPots.gameType ?? null);
  const [small, setSmall] = useState(asDollars(d.stakes.smallBlind));
  const [big, setBig] = useState(asDollars(d.stakes.bigBlind));
  const [min, setMin] = useState(asDollars(d.buyIn.min));
  const [max, setMax] = useState(asDollars(d.buyIn.max));
  const [seats, setSeats] = useState(String(d.seats));
  const [timer, setTimer] = useState(String(d.turnSeconds));
  const [bombOn, setBombOn] = useState(d.bombPots.every !== null);
  const [bombEvery, setBombEvery] = useState(String(d.bombPots.every ?? 8));
  const [bombAnte, setBombAnte] = useState(asDollars(d.bombPots.ante));
  const [twoBoards, setTwoBoards] = useState(d.bombPots.doubleBoard);
  const [runTwice, setRunTwice] = useState<TableSettings["runItTwice"]>(d.runItTwice);
  const [bountyOn, setBountyOn] = useState(false);
  const [bountyStreak, setBountyStreak] = useState(String(bounty.streak));
  const [bountyAmount, setBountyAmount] = useState(asDollars(bounty.amount));
  const [sbOn, setSbOn] = useState(false);
  const [sbAmount, setSbAmount] = useState(asDollars(sb.amount));
  const [sdOn, setSdOn] = useState(false);
  const [sdAmount, setSdAmount] = useState(asDollars(sevenDeuce.amount));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // What's chosen decides the rest: an ante for an ante game, at most as many seats as the
  // smallest game seats, and only the side games that work with these games.
  const types = (mode === "fixed" ? [fixed] : choices).flatMap((id) => GAME_TYPES[id] ?? []);
  const anteGame = types.find((t) => t.forced === "antes");
  const blindGame = types.some((t) => t.forced === "blinds");
  const seatCap = Math.min(
    10,
    ...types.map((t) => t.maxPlayers),
    ...(bombOn && bombAs ? [GAME_TYPES[bombAs]?.maxPlayers ?? 10] : []),
  );
  const tightest = types.find((t) => t.maxPlayers === seatCap);
  const works = (id: string) => types.some((t) => SIDE_GAMES[id]?.worksWith(t));
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the cap changes.
  useEffect(() => {
    if (Number(seats) > seatCap) setSeats(String(seatCap));
  }, [seatCap]);

  const preset = () => {
    setMode("fixed");
    setFixed("nlhe");
    setBombOn(true);
    setBombEvery("8");
    setBombAs("plo");
    setTwoBoards(true);
    setBombAnte("5");
    if (!name.trim()) setName("Hold'em and bomb pots");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  const settings = (): TableSettings | string => {
    const money = (text: string, what: string) => {
      const cents = toCents(text);
      if (cents === null) throw new Error(`Check the ${what}: dollars, like 2 or 0.50.`);
      return cents;
    };
    const whole = (text: string, what: string) => {
      const n = Number(text);
      if (!Number.isInteger(n)) throw new Error(`Check the ${what}: a whole number.`);
      return n;
    };
    try {
      const sideGames: TableSettings["sideGames"] = [];
      if (types.length === 0) throw new Error("Pick at least one game for dealer's choice.");
      if (bountyOn && works("bounty"))
        sideGames.push({
          id: "bounty",
          config: {
            streak: whole(bountyStreak, "bounty's hands in a row"),
            amount: money(bountyAmount, "bounty"),
          },
        });
      if (sbOn && works("sb-bounty"))
        sideGames.push({ id: "sb-bounty", config: { amount: money(sbAmount, "SB bounty") } });
      if (sdOn && works("seven-deuce"))
        sideGames.push({ id: "seven-deuce", config: { amount: money(sdAmount, "7-2 amount") } });
      return {
        stakes: {
          smallBlind: money(small, "small blind"),
          bigBlind: money(big, "big blind"),
          ante: anteGame ? money(ante, "ante") : 0,
        },
        seats: whole(seats, "seats"),
        buyIn: { min: money(min, "smallest buy-in"), max: money(max, "biggest buy-in") },
        game:
          mode === "fixed"
            ? { mode: "fixed", gameType: fixed }
            : { mode: "dealers-choice", gameTypes: types.map((t) => t.id) },
        bombPots: {
          every: bombOn ? whole(bombEvery, "bomb pot hands") : null,
          ante: money(bombAnte, "bomb pot ante"),
          doubleBoard: twoBoards,
          gameType: bombAs,
        },
        sideGames,
        turnSeconds: whole(timer, "turn timer"),
        runItTwice: runTwice,
      };
    } catch (e) {
      return errorText(e);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const s = settings();
    if (typeof s === "string") return setError(s);
    const problem = checkFirst(s, seatCap, anteGame?.name);
    if (problem) return setError(problem);
    if (!name.trim()) return setError("Give the game a name.");
    setBusy(true);
    setError(null);
    try {
      const { id } = await post<{ id: string }>("/api/games", { name: name.trim(), settings: s });
      navigate(`/g/${id}`);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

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
      <div className="sheet form-sheet" role="dialog" aria-modal="true" aria-labelledby="ng-title">
        <header className="sh-head">
          <div className="t">
            <h2 id="ng-title">Start a game</h2>
            <p>The group gets its link as soon as it's open.</p>
          </div>
          <button type="button" className="btn" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
            <span className="lbl">Close</span>
          </button>
        </header>
        <form className="pane" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="ng-name">Name</label>
            <input
              className="in"
              id="ng-name"
              value={name}
              maxLength={60}
              placeholder="Sunday Hold'em"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="group-field">
            <button type="button" className="btn outline sm" onClick={preset}>
              Hold'em with double-board PLO bomb pots
            </button>
          </div>

          <Choice
            label="Game"
            help={
              mode === "dealers-choice"
                ? "When the button reaches each player, they pick the game for their orbit from these."
                : "The same game all night."
            }
          >
            <div className="sort">
              <button
                type="button"
                aria-pressed={mode === "fixed"}
                onClick={() => setMode("fixed")}
              >
                One game
              </button>
              <button
                type="button"
                aria-pressed={mode === "dealers-choice"}
                onClick={() => setMode("dealers-choice")}
              >
                Dealer's choice
              </button>
            </div>{" "}
            <div className="sort">
              {PLAYABLE.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  aria-pressed={mode === "fixed" ? fixed === g.id : choices.includes(g.id)}
                  title={g.name}
                  onClick={() =>
                    mode === "fixed"
                      ? setFixed(g.id)
                      : setChoices((list) =>
                          list.includes(g.id) ? list.filter((x) => x !== g.id) : [...list, g.id],
                        )
                  }
                >
                  {g.short}
                </button>
              ))}
            </div>
          </Choice>

          <Pair
            label="Blinds"
            help={
              blindGame
                ? "In dollars."
                : "Celestial antes instead of blinds; the big blind is its smallest bet."
            }
          >
            <Num label="Small blind" value={small} set={setSmall} money />
            <Num label="Big blind" value={big} set={setBig} money />
          </Pair>
          {anteGame && (
            <Pair label="Ante" help={`Everyone antes this each hand of ${anteGame.name}.`}>
              <Num label="Each player" value={ante} set={setAnte} money />
            </Pair>
          )}
          <Pair label="Buy-in" help="Rebuys need your approval, up to the most.">
            <Num label="Least" value={min} set={setMin} money />
            <Num label="Most" value={max} set={setMax} money />
          </Pair>
          <Pair
            label="Table"
            help={
              seatCap < 10 && tightest
                ? `${tightest.name} seats at most ${seatCap}.`
                : seatCap < 10 && bombAs
                  ? `${GAME_TYPES[bombAs]?.name} seats at most ${seatCap}.`
                  : undefined
            }
          >
            <Num label={`Seats (2 to ${seatCap})`} value={seats} set={setSeats} />
            <Num label="Turn timer, seconds" value={timer} set={setTimer} />
          </Pair>

          <Choice
            label="Run it twice"
            help="At an all-in with cards to come, everyone in the pot is asked; all must agree. Each run is half the pot; the first run counts for side games, hands won and streaks."
          >
            <div className="sort">
              <button
                type="button"
                aria-pressed={runTwice === "off"}
                onClick={() => setRunTwice("off")}
              >
                Off
              </button>
              <button
                type="button"
                aria-pressed={runTwice === "ask"}
                onClick={() => setRunTwice("ask")}
              >
                Ask at an all-in
              </button>
            </div>
          </Choice>

          <Choice
            label="Bomb pots"
            help="Everyone antes, no betting before the flop. The host can also call one any time."
          >
            <div className="sort">
              <button type="button" aria-pressed={!bombOn} onClick={() => setBombOn(false)}>
                Off
              </button>
              <button type="button" aria-pressed={bombOn} onClick={() => setBombOn(true)}>
                Every few hands
              </button>
            </div>
          </Choice>
          {bombOn && (
            <div className="group-field">
              <div className="pair">
                <Num label="Every N hands" value={bombEvery} set={setBombEvery} />
                <Num label="Ante" value={bombAnte} set={setBombAnte} money />
              </div>
              <fieldset className="group-field" style={{ margin: "16px 0 0" }}>
                <span className="lbl">Play them as</span>
                <div className="sort">
                  <button
                    type="button"
                    aria-pressed={bombAs === null}
                    onClick={() => setBombAs(null)}
                  >
                    The table's game
                  </button>
                  {PLAYABLE.filter((g) => g.id === "plo").map((g) => (
                    <button
                      type="button"
                      key={g.id}
                      aria-pressed={bombAs === g.id}
                      onClick={() => setBombAs(g.id)}
                    >
                      {g.short}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="check" style={{ marginTop: 12 }}>
                <input
                  type="checkbox"
                  checked={twoBoards}
                  onChange={(e) => setTwoBoards(e.target.checked)}
                />
                Two boards <small>the pot splits between them</small>
              </label>
            </div>
          )}

          <div className="group-field">
            <span className="lbl">Side games</span>
            <SideGame
              works={works("bounty")}
              on={bountyOn}
              set={setBountyOn}
              name="Bounty"
              what="Win so many hands in a row and everyone in the hand pays you."
            >
              <Num label="Hands in a row" value={bountyStreak} set={setBountyStreak} />
              <Num label="Each pays" value={bountyAmount} set={setBountyAmount} money />
            </SideGame>
            <SideGame
              works={works("sb-bounty")}
              on={sbOn}
              set={setSbOn}
              name="SB bounty"
              what="Each button adds to a pot; win a hand from the small blind to take it."
            >
              <Num label="Per button" value={sbAmount} set={setSbAmount} money />
            </SideGame>
            <SideGame
              works={works("seven-deuce")}
              on={sdOn}
              set={setSdOn}
              name="7-2"
              what="Win a hand with 7-2 and show it: everyone in the hand pays you."
            >
              <Num label="Each pays" value={sdAmount} set={setSdAmount} money />
            </SideGame>
          </div>

          <div className="form-acts">
            <button type="submit" className="btn primary lg" disabled={busy}>
              <Icon name="plus" />
              Start the game
            </button>
            <button type="button" className="btn ghost" onClick={onClose}>
              Cancel
            </button>
          </div>
          <Msg error={error} />
        </form>
      </div>
    </div>
  );
}

function Choice({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  const id = useId();
  return (
    <fieldset className="group-field" aria-labelledby={id}>
      <span className="lbl" id={id}>
        {label}
      </span>
      {children}
      {help && <span className="help">{help}</span>}
    </fieldset>
  );
}

function Pair({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  const id = useId();
  return (
    <fieldset className="group-field" aria-labelledby={id}>
      <span className="lbl" id={id}>
        {label}
      </span>
      <div className="pair">{children}</div>
      {help && <span className="help">{help}</span>}
    </fieldset>
  );
}

function Num({
  label,
  value,
  set,
  money,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  money?: boolean;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {money ? " ($)" : ""}
      </label>
      <input
        className="in"
        id={id}
        inputMode={money ? "decimal" : "numeric"}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  );
}

function SideGame({
  works,
  on,
  set,
  name,
  what,
  children,
}: {
  works: boolean;
  on: boolean;
  set: (v: boolean) => void;
  name: string;
  what: string;
  children: ReactNode;
}) {
  return (
    <div className="side-opt">
      <label className="check">
        <input
          type="checkbox"
          checked={on && works}
          disabled={!works}
          onChange={(e) => set(e.target.checked)}
        />
        {name} <small>{works ? what : "Doesn't work with these games."}</small>
      </label>
      {on && works && <div className="pair">{children}</div>}
    </div>
  );
}

/**
 * The dealer's own checks, said before asking: the Worker answers a refused game with a bare
 * "Something went wrong." for now, so the form says what's wrong itself.
 */
function checkFirst(s: TableSettings, seatCap: number, anteGame?: string): string | null {
  if (!(s.stakes.smallBlind > 0 && s.stakes.bigBlind >= s.stakes.smallBlind))
    return "The big blind must be at least the small blind.";
  if (anteGame && !(s.stakes.ante > 0)) return `${anteGame} needs an ante.`;
  if (!(s.buyIn.min > 0 && s.buyIn.max >= s.buyIn.min))
    return "Check the buy-in: the most must be at least the least.";
  if (!(s.seats >= 2 && s.seats <= seatCap)) return `2 to ${seatCap} seats.`;
  if (!(s.turnSeconds >= 5)) return "Give players at least 5 seconds.";
  if (s.bombPots.every !== null && !(s.bombPots.every >= 2 && s.bombPots.every <= 100))
    return "Bomb pots every 2 to 100 hands.";
  return null;
}
