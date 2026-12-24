import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  ask,
  best,
  CALLED,
  drill,
  FLOP,
  key,
  move,
  no,
  TURN,
  tags,
  text,
  trap,
  wrong,
  yes,
} from "./kit";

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
const tensAce = vary(tens, {
  id: "boards.tt-942-ace",
  line: { turn: { card: "Ad", acts: "BB check" } },
});
const queenJackAce = vary(tensAce, { id: "boards.qj-942-ace", cards: "Qc Jc" });
const queenJackNit = vary(queenJackAce, {
  id: "boards.qj-942-ace-nit",
  villains: { BB: { type: "nit", notes: "Folded a pair to a second bet twice in the last hour." } },
});
const smallBlind = vary(tens, {
  id: "boards.tt-942-small-blind",
  hero: "SB",
  line: { pre: "SB raise 10, BB call", flop: { cards: "9h 4s 2c", acts: "" }, turn: null },
});
const tensRaised = vary(tens, {
  id: "boards.tt-942-raised",
  villains: { BB: { notes: "One flop raise all night, and it was a set." } },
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
  stack: 300,
  hero: "BB",
  cards: "5c 5h",
  villains: {
    CO: {
      type: "reg",
      tendencies: ["stabs-when-checked-to"],
      notes: "Bets every flop after raising. Every one.",
    },
  },
  line: { pre: "CO raise 10, BB call", flop: { cards: "8d 5s 3h", acts: "BB check, CO bet 7" } },
};
const nitWakes: Spot = {
  id: "boards.jj-863",
  hero: "BTN",
  cards: "Jd Jc",
  villains: { BB: { type: "nit", notes: "First chips in after a flop for an hour." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "8s 6h 3d", acts: "BB check, BTN bet 14, BB raise 45" },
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
  summary:
    "Two big cards each and nobody happy. Bet now, then find out which big card really matters.",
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
          "It's only denial if somebody folds. If this {station} calls the $12 with queen-jack, you've denied nobody. Bet anyway, for more, and call it what it is: value.",
        ),
      ],
    },
    {
      id: "who-has-sets",
      title: "Who's got the good ones",
      table: { spot: tensRaised },
      blocks: [
        text(
          "At the very top, low flops belong to whoever plays low cards. You both have the pocket pairs, but the big blind has the nine-fours and four-deuces that you threw away.\n\nAnd a big hand on a low board is in a hurry. Nearly any turn makes it harder to get paid. So this time the raise means what it says.",
        ),
        ask({
          id: "low-raise",
          think: "read",
          concepts: ["check-raise", "dynamic"],
          kind: "choice",
          prompt: "Your $12 gets raised to $45. What do you make of it?",
          options: [
            best(
              "real",
              "Mostly real: sets and the odd two pair",
              "This is the board where the big hands don't wait. Some people do it with a nervous nine, and you haven't seen this one do that.",
            ),
            wrong(
              "nines",
              "Usually a nine, protecting itself",
              "A nine calls and hopes. Some do raise, and you'd need a lot of them to make this a good call.",
            ),
            wrong(
              "ace-high",
              "Ace-king making a move",
              "It does happen. Not often, and not from most recs.",
            ),
          ],
          explain:
            "So a raise is strong, and the other side of that is just as useful: when they *only call*, the big hands are mostly gone. A call on a low board is wide and it hasn't got much on top.",
        }),
      ],
    },
    {
      id: "which-turn",
      title: "Now which card do you hate?",
      table: { spot: tens, at: CALLED },
      blocks: [
        text(
          "They called your $12. The dealer's about to turn one over, and sixteen of the 47 are bigger than your tens. You know the drill by now: don't look at the deck, look at what called.",
        ),
        ask({
          id: "worst-overcard",
          think: "predict",
          concepts: ["overcard", "runout"],
          kind: "choice",
          prompt: "Which turn puts the most of their hands ahead of your tens?",
          hint: "Go back to the sort. Which big cards called $12, and which ones folded?",
          options: [
            wrong(
              "jack",
              "A jack",
              "Jack-nine made two pair and ace-jack made a pair. Queen-jack mostly folded the flop. About 1 hand in 7.",
            ),
            wrong(
              "king",
              "A king",
              "It looks the part. But king-queen and king-jack folded to $12. King-nine is left, and ace-king if they didn't re-raise it. About 1 in 7.",
            ),
            best(
              "ace",
              "An ace",
              "Ace-high was the big card that called. An ace puts nearly 4 in 10 of their hands ahead of you.",
            ),
            wrong(
              "same",
              "They're all about as bad",
              "The jack, queen and king are. One of the four isn't like the others.",
            ),
          ],
          explain:
            "On a nine-high board a loose player folds most hands with no pair, and makes an exception for ace-high. So after the call, about 4 hands in 10 have an ace in them and about 1 in 7 has a king. If they'd have re-raised ace-king before the flop, it's more like 1 in 15.\n\nFour overcard ranks, and three of them are mostly noise.",
        }),
      ],
    },
    {
      id: "the-turn-decides",
      title: "The king that isn't",
      table: { spot: tens },
      blocks: [
        text(
          "Here's the [Kd], and they check. Most people with tens check too. It's bigger than their pair, it feels like the end of something.\n\nYou win this hand about 8 times in 10. That's barely less than before it came.",
        ),
        ask({
          id: "who-pays-now",
          think: "predict",
          concepts: ["overcard", "value-target"],
          kind: "pick",
          prompt: "You bet $25 into $45. Which of these worse hands does a loose rec call with?",
          options: [
            yes("nine", "[Jh 9c]", "It's been good so far, and it's $25."),
            yes("ace-nine", "[Ah 9d]"),
            no("queen-ten", "[Qh Tc]", "Folded the flop. It isn't here."),
            no("king-nine", "[Kh 9s]", "Oh, it calls. It isn't worse any more."),
            yes("ace-four", "[Ac 4c]", "A pair, an ace, and curiosity."),
          ],
          explain:
            "About six in ten call, and you're beating four in five of those. So bet again, a touch smaller than on a blank, and let the king scare somebody else.\n\nIt would be different against a tight player, who folds a nine the moment a king shows up. Then there's nobody left to pay and you check.",
        }),
      ],
    },
    {
      id: "what-if",
      title: "The one that is",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "low-run",
            title: "Nine-four-deuce, and then",
            start: {
              table: { spot: tens },
              question: {
                id: "start",
                think: "choose",
                concepts: ["overcard", "value-bet"],
                kind: "act",
                prompt: "Tens. They called $12 and checked the king. $45 in the middle.",
                options: [
                  move(
                    "check",
                    "check",
                    "fine",
                    "You'll win most of the time anyway, and miss a bet from every nine.",
                  ),
                  move("half", "bet", "best", "Nines, small pairs and stubborn aces.", 0.55),
                  move("huge", "bet", "wrong", "That does fold the nines. You wanted those.", 2),
                ],
                explain: "Still ahead, and still with customers.",
              },
            },
            twists: [
              {
                id: "ace",
                changes: "board",
                from: "start",
                say: "Rewind. It's the [Ad] instead.",
                table: { spot: tensAce },
                question: {
                  id: "ace",
                  think: "choose",
                  concepts: ["overcard", "showdown-value"],
                  kind: "act",
                  prompt: "Same check from them.",
                  options: [
                    move(
                      "check",
                      "check",
                      "best",
                      "You're down to a bit better than a coin flip, and what calls is mostly the wrong half.",
                    ),
                    move(
                      "small",
                      "bet",
                      "fine",
                      "$15 gets a nine to look. It gets every ace to look too, so you about break even on it.",
                      0.33,
                    ),
                    move("half", "bet", "wrong", "You'd be building it for ace-five.", 0.67),
                  ],
                  explain:
                    "One rank higher than the king and it changed about three times as many hands. Take the {free-card}, hope for a cheap showdown, and fold to anything big.",
                },
                shift:
                  "To your tens, a king and an ace are the same card: both are bigger. To the hands that called, they aren't close.",
              },
              {
                id: "queen-jack",
                changes: "cards",
                from: "last",
                say: "Still the ace. Now you're the one with nothing: [Qc Jc].",
                table: { spot: queenJackAce },
                question: {
                  id: "queen-jack",
                  think: "choose",
                  concepts: ["scare-card", "bluff"],
                  kind: "act",
                  prompt: "You raised before the flop. They'd believe an ace. They check.",
                  options: [
                    move(
                      "check",
                      "check",
                      "best",
                      "They'd believe you have an ace. A lot of them have one as well.",
                    ),
                    move(
                      "small",
                      "bet",
                      "wrong",
                      "$15 needs 25% folds. A nine might go. The aces won't, and there are more of those.",
                      0.33,
                    ),
                    move(
                      "big",
                      "bet",
                      "wrong",
                      "$30 needs 40%, and about 4 in 10 of their hands just made a pair of aces. You'd do better on the king.",
                      0.67,
                    ),
                  ],
                  explain:
                    "“It's the card I'm supposed to have” is about you. It's also the card *they* called with. On the king the small pairs and most of the ace-highs can let go, and $30 is somewhere near paying for itself.",
                },
                shift:
                  "The ace was bad for your tens because so many of them have it. It's a bad bluff for exactly the same reason.",
              },
              {
                id: "nit",
                changes: "player",
                from: "last",
                say: "Same queen-jack, same ace. This big blind has folded a pair to a second bet twice in the last hour.",
                table: { spot: queenJackNit },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["scare-card", "bluff", "nit"],
                  kind: "act",
                  prompt: "They called your $12 on nine-high and check the ace.",
                  options: [
                    move(
                      "check",
                      "check",
                      "wrong",
                      "This is the card, and this is the person. You've got queen-high and they've got tens or sevens.",
                    ),
                    move(
                      "bet",
                      "bet",
                      "best",
                      "They called with pocket pairs, not with ace-six. Now they're looking at a second bet and an ace.",
                      0.6,
                    ),
                    move(
                      "huge",
                      "bet",
                      "wrong",
                      "It folds the same sevens for three times the risk.",
                      2,
                    ),
                  ],
                  explain:
                    "A tight player folds ace-high on the flop, so their aces are gone and the pairs are left. $25 needs to work a bit more than 1 time in 3, and nearly everything they've got left is a pair that hates this card.",
                },
                shift:
                  "The card did nothing new. A different person called the flop, with different hands, so the same ace scares instead of helping.",
              },
            ],
            lesson:
              "Nobody can tell you if an ace is a scary card. Ask who called and what with. Loose callers bring aces to a low board. Tight ones bring pairs.",
          },
        },
        key(
          "Low board, in a line",
          "Bet the {overpair}, believe a raise, and when a big card comes ask whether it's one they called *with*.",
        ),
      ],
    },
  ],
  takeaways: [
    "Low board: lots of overcards, so good hands bet now and big hands raise now.",
    "A bet that folds two live cards has done something, as long as they really fold.",
    "Loose players call low flops with ace-high. The ace is their card. The king mostly isn't.",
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
        prompt:
          "You have [8s 8c] on [6d 4h 2s]. If nobody bet again, how much of the pot would each of these win by the river?",
        buckets: [
          { id: "lots", label: "A fifth or more" },
          { id: "little", label: "A tenth, if that" },
        ],
        items: [
          { id: "kq", label: "[Kc Qd]", in: "lots", why: "Six outs, twice. About 1 time in 4." },
          { id: "jt", label: "[Jh Tc]", in: "lots" },
          { id: "a9", label: "[Ad 9d]", in: "lots" },
          { id: "77", label: "[7c 7d]", in: "little", why: "Two outs, twice." },
          {
            id: "a6",
            label: "[Ac 6c]",
            in: "lots",
            why: "Five outs, twice. It looks beaten and it still wins about 1 time in 5.",
          },
        ],
        explain:
          "That's what a fold takes away from them. Whether you *want* the fold is a second question. King-queen owns a quarter of the pot and won't pay you, so you're glad to see it go. Ace-six owns nearly as much, but it calls while it's behind, so you'd sooner have its $12. A small bet manages both on a flop like this, which is why it's so useful.",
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
        prompt: "Jacks on eight-six-three. A nit check-raises you to $45. What are you looking at?",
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
            "That would mean a nit called $10 with nine-seven and then got frisky.",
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
        prompt: "$31 more to win $80.",
        options: [
          move(
            "fold",
            "fold",
            "best",
            "An hour of silence, then this. You beat bluffs, and they haven't brought any.",
          ),
          move("call", "call", "wrong", "You need 28%. Against sets you've got two jacks to hit."),
          move("shove", "allin", "wrong", "Name the worse hand that calls."),
        ],
        explain:
          "Against a maniac you'd stay in without a second thought. It's the same board and the same jacks.",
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
        prompt: "Set of fives. $28 in the middle with their $7.",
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
          move("shove", "allin", "wrong", "$290 to win $28."),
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
          "You raised, bet [8c 5d 2s] with [Kh Jh], and a loose rec called. Which turns are worth a second bet?",
        buckets: [
          { id: "bet", label: "Bet again" },
          { id: "stop", label: "Stop" },
        ],
        items: [
          {
            id: "ace",
            label: "[As]",
            in: "stop",
            why: "The card they've got you on, and the card they peeled with.",
          },
          { id: "king", label: "[Kd]", in: "bet", why: "For value, now." },
          {
            id: "jack",
            label: "[Jd]",
            in: "bet",
            why: "Also for value. An eight still pays.",
          },
          { id: "eight", label: "[8h]", in: "stop", why: "Their eights just became trips." },
          {
            id: "three",
            label: "[3d]",
            in: "stop",
            why: "An eight looks as good as it did a minute ago.",
          },
          {
            id: "queen",
            label: "[Qc]",
            in: ["bet", "stop"],
            why: "Bigger than their eight, and few of them have one. A bet about breaks even. It's better the easier they fold.",
          },
        ],
        explain:
          "A second bluff needs a card that shrinks their pair *and* that they haven't got. Low cards don't shrink anything. The ace does, but 4 in 10 of them are holding it. Against a tight caller, who doesn't peel with ace-high, you'd move the ace across.",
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
        prompt: "The [Ts Td] hand. $33 more to win $78.",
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
            "You need 30%. It gets there easily if this person raises a bare nine. All you've seen is a set.",
          ),
          move(
            "shove",
            "allin",
            "wrong",
            "$278 more, and worse hands have to be brave to call it.",
          ),
        ],
        explain:
          "An overpair looks huge on nine-high and it's still one pair. How many nines are in that raise decides the whole thing: with none you win 1 time in 7, and if nines are four hands in ten you've got plenty. One showdown isn't much to go on, but it's what you have. Next time you see this person raise a flop, watch the cards.",
      },
    ),
    drill(
      "tens-first-to-act",
      { spot: smallBlind },
      tags(1, "flop", "out", "rec", { depth: "deep" }),
      {
        id: "small-blind",
        think: "choose",
        concepts: ["out-of-position", "equity-denial"],
        kind: "act",
        prompt:
          "Tens on the same nine-four-deuce, but you raised from the small blind. You act first, $20 in the middle.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "Good if this person bets whenever they're checked to, and then you raise. If they don't, queen-jack just got a free one.",
          ),
          move("bet", "bet", "best", "Nines and small pairs call, queen-jack goes away.", 0.6),
          move(
            "big",
            "bet",
            "wrong",
            "Most of the nines still call. The ace-highs and small pairs you were beating don't.",
            2,
          ),
        ],
        explain:
          "The board says bet now, whichever chair you're in. What the chair takes away is the easy life later: you'll be guessing first on the turn. Against somebody who stabs at everything, check and let them.",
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
            next: true,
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
            next: true,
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
