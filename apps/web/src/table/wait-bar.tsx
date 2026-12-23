/**
 * The bar under your seat when it isn't your turn (2G's waitbar): who's acting, and "Check / fold"
 * and "Call any" to act ahead. Between hands it offers to show your cards, one or all (and when a side game
 * waits for you to show, says so: "Nit's on: show to take the button"); sitting out or out of
 * chips, it offers Sit in and Rebuy; watching, it says how to sit down.
 */
import type { Card, TableView } from "@home-game/dealer";
import type { PublicPlayer } from "@home-game/protocol";
import type { ReactNode } from "react";
import { Av } from "../avatars";
import { ordinal } from "../home/format";
import { dollars, tableAmount } from "../money";
import type { Ahead } from "./bet";
import { cardName, rankText, suitSymbol } from "./cards";
import { seconds, useLeft } from "./clock";
import { CheckIcon } from "./icons";
import { firstName } from "./log-view";
import { finishOf } from "./sit-and-go";

function Countdown({ at, offset }: { at: number | null; offset: number }) {
  const left = useLeft(at, offset);
  if (left === null) return null;
  return <span className="fig">{seconds(left)}s</span>;
}

function Toggle({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className="btn ahead" aria-pressed={on} onClick={onClick}>
      <span className="box">
        <CheckIcon />
      </span>
      {children}
    </button>
  );
}

/** "Nit's on: show to take the button" → ["Nit's on", "show to take the button"]. */
function splitAsk(text: string): [string, string] {
  const at = text.indexOf(": ");
  return at < 0 ? [text, ""] : [text.slice(0, at), text.slice(at + 2)];
}

