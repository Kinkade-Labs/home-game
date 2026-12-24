import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { ask, best, CALLED, drill, fine, key, move, no, tags, text, trap, wrong, yes } from "./kit";

/** Queens on jack-nine-deuce with two clubs: one flop, four turns. */
export const queens: Spot = {
  id: "boards.qq-j92",
  stack: 300,
  hero: "BTN",
  cards: "Qs Qh",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Calls most flops. Twice tonight let a pair go when the turn looked bad and the bet was big.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jc 9c 2s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "3h", acts: "BB check" },
  },
};
const turn = (card: string) => ({ turn: { card, acts: "BB check" } });
const queensClub = vary(queens, { id: "boards.qq-j92-club", line: turn("5c") });
const queensNine = vary(queens, { id: "boards.qq-j92-nine", line: turn("9d") });
const queensKing = vary(queens, { id: "boards.qq-j92-king", line: turn("Kd") });
const queensRaised = vary(queens, {
  id: "boards.qq-j92-raised",
  villains: { BB: { notes: "The one flop you've seen them raise tonight, they had a set." } },
  line: {
    flop: { cards: "Jc 9c 2s", acts: "BB check, BTN bet 12, BB raise 45, BTN call" },
    turn: { card: "5c", acts: "BB check" },
  },
});

const CLUB_DRAWS =
  "AcKc, AcTc, Ac8c, Ac7c, Ac6c, Ac5c, Ac4c, Ac3c, KcTc, Kc8c, Kc7c, QcTc, Tc8c, Tc7c, 8c7c, 7c6c, 6c5c";

const kingJack: Spot = {
  id: "boards.kj-j84",
  stack: 300,
  hero: "CO",
  cards: "Kd Jd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jh 8h 4s", acts: "BB check, CO bet 14, BB call" },
    turn: { card: "8c", acts: "BB check" },
  },
};
const tensTwice: Spot = {
  id: "boards.tt-852",
  stack: 300,
  hero: "HJ",
  cards: "Ts Tc",
  villains: { BB: { type: "station" } },
  line: {
    pre: "HJ raise 10, BB call",
    flop: { cards: "8d 5s 2c", acts: "BB check, HJ bet 12, BB call" },
    turn: { card: "Ah", acts: "BB check" },
  },
};
const checkRaised: Spot = {
  id: "boards.ak-k74-raised",
  stack: 300,
  hero: "BTN",
  cards: "Ad Kc",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 7h 4s", acts: "BB check, BTN bet 12, BB raise 40, BTN call" },
    turn: { card: "7c", acts: "BB bet 65" },
  },
};
const setHand: Spot = {
  id: "boards.fives-to-the-river",
  stack: 300,
  hero: "BTN",
  cards: "5h 5d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 8s 5c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "Td", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "2s", acts: "BB bet 40" },
  },
};
const aceTurn: Spot = {
  id: "boards.kq-j85-ace",
  stack: 300,
  hero: "BTN",
  cards: "Kc Qc",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 8c 5h", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "As", acts: "BB check" },
  },
};

