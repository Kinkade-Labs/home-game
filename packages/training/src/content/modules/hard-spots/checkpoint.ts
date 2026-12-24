import type { Spot, SpotPoint } from "../../../spot/types";
import type { DrillItem } from "../../types";
import { act, best, choice, drill, item, move, number, sort, tags, wrong } from "./kit";

const at = (street: SpotPoint["street"], acts: number): SpotPoint => ({ street, acts });

const jackTen: Spot = {
  id: "hard-spots.cp-jack-ten-small-river",
  stack: 300,
  hero: "BTN",
  cards: "Jc Tc",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Bets a queen small on rivers. With one, called a raise to $100 twice out of three times. Folded it both times somebody moved all in.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Qs 9d 4h", acts: "CO bet 12, BTN call" },
    turn: { card: "2s", acts: "CO bet 25, BTN call" },
    river: { card: "8h", acts: "CO bet 25" },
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
        "Lets one pair go on scary rivers. Raises rivers all in with full houses, and just as often with one big card of the suit.",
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
    flop: { cards: "Td 8c 3h", acts: "BB check, CO bet 11, BB call" },
    turn: { card: "Qs", acts: "BB check, CO bet 45, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};
/** A set on the turn, first to act, a payer next and a sometimes-bettor last. */
const eights: Spot = {
  id: "hard-spots.cp-eights-limper-between",
  stack: 240,
  hero: "BB",
  cards: "8h 8d",
  villains: {
    HJ: { type: "station", notes: "Pays one bet with any pair or draw. Two bets, she lets go." },
    BTN: {
      type: "reg",
      notes: "When a flop gets checked round, bets the turn about half the time.",
    },
  },
  line: {
    pre: "HJ call, BTN raise 15, SB fold, BB call, HJ call",
    flop: { cards: "As Jd 4c", acts: "BB check, HJ check, BTN check" },
    turn: { card: "8s", acts: "BB bet 30, HJ call, BTN call" },
    river: { card: "3d", acts: "" },
  },
};
const pocketEights: Spot = {
  id: "hard-spots.cp-eights-tempting-price",
  stack: 300,
  hero: "BB",
  cards: "8s 8d",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Checks the turn with a lot of queens to look harmless, then bets the river. Straight draws that missed bet the river too. King-high and ace-high just turn it over.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh 9c 4s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "6d", acts: "BB check, CO check" },
    river: { card: "2c", acts: "BB check, CO bet 12" },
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
/** Ace-high that wins a few showdowns, against people who fold second pair. */
const missedHearts: Spot = {
  id: "hard-spots.cp-ace-jack-missed-hearts",
  stack: 300,
  hero: "BTN",
  cards: "Ah Jh",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Calls flops and turns with any pair. On rivers, folded second pair or worse to $80 and up four times out of four. Doesn't fold a king.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Th 8h 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Ks", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "2d", acts: "BB check" },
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
    "jack-ten-gets-there",
    { spot: jackTen },
    tags(3, "river", "in", "rec"),
    act(
      "turn",
      { think: "choose", on: ["pot-odds"], at: at("turn", 1) },
      "Open-ended on [Qs 9d 4h 2s]. They bet $25 into $47.",
      [
        move("fold", "fold", "wrong", "Eight cards make the nuts, and this person pays rivers."),
        move("call", "call", "best", "26% needed, 17% there, and the rest comes on the river."),
        move(
          "raise",
          "raise",
          "wrong",
          "Queens don't fold here, and you're still on jack-high.",
          0.7,
        ),
      ],
      "You're nine points short today. You need about $50 more when you hit, and they've got $250.",
    ),
    number(
      "shove-rate",
      { think: "predict", on: ["check-raise", "value-target"] },
      "The [8h]. You've got the best hand and they bet $25. A raise to $100 gets paid two times in three. How often would an all in, $228 more than calling, have to be paid to earn the same?",
      [22, 3, "%"],
      "Two thirds of $75 is $50, and $50 ÷ $228 is 22%.",
    ),
    act(
      "river",
      { think: "choose", on: ["value-bet", "value-target"] },
      "$25 to call, $122 in the middle, $253 behind.",
      [
        move("call", "call", "wrong", "It's the nuts and a queen's looking at you."),
        move("raise", "raise", "best", "They've paid this price twice in three tries.", 0.52),
        move(
          "jam",
          "allin",
          "fine",
          "It only has to work one time in four or five. You've seen two tries and two folds, though.",
        ),
      ],
      "The raise is sized for a queen that already said yes. If one of those two folds had been a call, I'd shove.",
    ),
  ),
  drill(
    "seven-six-flush",
    { spot: smallFlush },
    tags(3, "river", "in", "reg"),
    act(
      "turn",
      { think: "choose", on: ["value-bet"], at: at("turn", 1) },
      "You bet $12 on [Kh 9h 4c] and they called. The [2h]. $45, they check.",
      [
        move("check", "check", "wrong", "A king still pays today."),
        move("bet", "bet", "best", "Kings, nines and one big heart all call.", 0.66),
      ],
      "Small flushes get paid now or not at all.",
    ),
    sort(
      "who-just-calls",
      { think: "predict", on: ["ev", "combo"] },
      "The [9d]. $105, they check. Full houses and bluffs shove, about equally. One pair folds. These are the hands that would just **call** $40. Which way does each one count?",
      { good: "Worse than yours", bad: "Better than yours" },
      [
        item("trips", "Ace-nine, ten-nine, nine-eight, jack-nine", "good", "A9s, T9s, 98s, J9s"),
        item(
          "little",
          "Five-four, five-three and four-three of hearts",
          "good",
          "5h4h, 5h3h, 4h3h",
        ),
        item("ace-high", "Ace-high flushes", "bad", "AhQh, AhJh, AhTh, Ah8h, Ah5h, Ah4h, Ah3h"),
        item("the-rest", "Queen, jack and ten-high flushes", "bad", "QhJh, QhTh, JhTh, Jh8h, Th8h"),
      ],
      "11 against 12.",
    ),
    act(
      "river",
      { think: "choose", on: ["ev", "inducing"] },
      "$105, and it's on you.",
      [
        move(
          "check",
          "check",
          "best",
          "The shoves cancel out, and the calls are 11 against 12. There's nothing here to win.",
        ),
        move("small", "bet", "fine", "About a dollar worse. Two more trips and it's right.", 0.38),
        move("big", "bet", "wrong", "Trips start folding. Bigger flushes don't.", 1),
      ],
      "Shoves that are half bluffs come to zero, measured from a check: you win $248 as often as you lose it. So look at who simply calls. If you'd thought of nine-seven and queen-nine as well, you'd have found a small bet.",
    ),
  ),
  drill(
    "ace-jack-gutters",
    { spot: aceJack },
    tags(3, "river", "in", "rec"),
    act(
      "turn",
      { think: "choose", on: ["semi-bluff", "elastic"], at: at("turn", 1) },
      "You bet $11 on [Td 8c 3h] and they called. The [Qs]: any king or nine is a straight now. $43, they check.",
      [
        move("check", "check", "fine", "Eight outs for nothing. You're leaving some folds behind."),
        move("small", "bet", "wrong", "Tens and eights call this, and they all beat you.", 0.33),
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
      "They called $45. The [2d] misses. $133 in the middle, $134 behind.",
      [
        move("check", "check", "best", "The hands you could move left on the turn."),
        move("small", "bet", "wrong", "A queen isn't leaving for $45 either.", 0.33),
        move("jam", "allin", "wrong", "It's a queen, and they call a queen to the felt."),
      ],
      "The turn bet was the bluff. It got its chance, and you had eight outs when it didn't work. That's all that hand had in it.",
    ),
  ),
  drill(
    "eights-lead",
    { spot: eights },
    tags(3, "river", "out", "station", { multiway: true, pot: "single" }),
    number(
      "his-rate",
      { think: "predict", on: ["cold-call", "ev"], at: at("turn", 0) },
      "The [8s] gives you a set. $46, you're first, then the station, then the reg. Lead $30 and she pays six times in ten, he pays four in ten: $30 on average. Check, and if he bets $30 you call, and she still pays six in ten: $48. How often does he have to bet for the check to be as good?",
      [63, 4, "%"],
      "$30 ÷ $48 is 62½%.",
    ),
    act(
      "turn",
      { think: "choose", on: ["cold-call", "donk-bet"], at: at("turn", 0) },
      "He bets a turn like this about half the time.",
      [
        move(
          "check",
          "check",
          "fine",
          "$24 on average, if you then just call. Raise, and you lose her.",
        ),
        move("bet", "bet", "best", "$30. Nobody has to do anything clever for you.", 0.65),
        move("huge", "bet", "wrong", "She likes pairs. She doesn't like them that much.", 2),
      ],
      "Check and call is a real second choice: it keeps her facing one bet, the same as leading does. It just needs him to bet more often than he does. Check and raise to $100 costs you her $18 and needs him to pay.",
    ),
    act(
      "river",
      { think: "choose", on: ["value-bet"] },
      "Both called. The [3d]. $136 in the middle, you're first.",
      [
        move("check", "check", "wrong", "She doesn't bet, and an ace is happy to turn it over."),
        move("small", "bet", "fine", "They'll pay it. They'd have paid more.", 0.33),
        move("bet", "bet", "best", "Aces, two pair and stubborn jacks.", 0.66),
      ],
      "Two people have paid once and neither has raised. The spades missed, so it's aces and jacks now, and they've got further to go.",
    ),
  ),
  drill(
    "eights-tempting-price",
    { spot: pocketEights },
    tags(3, "river", "out", "reg"),
    number(
      "misses-needed",
      { think: "read", on: ["bluff-catcher", "combo"] },
      "Eights on [Qh 9c 4s 6d 2c]. You called $12 on the flop, the turn checked through, and now they bet $12 into $45. You need 17.4%. They'd bet about 60 queens, jacks, tens and better. How many missed draws do you need?",
      [13, 1, "combos"],
      "12 in 72 is 16.7%, just short. 13 in 73 is 17.8%.",
    ),
    act(
      "river",
      { think: "choose", on: ["bluff-catcher", "pot-odds"] },
      "Ace-high and king-high turn it over here. The misses that bet are jack-ten, ten-eight and jack-eight, suited.",
      [
        move("fold", "fold", "best", "Eight combos. You wanted 13."),
        move("call", "call", "wrong", "It's only $12, and you'll lose it seven times in eight."),
        move("raise", "raise", "wrong", "The misses fold, and a queen shrugs and calls.", 1),
      ],
      "Four jack-tens, and two each of the others, because you're holding two of the eights. 8 out of 68 is 12%. It's a small mistake to call, and it's the kind you get offered ten times a night.",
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
      "Two of the eight king-queens have the queen of diamonds, and king-jack just made two pair. They called the flop like any other king. Nothing you know about their draws rules them out.",
    ),
  ),
  drill(
    "king-jack-call-down",
    { spot: kingJack },
    tags(3, "river", "out", "maniac"),
    act(
      "turn",
      { think: "choose", on: ["showdown", "bluff-catcher"], at: at("turn", 2) },
      "Top pair on [Jh 8c 3d 5s]. You called $12, and now it's $33 into $45.",
      [
        move("fold", "fold", "wrong", "You've seen this person bet three times with ten-high."),
        move("call", "call", "best", "And decide now which rivers you'll pay."),
        move("raise", "raise", "wrong", "Their nothing folds. It was going to bet again.", 0.7),
      ],
      "Say it now: I'll pay about $95 unless a seven, a nine, a ten or a queen comes. Those finish the straights they were bluffing with, or pair them up.",
    ),
    number(
      "beats-needed",
      { think: "read", on: ["bluff-catcher", "combo"] },
      "The [2c]. $95 into $111, so you need 32%. About 37 hands beat you: ace-jack, overpairs, sets, jack-eight. How many that you beat have to be betting?",
      [18, 2, "combos"],
      "17 in 54 is 31.5%, a whisker short. 18 does it.",
    ),
    act(
      "river",
      { think: "choose", on: ["showdown", "pot-odds"] },
      "They've shown you ten-high and ace-five after bets like this.",
      [
        move("fold", "fold", "wrong", "This is the street you saw them bluff. Twice."),
        move(
          "call",
          "call",
          "best",
          "Worse jacks alone are 18 combos. Then there's everything that missed.",
        ),
        move("jam", "allin", "wrong", "Better jacks call and the misses fold."),
      ],
      "Queen-jack, jack-ten and jack-nine get you to 18 by themselves. Ten-nine, nine-seven, king-queen and ace-high are all extra. If you'd seen them bet twice and quit, those would be gone and so would the call.",
    ),
  ),
  drill(
    "king-jack-grudge",
    { spot: kingJackThin },
    tags(2, "river", "in", "station"),
    act(
      "turn",
      { think: "choose", on: ["value-bet"], at: at("turn", 1) },
      "You bet $15 on [Jd 7c 2s] and they called, as they have all night. The [9h]. $51, they check.",
      [
        move("check", "check", "wrong", "Sevens and nines call tonight."),
        move("bet", "bet", "best", "Third pair has paid you twice since you got caught.", 0.78),
        move(
          "huge",
          "bet",
          "fine",
          "They might. You haven't seen what they do at this price.",
          1.5,
        ),
      ],
      "One hand from an hour ago is still paying you.",
    ),
    sort(
      "third-bet-callers",
      { think: "predict", on: ["value-target", "combo"] },
      "The [4h]. They call three bets with third pair. Who's calling this one?",
      { worse: "You beat it", better: "It beats you" },
      [
        item("jacks", "Worse jacks", "worse", "QJ, JT, J8s"),
        item(
          "nines",
          "Ace-nine, king-nine, ten-nine and friends",
          "worse",
          "A9s, K9s, Q9s, T9s, 98s",
        ),
        item("sevens", "Ace-seven, king-seven, eight-seven", "worse", "A7s, K7s, 87s, 76s"),
        item("ace-jack", "Ace-jack", "better", "AJ"),
        item(
          "two-pair",
          "Two pair and better",
          "better",
          "J9s, J7s, 97s, 77, 22, 44, T8s",
          "They'd have raised some of these. Not all.",
        ),
      ],
      "43 worse, 25 better, and some of the 25 would have raised already.",
    ),
    act(
      "river",
      { think: "choose", on: ["thin-value", "table-image"] },
      "$131, they check.",
      [
        move(
          "check",
          "check",
          "wrong",
          "Five worse callers for every three better ones, at least.",
        ),
        move("bet", "bet", "best", "Worse jacks, nines and sevens call, on the record.", 0.5),
        move("big", "bet", "wrong", "Now you're asking a seven for $130.", 1),
      ],
      "18 more worse hands than better ones, at $65 each. That's what the grudge is worth. If they raise, fold: that isn't spite.",
    ),
  ),
  drill(
    "ace-jack-missed-hearts",
    { spot: missedHearts },
    tags(3, "river", "in", "rec"),
    act(
      "turn",
      { think: "choose", on: ["semi-bluff", "barrel"], at: at("turn", 1) },
      "A flush draw and ace-high on [Th 8h 3c Ks]. They called $12. $45, they check.",
      [
        move(
          "check",
          "check",
          "fine",
          "A free card. You'd have less in the middle when it matters.",
        ),
        move(
          "bet",
          "bet",
          "best",
          "They call with any pair, and those are the hands that fold rivers.",
          0.66,
        ),
        move("jam", "allin", "wrong", "$278 into $45, at a king that won't fold."),
      ],
      "You want tens and eights to come along. They're no use to you if they leave now for less.",
    ),
    number(
      "folds-with-showdown",
      { think: "predict", on: ["break-even", "showdown-value"] },
      "The [2d]. $105, they check. You think they've got 57 second pairs and worse, 15 kings and better, and 13 missed draws that you beat. So checking wins one time in six or seven, about $16. You're thinking of $80. How many of the 85 have to fold for the bet to beat the check?",
      [45, 2, "combos"],
      "(80 + 16) ÷ (80 + 105) is 52%, and 52% of 85 is a shade over 44. Without the $16 it would be 37.",
    ),
    act(
      "river",
      { think: "choose", on: ["bluff", "showdown-value"] },
      "They've folded second pair or worse to $80 four times out of four. They don't fold a king.",
      [
        move("check", "check", "wrong", "$16. You're giving up 57 hands that beat you and leave."),
        move("small", "bet", "wrong", "You know about $80. You don't know about $35.", 0.33),
        move(
          "bet",
          "bet",
          "best",
          "The 13 misses go too, so you only need 32 of the 57 pairs.",
          0.76,
        ),
        move("jam", "allin", "wrong", "Same folds, three times the bill when it's a king."),
      ],
      "The misses folding doesn't win you anything new, and it's in the $16. What pays is tens and eights. Even if a third of them get stubborn, you're over the line.",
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
    choice(
      "who-calls",
      { think: "predict", on: ["value-target", "thin-value"] },
      "They bet $40 on the [3d], as the note said they would, and you called. The [9s]. $153, and they check. If you bet $75, who can call that you beat?",
      [
        best(
          "pairs",
          "Jacks, tens, maybe an eight",
          "Fifteen combos at most. Any weak ace that checked beats you and calls too.",
        ),
        wrong("aces", "A weak ace", "That's a pair of aces. You've got queens."),
        wrong("misses", "King-queen and friends", "They had their go on the turn."),
      ],
      "To bet you need more worse callers than better ones. Ace-jack and ace-ten that got shy are about as many as jacks, tens and eights put together.",
    ),
    act(
      "river",
      { think: "choose", on: ["showdown-value", "thin-value"] },
      "They're waiting.",
      [
        move(
          "check",
          "check",
          "best",
          "Their note says a check means it isn't good. You already win.",
        ),
        move("small", "bet", "fine", "$50 for a stubborn pair of jacks. About break-even.", 0.33),
        move("bet", "bet", "wrong", "Fewer of the jacks pay this. All of the aces do.", 0.5),
      ],
      "It's a nice quiet pot of $153. Turn them over.",
    ),
  ),
];
