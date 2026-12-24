import { type Spot, vary } from "../../../spot";
import type { DrillItem } from "../../types";
import { best, CALLED, drill, FLOP, fine, move, no, tags, wrong, yes } from "./kit";

/** Six flops, then a few hands played on. Nothing says which idea is in play. */
const base: Spot = {
  id: "boards.check-kings-up",
  stack: 300,
  hero: "BTN",
  cards: "Ks Qd",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Kc 8d 3s", acts: "BB check" } },
};
const wetJack = vary(base, {
  id: "boards.check-aj-jt7",
  cards: "Ac Js",
  line: {
    flop: { cards: "Jh Th 7c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "3d", acts: "BB check" },
  },
});
const lowSeven = vary(base, {
  id: "boards.check-99-732",
  cards: "9d 9h",
  line: { flop: { cards: "7c 3d 2s", acts: "BB check" } },
});
const spadesThree = vary(base, {
  id: "boards.check-kk-spades",
  cards: "Kh Kd",
  villains: {
    BB: {
      notes: "Led two turns tonight. One was top pair with a flush draw, the other was a flush.",
    },
  },
  line: {
    flop: { cards: "9s 6s 2s", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "Qc", acts: "BB bet 30" },
  },
});
const sixSeats: Spot = {
  id: "boards.check-aa-987",
  players: 9,
  stack: 300,
  hero: "UTG",
  cards: "As Ah",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "UTG raise 12, BB call",
    flop: { cards: "9d 8d 6c", acts: "BB check, UTG bet 15, BB call" },
    turn: { card: "7s", acts: "BB bet 40" },
  },
};
const pairedJacks = vary(base, {
  id: "boards.check-a8-jj4",
  cards: "Ad 8d",
  line: { flop: { cards: "Js Jc 4h", acts: "BB check" } },
});
const dryAceCall: Spot = {
  id: "boards.check-aj-a94",
  hero: "BB",
  cards: "Ac Js",
  villains: { HJ: { type: "nit", notes: "Has shown two rivers tonight. Aces full and a set." } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "Ah 9c 4d", acts: "BB check, HJ bet 12, BB call" },
    turn: { card: "2s", acts: "BB check, HJ bet 35, BB call" },
    river: { card: "8h", acts: "BB check, HJ bet 90" },
  },
};
const setPlayed: Spot = {
  id: "boards.check-77-hand",
  stack: 300,
  hero: "CO",
  cards: "7s 7h",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qd 7d 5s", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "Qh", acts: "BB check, CO bet 25, BB call" },
    river: { card: "2d", acts: "BB bet 50" },
  },
};
const queensPlayed: Spot = {
  id: "boards.check-qq-hand",
  stack: 300,
  hero: "BTN",
  cards: "Qc Qs",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Td 6s 3c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "Ks", acts: "BB check" },
  },
};