export const turnCards: Lesson = {
  id: "boards.turn-cards",
  title: "Good for who?",
  asks: "That's the turn. Who's happy?",
  summary: "Four kinds of turn card, each judged by what called the flop.",
  teaches: ["brick", "scare-card", "overcard"],
  steps: [
    {
      id: "four-turns",
      title: "Four cards in the dealer's hand",
      table: { spot: queens, at: CALLED },
      blocks: [
        text(
          "Queens on jack-nine-deuce with two clubs. You bet $12, a loose {rec} calls, and there's $45 in the middle.\n\nThe next card is one of these four. Go with your gut.",
        ),
        ask({
          id: "which-turn-hurts",
          think: "predict",
          concepts: ["overcard", "scare-card", "brick"],
          kind: "choice",
          prompt: "Which turn puts the most of their hands ahead of your queens?",
          options: [
            wrong(
              "three",
              "[3h]",
              "Hardly anyone called $12 with a three. It passes nobody on the list you're about to sort.",
            ),
            fine(
              "club",
              "[5c]",
              "The obvious one, and it's bad: 18 {combo|combos} go past you, nearly all flushes.",
            ),
            fine("nine", "[9d]", "Every nine that called has trips now: 32 combos."),
            best(
              "king",
              "[Kd]",
              "King-jack and king-nine made two pair, queen-ten made a straight, and king-ten just paired up: 38 combos.",
            ),
          ],
          explain:
            "Against somebody who calls the flop with any pair and any draw, the king beats you most often. And it's the one where nobody at the table says “ooh”.\n\nThat's the whole subject. How a card looks and what it does to *the hands that called* are two different things.",
        }),
      ],
    },
    {
      id: "who-called",
      title: "First, who's here",
      table: { spot: queens, at: CALLED },
      blocks: [
        text(
          "You can't judge a turn card on its own. You judge it against the hands that called your $12. This is a wet, moving board, so most people have already raised jacks, nines, deuces and jack-nine. Here's what's left, more or less.",
        ),
        ask({
          id: "sort-callers",
          think: "read",
          concepts: ["range", "combo"],
          kind: "sort",
          prompt: "What was each group calling for?",
          buckets: [
            { id: "pair", label: "It has a pair it likes" },
            { id: "draw", label: "It's waiting for a card" },
            { id: "look", label: "Just having a look" },
          ],
          items: [
            { id: "jacks", label: "A-J, K-J, Q-J, J-T", hands: "AJ, KJ, QJ, JT", in: "pair" },
            { id: "nines", label: "A-9, K-9, T-9, 9-8", hands: "A9, K9, T9, 98", in: "pair" },
            { id: "clubs", label: "Two clubs, like [Ac 7c]", hands: CLUB_DRAWS, in: "draw" },
            {
              id: "straights",
              label: "Q-T, T-8 and K-T offsuit",
              hands: "QTo, T8o, KTo",
              in: "draw",
            },
            { id: "small", label: "8-8 down to 5-5", hands: "88-55", in: ["look", "pair"] },
          ],
          explain:
            "161 combos. A bit more than half have a jack or a nine, most of the rest are drawing, and not one of them beats queens. Keep this list in your head. Every card from here gets one question: which of these did it help, and which did it leave behind?",
        }),
      ],
    },
    {
      id: "four-kinds",
      title: "The four kinds",
      blocks: [
        {
          kind: "compare",
          head: ["Turn", "It's a", "Beats you now", "What it does"],
          rows: [
            ["[3h]", "Blank", "None of them", "Nothing. Same hands, one card fewer"],
            ["[5c]", "Draw gets there", "1 in 9", "The flushes are home. Everyone else shrinks"],
            ["[9d]", "Board pairs", "1 in 5", "Nines fall in love. Draws get nervous"],
            ["[Kd]", "Overcard", "1 in 4", "Some two pairs, a straight, and quiet jacks"],
          ],
          note: "Shares of the list you just sorted, with the new card taken out of it. Someone who only calls with good pairs and good draws has fewer kings and fewer nines.",
        },
        text(
          "A **{brick|blank}** is a card that changes nothing. Most of the deck is blanks on a still board, and surprisingly little of it is on this one.\n\nA **{scare-card}** is one that makes a pair feel smaller. Whether it *should* depends on the list. Notice you're still ahead of three hands in four, or better, on all of these. What changes is who's willing to put money in.",
        ),
      ],
    },
    {
      id: "the-blank",
      title: "Nothing happened. Good",
      table: { spot: queens },
      blocks: [
        text("The [3h], and they check. You put $35 into $45."),
        ask({
          id: "who-pays-the-blank",
          think: "predict",
          concepts: ["brick", "value-target"],
          kind: "pick",
          prompt: "Which of these call it?",
          options: [
            yes("aj", "[As Jd]"),
            yes("club-draw", "[Ac 7c]"),
            yes("qt", "[Qd Tc]", "Open-ended. Kings and eights."),
            yes("k9", "[Kh 9h]", "Most of the time. It's been good so far and nothing's changed."),
            no("66", "[6s 6d]", "It had a look for $12. It isn't having another for $35."),
          ],
          explain:
            "Nearly everything that liked the flop still likes it: 42 combos of jacks, 48 of nines, 47 draws. Their big hands raised already, and the draws missed. On a wet board a blank is *your* card, so bet as if you'd been waiting for it.",
        }),
        trap(
          "The nervous check",
          "“Nothing changed, so I'll slow down and see.” A blank *is* the thing you were hoping to see. If you'd bet the flop again, bet the blank.",
        ),
      ],
    },
    {
      id: "the-club",
      title: "The club: did they call, or raise?",
      table: { spot: queensClub },
      blocks: [
        text(
          "The [5c] completes the flush, and draws call. So a caller has the top of their {range} back: 15 flushes in here, about one hand in ten.\n\nNow change one thing. Say they'd {check-raise|check-raised} the flop, you'd called, and then the club came.",
        ),
        ask({
          id: "raised-then-club",
          think: "read",
          concepts: ["check-raise", "scare-card", "flush-draw"],
          kind: "choice",
          prompt:
            "A normal rec check-raised jack-nine-deuce. Now the third club lands and they check. How many flushes do they have?",
          options: [
            wrong(
              "more",
              "More than the caller: raising means strength",
              "Strength, yes. Sets and jack-nine. Those hands don't have two clubs in them.",
            ),
            best(
              "few",
              "Hardly any: the draws were in the calling pile",
              "Most recs raise the hands they've made and call with the ones they're hoping for.",
            ),
            wrong(
              "same",
              "The same number, it's the same card",
              "The card's the same. The people holding hands under it aren't.",
            ),
          ],
          explain:
            "Run it for the hands a rec raises there: three sets of jacks, three of nines, three of deuces and nine jack-nines. Zero flushes. So the same card is *theirs* after a call and *nobody's* after a raise.\n\nIt flips for a player who raises their draws. {reg|Regs} and {maniac|maniacs} do. If you've seen it, give them the flush after a raise. And after a *call* from that same person, take most of the flushes back out: the hands they'd have now went in the raising pile.",
        }),
      ],
    },
    {
      id: "the-nine",
      title: "The nine: draws get nervous",
      table: { spot: queensNine },
      blocks: [
        text(
          "The [9d] pairs the board and does three things at once.\n\nNines went from second pair to the best hand they've held all night. They're not folding for the rest of the evening.\n\nJacks didn't move, and they've got one more thing to worry about.\n\nAnd draws, oddly, get *worse* without missing. A flush might now lose to a full house. People don't work that out, they just feel it, so a club draw that would have called $35 without looking starts to think.",
        ),
        ask({
          id: "draws-on-paired",
          think: "predict",
          concepts: ["paired-board", "elastic"],
          kind: "choice",
          prompt:
            "You bet $35 into $45 on the [3h] turn, and separately on this [9d] turn. Which hand's answer changes?",
          options: [
            best(
              "clubs",
              "[Ac 7c]: calls the first, may well fold the second",
              "It's the same nine outs, and it's no longer sure they're good.",
            ),
            wrong(
              "nine",
              "[Kh 9h]: calls the first, folds the second",
              "It goes the other way. It was unsure on the three and it's thrilled now.",
            ),
            wrong(
              "jack",
              "[As Jd]: folds the first, calls the second",
              "Top pair calls both, a bit less happily the second time.",
            ),
          ],
          explain:
            "So a big bet here folds hands you wanted to keep and gets called by the nines. If you bet this card, bet it small.",
        }),
      ],
    },
    {
      id: "the-king",
      title: "The king: the quiet one",
      table: { spot: queensKing },
      blocks: [
        text(
          "No flush, no pair on the board. You'd be forgiven for thinking it's a blank with a crown on.\n\nCount what it did. King-jack, king-nine and queen-ten went past you. That's the part you can lose a big pot to. The bigger cost is everyone it *didn't* help. Ace-jack was top pair. It's second pair now, and so is jack-ten. The nines are third pair. They were good for two more bets, and now they're good for one small one.",
        ),
        ask({
          id: "lifted-stranded",
          think: "read",
          concepts: ["overcard", "range"],
          kind: "sort",
          prompt: "The [Kd]. Lifted, or left behind?",
          buckets: [
            { id: "lifted", label: "Lifted" },
            { id: "stranded", label: "Left behind" },
          ],
          items: [
            { id: "kj", label: "K-J", hands: "KJ", in: "lifted" },
            {
              id: "qt",
              label: "Q-T",
              hands: "QT",
              in: "lifted",
              why: "Nine to king. It's a straight.",
            },
            { id: "aj", label: "A-J and J-T", hands: "AJ, JT", in: "stranded" },
            { id: "nines", label: "A-9, T-9 and 9-8", hands: "A9, T9, 98", in: "stranded" },
            { id: "k9", label: "K-9 and K-T", hands: "K9, KT", in: "lifted" },
            { id: "small", label: "8-8 down to 5-5", hands: "88-55", in: "stranded" },
          ],
          explain:
            "Every card does both jobs at once. It lifts part of the range and strands the rest. The lifted hands won't fold and the stranded ones won't pay, so your comfortable three-street hand just became a one-more-bet hand. You're still ahead of about three in four of them.",
        }),
      ],
    },
    {
      id: "lift-and-strand",
      title: "Two halves of the same card",
      blocks: [
        {
          kind: "spectrum",
          title: "What the flop callers look like after each turn",
          rows: [
            {
              label: "[5c]: loud",
              parts: [
                { label: "Beats you", share: 12, tone: "value", does: "Isn't folding, may raise" },
                { label: "Jacks", share: 27, tone: "medium", does: "Calls small" },
                { label: "Nines", share: 31, tone: "medium", does: "Calls small, once" },
                {
                  label: "Straight draws",
                  share: 19,
                  tone: "draw",
                  does: "Mostly drawing at second best",
                },
                { label: "Small pairs", share: 11, tone: "air", does: "Folds" },
              ],
            },
            {
              label: "[Kd]: quiet",
              parts: [
                { label: "Beats you", share: 25, tone: "value", does: "Isn't folding, may raise" },
                { label: "Jacks", share: 20, tone: "medium", does: "Calls small, grumbling" },
                { label: "Nines", share: 24, tone: "medium", does: "Folds to most bets" },
                { label: "Draws", share: 15, tone: "draw", does: "Still calls" },
                { label: "Small pairs", share: 16, tone: "air", does: "Folds" },
              ],
            },
          ],
          note: "Counted from the same list. You could argue about who's on it; the shape is the point.",
        },
        text(
          "How big each half is was partly up to you, one street ago. You bet $12, so nines, small pairs and {gutshot|gutshots} came along. Bet $30 and you'd be looking at good jacks and the better draws. Then the club is much worse for you (more of what's left has clubs) and the king strands fewer people, since the nines went home on the flop.\n\nBig flop bets keep the hands that don't scare. Small ones keep everybody, including the people the next card will frighten off.",
        ),
        key(
          "One question for every turn",
          "“Of the hands that called, who did that help, and who did it leave behind?” It works on all 47 cards and it takes about as long as a sip of your drink.",
        ),
      ],
    },
    {
      id: "what-if",
      title: "Now play the four of them",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "queens-run",
            title: "Queens, four turns",
            start: {
              table: { spot: queens },
              question: {
                id: "blank",
                think: "choose",
                concepts: ["brick", "value-bet"],
                kind: "act",
                prompt: "[3h]. Checked to you, $45 in the middle.",
                options: [
                  move("check", "check", "wrong", "Everyone who called is still calling."),
                  move("small", "bet", "fine", "Fine, and cheap.", 0.33),
                  move("big", "bet", "best", "Jacks, nines and draws pay it.", 0.75),
                ],
                explain: "Nothing moved. Charge them.",
              },
            },
            twists: [
              {
                id: "club",
                changes: "board",
                from: "start",
                say: "It's the [5c] instead.",
                table: { spot: queensClub },
                question: {
                  id: "club",
                  think: "choose",
                  concepts: ["scare-card"],
                  kind: "act",
                  prompt: "They check.",
                  options: [
                    move(
                      "check",
                      "check",
                      "fine",
                      "Safe, and it gets you to the river cheaply. You miss a little from the jacks.",
                    ),
                    move(
                      "small",
                      "bet",
                      "best",
                      "Jacks with a club, and jacks without, still call this. Most flushes raise it, and then you fold and thank them.",
                      0.33,
                    ),
                    move(
                      "big",
                      "bet",
                      "wrong",
                      "It folds the jacks and gets called by [Ac 7c]. You've sorted their range the wrong way round.",
                      0.75,
                    ),
                  ],
                  explain:
                    "Still ahead of eight hands in nine. You're not getting three big bets from them any more, so take a small one.",
                },
                shift:
                  "Your queens are still winning most of the time. The people who'd pay a big bet are now mostly the people beating you.",
              },
              {
                id: "nine",
                changes: "board",
                from: "start",
                say: "Rewind. The turn is the [9d].",
                table: { spot: queensNine },
                question: {
                  id: "nine",
                  think: "choose",
                  concepts: ["paired-board", "elastic"],
                  kind: "act",
                  prompt: "They check.",
                  options: [
                    move(
                      "check",
                      "check",
                      "fine",
                      "Fine, though the draws get their card for nothing and you'll have a harder river.",
                    ),
                    move(
                      "small",
                      "bet",
                      "best",
                      "Keeps the jacks and the nervous draws paying. If a nine raises, you've spent $15.",
                      0.33,
                    ),
                    move("big", "bet", "wrong", "The nervous draws fold. Nines don't.", 0.75),
                  ],
                  explain:
                    "Same small bet as on the club. This time it's to keep the *draws* in, since they've turned shy.",
                },
                shift:
                  "The size came out the same as last time, for a different reason. On the club you were worried about flushes. Here you're trying not to lose the hands hoping for one.",
              },
              {
                id: "king",
                changes: "board",
                from: "start",
                say: "Once more. The [Kd].",
                table: { spot: queensKing },
                question: {
                  id: "king",
                  think: "choose",
                  concepts: ["overcard", "showdown-value"],
                  kind: "act",
                  prompt: "They check.",
                  options: [
                    move(
                      "check",
                      "check",
                      "fine",
                      "Close. You save a little against the kings, and the clubs get to look for free. You'd bet a quiet river instead.",
                    ),
                    move(
                      "small",
                      "bet",
                      "best",
                      "Clubs, straight draws and jacks all pay this. On the river the draws won't, so this is the street to ask.",
                      0.33,
                    ),
                    move(
                      "big",
                      "bet",
                      "wrong",
                      "You've watched this person let pairs go here. That leaves the clubs paying you and the kings beating you.",
                      0.75,
                    ),
                  ],
                  explain:
                    "A hand that was good for three bets has one left in it. Take it now, while the draws still have a card to come, and plan on turning your queens over cheaply.\n\nAgainst somebody who never folds a pair you'd make it bigger. That's a different person from the one in the note.",
                },
                shift:
                  "The same $15 as the other two, and this time it's the last one. Nobody at the table made a sound and you lost a street.",
              },
            ],
            lesson:
              "You had queens every time and you were usually ahead every time. One big bet and three small ones, and the small ones had three different reasons: flushes that won't fold, draws that might, and jacks that have had enough.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Judge a turn by the hands that called. Who did it help, who did it leave behind?",
    "A flush card is theirs after a call. After a check-raise, most people don't have it.",
    "When the board pairs, draws start caring about the price.",
    "The expensive card is often the quiet one: an overcard that stops them paying.",
  ],
  drills: [
    drill(
      "name-the-kind",
      undefined,
      { level: 1, street: "turn" },
      {
        id: "sort-kinds",
        think: "read",
        concepts: ["brick", "overcard", "scare-card", "paired-board"],
        kind: "sort",
        prompt:
          "The flop was [Td 7d 3s] and one player called. What kind of turn is each of these?",
        buckets: [
          { id: "blank", label: "Blank" },
          { id: "completes", label: "Finishes a draw" },
          { id: "pairs", label: "Pairs the board" },
          { id: "over", label: "Just an overcard" },
        ],
        items: [
          { id: "2c", label: "[2c]", in: "blank" },
          { id: "4d", label: "[4d]", in: "completes" },
          { id: "9c", label: "[9c]", in: "completes", why: "Jack-eight and eight-six." },
          { id: "7h", label: "[7h]", in: "pairs" },
          { id: "kh", label: "[Kh]", in: "over" },
          { id: "ac", label: "[Ac]", in: "over" },
        ],
        explain:
          "The one people miss is the nine. It isn't a diamond and it isn't high, and it finished two of the hands that called.",
      },
    ),
    drill(
      "eight-pairs",
      { spot: kingJack },
      tags(1, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "who-likes-the-eight",
        think: "read",
        concepts: ["paired-board"],
        kind: "pick",
        prompt: "Who's happier than they were ten seconds ago?",
        options: [
          yes("a8", "[Ad 8d]"),
          yes("98", "[9s 8s]"),
          no("a5h", "[Ah 5h]", "Same draw, and its flush could now lose to a full house."),
          no("qj", "[Qc Js]", "Still top pair, now with eights to worry about."),
          no("66", "[6s 6c]", "Went from bad to slightly worse."),
        ],
        explain:
          "Only the eights moved up. Middle card pairing is one of the most common turns there is, and second pair is one of the most common calls.",
      },
      {
        id: "size-it",
        think: "choose",
        concepts: ["paired-board", "elastic"],
        kind: "act",
        prompt: "They check. $49 in the middle and you've got top pair, king kicker.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "All right. Draws get a free one, and your hand's easy to play on the river.",
          ),
          move(
            "small",
            "bet",
            "best",
            "Jacks, tens and heart draws all still call $16. An eight will let you know.",
            0.33,
          ),
          move(
            "big",
            "bet",
            "fine",
            "Jacks still pay it, so do the eights, and you'll lose some hearts that would have paid you $16.",
            0.8,
          ),
        ],
        explain:
          "Draws listen to the price on a paired board. Bet an amount they'll say yes to. If you knew this person called hearts for any price, you'd go bigger and not think about it.",
      },
    ),
    drill(
      "ace-over-tens",
      { spot: tensTwice },
      tags(2, "turn", "in", "station", { depth: "deep" }),
      {
        id: "what-the-ace-did",
        think: "read",
        concepts: ["overcard", "station"],
        kind: "choice",
        prompt: "Tens on a low board, a station called, and the turn's an ace. What happened?",
        options: [
          best(
            "both",
            "Some aces passed me, and the small pairs still call",
            "Stations peel with ace-high, so some have it. Their pairs don't scare.",
          ),
          wrong(
            "nothing",
            "Nothing: they'd need an ace",
            "They call flops with ace-high more than anybody at the table. Some of them have one.",
          ),
          wrong(
            "over",
            "It's over: they had an ace, and I have to give up",
            "They still have every eight and five they came with, and those still think they're good.",
          ),
        ],
        explain:
          "Against most people the ace would also quiet the eights. That half is about nerves, and this person hasn't got any.",
      },
      {
        id: "bet-tens",
        think: "choose",
        concepts: ["station", "thin-value"],
        kind: "act",
        prompt: "They check. $45 in the middle.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "Never terrible. Against anyone who can fold an eight it'd be the best play.",
          ),
          move(
            "small",
            "bet",
            "best",
            "Eights, fives and sixes pay it. If they raise, it's an ace or better and you're done.",
            0.4,
          ),
          move(
            "big",
            "bet",
            "wrong",
            "You'd get the eights too, but the aces are in for the ride and you're building it for them.",
            1,
          ),
        ],
        explain:
          "The card was bad for you twice over with a normal player and only once with this one. So you keep a small bet.",
      },
    ),
    drill(
      "nit-raise-pair",
      { spot: checkRaised },
      tags(2, "turn", "in", "nit", { depth: "deep" }),
      {
        id: "nit-range",
        think: "read",
        concepts: ["check-raise", "nit", "paired-board"],
        kind: "choice",
        prompt:
          "A nit check-raised king-seven-four, you called, and the seven pairs. Then they bet $65. What did the seven do to what they raised with?",
        options: [
          best(
            "filled",
            "Turned their sets into full houses or better",
            "Fours and sevens were ahead of you already. Now fours are full, and only two kings or a third seven on board would save you.",
          ),
          wrong(
            "killed",
            "Made it less likely they have a set of sevens, so I'm in better shape",
            "Sevens went from three combos to one, true. All three of the fours are still here, and they're full.",
          ),
          wrong(
            "draws",
            "Hurt their flush draws, so they're bluffing",
            "A nit check-raising a flush draw, then firing $65 into a paired board? You've met a different nit.",
          ),
        ],
        explain:
          "They raised made hands, and a pairing card is the one thing that makes sets bulletproof.",
      },
      {
        id: "nit-fold",
        think: "choose",
        concepts: ["nit", "pot-odds"],
        kind: "act",
        prompt: "Pot's $166 with their bet. $65 to you.",
        options: [
          move(
            "fold",
            "fold",
            "best",
            "Ace-king beat the hands that call your flop bet. A nit didn't call it.",
          ),
          move(
            "call",
            "call",
            "wrong",
            "You need 28%. King-queen usually isn't in here, so what are you beating?",
          ),
          move(
            "shove",
            "allin",
            "wrong",
            "Every hand they fold is one you were beating, if there are any.",
          ),
        ],
        explain:
          "Good hand, wrong story. It would take someone who check-raises draws or worse kings to turn this into a call.",
      },
    ),
    drill(
      "raise-then-club",
      { spot: queensRaised },
      tags(3, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "whose-club",
        think: "read",
        concepts: ["check-raise", "scare-card"],
        kind: "choice",
        prompt:
          "This time they check-raised the flop to $45 and you called. The [5c] lands and they check. What's their most likely hand?",
        options: [
          wrong(
            "flush",
            "A flush, checking to trap",
            "That needs them to have raised a draw on the flop. Most recs call with those.",
          ),
          best(
            "two-pair",
            "Jack-nine or a set that hates the club",
            "They raised a big hand, and the card they were afraid of came.",
          ),
          wrong(
            "air",
            "Nothing: they've given up",
            "Recs don't often check-raise flops with nothing. There's a hand under there.",
          ),
        ],
        explain:
          "Read the check. A set that was happy to raise has gone quiet because it sees three clubs. The club scared *them*.",
      },
      {
        id: "what-now",
        think: "choose",
        concepts: ["showdown-value", "scare-card"],
        kind: "act",
        prompt: "$111 in the middle. You have queens, no club.",
        options: [
          move(
            "check",
            "check",
            "best",
            "You're behind what raised, and you're being offered a free look at the river.",
          ),
          move(
            "small",
            "bet",
            "wrong",
            "Too small to fold two pair, and what calls it mostly beats you.",
            0.33,
          ),
          move(
            "big",
            "bet",
            "fine",
            "It's a bluff with a pair, and against someone who really does fold two pair on a flush card it can work. You'd want to have seen that.",
            1,
          ),
        ],
        explain:
          "Knowing they don't have the flush doesn't mean your queens are good. They raised two pair and sets, and you're still losing to those. Take the free card.",
      },
    ),
    drill(
      "who-has-the-flush",
      undefined,
      { level: 2, street: "turn" },
      {
        id: "raise-or-call",
        kind: "sort",
        think: "read",
        concepts: ["range"],
        prompt:
          "[Qd 9d 4s], you bet, and the turn is the [6d]. Which of these people have a good share of flushes now?",
        buckets: [
          { id: "lots", label: "Plenty of flushes" },
          { id: "few", label: "Not many" },
        ],
        items: [
          { id: "rec-call", label: "A rec who only calls with draws. He called", in: "lots" },
          {
            id: "rec-raise",
            label: "The same rec. He check-raised and you called",
            in: "few",
            why: "Sets and two pair raised. His diamonds were in the other pile.",
          },
          {
            id: "maniac-raise",
            label: "A maniac who raises every draw. He check-raised and you called",
            in: "lots",
          },
          {
            id: "maniac-call",
            label: "The same maniac. This time he only called",
            in: "few",
            why: "He'd have raised the diamonds. A call from him is pairs.",
          },
        ],
        explain:
          "It's one card and four different answers. You can't read a flush card without knowing two things: what they did on the flop, and which of their hands do that.",
      },
    ),
    drill(
      "nobodys-ace",
      { spot: aceTurn },
      tags(2, "turn", "in", "nit", { depth: "deep" }),
      {
        id: "ace-for-who",
        think: "predict",
        concepts: ["scare-card", "nit"],
        kind: "choice",
        prompt:
          "A nit called your small bet on jack-eight-five. The ace comes. What does it do to them?",
        options: [
          best(
            "scares",
            "It shrinks them: most of what they have is a pair under it",
            "Tens, nines, king-jack, queen-jack. They'd believe an ace.",
          ),
          wrong(
            "helps",
            "It helps them: they call with big aces",
            "Ace-jack, a little. Ace-king re-raised you before the flop, and ace-queen without a pair mostly folded to the bet.",
          ),
          wrong(
            "nothing",
            "Nothing, they've already decided",
            "That's a station. A nit is deciding right now.",
          ),
        ],
        explain: "A scare card needs somebody who scares. This is the one at the table who does.",
      },
      {
        id: "bet-the-ace",
        think: "choose",
        concepts: ["bluff", "scare-card"],
        kind: "act",
        prompt: "They check. $41 in the middle. You have king-queen and a gutshot.",
        options: [
          move("check", "check", "fine", "Nothing wrong with a free look at a ten."),
          move(
            "bet",
            "bet",
            "best",
            "Tens and nines fold, jacks think hard, and a ten still makes you the best hand.",
            0.66,
          ),
          move(
            "shove",
            "allin",
            "wrong",
            "$280 to win $41, and the only calls are from ace-jack and sets.",
          ),
        ],
        explain:
          "It works because of who's sitting there. Against the rec from the queens hand, a pair of jacks calls you and you've bought a gutshot at full price.",
      },
    ),
    drill(
      "costs-a-street",
      undefined,
      { level: 2, street: "turn" },
      {
        id: "quietest-expensive",
        think: "predict",
        concepts: ["overcard"],
        kind: "choice",
        prompt:
          "You have ace-ten on [Tc 6d 3h] and a normal rec called your bet with a pair. Which turn costs you the most *money you were going to win*?",
        options: [
          best(
            "queen",
            "[Qs]",
            "Tens with worse kickers and sixes were good for another bet. Now they're looking at a queen and calling less.",
          ),
          wrong(
            "three",
            "[3c]",
            "It pairs a card hardly anybody called with. Tens and sixes carry on as before.",
          ),
          wrong("deuce", "[2s]", "Nothing happened."),
          fine(
            "six",
            "[6s]",
            "This one beats you when they have a six, so it's a real cost. But ten-nine and ten-eight still pay.",
          ),
        ],
        explain:
          "Nobody writes sad stories about the queen. You're still ahead of nearly everything. You just stop getting paid, and that's money too.",
      },
    ),
    {
      id: "fives-all-the-way",
      tags: tags(2, "flop", "in", "rec", { depth: "deep" }),
      questions: [],
      whatIf: {
        id: "fives",
        title: "Bottom set, one card at a time",
        start: {
          table: { spot: setHand, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["dynamic", "value-bet"],
            kind: "act",
            prompt: "Pocket fives, a set, on a flop that isn't going to sit still. They check.",
            options: [
              move("check", "check", "wrong", "Spades, nines, sevens, sixes, jacks. All free."),
              move("bet", "bet", "best", "Tens, eights, spades and straight draws all call.", 0.66),
              move("tiny", "bet", "fine", "Called by everyone, for not very much.", 0.25),
            ],
            explain: "Moving board, big hand, lots of customers.",
          },
        },
        twists: [
          {
            id: "ten-pairs",
            changes: "action",
            next: true,
            from: "start",
            say: "They call $14. The turn is the [Td] and they check.",
            table: { spot: setHand, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["paired-board", "elastic"],
              kind: "act",
              prompt: "The board paired and you've got a full house. $49 in the middle.",
              options: [
                move("check", "check", "fine", "Safe enough now. You lose a bet from every ten."),
                move(
                  "half",
                  "bet",
                  "best",
                  "Spade draws have turned shy, and this is a number they'll still call. So will the eights. Tens would have paid more.",
                  0.5,
                ),
                move(
                  "big",
                  "bet",
                  "best",
                  "Just as good. Any ten pays it, and there are 40 combos of those. You lose the shy draws and most of the eights.",
                  1,
                ),
              ],
              explain:
                "The clock stopped. An ordinary flush can't hurt you any more, so you *want* the spades to keep coming.\n\nThe two sizes come out close. Against 40 tens, 15 spade draws and a pile of eights, $25 gets paid by nearly all of it and $50 by the tens and not much else. If they raise small bets with a ten, go small. If they'd only call, go big: the tens are your best customers, and $50 now makes a river they can lose the rest on. Say you bet $25.",
            },
            shift:
              "On the flop you were charging the draws because they could win. Now you're feeding them because they nearly can't.",
          },
          {
            id: "spade-river",
            changes: "action",
            next: true,
            from: "last",
            say: "They call $25. The river's the [2s] and they bet $40 into $99.",
            table: { spot: setHand },
            question: {
              id: "river",
              think: "choose",
              concepts: ["runout", "value-bet"],
              kind: "act",
              prompt: "The spade you were rooting for.",
              options: [
                move(
                  "fold",
                  "fold",
                  "wrong",
                  "You have a full house. Ten-eight, ten-five, ten-deuce, tens and eights beat it, and that's the whole list.",
                ),
                move(
                  "call",
                  "call",
                  "fine",
                  "You win $139 nearly every time. You also leave the flush with $200 it was ready to part with.",
                ),
                move(
                  "raise",
                  "raise",
                  "best",
                  "Flushes and tens both call a raise. They bet because they love it.",
                  0.75,
                ),
              ],
              explain:
                "They led on the card that finished their draw, so take them at their word: it's a flush. You beat flushes.",
            },
            shift:
              "Same river card that would have cost a plain set the pot. The ten on the turn is what changed whose card it was.",
          },
        ],
        lesson: "Ask who the card helped, then ask if it helped them *enough*.",
      },
    },
    drill(
      "say-it-for-a-turn",
      { spot: queensKing },
      tags(2, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "say-lift-strand",
        think: "read",
        concepts: ["overcard", "range"],
        kind: "say",
        prompt:
          "Without looking back: who did this king help, who did it leave behind, and what does that do to your next bet?",
        model:
          "It helped king-jack, king-nine, king-ten and queen-ten. It left ace-jack, jack-ten and all the nines behind. I'm still ahead most of the time, but the ones behind me won't pay much, so it's one small bet now, while the draws can still call, and then I turn them over.",
        points: [
          "You named a hand that made two pair and the one that made a straight",
          "You named the pairs that got smaller",
          "You said you're still usually ahead",
          "Your next bet got smaller, or went away, because of the pairs and not because of fear",
        ],
        explain:
          "If your answer started with your own queens, try once more and start with theirs.",
      },
    ),
  ],
};
