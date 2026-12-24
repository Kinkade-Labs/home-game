import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { ask, best, drill, FLOP, key, move, no, TURN, tags, text, trap, wrong, yes } from "./kit";

const tens: Spot = {
  id: "boards.tt-942",
  stack: 300,
  hero: "CO",
  cards: "Ts Td",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9h 4s 2c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "Kd", acts: "BB check" },
  },
};
const aceKing = vary(tens, { id: "boards.ak-942", cards: "Ac Kc" });
const queenJack = vary(tens, { id: "boards.qj-942", cards: "Qc Jc" });
const smallBlind = vary(tens, {
  id: "boards.tt-942-small-blind",
  hero: "SB",
  line: { pre: "SB raise 10, BB call", flop: { cards: "9h 4s 2c", acts: "" }, turn: null },
});
const tensRaised = vary(tens, {
  id: "boards.tt-942-raised",
  line: { flop: { cards: "9h 4s 2c", acts: "BB check, CO bet 12, BB raise 45" }, turn: null },
});

const eights: Spot = {
  id: "boards.88-742",
  stack: 200,
  hero: "HJ",
  cards: "8c 8d",
  villains: { BB: { type: "station" } },
  line: { pre: "HJ raise 10, BB call", flop: { cards: "7h 4d 2s", acts: "BB check" } },
};
const blindFives: Spot = {
  id: "boards.55-853",
  blinds: [2, 5],
  stack: 1000,
  hero: "BB",
  cards: "5c 5h",
  villains: {
    CO: {
      type: "reg",
      tendencies: ["stabs-when-checked-to"],
      notes: "Bets every flop after raising. Every one.",
    },
  },
  line: { pre: "CO raise 20, BB call", flop: { cards: "8d 5s 3h", acts: "BB check, CO bet 15" } },
};
const nitWakes: Spot = {
  id: "boards.jj-863",
  blinds: [2, 5],
  stack: 700,
  hero: "BTN",
  cards: "Jd Jc",
  villains: { BB: { type: "nit", notes: "First chips in after a flop for an hour." } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "8s 6h 3d", acts: "BB check, BTN bet 25, BB raise 90" },
  },
};
const jacksThrough: Spot = {
  id: "boards.jj-river-942",
  stack: 300,
  hero: "BTN",
  cards: "Js Jh",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9c 5d 2s", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "3s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Ac", acts: "BB check" },
  },
};

