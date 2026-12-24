/** A sentence about why somebody did that, in the words you'd use at the table, for reviews. */

import { PLAYERS } from "../players";
import { handName } from "../poker/ranges";
import { readHand } from "../poker/read-hand";
import type { CardsLike } from "../poker/types";
import type { Choice, Why } from "./choice";
import { policy } from "./policy";
import type { Profile } from "./profile";
import type { Situation } from "./situation";

/** What they hold, said out loud: "pocket nines", "top pair, jack kicker, with a flush draw". */
function holding(s: Situation, combo: CardsLike): string {
  if (s.street > 0) return readHand(combo, s.board).summary;
  const name = handName(combo);
  if (name.length === 2) return `pocket ${name[0]}s`;
  return name.endsWith("s") ? `${name.slice(0, 2)} suited` : `${name.slice(0, 2)} offsuit`;
}

function size(share: number): string {
  if (share < 0.3) return "a small bet";
  if (share < 0.6) return "about half the pot";
  if (share < 0.85) return "most of the pot";
  if (share <= 1.15) return "a pot-sized bet";
  return "more than the pot";
}

const people = (n: number) => (n <= 1 ? "one opponent" : `${n} opponents`);

/** Said the way this type would mean it. */
function reason(why: Why, s: Situation, profile: Profile): string {
  const type = profile.type;
  const sticky = type === "station" || type === "whale";
  const later = s.street === 3 ? "" : " and see what happens next";
  switch (why) {
    case "open":
      return type === "maniac"
        ? "good enough to raise, and for them most things are"
        : `strong enough to open from ${s.seat === "button" ? "the button" : `${s.seat === "late" || s.seat === "early" || s.seat === "middle" ? `a${s.seat === "early" ? "n" : ""} ${s.seat} seat` : "the blinds"}`}`;
    case "limp":
      return "pretty enough to see a flop with, not good enough to raise in their book";
    case "iso":
      return "ahead of what the limpers have, so they charge them";
    case "peek":
      return sticky ? "two cards and a flop to look at" : "worth a cheap look at the flop";
    case "three-bet":
      return "a hand they want more money in with now";
    case "three-bet-light":
      return "raising again to push people around, with a hand that plays fine if called";
    case "trap-raise":
      return "limped to trap, and somebody walked in";
    case "flat":
      return "good enough to call, not to raise again";
    case "jam":
      return "too much of the stack is going in to do anything but put it all in";
    case "no-hand":
      return type === "nit" ? "not on the list" : "not worth the price from here";
    case "price-wrong":
      return s.street === 0
        ? "fine at a normal price, too expensive at this one"
        : "a draw, and the price to chase it is wrong";
    case "free-look":
      return "a free flop";
    case "value":
      return `ahead of most of what calls, against ${people(s.opponents)}`;
    case "thin-value":
      return "probably good, and worse hands will pay";
    case "protect":
      return "a good hand on a board with draws, and they'd like it over with";
    case "semi-bluff":
      return "a fold is fine, and a call isn't a disaster with this many outs";
    case "bluff":
      return s.street === 1
        ? "raised before the flop, so they keep the story going"
        : "nothing to show down, and they've been telling the story since the last street";
    case "stab":
      return "nobody seems to want it, so they take a swing";
    case "lead":
      return "betting before the raiser gets the chance to check";
    case "slowplay":
      return "so strong that they want company";
    case "medium":
      return "worth something at showdown, and betting mostly folds out worse";
    case "check-to-raiser":
      return "a real hand, checked to the person who's been betting";
    case "give-up":
      return "the story ran out, so they stop paying for it";
    case "nothing":
      return "nothing much here";
    case "made-call":
      return sticky
        ? `a pair is a pair, and ${size(s.betShare)} doesn't change that`
        : `good enough to call ${size(s.betShare)}${later}`;
    case "curious":
      return sticky
        ? "doesn't believe it, and would like to be shown"
        : `cheap enough to look one more time${later}`;
    case "draw-call":
      return "drawing, and they like the price";
    case "raise-value":
      return "wants more money in while worse hands are still calling";
    case "raise-draw":
      return "wins now if you fold, and has outs if you don't";
    case "raise-bluff":
      return "can't win by calling, so they try to win by raising";
    case "beaten":
      return "a hand, but not one that beats much of what bets here";
    case "too-dear":
      return `can't call ${size(s.betShare)} with this`;
  }
}

/**
 * Why this kind of player does what they do with this hand here: "Second pair, nine kicker: good
 * enough to call about half the pot". Give `act` for the reason behind something that happened;
 * left out, it explains what they'd do most often.
 */
export function whyLine(
  profile: Profile,
  situation: Situation,
  combo: CardsLike,
  act?: Choice["act"],
): string {
  const choices = policy(situation, combo, profile).sort((a, b) => b.p - a.p);
  const same = act
    ? choices.filter(
        (c) =>
          c.act === act ||
          (c.act === "raise" && act === "bet") ||
          (c.act === "bet" && act === "raise"),
      )
    : choices;
  const pick = same[0];
  const held = holding(situation, combo);
  const cards = held[0]?.toUpperCase() + held.slice(1);
  if (!pick)
    return `${cards}: not something a ${PLAYERS[profile.type].name.toLowerCase()} usually does.`;
  let total = 0;
  for (const c of same) if (c.act === pick.act) total += c.p;
  const text = `${cards}: ${reason(pick.why, situation, profile)}`;
  if (act && total < 0.12) return `${text}. Not their usual play.`;
  return `${text}.`;
}
