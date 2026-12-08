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

export function NewGameSheet({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const d = defaultSettings();
  const bounty = SIDE_GAMES.bounty?.defaultConfig as BountyConfig;
  const sb = SIDE_GAMES["sb-bounty"]?.defaultConfig as SmallBlindBountyConfig;
  const sevenDeuce = SIDE_GAMES["seven-deuce"]?.defaultConfig as SevenDeuceConfig;

  const [name, setName] = useState("");
  const [mode, setMode] = useState<"fixed" | "dealers-choice">("fixed");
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
  const [bountyOn, setBountyOn] = useState(false);
  const [bountyStreak, setBountyStreak] = useState(String(bounty.streak));
  const [bountyAmount, setBountyAmount] = useState(asDollars(bounty.amount));
  const [sbOn, setSbOn] = useState(false);
  const [sbAmount, setSbAmount] = useState(asDollars(sb.amount));
  const [sdOn, setSdOn] = useState(false);
  const [sdAmount, setSdAmount] = useState(asDollars(sevenDeuce.amount));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      if (bountyOn)
        sideGames.push({
          id: "bounty",
          config: {
            streak: whole(bountyStreak, "bounty's hands in a row"),
            amount: money(bountyAmount, "bounty"),
          },
        });
      if (sbOn)
        sideGames.push({ id: "sb-bounty", config: { amount: money(sbAmount, "SB bounty") } });
      if (sdOn)
        sideGames.push({ id: "seven-deuce", config: { amount: money(sdAmount, "7-2 amount") } });
      return {
        stakes: {
          smallBlind: money(small, "small blind"),
          bigBlind: money(big, "big blind"),
          ante: 0,
        },
        seats: whole(seats, "seats"),
        buyIn: { min: money(min, "smallest buy-in"), max: money(max, "biggest buy-in") },
        game:
          mode === "fixed"
            ? { mode: "fixed", gameType: "nlhe" }
            : { mode: "dealers-choice", gameTypes: PLAYABLE.map((g) => g.id) },
        bombPots: {
          every: bombOn ? whole(bombEvery, "bomb pot hands") : null,
          ante: money(bombAnte, "bomb pot ante"),
          doubleBoard: twoBoards,
        },
        sideGames,
        turnSeconds: whole(timer, "turn timer"),
      };
    } catch (e) {
      return errorText(e);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const s = settings();
    if (typeof s === "string") return setError(s);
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

          <Choice
            label="Game"
            help={
              mode === "dealers-choice"
                ? "Each player picks the game for their orbit. Only No-limit Hold'em is playable for now; PLO is next."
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
                <button type="button" key={g.id} aria-pressed="true" disabled>
                  {g.name}
                </button>
              ))}
            </div>
          </Choice>

          <Pair label="Blinds" help="In dollars.">
            <Num label="Small blind" value={small} set={setSmall} money />
            <Num label="Big blind" value={big} set={setBig} money />
          </Pair>
          <Pair label="Buy-in" help="Rebuys need your approval, up to the most.">
            <Num label="Least" value={min} set={setMin} money />
            <Num label="Most" value={max} set={setMax} money />
          </Pair>
          <Pair label="Table">
            <Num label="Seats (2 to 10)" value={seats} set={setSeats} />
            <Num label="Turn timer, seconds" value={timer} set={setTimer} />
          </Pair>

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
              on={bountyOn}
              set={setBountyOn}
              name="Bounty"
              what="Win so many hands in a row and everyone in the hand pays you."
            >
              <Num label="Hands in a row" value={bountyStreak} set={setBountyStreak} />
              <Num label="Each pays" value={bountyAmount} set={setBountyAmount} money />
            </SideGame>
            <SideGame
              on={sbOn}
              set={setSbOn}
              name="SB bounty"
              what="Each button adds to a pot; win a hand from the small blind to take it."
            >
              <Num label="Per button" value={sbAmount} set={setSbAmount} money />
            </SideGame>
            <SideGame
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
  on,
  set,
  name,
  what,
  children,
}: {
  on: boolean;
  set: (v: boolean) => void;
  name: string;
  what: string;
  children: ReactNode;
}) {
  return (
    <div className="side-opt">
      <label className="check">
        <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />
        {name} <small>{what}</small>
      </label>
      {on && <div className="pair">{children}</div>}
    </div>
  );
}