export const low: Lesson = {
  id: "boards.low",
  title: "Nobody hit that",
  asks: "Nine-four-deuce. Who wants it?",
  summary: "Two big cards each and nobody happy. Small bets work, and the turn decides.",
  teaches: ["equity-denial"],
  steps: [
    {
      id: "winning-today",
      title: "Winning, for now",
      table: { spot: tens, at: FLOP },
      blocks: [
        text(
          "Tens on nine-four-deuce. You're beating 97 of every 100 hands they called with, and most of those have no pair at all.\n\nThey have two cards, though, and so many of those cards are bigger than anything out here.",
        ),
        ask({
          id: "over-tens",
          think: "predict",
          concepts: ["overcard", "dynamic"],
          kind: "number",
          prompt: "How many of the 47 cards you can't see are higher than your tens?",
          answer: 16,
          within: 1,
          unit: "",
          explain:
            "Jacks, queens, kings, aces: 16, or 1 in 3. With eights it'd be 24, with sixes 32. The lower the board and the pair, the shorter the time you're winning for.",
        }),
      ],
    },
    {
      id: "live-cards",
      title: "What a small bet folds",
      table: { spot: tens, at: FLOP },
      blocks: [
        text(
          "Think about [Qd Jc] over there. It's losing. It also has six cards that beat you: three queens, three jacks. Twice in a row it gets to see one, and that adds up to about 1 time in 4 by the river.\n\nIt can't call $12. So your bet takes a hand that was going to beat you a quarter of the time and makes it go away. That's {equity-denial}, and this is the kind of board where it's really worth something.",
        ),
        ask({
          id: "sort-twelve",
          think: "predict",
          concepts: ["equity-denial", "range"],
          kind: "sort",
          prompt: "You bet $12 into $21. What does a loose {rec} do with each?",
          buckets: [
            { id: "fold", label: "Folds" },
            { id: "call", label: "Calls" },
            { id: "raise", label: "Raises" },
          ],
          items: [
            {
              id: "sets",
              label: "9-9, 4-4, 2-2",
              hands: "99, 44, 22",
              in: "raise",
              why: "They can count overcards too.",
            },
            {
              id: "nines",
              label: "Nines: A-9 down to 9-8",
              hands: "A9, K9, Q9, J9, T9, 98",
              in: "call",
            },
            { id: "pairs", label: "8-8 to 5-5, 3-3", hands: "88-55, 33", in: "call" },
            {
              id: "ace-high",
              label: "A-K, A-Q, A-J, A-T",
              hands: "AK, AQ, AJ, AT",
              in: ["call", "fold"],
              why: "Some have a feeling about it. Most aces peel once for $12.",
            },
            { id: "big-cards", label: "K-Q, K-J, Q-J", hands: "KQ, KJ, QJ", in: "fold" },
          ],
          explain:
            "You beat nearly all of the callers and you've folded 48 {combo|combos} that had six outs each. The nines think they're good, too. A bet that gets worse to call *and* live cards to leave doesn't come along that often.",
        }),
        trap(
          "Calling everything “protection”",
          "It's only denial if somebody folds. Against a {station}, queen-jack calls the $12 and you've denied nobody. Bet anyway, for more, and call it what it is: value.",
        ),
      ],
    },
    {
      id: "who-has-sets",
      title: "Who's got the good ones",
      table: { spot: tensRaised },
      blocks: [
        text(
          "Low flops belong to whoever plays low cards. The big blind has fours, deuces, a bit of nine-four. You raised from the cutoff and folded most of that.\n\nAnd a big hand on a low board is in a hurry. Nearly any turn makes it harder to get paid. So this time the raise means what it says.",
        ),
        ask({
          id: "low-raise",
          think: "read",
          concepts: ["check-raise", "dynamic"],
          kind: "choice",
          prompt:
            "Your $12 gets raised to $45 by a rec you don't know well. What do you make of it?",
          options: [
            best(
              "real",
              "Mostly real: sets and two pair, and a few jacks",
              "This is the board where the big hands don't wait. A few people do it with a nervous {overpair}.",
            ),
            wrong(
              "nines",
              "Usually a nine, protecting itself",
              "A nine calls and hopes. Some do raise, and you'd need a lot of them to make this a good call.",
            ),
            wrong(
              "ace-high",
              "Ace-king making a move",
              "It does happen, one table in ten. Not from most recs.",
            ),
          ],
          explain:
            "So a raise is strong, and the other side of that is just as useful: when they *only call*, the big hands are mostly gone. A call on a low board is wide and it hasn't got much on top.",
        }),
      ],
    },
    {
      id: "the-turn-decides",
      title: "Then a king comes",
      table: { spot: tens },
      blocks: [
        text(
          "They called, and here's the [Kd]. You still win this hand about 3 times in 4.\n\nNobody's going to pay you for it, though. The nines just got smaller, and the pocket sixes got tiny. King-nine and the odd king-high floater passed you.",
        ),
        ask({
          id: "who-pays-now",
          think: "predict",
          concepts: ["overcard", "value-target"],
          kind: "pick",
          prompt:
            "They check. You're thinking about betting $35. Which of these worse hands call it?",
          options: [
            no("sixes", "[6s 6c]", "It was hoping to win a small pot. It's giving that up now."),
            no("sevens", "[7h 7d]", "Two overcards to look at. Gone."),
            yes("nine", "[Ah 9c]", "The best nine might, and it won't enjoy it."),
            no("kq", "[Kh Qd]", "Oh, it calls. It just isn't worse any more."),
          ],
          explain:
            "One of the four, on a good day. The tens had two streets in them on this board and one of them is done. If the turn had been a [6d], all your nines would be calling and you'd bet again without thinking about it.",
        }),
        text(
          "The same king is a gift for the hands you *don't* have. If you were holding ace-high or queen-jack, this is the card they'd believe. A good card to bluff is often a bad card to value-bet with a middling pair, for exactly the same reason: it makes nines fold.",
        ),
      ],
    },
    {
      id: "what-if",
      title: "Whose king is it now?",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "low-run",
            title: "Nine-four-deuce, king",
            start: {
              table: { spot: tens },
              question: {
                id: "start",
                think: "choose",
                concepts: ["overcard"],
                kind: "act",
                prompt: "Tens. They called $12 and checked the king.",
                options: [
                  move("check", "check", "best", "Showdown's fine. More money isn't coming."),
                  move("small", "bet", "fine", "Thin, and mostly harmless.", 0.33),
                  move("big", "bet", "wrong", "Only kings call.", 0.8),
                ],
                explain: "Ahead, and out of customers.",
              },
            },
            twists: [
              {
                id: "ace-king",
                changes: "cards",
                from: "start",
                say: "Now you've got [Ac Kc]. You bet the flop with nothing, and look what came.",
                table: { spot: aceKing },
                question: {
                  id: "ace-king",
                  think: "choose",
                  concepts: ["value-bet", "overcard"],
                  kind: "act",
                  prompt: "Same check from them.",
                  options: [
                    move(
                      "check",
                      "check",
                      "wrong",
                      "You waited for this card and now you're hiding it?",
                    ),
                    move(
                      "half",
                      "bet",
                      "best",
                      "Stubborn nines call once more. So do king-queen and king-jack that floated.",
                      0.6,
                    ),
                    move(
                      "huge",
                      "bet",
                      "wrong",
                      "The nines leave, and there aren't many worse kings to pay it.",
                      2,
                    ),
                  ],
                  explain:
                    "The king that shut your tens up is your top pair. You want nines to call, so ask a price that a nine can say yes to.",
                },
                shift:
                  "What the king did to *them* is identical: nines shrank. You went from beating them already to beating them by a street.",
              },
              {
                id: "queen-jack",
                changes: "cards",
                from: "start",
                say: "Now [Qc Jc]. The king isn't yours, but they don't know that.",
                table: { spot: queenJack },
                question: {
                  id: "queen-jack",
                  think: "choose",
                  concepts: ["scare-card", "bluff"],
                  kind: "act",
                  prompt: "They check.",
                  options: [
                    move(
                      "check",
                      "check",
                      "fine",
                      "Fine if they've shown you they don't fold nines.",
                    ),
                    move(
                      "big",
                      "bet",
                      "best",
                      "Fives, sixes, sevens, eights and a good few nines give up here, and you said “ace-king” with your raise.",
                      0.7,
                    ),
                    move(
                      "small",
                      "bet",
                      "wrong",
                      "$11 doesn't frighten a nine. This bet only makes sense if it does.",
                      0.25,
                    ),
                  ],
                  explain:
                    "The hands folding are the ones you're losing to. With tens, the hands folding were the ones you were beating. Same king, same bet, opposite result.",
                },
                shift:
                  "Their reaction to a big bet is the same all three times. Whether you want that reaction depends on the two cards in your hand.",
              },
              {
                id: "small-blind",
                changes: "position",
                from: "start",
                say: "Tens again, from the small blind. It's the flop, and you're first.",
                table: { spot: smallBlind },
                question: {
                  id: "small-blind",
                  think: "choose",
                  concepts: ["out-of-position", "equity-denial"],
                  kind: "act",
                  prompt: "Nine-four-deuce, $20 in the middle. You act first.",
                  options: [
                    move(
                      "check",
                      "check",
                      "fine",
                      "Good if this person bets when checked to, and you'll raise. If they don't, queen-jack just got a free one.",
                    ),
                    move(
                      "bet",
                      "bet",
                      "best",
                      "The same bet for the same reasons: nines call, queen-jack goes away.",
                      0.6,
                    ),
                    move(
                      "big",
                      "bet",
                      "wrong",
                      "All the nines you wanted are gone, and it's awkward from here with one pair.",
                      2,
                    ),
                  ],
                  explain:
                    "The board still says bet now. The seat says you'll find out less afterwards. Against a player who stabs at everything, the seat wins and you check to raise.",
                },
                shift:
                  "The hurry is the same from any chair. What the seat takes away is the free river you had a minute ago.",
              },
            ],
            lesson:
              "A low flop is a promise that something's coming. Decide what a big card will mean for *this* hand before it lands.",
          },
        },
        key(
          "Low board, in a line",
          "Bet the overpair now, believe a raise, and when a big card comes ask whether you want the nines to call or to fold.",
        ),
      ],
    },
  ],
  takeaways: [
    "Low board: lots of overcards, so good hands bet and big hands raise.",
    "A bet that folds two live cards has done something, as long as they really fold.",
    "The card that ruins your tens is the card to bluff with queen-jack.",
  ],
  drills: [
    drill(
      "live-or-dead",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "sort-outs",
        think: "predict",
        concepts: ["equity-denial", "out"],
        kind: "sort",
        prompt: "You have [8s 8c] on [6d 4h 2s]. How much do you gain if each of these folds?",
        buckets: [
          { id: "lots", label: "Something: it had live cards" },
          { id: "little", label: "Next to nothing" },
        ],
        items: [
          { id: "kq", label: "[Kc Qd]", in: "lots", why: "Six outs, twice." },
          { id: "jt", label: "[Jh Tc]", in: "lots" },
          { id: "a9", label: "[Ad 9d]", in: "lots" },
          { id: "77", label: "[7c 7d]", in: "little", why: "Two outs. You'd rather it called." },
          {
            id: "a6",
            label: "[Ac 6c]",
            in: "little",
            why: "Five outs, but it's a paying customer.",
          },
        ],
        explain:
          "Two overcards are worth folding out. A smaller pair is worth keeping. A small bet manages both on a flop like this, which is why it's so useful.",
      },
    ),
    drill("eights-and-a-station", { spot: eights }, tags(1, "flop", "in", "station"), {
      id: "bet-eights",
      think: "choose",
      concepts: ["value-bet", "station", "equity-denial"],
      kind: "act",
      prompt: "Eights on seven-four-deuce. The station checks. $21 in the middle.",
      options: [
        move(
          "check",
          "check",
          "wrong",
          "24 overcards in the deck and somebody who'd have paid to see them.",
        ),
        move("small", "bet", "fine", "Called. By everything. You could have asked for more.", 0.33),
        move(
          "big",
          "bet",
          "best",
          "Sevens, fours, ace-high and king-high all call. Charge them for the ticket.",
          0.8,
        ),
      ],
      explain:
        "You're not folding anyone out, so forget about protecting. You're ahead of a crowd that calls. Half the hands behind you have two cards bigger than an eight, and you'd like them to have paid full price when they miss.",
    }),
    drill(
      "is-the-raise-real",
      { spot: nitWakes },
      tags(2, "flop", "in", "nit"),
      {
        id: "nit-raise-low",
        think: "read",
        concepts: ["nit", "check-raise"],
        kind: "choice",
        prompt: "Jacks on eight-six-three. A nit check-raises you to $90. What are you looking at?",
        options: [
          best(
            "sets",
            "Sets: 8-8, 6-6, 3-3",
            "Nine combos, and they're the hands a nit calls a raise with from the big blind.",
          ),
          wrong("overpair", "Nines or tens, protecting", "A nit with tens calls and worries."),
          wrong(
            "draw",
            "Seven-five or nine-seven",
            "That would mean a nit called $20 with nine-seven and then got frisky.",
          ),
        ],
        explain:
          "Small pairs are what tight players call with, and a low board is what small pairs are for.",
      },
      {
        id: "jacks-raise",
        think: "choose",
        concepts: ["nit", "overpair"],
        kind: "act",
        prompt: "$65 more into $157.",
        options: [
          move(
            "fold",
            "fold",
            "best",
            "An hour of silence, then this. You beat bluffs, and they haven't brought any.",
          ),
          move("call", "call", "wrong", "You need 29%. Against sets you've got two jacks to hit."),
          move("shove", "allin", "wrong", "Name the worse hand that calls."),
        ],
        explain: "Against a maniac you'd never fold here. It's the same board and the same jacks.",
      },
    ),
    drill(
      "fives-in-the-blind",
      { spot: blindFives },
      tags(2, "flop", "out", "reg", { depth: "deep" }),
      {
        id: "whose-low-board",
        think: "read",
        concepts: ["nut-advantage", "range"],
        kind: "choice",
        prompt:
          "Eight-five-three, and a reg who raised in the cutoff bets small, as they do on every flop. What do they mostly have?",
        options: [
          best(
            "missed",
            "Two big cards that missed",
            "They bet everything, and most of everything missed this.",
          ),
          wrong(
            "overpair",
            "An overpair",
            "Nines and up are 36 combos. King-queen, ace-jack, queen-ten and friends are a lot more.",
          ),
          wrong("set", "Something that beats a set of fives", "Eights. Three combos."),
        ],
        explain:
          "Low board, wide raiser, a bet that means nothing. You're the one who's allowed to have hit this.",
      },
      {
        id: "raise-fives",
        think: "choose",
        concepts: ["check-raise", "dynamic"],
        kind: "act",
        prompt: "Set of fives. $57 in the middle with their $15.",
        options: [
          move(
            "call",
            "call",
            "fine",
            "All right against someone who'll fire again. Every overcard slows somebody down.",
          ),
          move(
            "raise",
            "raise",
            "best",
            "Overpairs pay, big cards pay to see one more, and you're building the pot before a scare card stops it.",
            0.75,
          ),
          move("shove", "allin", "wrong", "$980 to win $57."),
        ],
        explain: "Moving board, big hand, a player whose range can't be this. Get going.",
      },
    ),
    drill(
      "good-turn-to-bluff",
      undefined,
      { level: 2, street: "turn" },
      {
        id: "sort-turns",
        think: "predict",
        concepts: ["scare-card", "barrel"],
        kind: "sort",
        prompt:
          "You raised, bet [8c 5d 2s] with [Kh Jh], and a normal rec called. Which turns are worth a second bet?",
        buckets: [
          { id: "bet", label: "Bet again" },
          { id: "stop", label: "Stop" },
        ],
        items: [
          { id: "ace", label: "[As]", in: "bet", why: "It's the card they've got you on." },
          { id: "king", label: "[Kd]", in: "bet", why: "For value, now." },
          {
            id: "queen",
            label: "[Qc]",
            in: "bet",
            why: "Higher than their pair, and you picked up outs.",
          },
          { id: "eight", label: "[8h]", in: "stop", why: "Their eights just became trips." },
          {
            id: "three",
            label: "[3d]",
            in: "stop",
            why: "An eight looks as good as it did a minute ago.",
          },
          { id: "five", label: "[5h]", in: "stop" },
        ],
        explain:
          "A second bet needs the card to have made their pair feel smaller, or your hand better. Low cards do neither.",
      },
    ),
    drill(
      "tens-raised-act",
      { spot: tensRaised },
      tags(3, "flop", "in", "rec", { depth: "deep" }),
      {
        id: "fold-tens",
        think: "choose",
        concepts: ["pot-odds", "check-raise"],
        kind: "act",
        prompt: "The [Ts Td] hand. $33 more into $78, and you don't know much about them.",
        options: [
          move(
            "fold",
            "fold",
            "best",
            "Against sets and two pair you win about 1 time in 7. Even with some ace-nines mixed in you're short of the price.",
          ),
          move(
            "call",
            "call",
            "fine",
            "You need 30%. It gets there if this person raises plenty of single pairs, and you haven't seen that yet.",
          ),
          move(
            "shove",
            "allin",
            "wrong",
            "$278 more, and worse hands have to be brave to call it.",
          ),
        ],
        explain:
          "An overpair looks huge on nine-high and it's still one pair. You lose $12 more than you'd like and you've learned what they do with a big hand here. If you'd seen them raise a bare nine before, it would be a call.",
      },
    ),
    drill(
      "who-has-the-sets",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "small-sets",
        think: "read",
        concepts: ["set", "nut-advantage"],
        kind: "choice",
        prompt:
          "First-seat raise, loose big-blind call, and the flop is [7d 3c 2h]. Who has more sets?",
        options: [
          best(
            "caller",
            "The caller: threes and deuces",
            "You both have sevens. Not many people open deuces in the first seat.",
          ),
          wrong(
            "raiser",
            "The raiser: they have all the pairs",
            "All the big ones, and big pairs don't make sets on a seven-high flop.",
          ),
          wrong("same", "The same", "Only for sevens."),
        ],
        explain:
          "Nine combos against three. The raiser's ahead on average with those big pairs, and behind at the very top. You've met that before.",
      },
    ),
    {
      id: "jacks-all-the-way",
      tags: tags(2, "flop", "in", "rec", { depth: "deep" }),
      questions: [],
      whatIf: {
        id: "jacks",
        title: "Jacks on a low one",
        start: {
          table: { spot: jacksThrough, at: FLOP },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["value-bet", "equity-denial"],
            kind: "act",
            prompt: "Nine-five-deuce. The rec checks. $21 in the middle.",
            options: [
              move(
                "check",
                "check",
                "wrong",
                "Twelve overcards, and king-queen just got to look at one for free.",
              ),
              move(
                "bet",
                "bet",
                "best",
                "Nines and smaller pairs call, the big cards mostly go.",
                0.66,
              ),
              move("shove", "allin", "wrong", "$290 into $21. Everyone goes."),
            ],
            explain: "Ahead now, with a clock on it.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            from: "start",
            say: "They call $14. The turn's the [3s]. They check.",
            table: { spot: jacksThrough, at: TURN },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["brick", "value-bet"],
              kind: "act",
              prompt: "$49 in the middle.",
              options: [
                move(
                  "check",
                  "check",
                  "wrong",
                  "It's a blank on a board that doesn't give you many. Use it.",
                ),
                move(
                  "bet",
                  "bet",
                  "best",
                  "Nines, tens, eights. They called because they liked their pair, and they still do.",
                  0.7,
                ),
                move("small", "bet", "fine", "A bit shy. They'd have paid double.", 0.33),
              ],
              explain: "The three helps ace-four and six-four, and nobody else.",
            },
            shift: "Nothing changed, and on a low board that's the best news there is.",
          },
          {
            id: "river",
            changes: "action",
            from: "last",
            say: "They call $35. The river's the [Ac], and they check.",
            table: { spot: jacksThrough },
            question: {
              id: "river",
              think: "choose",
              concepts: ["overcard", "showdown-value"],
              kind: "act",
              prompt: "$119 in the middle.",
              options: [
                move(
                  "check",
                  "check",
                  "best",
                  "Ace-nine and ace-five passed you, and the plain nines don't want to pay any more.",
                ),
                move(
                  "small",
                  "bet",
                  "fine",
                  "Against somebody who hates folding, $40 gets a nine to look.",
                  0.33,
                ),
                move(
                  "big",
                  "bet",
                  "wrong",
                  "“They'll think I have the ace.” They will. And they'll fold everything you beat.",
                  0.8,
                ),
              ],
              explain:
                "You got two good bets out of one pair on a board that never sat still. Turn them over.",
            },
            shift:
              "The ace took your third bet. It didn't take the pot: you win most of these showdowns.",
          },
        ],
        lesson: "Two bets while it was quiet, none when it wasn't. That's a low board played well.",
      },
    },
  ],
};