export const checkpoint: DrillItem[] = [
  drill(
    "king-eight-three",
    { spot: base },
    tags(1, "flop", "in", "rec", { depth: "deep" }),
    {
      id: "hurry",
      think: "predict",
      concepts: ["static"],
      kind: "choice",
      prompt: "A rec with pocket eights is looking at this flop. You bet. What happens?",
      options: [
        best(
          "call",
          "They call, and you find out later",
          "Nothing's coming to catch them. Why would they raise?",
        ),
        fine(
          "raise",
          "They raise, they've flopped a set",
          "Plenty do, with any set on any board. Nothing about this flop is pushing them to, so it's the second guess.",
        ),
        wrong(
          "lead",
          "They wouldn't have checked it",
          "Nearly everyone checks to the raiser, sets included.",
        ),
      ],
      explain:
        "Top card's a king, three suits, no draws. Nobody's sweating. It's a guess about a stranger, so the first set you see them turn over counts for more than the board does.",
    },
    {
      id: "hate",
      think: "predict",
      concepts: ["runout", "overcard"],
      kind: "choice",
      prompt: "You have king-queen. Which turn are you hoping not to see?",
      options: [
        best(
          "ace",
          "An ace, and nothing much else",
          "The only card that lands on top. Four of them.",
        ),
        wrong(
          "eight",
          "An eight",
          "It helps the hands with an eight, a fair bunch. Ace-high is a much bigger crowd.",
        ),
        wrong(
          "low",
          "Any low card, it might make two pair",
          "One hand each. There's no point worrying about cards that help one hand each.",
        ),
      ],
      explain: "A short list with one name on it. Compare that with the next few flops.",
    },
    {
      id: "play",
      think: "choose",
      concepts: ["value-bet"],
      kind: "act",
      prompt: "They check. $21 in the middle.",
      options: [
        move("check", "check", "fine", "Safe, since so little changes. It just wins less."),
        move("half", "bet", "best", "Worse kings, eights and curious pairs. The simple bet.", 0.6),
        move("huge", "bet", "wrong", "King-jack calls. The eights you wanted have gone.", 2),
      ],
      explain: "No trick in it. Top pair, good kicker, worse hands call.",
    },
  ),
  drill(
    "jack-ten-seven",
    { spot: wetJack, at: CALLED },
    tags(2, "flop", "in", "rec", { depth: "deep" }),
    {
      id: "what-called",
      think: "read",
      concepts: ["dynamic", "capped"],
      kind: "pick",
      prompt: "You bet ace-jack and a normal rec calls. Which of these are still likely?",
      options: [
        yes("kj", "[Kd Jd]"),
        yes("q9", "[Qs 9s]"),
        no("77", "[7s 7d]", "Possible, but most would have raised that before the turn ruins it."),
        yes("ah", "[Ah 5h]"),
        no("jt", "[Jd Td]", "Two pair on this board usually says so."),
      ],
      explain:
        "Pairs and draws, and most of the top gone. If a blank comes, you're in great shape.",
    },
    {
      id: "count-hate",
      think: "predict",
      concepts: ["runout", "wet"],
      kind: "number",
      prompt: "Count the turns that bring a third heart, or a queen, a nine or an eight.",
      hint: "The queen, nine and eight of hearts are already in the hearts.",
      answer: 20,
      within: 2,
      unit: "",
      explain:
        "Eleven hearts, then three more each of the queens, nines and eights: 20 of 47. Kings aren't on the list and they aren't great either.",
    },
  ),
  drill("blank-on-jt7", { spot: wetJack }, tags(2, "turn", "in", "rec", { depth: "deep" }), {
    id: "three-came",
    think: "choose",
    concepts: ["brick", "value-bet"],
    kind: "act",
    prompt: "It's the [3d], and they check. $49 in the middle.",
    options: [
      move("check", "check", "wrong", "Twenty cards you didn't want, and none of them came."),
      move("small", "bet", "fine", "They'll take that price, and thank you.", 0.3),
      move(
        "big",
        "bet",
        "best",
        "Jacks, tens and every draw call once more. After the river the draws stop paying.",
        0.75,
      ),
    ],
    explain: "The board's as jumpy as it was, and you got a quiet card. Charge for it.",
  }),
  drill(
    "seven-three-deuce",
    { spot: lowSeven },
    tags(1, "flop", "in", "rec", { depth: "deep" }),
    {
      id: "over-nines",
      think: "predict",
      concepts: ["overcard", "dynamic"],
      kind: "number",
      prompt: "Nines, three suits, no flush draw. How many turns are higher than your pair?",
      answer: 20,
      within: 1,
      unit: "",
      explain:
        "Tens to aces, five ranks: 20 of 47. It's a dry flop and four turns in ten are an overcard.",
    },
    {
      id: "set-of-threes",
      think: "predict",
      concepts: ["dynamic", "static"],
      kind: "choice",
      prompt:
        "You bet and get check-raised by a normal rec. How does that compare with being raised on ace-seven-deuce?",
      options: [
        best(
          "less-odd",
          "It's less surprising here: big hands want the money in early",
          "Overcards kill their action, so sets and two pair don't wait.",
        ),
        wrong(
          "weaker",
          "It's weaker here: nobody can have hit this flop",
          "Somebody with threes did. Low boards are what small pairs are for.",
        ),
        wrong("same", "Identical: both are dry", "Both dry, but only one of them moves."),
      ],
      explain:
        "Neither raise is a joke. On the ace you'd ask why they couldn't wait. Here you know why.",
    },
  ),
  drill(
    "three-spades",
    { spot: spadesThree },
    tags(3, "turn", "in", "rec", { depth: "deep" }),
    {
      id: "flop-call",
      think: "read",
      concepts: ["monotone"],
      kind: "choice",
      prompt:
        "Kings, no spade. They called your $10 on nine-six-deuce, all spades. Which flush is most likely still in that call?",
      options: [
        best("ace", "The ace-high one", "The only one with nothing to fear."),
        wrong(
          "small",
          "A small one, playing it safe",
          "Small ones are the nervous ones, and nervous hands raise.",
        ),
        wrong(
          "none",
          "None, they'd have raised",
          "Nearly right, and wrong about the one that matters.",
        ),
      ],
      explain: "Small flushes shout. The big one doesn't.",
    },
    {
      id: "turn-bet",
      think: "choose",
      concepts: ["pot-odds", "donk-bet"],
      kind: "act",
      prompt: "The [Qc] turns, and out of nowhere they bet $30 into $41.",
      options: [
        move(
          "fold",
          "fold",
          "fine",
          "Nothing wrong with it. Against somebody who only leads when they've got it, it's the best play.",
        ),
        move(
          "call",
          "call",
          "best",
          "You've seen them lead top pair with a spade. Enough queens with a spade in there and $30 to win $71 is all right, once.",
        ),
        move("raise", "raise", "wrong", "Every hand you beat folds and every flush stays.", 1),
      ],
      explain:
        "It's close, and it comes down to one kind of hand. Say five ace-high flushes and three queen-nines, which both have you beaten. Add three queens with a lone spade and you win 25% of the time. Add six and it's 35%. You need 30.\n\nThe queen helped somebody with a queen, and this person has led that before. Call this one and fold to a big river bet or a fourth spade.",
    },
  ),
  drill(
    "aces-on-nine-eight-six",
    { spot: sixSeats },
    tags(3, "turn", "in", "rec", { depth: "deep" }),
    {
      id: "whose-seven",
      think: "read",
      concepts: ["nut-advantage", "runout"],
      kind: "choice",
      prompt:
        "First-seat raise with aces, nine-eight-six, they call $15. The [7s] lands and they bet $40. Who does that seven belong to?",
      options: [
        best(
          "them",
          "Them: any ten or any five has a straight",
          "Ten-eight, jack-ten, ace-five, pocket tens. You raise some of those up front, and they call with all of them.",
        ),
        wrong(
          "me",
          "Me: I could have tens or ten-nine",
          "You could, and you've got aces. They can see the board too, and they bet.",
        ),
        wrong(
          "nobody",
          "Nobody: they were drawing at diamonds",
          "Some were. The other half of what called was waiting for exactly this.",
        ),
      ],
      explain:
        "Four in a row on the board. One card in their hand is enough, and they just told you.",
    },
    {
      id: "aces-act",
      think: "choose",
      concepts: ["overpair", "pot-odds"],
      kind: "act",
      prompt: "$40 to win $95.",
      options: [
        move(
          "fold",
          "fold",
          "best",
          "One pair on nine-eight-seven-six, facing a bet from someone who'd only checked and called.",
        ),
        move(
          "call",
          "call",
          "wrong",
          "You need 30%. What worse hand bets $40 at you here? And no card on the river makes you happy.",
        ),
        move("shove", "allin", "wrong", "Straights call, and that's who's betting."),
      ],
      explain:
        "Good for one street. On nine-eight-six that's about what an overpair gets, and it got paid for it.",
    },
  ),
  drill(
    "jacks-and-a-four",
    { spot: pairedJacks },
    tags(1, "flop", "in", "rec", { depth: "deep" }),
    {
      id: "how-many-jacks",
      think: "read",
      concepts: ["paired-board"],
      kind: "choice",
      prompt: "Jack-jack-four. Before anyone bets, how often does a loose caller have a jack?",
      options: [
        best("tenth", "About 1 time in 10", "Two jacks left, and they play most hands with one."),
        wrong(
          "third",
          "About 1 time in 3",
          "That's closer to what it'd be after they've called a bet or two.",
        ),
        wrong("half", "Close to half", "It only feels like it."),
      ],
      explain: "53 combos of 531, before you've done anything.",
    },
    {
      id: "take-it",
      think: "choose",
      concepts: ["paired-board", "c-bet"],
      kind: "act",
      prompt: "They check. You've got ace-high.",
      options: [
        move(
          "check",
          "check",
          "fine",
          "Ace-high wins now and then. You're passing up a cheap shot.",
        ),
        move(
          "small",
          "bet",
          "best",
          "Most of their hands have nothing and don't need much persuading.",
          0.33,
        ),
        move(
          "pot",
          "bet",
          "wrong",
          "Nothing folds for $7 or $20. You've just made it dearer when they've got it.",
          1,
        ),
      ],
      explain: "Lots of nothing, small price. If they call, you're finished.",
    },
  ),
  drill(
    "ace-jack-three-bets",
    { spot: dryAceCall },
    tags(2, "river", "out", "nit", { depth: "normal" }),
    {
      id: "missed-what",
      think: "read",
      concepts: ["dry", "underbluff"],
      kind: "choice",
      prompt:
        "Ace-nine-four, three suits, then a deuce and an eight. What could a nit be bluffing with?",
      options: [
        wrong(
          "draws",
          "A missed draw",
          "Ace-five needed a trey, and it has a pair of aces it would sooner show down. That's about the only one.",
        ),
        best(
          "nothing",
          "Not a lot: there was hardly a draw to miss",
          "And this isn't somebody who makes one up.",
        ),
        wrong(
          "kings",
          "Kings, turned into a bluff",
          "A nit with kings checked back a street ago and felt sick.",
        ),
      ],
      explain:
        "Dry on the flop means short of bluffs on the river. And having a miss isn't enough. Somebody has to fire it three times.",
    },
    {
      id: "ace-jack-act",
      think: "choose",
      concepts: ["nit", "pot-odds"],
      kind: "act",
      prompt: "$90 to win $205.",
      options: [
        move("fold", "fold", "best", "Ace-king, ace-queen, sets. You beat none of it."),
        move(
          "call",
          "call",
          "wrong",
          "You need 31%. “It's a safe board” is what makes them so comfortable.",
        ),
        move("shove", "allin", "wrong", "They might fold ace-king. They've never folded ace-king."),
      ],
      explain: "The easiest fold in the set, and it's top pair on a board where nothing happened.",
    },
  ),
  {
    id: "sevens-street-by-street",
    tags: tags(3, "flop", "in", "rec", { depth: "deep" }),
    questions: [],
    whatIf: {
      id: "sevens",
      title: "Pocket sevens, all the way down",
      start: {
        table: { spot: setPlayed, at: FLOP },
        question: {
          id: "flop",
          think: "choose",
          concepts: ["dynamic", "value-bet"],
          kind: "act",
          prompt: "Queen-seven-five, two diamonds, and you've got a set. They check.",
          options: [
            move("check", "check", "wrong", "Queens and diamonds are ready to pay you today."),
            move("bet", "bet", "best", "Queens, draws, stubborn fives.", 0.66),
            move("over", "bet", "wrong", "Queens might stay. The rest won't.", 2.5),
          ],
          explain: "Plenty of callers and a few bad cards coming.",
        },
      },
      twists: [
        {
          id: "queen-pairs",
          changes: "action",
          next: true,
          from: "start",
          say: "They call $14. The turn's the [Qh] and they check.",
          table: { spot: setPlayed, at: { street: "turn", acts: 1 } },
          question: {
            id: "turn",
            think: "choose",
            concepts: ["paired-board", "elastic"],
            kind: "act",
            prompt: "Sevens full. $49 in the middle.",
            options: [
              move(
                "check",
                "check",
                "fine",
                "Nothing can go badly wrong. You miss a bet from every queen.",
              ),
              move(
                "half",
                "bet",
                "best",
                "Queens call, some of them raise, and the diamonds can still be talked into it.",
                0.5,
              ),
              move(
                "pot-plus",
                "bet",
                "best",
                "Queens only, and there are a lot of queens. $75 from each of them now, and the rest goes in on the river.",
                1.5,
              ),
            ],
            explain:
              "You want the diamonds to come along now. They can hardly win. But count before you bet small for them: there are about 15 flush draws and more than twice as many queens. If a queen raises you, $25 gets everything. If queens only ever call, $75 makes more. You haven't seen which, so either's good. Say it's $25.",
          },
          shift:
            "On the flop the draws were a danger you charged. On the turn they're a customer you're keeping.",
        },
        {
          id: "diamond-river",
          changes: "action",
          next: true,
          from: "last",
          say: "They call $25. The river's the [2d], and they bet $50 into $99.",
          table: { spot: setPlayed },
          question: {
            id: "river",
            think: "choose",
            concepts: ["runout", "value-bet"],
            kind: "act",
            prompt: "The flush got there and they're proud of it.",
            options: [
              move("fold", "fold", "wrong", "Read your own hand again."),
              move("call", "call", "fine", "You win nearly always, and you leave some behind."),
              move(
                "raise",
                "raise",
                "best",
                "Flushes and queens both call. A bigger full house takes this one off you now and then.",
                0.75,
              ),
            ],
            explain: "Whose card was the deuce? Theirs. Did it help them enough? No.",
          },
          shift:
            "It looks like the worst card in the deck, and it's the one you'd been feeding them for.",
        },
      ],
      lesson: "Same draw, three streets: first charge it, then keep it, then get paid by it.",
    },
  },
  drill(
    "queens-and-a-king",
    { spot: queensPlayed },
    tags(2, "turn", "in", "nit", { depth: "deep" }),
    {
      id: "king-did-what",
      think: "read",
      concepts: ["overcard", "nit"],
      kind: "choice",
      prompt: "Queens on ten-six-three, a nit called, and the king turns. What did it change?",
      options: [
        best(
          "payers",
          "Jacks and tens were paying me, and they've stopped",
          "Quiet card, expensive card.",
        ),
        wrong(
          "beaten",
          "I'm probably behind now",
          "King-ten and king-queen are a few combos. A nit mostly called with jacks, tens and nines.",
        ),
        wrong(
          "nothing",
          "Nothing: it's one card higher than mine",
          "That's what it looks like. Ask what pocket jacks think of it.",
        ),
      ],
      explain: "You're winning about as often as before. You'd just struggle to be paid for it.",
    },
    {
      id: "queens-act",
      think: "choose",
      concepts: ["showdown-value"],
      kind: "act",
      prompt: "They check. $49 in the middle.",
      options: [
        move(
          "check",
          "check",
          "best",
          "Free river, and a small bet there gets looked up more often than one here.",
        ),
        move("small", "bet", "fine", "A ten might pay it. A nit's ten, though.", 0.33),
        move("big", "bet", "wrong", "Every hand you beat folds.", 0.8),
      ],
      explain: "Check. It's a dull answer and it's right.",
    },
  ),
];