export function WaitBar({
  view,
  you,
  players,
  offset,
  ahead,
  setAhead,
  onShow,
  onSitIn,
  onRebuy,
  onStart,
}: {
  view: TableView;
  you: string | null;
  players: Record<string, PublicPlayer>;
  offset: number;
  ahead: Ahead;
  setAhead: (a: Ahead) => void;
  /** Shows all your cards, or only these. */
  onShow: (cards?: Card[]) => void;
  onSitIn: () => void;
  onRebuy: () => void;
  onStart: () => void;
}) {
  const hand = view.hand;
  const live = hand && hand.phase !== "done" ? hand : null;
  const mySeat = view.seats.find((s) => s?.player === you) ?? null;
  const me = you ? hand?.seats.find((s) => s.id === you) : undefined;
  const toAct = live?.toAct ?? null;
  const name = (id: string) => (id === you ? "You" : firstName(players, id));
  const waitingRebuy = !mySeat?.canSelfRebuy && view.rebuyRequests.find((r) => r.player === you);

  let who: ReactNode = null;
  let buttons: ReactNode = null;

  // Everyone's sitting down: the host starts the game, seated or not.
  // (Only a plain false: a table still on the version before this one doesn't say.)
  const waiting = view.started === false && view.status === "open";
  const ready = view.seats.filter((s) => s && !s.sittingOut && !s.leaving && s.stack > 0).length;

  const t = view.tournament ?? null;
  const finish = finishOf(view, you);

  if (waiting && you === view.host) {
    who = (
      <span>
        {t && !mySeat && ready < view.settings.seats
          ? `${ready} in · tap an empty seat to enter`
          : ready < 2
            ? "You can start once two players are ready"
            : `${ready} players ready · start when you like`}
      </span>
    );
    buttons = (
      <button type="button" className="btn ahead wide take" disabled={ready < 2} onClick={onStart}>
        {t ? "Start the sit & go" : "Start the game"}
      </button>
    );
  } else if (waiting && mySeat && !mySeat.sittingOut) {
    who = (
      <span>
        You’re in · waiting for <b>{name(view.host)}</b> to start the game
      </span>
    );
  } else if (!mySeat) {
    who = (
      <span>
        {view.status !== "open"
          ? "Watching"
          : !t
            ? "Watching · tap an empty seat to sit down"
            : waiting
              ? `Tap an empty seat to enter for ${dollars(t.entry)}`
              : `Watching · ${t.left} of ${t.entrants} left`}
      </span>
    );
  } else if (finish) {
    who = (
      <span>
        <b>You finished {ordinal(finish.place)}</b>
        {finish.prize ? ` · ${dollars(finish.prize)}` : ""}
        {t && t.left > 1 ? ` · ${t.left} left` : ""}
      </span>
    );
  } else if (t && mySeat.sittingOut) {
    who = (
      <span>
        <b>You’re sitting out</b> · your blinds still go in
      </span>
    );
    buttons = (
      <button type="button" className="btn ahead wide take" onClick={onSitIn}>
        I'm back
      </button>
    );
  } else if (mySeat.sittingOut || (mySeat.stack === 0 && (!me || view.betweenHands))) {
    who = mySeat.rebuyQueued ? (
      <span>Rebuy ready for the next deal</span>
    ) : waitingRebuy ? (
      <span>
        Rebuy of <b>{tableAmount(waitingRebuy.amount)}</b> waiting for {name(view.host)}
      </span>
    ) : (
      <span>
        <b>{mySeat.stack === 0 ? "You’re out of chips" : "You’re sitting out"}</b>
      </span>
    );
    buttons = (
      <>
        <button
          type="button"
          className="btn ahead plain"
          disabled={mySeat.stack === 0}
          onClick={onSitIn}
        >
          I'm back
        </button>
        <button
          type="button"
          className="btn ahead plain"
          disabled={mySeat.rebuyQueued || !!waitingRebuy || view.status !== "open"}
          onClick={onRebuy}
        >
          Rebuy
        </button>
      </>
    );
  } else if (live && toAct) {
    // In a draw round there's nothing to act ahead on; betting, there is.
    const inPlay = me && !me.folded && !me.allIn && live.phase !== "draw";
    // Stud says why they act (3A): the bring-in, or the best hand showing; a draw, who's drawing.
    const opens = live.opener?.player === toAct && live.currentBet === 0 ? live.opener : null;
    const why =
      live.phase === "draw"
        ? " is drawing"
        : opens?.reason === "bring-in"
          ? ` brings in · lowest up card, ${opens.showing.toLowerCase()}`
          : opens
            ? ` acts first · ${opens.showing.toLowerCase()} showing`
            : " to act";
    who = (
      <>
        <Av name={players[toAct]?.avatar ?? "shark"} />
        <span>
          <b>{name(toAct)}</b>
          {why}
          {inPlay && !opens ? " · act ahead" : ""}
        </span>
      </>
    );
    if (inPlay) {
      buttons = (
        <>
          <Toggle
            on={ahead === "check-fold"}
            onClick={() => setAhead(ahead === "check-fold" ? null : "check-fold")}
          >
            Check / fold
          </Toggle>
          <Toggle
            on={ahead === "call-any"}
            onClick={() => setAhead(ahead === "call-any" ? null : "call-any")}
          >
            Call any
          </Toggle>
        </>
      );
    }
  } else if (live && !toAct && live.phase !== "draw") {
    // Nobody can bet any more: the cards run out (1C's words).
    who = (
      <span>
        {live.runTwice
          ? "All in · run it twice?"
          : live.runs === 2
            ? "Running it twice"
            : "All in · running it out"}
      </span>
    );
  } else if (view.picker) {
    who = (
      <>
        <Av name={players[view.picker]?.avatar ?? "shark"} />
        <span>
          <b>{name(view.picker)}</b> {view.picker === you ? "pick" : "is picking"} the game ·{" "}
          <Countdown at={view.deadline} offset={offset} />
        </span>
      </>
    );
  } else if (view.betweenHands) {
    const canShow =
      (!view.paused || view.nextDealAt !== null) &&
      !!me &&
      (me.shown?.length ?? 0) < (hand?.you?.cards.length ?? 0);
    // A side game waits for you to show (the nit game's button for a win nobody called).
    const ask = canShow ? (view.showAsks ?? []).find((a) => a.player === you) : undefined;
    const [lead, rest] = ask ? splitAsk(ask.text) : ["", ""];
    who = ask ? (
      <span className="showask">
        <b>{lead}</b>
        {rest ? `: ${rest}` : ""}
        {view.nextDealAt !== null ? (
          <>
            {" · "}
            <Countdown at={view.nextDealAt} offset={offset} />
          </>
        ) : null}
      </span>
    ) : (
      <span>
        {view.nextDealAt !== null ? (
          <>
            {view.paused ? "Paused in " : "Next hand in "}
            <Countdown at={view.nextDealAt} offset={offset} />
          </>
        ) : (
          "Hand over"
        )}
      </span>
    );
    if (canShow) {
      // One tap a card, or all of them. Cards already face up (shown, or stud's) aren't offered.
      const up = [...(me?.shown ?? []), ...(me?.faceUp ?? [])];
      const down = (hand?.you?.cards ?? []).filter((c) => !up.includes(c));
      buttons = (
        <div className="showrow">
          {down.length > 1
            ? down.map((c) => (
                <button
                  type="button"
                  key={c}
                  className="btn showone"
                  data-s={c[1]}
                  aria-label={`Show only the ${cardName(c)}`}
                  onClick={() => onShow([c])}
                >
                  {rankText(c)}
                  <i>{suitSymbol(c)}</i>
                </button>
              ))
            : null}
          <button
            type="button"
            className={ask ? "btn ahead take" : "btn ahead plain"}
            onClick={() => onShow()}
          >
            {ask ? "Show to take it" : up.length ? "Show the rest" : "Show all"}
          </button>
        </div>
      );
    }
  } else {
    const seated = view.seats.filter((s) => s && !s.sittingOut).length;
    who = (
      <span>
        {view.status !== "open"
          ? "The game is ending"
          : seated < 2 && !t
            ? "Waiting for another player to sit down"
            : "Dealing…"}
      </span>
    );
  }

  return (
    <div className="waitbar" id="waitbar">
      <div className="who">{view.paused && !live && view.nextDealAt === null ? "Paused" : who}</div>
      {buttons}
    </div>
  );
}
