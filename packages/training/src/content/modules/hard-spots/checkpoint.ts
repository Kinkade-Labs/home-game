import type { Spot, SpotPoint } from "../../../spot/types";
import type { DrillItem } from "../../types";
import { act, best, choice, drill, move, tags, wrong } from "./kit";

const at = (street: SpotPoint["street"], acts: number): SpotPoint => ({ street, acts });

const queenTen: Spot = {
  id: "hard-spots.cp-queen-ten-river-queen",
  stack: 300,
  hero: "BB",
  cards: "Qh Th",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Calls rivers with pocket pairs, and checks them behind. The rivers they've bet were all monsters.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qs 7d 3c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "7h", acts: "BB check, CO check" },
    river: { card: "Qd", acts: "" },
  },
};
const smallFlush: Spot = {
  id: "hard-spots.cp-seven-six-flush",
  stack: 300,
  hero: "BTN",
  cards: "7h 6h",
  villains: {
    BB: {
      type: "reg",
      notes:
        "Lets one pair go on scary rivers. Raises rivers all in with full houses, and about as often with one big card of the suit.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 9h 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "9d", acts: "BB check" },
  },
};
const aceJack: Spot = {
  id: "hard-spots.cp-ace-jack-double-gutter",
  hero: "CO",
  cards: "Ac Js",
  villains: {
    BB: {
      type: "rec",
      notes: "Throws away tens and eights when the turn bet's big. Calls a queen down to the felt.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Td 8c 3h", acts: "BB check, CO bet 10, BB call" },
    turn: { card: "Qs", acts: "BB check, CO bet 40, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};
const fives: Spot = {
  id: "hard-spots.cp-fives-three-way",
  stack: 300,
  hero: "SB",
  cards: "5s 5h",
  villains: {
    BB: {
      type: "station",
      notes: "Pays one bet with any pair or draw. Folds when it's two bets to her.",
    },
    CO: {
      type: "reg",
      notes: "Bets the turn when a flop checks through. Can fold a king to a check-raise.",
    },
  },
  line: {
    pre: "CO raise 10, BTN fold, SB call, BB call",
    flop: { cards: "Kc Td 2h", acts: "SB check, BB check, CO check" },
    turn: { card: "5d", acts: "SB bet 20, BB call, CO call" },
    river: { card: "8c", acts: "" },
  },
};
const aceTen: Spot = {
  id: "hard-spots.cp-ace-ten-small-river",
  stack: 300,
  hero: "BB",
  cards: "Ad Td",
  villains: {
    BTN: {
      type: "rec",
      notes:
        "Bets rivers small with one pair and with misses. Folded jacks to a river shove last month, and still brings it up.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 6c 3s", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "9h", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "2s", acts: "BB check, BTN bet 30" },
  },
};
const aceKing: Spot = {
  id: "hard-spots.cp-ace-king-diamonds",
  stack: 300,
  hero: "BTN",
  cards: "Ah Kc",
  villains: {
    BB: {
      type: "reg",
      notes: "Raises flush draws on the flop. You've seen four, and none of them just called.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 8d 4c", acts: "BB check, BTN bet 13, BB call" },
    turn: { card: "6d", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Jd", acts: "BB check" },
  },
};
const kingJack: Spot = {
  id: "hard-spots.cp-king-jack-three-bets",
  stack: 300,
  hero: "BB",
  cards: "Kh Jd",
  villains: {
    BTN: {
      type: "maniac",
      notes:
        "Two hands tonight: bet all three streets, got called, showed ten-high and then ace-five.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jh 8c 3d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "5s", acts: "BB check, BTN bet 33, BB call" },
    river: { card: "2c", acts: "BB check, BTN bet 95" },
  },
};
const kingJackThin: Spot = {
  id: "hard-spots.cp-king-jack-called-light",
  stack: 300,
  hero: "BTN",
  cards: "Ks Js",
  villains: {
    BB: {
      type: "station",
      notes:
        "Caught you bluffing an hour ago. Has called three of your bets a hand ever since, twice with third pair.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 7c 2s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "9h", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "4h", acts: "BB check" },
  },
};
const sixes: Spot = {
  id: "hard-spots.cp-sixes-five-hundred",
  stack: 500,
  hero: "HJ",
  cards: "6s 6h",
  villains: { BB: { type: "rec", notes: "Doesn't fold an ace. It's practically a motto." } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ad 6c 2s", acts: "BB check, HJ bet 30, BB call" },
    turn: { card: "Jh", acts: "BB check, HJ bet 100, BB call" },
    river: { card: "9c", acts: "BB check" },
  },
};
const missed: Spot = {
  id: "hard-spots.cp-ace-king-four-ways",
  stack: 250,
  hero: "CO",
  cards: "As Kd",
  villains: {
    HJ: { type: "rec" },
    BTN: { type: "rec" },
    BB: { type: "station", notes: "Has led into people twice tonight: a straight and a set." },
  },
  line: {
    pre: "HJ call, CO raise 12, BTN call, SB fold, BB call, HJ call",
    flop: { cards: "Jh Th 5c", acts: "BB check, HJ check, CO check, BTN check" },
    turn: { card: "Kh", acts: "BB bet 40, HJ call" },
  },
};
const queenTenThin: Spot = {
  id: "hard-spots.cp-queen-ten-thin-raised",
  stack: 250,
  hero: "CO",
  cards: "Qc Tc",
  villains: {
    BB: {
      type: "rec",
      notes: "Pays small rivers with any pair. Raised one all night, and it was two pair.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ts 8d 2h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "Ah", acts: "BB check, CO check" },
    river: { card: "5c", acts: "BB check, CO bet 20, BB raise 75" },
  },
};
const queens: Spot = {
  id: "hard-spots.cp-queens-under-an-ace",
  stack: 300,
  hero: "BTN",
  cards: "Qh Qs",
  villains: {
    CO: {
      type: "reg",
      notes:
        "When you check behind on a flop, bets the turn with nearly anything. Checks the river if it gets called and isn't good.",
    },
  },
  line: {
    pre: "CO raise 10, BTN raise 35, SB fold, BB fold, CO call",
    flop: { cards: "Ah 8s 4c", acts: "CO check, BTN check" },
    turn: { card: "3d", acts: "CO bet 40, BTN call" },
    river: { card: "9s", acts: "CO check" },
  },
};

export const checkpoint: DrillItem[] = [
  drill(
    "queen-ten-full",
    { spot: queenTen },
    tags(2, "river", "out", "rec"),
    act(
      "flop",
      { think: "choose", on: ["value-bet"], at: at("flop", 2) },
      "Top pair in the big blind. They bet $12 into $21.",
      [
        move("fold", "fold", "wrong", "Top pair, dry board, one bet."),
        move("call", "call", "best", "Nothing can catch you, and they may bet again."),
        move("raise", "raise", "wrong", "Most of what calls a raise has a better queen.", 0.8),
      ],
      "Quiet board, medium kicker. Call.",
    ),
    act(
      "turn",
      { think: "choose", on: ["inducing"], at: at("turn", 0) },
      "The [7h]. $45 in the middle, you're first.",
      [
        move(
          "check",
          "check",
          "best",
          "They bet the flop. See what they do now, and keep the pot sensible.",
        ),
        move("bet", "bet", "fine", "Pocket pairs pay. It's reasonable.", 0.5),
      ],
      "You learn something either way. They check behind, which on this board says a middling pair or nothing.",
    ),
    act(
      "river",
      { think: "choose", on: ["inducing", "value-bet"] },
      "The [Qd]. Queens full. $45, and you're first again.",
      [
        move(
          "check",
          "check",
          "wrong",
          "A hand this good feels like a trap. This person checks behind and shows you eights.",
        ),
        move("bet", "bet", "best", "Pocket pairs call and don't bet. So bet.", 0.66),
        move("huge", "bet", "wrong", "Pocket nines will pay thirty. They won't pay ninety.", 2),
      ],
      "One list has hands on it: the ones that call. Your hand got enormous and that changed nothing about who puts the money in.",
    ),
  ),
  drill(
    "seven-six-flush",
    { spot: smallFlush },
    tags(3, "river", "in", "reg"),
    act(
      "flop",
      { think: "choose", on: ["semi-bluff"], at: at("flop", 1) },
      "[7h 6h] on [Kh 9h 4c]. $21, they check.",
      [
        move("check", "check", "fine", "A free card. Fine."),
        move("bet", "bet", "best", "Folds plenty of better high cards, and nine cards help.", 0.6),
      ],
      "Seven-high wants folds or hearts.",
    ),
    act(
      "turn",
      { think: "choose", on: ["value-bet"], at: at("turn", 1) },
      "The [2h]. $45, they check.",
      [
        move("check", "check", "wrong", "A king still pays today."),
        move("bet", "bet", "best", "Kings, nines and one big heart all call.", 0.66),
      ],
      "Small flushes get paid now or not at all.",
    ),
    act(
      "river",
      { think: "choose", on: ["ev", "inducing"] },
      "The [9d]. $105, they check. Read their note again.",
      [
        move(
          "check",
          "check",
          "best",
          "Kings fold, full houses shove, and the bluffs were losing to you already.",
        ),
        move(
          "small",
          "bet",
          "wrong",
          "You'd have to call the shove, and you'd be right to. You'd still rather have checked.",
          0.38,
        ),
        move("big", "bet", "wrong", "Only nines and better flushes pay this.", 1),
      ],
      "Half their shoves are bluffs, so you'd be getting a fine price to call one. But you'd be playing for $248 against hands you'd already beaten for nothing. With one pair folding, nobody's left to pay for the experiment.",
    ),
  ),
  drill(
    "ace-jack-gutters",
    { spot: aceJack },
    tags(3, "river", "in", "rec"),
    act(
      "flop",
      { think: "choose", on: ["c-bet"], at: at("flop", 1) },
      "Two overcards on [Td 8c 3h]. $21, they check.",
      [
        move("check", "check", "fine", "Ace-high does all right by checking."),
        move("bet", "bet", "best", "A cheap stab. Six cards give you top pair.", 0.5),
      ],
      "Either's fine. One small bet, then think again.",
    ),
    act(
      "turn",
      { think: "choose", on: ["semi-bluff", "elastic"], at: at("turn", 1) },
      "The [Qs]. Any king or nine is a straight now. $41, they check.",
      [
        move("check", "check", "fine", "Eight outs for nothing. You're leaving some folds behind."),
        move(
          "small",
          "bet",
          "wrong",
          "Every ten and eight calls this, and they all beat you.",
          0.33,
        ),
        move(
          "big",
          "bet",
          "best",
          "Tens and eights leave, and they were ahead. If you're called you've got eight outs.",
          1,
        ),
      ],
      "This is the street they fold on.",
    ),
    act(
      "river",
      { think: "choose", on: ["bluff", "elastic"] },
      "They called. The [2d] misses. $121 in the middle, $140 behind.",
      [
        move("check", "check", "best", "The hands you could move left on the turn."),
        move("jam", "allin", "wrong", "It's a queen, and they call a queen to the felt."),
      ],
      "The turn bet was the bluff. It got its chance, and you had eight outs when it didn't work. That's all that hand had in it.",
    ),
  ),
  drill(
    "fives-lead",
    { spot: fives },
    tags(3, "river", "out", "station", { multiway: true }),
    act(
      "flop",
      { think: "choose", on: ["multiway"], at: at("flop", 0) },
      "Pocket fives, first to act, three of you, [Kc Td 2h]. $30.",
      [
        move("check", "check", "best", "You missed. Next hand, probably."),
        move("bet", "bet", "wrong", "Into a station and a raiser, with fives?", 0.5),
      ],
      "Set or nothing, and it's nothing.",
    ),
    act(
      "turn",
      { think: "choose", on: ["cold-call", "donk-bet"], at: at("turn", 0) },
      "It checked through, and the [5d] lands. $30. The station's next, then the reg, who usually bets here.",
      [
        move(
          "check",
          "check",
          "fine",
          "He'll bet and you can raise. But then it's two bets to her, and she's the one with the money.",
        ),
        move("bet", "bet", "best", "She's asked for one bet, and that's the kind she pays.", 0.67),
        move("huge", "bet", "wrong", "She likes pairs. She doesn't like them that much.", 2),
      ],
      "A check-raise is a better trap for him and a worse one for her. She calls about twice as often when it's one bet.",
    ),
    act(
      "river",
      { think: "choose", on: ["value-bet"] },
      "Both called. The [8c]. $90 in the middle, you're first.",
      [
        move("check", "check", "wrong", "Kings check behind and she doesn't bet."),
        move("bet", "bet", "best", "Kings, tens and hope.", 0.66),
      ],
      "Two people have paid once and neither has raised. Send the bill again.",
    ),
  ),
  drill(
    "ace-ten-small-bet",
    { spot: aceTen },
    tags(2, "river", "out", "rec"),
    act(
      "flop",
      { think: "choose", on: ["value-bet"], at: at("flop", 2) },
      "Top pair, top kicker in the big blind. $10 into $21.",
      [
        move("fold", "fold", "wrong", "Top pair, top kicker."),
        move("call", "call", "best", "Keeps their nothing in."),
        move("raise", "raise", "fine", "Good too. Overcards pay for cards.", 0.8),
      ],
      "Both are fine against a rec.",
    ),
    act(
      "turn",
      { think: "choose", on: ["bluff-catcher"], at: at("turn", 2) },
      "The [9h]. $25 into $41.",
      [
        move("fold", "fold", "wrong", "You're ahead of too much."),
        move("call", "call", "best", "Worse tens, draws and nines all bet this."),
        move(
          "raise",
          "raise",
          "wrong",
          "It chases off nines and misses and gets a call from the jacks.",
          0.8,
        ),
      ],
      "Second bets are stronger. Yours is still good enough.",
    ),
    act(
      "river",
      { think: "choose", on: ["showdown-value", "fold-equity"] },
      "The [2s]. $30 into $91, and you remember the jacks they folded.",
      [
        move("fold", "fold", "wrong", "You need one time in five."),
        move(
          "call",
          "call",
          "best",
          "You beat the misses and the worse tens. That's worth a lot more than $30.",
        ),
        move(
          "jam",
          "allin",
          "wrong",
          "You'd move jacks and queens, and wave goodbye to every hand you beat.",
        ),
      ],
      "They might really fold jacks. A shove still has to beat a good call, and with top pair the call is good. Save it for a hand that can't call.",
    ),
  ),
  drill(
    "ace-king-four-diamonds",
    { spot: aceKing },
    tags(3, "river", "in", "reg"),
    choice(
      "flop-call",
      { think: "read", on: ["tendency"], at: at("flop", 3) },
      "You bet $13 on [Kd 8d 4c] and they called. Given how they play, what's scarce now?",
      [
        best("draws", "Two diamonds", "Those raise."),
        wrong("kings", "Kings", "King-queen and king-jack just call here."),
        wrong("eights", "Eights", "One bet, second pair. That's a call."),
      ],
      "Pairs, mostly. Hold on to that for the next card.",
    ),
    act(
      "turn",
      { think: "choose", on: ["value-bet", "tendency"], at: at("turn", 1) },
      "The [6d]. $47, they check.",
      [
        move(
          "check",
          "check",
          "wrong",
          "It looks like their card. It isn't: they'd have raised with it.",
        ),
        move("bet", "bet", "best", "Kings and eights are still paying.", 0.75),
      ],
      "The scary card isn't in their hand.",
    ),
    act(
      "river",
      { think: "choose", on: ["showdown-value", "overcard"] },
      "The [Jd]. Four diamonds out there. $117, they check.",
      [
        move(
          "check",
          "check",
          "best",
          "Your read was about hands with two diamonds. Now it only takes one.",
        ),
        move(
          "bet",
          "bet",
          "wrong",
          "King-queen without a diamond is folding. King-queen with one isn't.",
          0.5,
        ),
      ],
      "A king with a lone diamond called the flop like any other king. Nothing you know about their draws rules it out.",
    ),
  ),
  drill(
    "king-jack-call-down",
    { spot: kingJack },
    tags(3, "river", "out", "maniac"),
    act(
      "flop",
      { think: "choose", on: ["bluff-catcher"], at: at("flop", 2) },
      "Top pair. $12 into $21.",
      [
        move("fold", "fold", "wrong", "No."),
        move("call", "call", "best", "Let them get on with it."),
        move("raise", "raise", "wrong", "It stops them.", 0.8),
      ],
      "You've got a hand that beats nothing-much, against somebody with a lot of it.",
    ),
    act(
      "turn",
      { think: "choose", on: ["showdown", "bluff-catcher"], at: at("turn", 2) },
      "The [5s]. $33 into $45.",
      [
        move("fold", "fold", "wrong", "You've seen this person bet three times with ten-high."),
        move("call", "call", "best", "And decide now about the river."),
        move("raise", "raise", "wrong", "Their nothing folds. It was going to bet again.", 0.7),
      ],
      "Call, and plan to call a normal river too. It costs about $130 in all.",
    ),
    act(
      "river",
      { think: "choose", on: ["showdown", "pot-odds"] },
      "The [2c]. $95 into $111.",
      [
        move("fold", "fold", "wrong", "This is the street you saw them bluff. Twice."),
        move("call", "call", "best", "You need 32%, nothing got there, and they don't stop."),
        move("jam", "allin", "wrong", "Better jacks call and the misses fold."),
      ],
      "If you'd seen them bet twice and quit, this would be a fold. You saw the third bet, with nothing, and you paid to see it.",
    ),
  ),
  drill(
    "king-jack-grudge",
    { spot: kingJackThin },
    tags(2, "river", "in", "station"),
    act(
      "flop",
      { think: "choose", on: ["value-bet"], at: at("flop", 1) },
      "Top pair, good kicker, and somebody who's been calling you out of spite. $21.",
      [
        move("check", "check", "wrong", "They want to pay you."),
        move("bet", "bet", "best", "Start charging.", 0.7),
      ],
      "Bet.",
    ),
    act(
      "turn",
      { think: "choose", on: ["value-bet"], at: at("turn", 1) },
      "The [9h]. $51, they check.",
      [
        move("check", "check", "wrong", "Sevens and nines call tonight."),
        move("bet", "bet", "best", "Same reason, bigger pot.", 0.78),
      ],
      "Nothing's changed. They're still cross.",
    ),
    act(
      "river",
      { think: "choose", on: ["thin-value", "table-image"] },
      "The [4h]. $131, they check.",
      [
        move(
          "check",
          "check",
          "wrong",
          "A third bet would be thin on a normal night. This isn't one.",
        ),
        move(
          "bet",
          "bet",
          "best",
          "Worse jacks, nines and sevens call you, and about two in three of the hands that do are worse.",
          0.5,
        ),
      ],
      "They've told you three times how they feel about your bets. If they raise, fold: that isn't spite.",
    ),
  ),
  drill(
    "sixes-deep",
    { spot: sixes },
    tags(2, "river", "in", "rec", { depth: "deep" }),
    act(
      "flop",
      { think: "choose", on: ["overbet", "geometric"], at: at("flop", 1) },
      "A set on [Ad 6c 2s], $500 each. $21, they check.",
      [
        move("check", "check", "wrong", "An ace doesn't bet for you as well as it calls."),
        move("normal", "bet", "fine", "It gets called. You'll be a long way from $500.", 0.66),
        move("big", "bet", "best", "An ace pays it, and three of these gets it all in.", 1.4),
      ],
      "Work back from the last bet. Deep, the first one has to be big.",
    ),
    act(
      "turn",
      { think: "choose", on: ["geometric", "value-bet"], at: at("turn", 1) },
      "The [Jh]. $81, they check. $460 behind.",
      [
        move(
          "half",
          "bet",
          "wrong",
          "It leaves $420 and a pot of $161. The river bet would be a shock.",
          0.5,
        ),
        move(
          "big",
          "bet",
          "best",
          "A pot of about $280 and $360 left. One more, and it's not absurd.",
          1.25,
        ),
        move("check", "check", "wrong", "You can't skip one at this depth."),
      ],
      "Same share again.",
    ),
    act(
      "river",
      { think: "choose", on: ["value-bet"] },
      "The [9c]. $281 in the middle, $360 behind.",
      [
        move("check", "check", "wrong", "You've been building this for three streets."),
        move(
          "half",
          "bet",
          "fine",
          "Called nearly always. So is most of what you didn't bet.",
          0.5,
        ),
        move("jam", "allin", "best", "They don't fold an ace. Take them at their word."),
      ],
      "Jacks up, aces up, any old ace. Only aces, jacks and nines in the pocket beat you, and you'd live with that.",
    ),
  ),
  drill(
    "ace-king-nothing-clever",
    { spot: missed },
    tags(2, "turn", "middle", "station", { multiway: true }),
    act(
      "flop",
      { think: "choose", on: ["multiway", "c-bet"], at: at("flop", 2) },
      "Ace-king on [Jh Th 5c], four of you, two checks to you. $49.",
      [
        move("check", "check", "best", "Three people, and that flop hit all of them a bit."),
        move("bet", "bet", "wrong", "Who's folding?", 0.6),
      ],
      "You've got a gutshot and good intentions. Check.",
    ),
    act(
      "turn",
      { think: "choose", on: ["multiway", "bluff-catcher"] },
      "The [Kh]. Top pair, top kicker. The station leads $40 into $49 and somebody calls.",
      [
        move(
          "fold",
          "fold",
          "best",
          "Three hearts, four to a straight nearly, a bet from someone who only bets the goods, and a caller.",
        ),
        move("call", "call", "wrong", "“Top pair, top kicker” is a name. What does it beat?"),
        move(
          "raise",
          "raise",
          "wrong",
          "You'd be asking two people to fold hands that beat you.",
          0.7,
        ),
      ],
      "A queen has a straight draw, ace-queen and queen-nine are there, and so are the hearts. There's nothing clever in this one. It's a fold.",
    ),
  ),
  drill(
    "queen-ten-raised",
    { spot: queenTenThin },
    tags(2, "river", "in", "rec"),
    act(
      "turn",
      { think: "choose", on: ["pot-control"], at: at("turn", 1) },
      "You bet the flop with top pair. The [Ah] comes. $45, they check.",
      [
        move(
          "check",
          "check",
          "best",
          "You've got a two-bet hand and an ace on the board. Skip this one.",
        ),
        move("bet", "bet", "fine", "Eights and worse tens might pay. So does every ace.", 0.4),
      ],
      "Take the second bet on the river, when it's cheaper to be wrong.",
    ),
    act(
      "river",
      { think: "choose", on: ["thin-value"], at: at("river", 1) },
      "The [5c]. $45, they check again.",
      [
        move("check", "check", "fine", "You'd win the pot most of the time."),
        move("bet", "bet", "best", "They pay small ones with any pair.", 0.45),
        move("big", "bet", "wrong", "Eights fold and an ace calls.", 1.2),
      ],
      "Thin, cheap, and for eights.",
    ),
    act(
      "raised",
      { think: "choose", on: ["showdown-value"] },
      "They make it $75. $55 to call, $140 in the middle.",
      [
        move("fold", "fold", "best", "The eights you were beating would have called."),
        move(
          "call",
          "call",
          "wrong",
          "28% is a good price for a hand that beats something. What does it beat now?",
        ),
        move("jam", "allin", "wrong", "Two pair's calling."),
      ],
      "One raise all night, and it was two pair. The bet was right and so is this.",
    ),
  ),
  drill(
    "queens-quietly",
    { spot: queens },
    tags(3, "river", "in", "reg", { pot: "3bet" }),
    act(
      "flop",
      { think: "choose", on: ["showdown-value", "3-bet-pot"], at: at("flop", 1) },
      "You re-raised with queens and the flop's [Ah 8s 4c]. $73, they check.",
      [
        move("check", "check", "best", "They bet turns when you check. Queens can catch that."),
        move(
          "small",
          "bet",
          "fine",
          "A small one gets called by eights and jacks. Good too.",
          0.33,
        ),
        move("big", "bet", "wrong", "Aces call and the rest go.", 0.8),
      ],
      "Two good ways to play it. The note tips it.",
    ),
    act(
      "turn",
      { think: "choose", on: ["bluff-catcher", "inducing"], at: at("turn", 1) },
      "The [3d]. They bet $40 into $73.",
      [
        move("fold", "fold", "wrong", "You checked so they'd do this."),
        move("call", "call", "best", "26% needed, and they bet nearly anything here."),
        move("raise", "raise", "wrong", "The nearly-anything folds.", 0.8),
      ],
      "Same plan, second half.",
    ),
    act(
      "river",
      { think: "choose", on: ["showdown-value", "thin-value"] },
      "The [9s]. $153, and they check.",
      [
        move(
          "check",
          "check",
          "best",
          "Their note says a check means it isn't good. You already win. Who worse is calling $75?",
        ),
        move(
          "bet",
          "bet",
          "wrong",
          "The calls come from weak aces, and there aren't enough eights to make up for them.",
          0.5,
        ),
      ],
      "It's a nice quiet pot of $153. Turn them over.",
    ),
  ),
];
