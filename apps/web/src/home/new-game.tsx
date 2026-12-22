/**
 * Start a game (2B, agreed): six steps on a phone (the game; stakes, with the other games' amounts
 * worked out from the blinds; the table; bomb pots; side games; the review, each line with an
 * Edit), then Start the game. Full screen on a phone, a centred dialog on desktop, in 1G's look.
 * The draft and what each step checks live in new-game-model.ts.
 */

import { GAME_TYPES } from "@home-game/dealer";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { post } from "../api";
import { gameTitle } from "./format";
import {
  asDollars,
  BOMB_GAMES,
  type Draft,
  dealLimits,
  derivedOf,
  fieldsOf,
  firstProblem,
  gameStakes,
  gamesOf,
  hasBoard,
  initialDraft,
  PLAYABLE,
  reviewLines,
  STEPS,
  type Step,
  type Straddles,
  seatCap,
  sideWorks,
  stepProblem,
  straddleGame,
  straddleWord,
  toSettings,
} from "./new-game-model";
import { errorText, Icon, Msg } from "./ui";

export function NewGameSheet({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [d, setD] = useState<Draft>(initialDraft);
  const [step, setStep] = useState<Step>(0);
  // Which way the steps moved, for the slide.
  const [dir, setDir] = useState<1 | -1>(1);
  // Came to a step from the review's Edit: Next goes back to the review.
  const [fromReview, setFromReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const set = (changes: Partial<Draft>) => {
    setError(null);
    setD((x) => ({ ...x, ...changes }));
  };

  // The seats never go past what the games allow.
  const cap = seatCap(d);
  useEffect(() => {
    if (d.seats > cap) setD((x) => ({ ...x, seats: cap }));
  }, [cap, d.seats]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  const go = (to: Step) => {
    setError(null);
    setDir(to > step ? 1 : -1);
    setStep(to);
    if (body.current) body.current.scrollTop = 0;
  };

  const next = () => {
    const problem = stepProblem(d, step);
    if (problem) return setError(problem);
    if (fromReview) {
      setFromReview(false);
      return go(5);
    }
    if (step < 5) go((step + 1) as Step);
  };
  const back = () => {
    if (step === 0) return onClose();
    setFromReview(false);
    go((step - 1) as Step);
  };

  const start = async () => {
    const problem = firstProblem(d);
    if (problem) {
      go(problem.step);
      setError(problem.problem);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { id } = await post<{ id: string }>("/api/games", {
        name: d.name.trim(),
        settings: toSettings(d),
      });
      navigate(`/g/${id}`);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  const last = step === 5;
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
      <div className="sheet ng" role="dialog" aria-modal="true" aria-labelledby="ng-title">
        <header className="ng-head">
          <div className="ng-row">
            <h2 id="ng-title">Start a game</h2>
            <button type="button" className="btn ghost sm" onClick={onClose}>
              Close
            </button>
          </div>
          <div className="ng-bar" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span key={s} className={i <= step ? "on" : undefined} />
            ))}
          </div>
          <p className="ng-step" aria-live="polite">
            <span className="fig">{step + 1}</span> of <span className="fig">6</span> ·{" "}
            {STEPS[step]}
          </p>
        </header>

        <div className="ng-body" ref={body}>
          <div className="ng-pane" key={step} data-dir={dir}>
            {step === 0 ? <GameStep d={d} set={set} /> : null}
            {step === 1 ? <StakesStep d={d} set={set} /> : null}
            {step === 2 ? <TableStep d={d} set={set} cap={cap} /> : null}
            {step === 3 ? <BombStep d={d} set={set} /> : null}
            {step === 4 ? <SideStep d={d} set={set} /> : null}
            {step === 5 ? (
              <ReviewStep
                d={d}
                onEdit={(s) => {
                  setFromReview(true);
                  go(s);
                }}
              />
            ) : null}
          </div>
        </div>

        <footer className="ng-foot">
          <Msg error={error} />
          <div className="ng-acts">
            <button type="button" className="btn lg" onClick={back}>
              {step === 0 ? "Cancel" : "Back"}
            </button>
            <button
              type="button"
              className="btn primary lg"
              disabled={busy}
              onClick={last ? start : next}
            >
              {last ? (
                <>
                  <Icon name="plus" />
                  Start the game
                </>
              ) : fromReview ? (
                "Back to review"
              ) : (
                "Next"
              )}
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

type StepProps = { d: Draft; set: (changes: Partial<Draft>) => void };

// ---- 1 · the game ---------------------------------------------------------------------------

function GameStep({ d, set }: StepProps) {
  const id = useId();
  return (
    <>
      <div className="field">
        <label htmlFor={`${id}-name`}>Name</label>
        <input
          className="in"
          id={`${id}-name`}
          value={d.name}
          maxLength={60}
          placeholder="Optional: it says what's played without one"
          onChange={(e) => set({ name: e.target.value })}
        />
      </div>
      <Group label="Main game" help="What's played when nothing else is lined up.">
        <div className="opts">
          {PLAYABLE.map((g) => (
            <Opt
              key={g.id}
              on={d.mode === "fixed" && d.game === g.id}
              onClick={() => set({ mode: "fixed", game: g.id })}
            >
              {g.name}
            </Opt>
          ))}
          <Opt
            on={d.mode === "dealers-choice"}
            onClick={() => set({ mode: "dealers-choice" })}
            small="the button picks an orbit"
          >
            Dealer's choice
          </Opt>
        </div>
      </Group>
      {d.mode === "dealers-choice" ? (
        <Group label="On the menu for dealer's choice">
          <div className="opts three">
            {PLAYABLE.map((g) => (
              <Opt
                key={g.id}
                on={d.menu.includes(g.id)}
                onClick={() =>
                  set({
                    menu: d.menu.includes(g.id)
                      ? d.menu.filter((x) => x !== g.id)
                      : PLAYABLE.map((p) => p.id).filter((x) => x === g.id || d.menu.includes(x)),
                  })
                }
              >
                {g.short}
              </Opt>
            ))}
          </div>
        </Group>
      ) : null}
      <p className="ng-help">
        You can line up other games, bomb pots and orbits from the table once the game's running.
      </p>
    </>
  );
}

// ---- 2 · stakes -----------------------------------------------------------------------------

function StakesStep({ d, set }: StepProps) {
  const lines = gameStakes(d);
  return (
    <>
      <Group label="Blinds">
        <div className="ng-pair">
          <Money label="Small" value={d.smallBlind} set={(v) => set({ smallBlind: v })} />
          <Money label="Big" value={d.bigBlind} set={(v) => set({ bigBlind: v })} />
        </div>
      </Group>
      <Group label="Buy-in" help="Busted players can rebuy directly. Top-ups need your approval.">
        <div className="ng-pair">
          <Money label="Least" value={d.buyMin} set={(v) => set({ buyMin: v })} />
          <Money label="Most" value={d.buyMax} set={(v) => set({ buyMax: v })} />
        </div>
      </Group>
      <Group label="The other games, worked out from the blinds">
        <div className="derived">
          {lines.map((l) => {
            const derived = derivedOf(d, l.game);
            if (!d.editAmounts || !derived)
              return (
                <div key={l.game.id} className="d-row">
                  <span>{l.game.name}</span>
                  <span className="fig">{l.text}</span>
                </div>
              );
            return (
              <div key={l.game.id} className="d-row edit">
                <span>{l.game.name}</span>
                <div className="d-fields">
                  {fieldsOf(l.game, derived).map((f) => (
                    <Money
                      key={f.field}
                      label={`${l.game.name}: ${f.label.toLowerCase()}`}
                      shortLabel={f.label}
                      small
                      value={d.amounts[l.game.id]?.[f.field] ?? ""}
                      placeholder={asDollars(f.cents)}
                      set={(v) =>
                        set({
                          amounts: {
                            ...d.amounts,
                            [l.game.id]: { ...d.amounts[l.game.id], [f.field]: v },
                          },
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <span className="help">
          {d.editAmounts ? (
            <>
              Blank goes back to the worked-out amount.{" "}
              <button type="button" className="linkish" onClick={() => set({ editAmounts: false })}>
                Done
              </button>
            </>
          ) : (
            <>
              <button type="button" className="linkish" onClick={() => set({ editAmounts: true })}>
                Change them by hand
              </button>{" "}
              if you want to.
            </>
          )}
        </span>
      </Group>
    </>
  );
}

// ---- 3 · the table --------------------------------------------------------------------------

function TableStep({ d, set, cap }: StepProps & { cap: number }) {
  const canStraddle = gamesOf(d).some(straddleGame);
  const bombGame = d.bomb.mode !== "off" && d.bomb.game ? GAME_TYPES[d.bomb.game] : undefined;
  const limited = dealLimits(d);
  const help =
    cap < 10 && bombGame
      ? `${bombGame.name} bomb pots seat at most ${cap}.`
      : limited.length
        ? `${limited.map((g) => `${g.name} deals ${countWord(g.maxPlayers)}`).join(", ")}: with more in, the player on the button sits that hand out, then the next on their right.`
        : undefined;
  return (
    <>
      <Group label="Seats and clock" help={help}>
        <div className="ng-pair">
          <Stepper
            label="Seats"
            value={d.seats}
            min={2}
            max={cap}
            set={(seats) => set({ seats })}
          />
          <Stepper
            label="Turn timer"
            value={d.turnSeconds}
            min={5}
            max={120}
            by={5}
            unit="s"
            set={(turnSeconds) => set({ turnSeconds })}
          />
        </div>
      </Group>
      <Group label="Betting">
        <SwitchRow
          on={canStraddle && d.straddles > 0}
          disabled={!canStraddle}
          title="Straddles"
          what={
            canStraddle ? "Before the deal, left of the big blind first" : "Hold'em and PLO only"
          }
          onChange={(on) => set({ straddles: on ? 1 : 0 })}
        />
        {canStraddle && d.straddles > 0 ? (
          <div className="sub">
            <div className="opts three">
              {([1, 2, 3] as Straddles[]).map((n) => (
                <Opt key={n} on={d.straddles === n} onClick={() => set({ straddles: n })}>
                  {straddleWord(n)}
                </Opt>
              ))}
            </div>
            <span className="help">The most straddles in one hand. Hold'em and PLO only.</span>
          </div>
        ) : null}
        <SwitchRow
          on={d.runItTwice}
          title="Run it twice"
          what={
            hasBoard(d)
              ? "Ask everyone in the pot at an all-in"
              : "Ask at an all-in, in games with a board"
          }
          onChange={(runItTwice) => set({ runItTwice })}
        />
      </Group>
    </>
  );
}

const COUNT_WORDS = [
  "none",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
];
const countWord = (n: number) => COUNT_WORDS[n] ?? String(n);

// ---- 4 · bomb pots --------------------------------------------------------------------------

function BombStep({ d, set }: StepProps) {
  const b = d.bomb;
  const bomb = (changes: Partial<Draft["bomb"]>) => set({ bomb: { ...b, ...changes } });
  return (
    <>
      <Group label="Bomb pots" help="Everyone antes, no betting before the flop.">
        <div className="opts three">
          <Opt on={b.mode === "off"} onClick={() => bomb({ mode: "off" })}>
            Off
          </Opt>
          <Opt on={b.mode === "called"} onClick={() => bomb({ mode: "called" })}>
            When I call one
          </Opt>
          <Opt on={b.mode === "every"} onClick={() => bomb({ mode: "every" })}>
            Every N hands
          </Opt>
        </div>
      </Group>
      {b.mode === "every" ? (
        <Group label="How often">
          <Stepper
            label="Every"
            value={b.every}
            min={2}
            max={100}
            unit=" hands"
            set={(every) => bomb({ every })}
          />
        </Group>
      ) : null}
      {b.mode !== "off" ? (
        <Group label="The bomb pot">
          <div className="opts">
            <Opt on={b.game === null} onClick={() => bomb({ game: null })} small="whatever's on">
              The game in play
            </Opt>
            {BOMB_GAMES.map((g) => (
              <Opt key={g.id} on={b.game === g.id} onClick={() => bomb({ game: g.id })}>
                {g.name}
              </Opt>
            ))}
          </div>
          <div className="opts" style={{ marginTop: 8 }}>
            <Opt on={!b.twoBoards} onClick={() => bomb({ twoBoards: false })}>
              One board
            </Opt>
            <Opt on={b.twoBoards} onClick={() => bomb({ twoBoards: true })} small="the pot splits">
              Two boards
            </Opt>
          </div>
          <div className="ng-pair" style={{ marginTop: 8 }}>
            <Money label="Ante" value={b.ante} set={(ante) => bomb({ ante })} />
          </div>
        </Group>
      ) : null}
      <p className="ng-help">You can call one any time, or line one up, from the table.</p>
    </>
  );
}

// ---- 5 · side games -------------------------------------------------------------------------

function SideStep({ d, set }: StepProps) {
  const off = (id: string) => (sideWorks(d, id) ? undefined : "Doesn't work with these games");
  return (
    <Group
      label="Side games"
      help="Money on top, moved between stacks as it happens. Side games count the first run only."
    >
      <SwitchRow
        on={d.bounty.on && sideWorks(d, "bounty")}
        disabled={!sideWorks(d, "bounty")}
        title="Bounty"
        what={off("bounty") ?? "Win hands in a row and everyone pays you"}
        onChange={(on) => set({ bounty: { ...d.bounty, on } })}
      />
      {d.bounty.on && sideWorks(d, "bounty") ? (
        <div className="sub ng-pair">
          <Stepper
            label="In a row"
            value={d.bounty.streak}
            min={2}
            max={10}
            set={(streak) => set({ bounty: { ...d.bounty, streak } })}
          />
          <Money
            label="Each pays"
            value={d.bounty.amount}
            set={(amount) => set({ bounty: { ...d.bounty, amount } })}
          />
        </div>
      ) : null}
      <SwitchRow
        on={d.sbBounty.on && sideWorks(d, "sb-bounty")}
        disabled={!sideWorks(d, "sb-bounty")}
        title="SB bounty"
        what={off("sb-bounty") ?? "The button feeds it; win from the small blind to take it"}
        onChange={(on) => set({ sbBounty: { ...d.sbBounty, on } })}
      />
      {d.sbBounty.on && sideWorks(d, "sb-bounty") ? (
        <div className="sub ng-pair">
          <Money
            label="Per button"
            value={d.sbBounty.amount}
            set={(amount) => set({ sbBounty: { ...d.sbBounty, amount } })}
          />
        </div>
      ) : null}
      <SwitchRow
        on={d.sevenDeuce.on && sideWorks(d, "seven-deuce")}
        disabled={!sideWorks(d, "seven-deuce")}
        title="7-2"
        what={off("seven-deuce") ?? "Win with seven-deuce, show it, everyone pays"}
        onChange={(on) => set({ sevenDeuce: { ...d.sevenDeuce, on } })}
      />
      {d.sevenDeuce.on && sideWorks(d, "seven-deuce") ? (
        <div className="sub ng-pair">
          <Money
            label="Each pays"
            value={d.sevenDeuce.amount}
            set={(amount) => set({ sevenDeuce: { ...d.sevenDeuce, amount } })}
          />
        </div>
      ) : null}
      <SwitchRow
        on={d.nit.on}
        title="Nit game"
        what="Win a hand and show to take a button; when they're gone, the fewest pay the rest"
        onChange={(on) => set({ nit: { ...d.nit, on } })}
      />
      {d.nit.on ? (
        <div className="sub ng-pair">
          <Whole
            label="Buttons"
            value={d.nit.buttons}
            placeholder="players + 2"
            set={(buttons) => set({ nit: { ...d.nit, buttons } })}
          />
          <Money
            label="Each button"
            value={d.nit.amount}
            set={(amount) => set({ nit: { ...d.nit, amount } })}
          />
        </div>
      ) : null}
    </Group>
  );
}

// ---- 6 · review -----------------------------------------------------------------------------

/** The name, or what it plays (an amount still being typed leaves it at the name). */
function draftTitle(d: Draft): string {
  try {
    return gameTitle(d.name, toSettings(d));
  } catch {
    return d.name.trim();
  }
}

function ReviewStep({ d, onEdit }: { d: Draft; onEdit: (step: Step) => void }) {
  return (
    <>
      <h3 className="ng-name">{draftTitle(d)}</h3>
      <dl className="review">
        {reviewLines(d).map((l) => (
          <div key={l.label}>
            <dt>{l.label}</dt>
            <dd>{l.value}</dd>
            <button
              type="button"
              className="btn ghost sm"
              aria-label={`Edit ${l.label.toLowerCase()}`}
              onClick={() => onEdit(l.step)}
            >
              Edit
            </button>
          </div>
        ))}
      </dl>
      <p className="ng-help">
        You'll get the game's link to send round. Everything here can be changed from the table.
      </p>
    </>
  );
}

// ---- pieces ---------------------------------------------------------------------------------

export function Group({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <fieldset className="group-field" aria-labelledby={id}>
      <span className="lbl" id={id}>
        {label}
      </span>
      {children}
      {help ? <span className="help">{help}</span> : null}
    </fieldset>
  );
}

export function Opt({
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
    <button type="button" className="opt" aria-pressed={on} onClick={onClick}>
      {children}
      {small ? <small>{small}</small> : null}
    </button>
  );
}

export function Money({
  label,
  shortLabel,
  value,
  set,
  small,
  placeholder,
}: {
  label: string;
  /** A shorter label shown (the full one is for screen readers). */
  shortLabel?: string;
  value: string;
  set: (v: string) => void;
  small?: boolean;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <label className={small ? "ng-num small" : "ng-num"} htmlFor={id}>
      {shortLabel ? (
        <>
          <small aria-hidden="true">{shortLabel}</small>
          <span className="sr">{label}</span>
        </>
      ) : (
        <small>{label}</small>
      )}
      <span className="num-in">
        <span aria-hidden="true">$</span>
        <input
          id={id}
          className="fig"
          inputMode="decimal"
          value={value}
          placeholder={placeholder}
          onChange={(e) => set(e.target.value)}
        />
      </span>
    </label>
  );
}

/** A whole number typed in (a count, not money); blank shows the placeholder's default. */
function Whole({
  label,
  value,
  set,
  placeholder,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <label className="ng-num" htmlFor={id}>
      <small>{label}</small>
      <span className="num-in">
        <input
          id={id}
          className="fig words"
          inputMode="numeric"
          value={value}
          placeholder={placeholder}
          onChange={(e) => set(e.target.value.replace(/\D/g, "").slice(0, 3))}
        />
      </span>
    </label>
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  by = 1,
  unit = "",
  set,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  by?: number;
  unit?: string;
  set: (v: number) => void;
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a stepper's group of buttons and its figure.
    <div className="ng-num stepper" role="group" aria-label={label}>
      <small>{label}</small>
      <span className="num-step">
        <button
          type="button"
          aria-label={`Fewer: ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => set(Math.max(min, value - by))}
        >
          −
        </button>
        <b className="fig" aria-live="polite">
          {value}
          {unit}
        </b>
        <button
          type="button"
          aria-label={`More: ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => set(Math.min(max, value + by))}
        >
          +
        </button>
      </span>
    </div>
  );
}

function SwitchRow({
  on,
  title,
  what,
  disabled,
  onChange,
}: {
  on: boolean;
  title: string;
  what: string;
  disabled?: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className={disabled ? "sw-row off" : "sw-row"}>
      <span className="grow">
        {title}
        <small>{what}</small>
      </span>
      <button
        type="button"
        className="switch"
        role="switch"
        aria-checked={on}
        aria-label={title}
        disabled={disabled}
        onClick={() => onChange(!on)}
      />
    </div>
  );
}
