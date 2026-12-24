import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  aceJackShort,
  eightSevenTurn,
  flushTurn,
  jackNine,
  ninesPaired,
  ninesTurn,
  queenTenDeepTurn,
  queenTenTurn,
} from "./spots";

const RAISED = "CO check, BTN bet 10, CO raise 80, BTN call";

const kingQueenTurn = jackNine("kq-turn", "Kd Qd", RAISED, { turn: { card: "3d", acts: "" } });
const kingQueenRiver = jackNine("kq-river-stop", "Kd Qd", RAISED, {
  turn: { card: "3d", acts: "CO check, BTN check" },
  river: { card: "5h", acts: "" },
});

const nutFlushTurn: Spot = {
  id: "out-of-position.a5-flush-turn",
  stack: 300,
  hero: "HJ",
  cards: "Ah 5h",
  villains: { BTN: { type: "rec", notes: "Pays with top pair until somebody frightens them." } },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Qh 8h 4c", acts: "HJ check, BTN bet 9, HJ raise 60, BTN call" },
    turn: { card: "2h", acts: "" },
  },
};

const eightsBlank: Spot = {
  id: "out-of-position.88-blank",
  blinds: [2, 5],
  stack: 1000,
  hero: "UTG",
  cards: "8c 8d",
  villains: { BTN: { type: "rec", notes: "Calls raises with one pair, then calls again." } },
  line: {
    pre: "UTG raise 20, BTN call",
    flop: { cards: "8s 6s 3h", acts: "UTG check, BTN bet 25, UTG raise 170, BTN call" },
    turn: { card: "Kd", acts: "" },
  },
};

const sixFiveStop: Spot = {
  id: "out-of-position.65-stop",
  stack: 300,
  hero: "CO",
  cards: "6s 5s",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "CO raise 12, BTN call",
    flop: { cards: "Kh 7d 4c", acts: "CO check, BTN bet 10, CO raise 60, BTN call" },
    turn: { card: "Jc", acts: "" },
  },
};

/** The gutshot from the stab lesson, after the raise got called. */
const jackTenStop: Spot = {
  id: "out-of-position.jt-stop",
  stack: 300,
  hero: "HJ",
  cards: "Jc Tc",
  villains: {
    BTN: { type: "rec", notes: "Bets big when they like it." },
  },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Qh 8h 4c", acts: "HJ check, BTN bet 9, HJ raise 60, BTN call" },
    turn: { card: "2s", acts: "" },
  },
};

const foursBothCall: Spot = {
  id: "out-of-position.44-both-call",
  stack: 300,
  hero: "HJ",
  cards: "4h 4d",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 12, CO call, BTN call",
    flop: {
      cards: "Kc Jc 4s",
      acts: "HJ check, CO bet 20, BTN call, HJ raise 130, CO call, BTN call",
    },
    turn: { card: "7h", acts: "" },
  },
};

/** Aces on a low wet board, and three different turns. */
const acesBlank: Spot = {
  id: "out-of-position.aa-low-turn-blank",
  stack: 300,
  hero: "HJ",
  cards: "As Ac",
  villains: {
    BTN: { type: "rec", notes: "Calls a flop raise with top pair, and then hates folding it." },
  },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "8h 7h 3c", acts: "HJ check, BTN bet 12, HJ raise 70, BTN call" },
    turn: { card: "2s", acts: "" },
  },
};
const acesSix = vary(acesBlank, {
  id: "out-of-position.aa-low-turn-six",
  line: { turn: { card: "6d", acts: "" } },
});
const acesHeart = vary(acesBlank, {
  id: "out-of-position.aa-low-turn-heart",
  line: { turn: { card: "Jh", acts: "" } },
});

const fivesFull: Spot = {
  id: "out-of-position.55-full-turn",
  stack: 300,
  hero: "CO",
  cards: "5s 5h",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "CO raise 12, BTN call",
    flop: { cards: "Qd 9c 5d", acts: "CO check, BTN bet 15, CO raise 75, BTN call" },
    turn: { card: "Qc", acts: "" },
  },
};

const jackTenDeep: Spot = {
  id: "out-of-position.jt-clubs-deep",
  stack: 600,
  hero: "HJ",
  cards: "Jc Tc",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Qc 9c 4d", acts: "HJ check, BTN bet 15, HJ raise 90, BTN call" },
    turn: { card: "2h", acts: "" },
  },
};

export const afterTheRaise: Lesson = {
  id: "out-of-position.after-the-raise",
  title: "They called the raise",
  asks: "Big pot, first to act, new card. What now?",
  summary: "The turn after a check-raise: when to shove, when to go small, and when to stop.",
  teaches: ["equity-denial", "semi-bluff"],
  needs: ["out-of-position.check-raise"],
  steps: [
    {
      id: "who-called",
      title: "They didn't fold. Who is that?",
      table: { spot: ninesTurn },
      blocks: [
        {
          kind: "text",
          text: "You checked [9c 9d], they bet $10, you made it $80, and they called. The turn is the [3d]. There's $187 in the middle, $208 behind, and it's on you. Naturally.\n\nForget the hands that bet $10. That was a loose, shrugging sort of {range}. The hands that paid **eight times that** are a different crowd.",
        },
        {
          kind: "question",
          question: {
            id: "called-or-folded",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt:
              "All of these bet $10 sometimes. Which called $80, mostly? The numbers are {combo|combos}. This person usually bets $20 with a jack, so jacks count for less than half.",
            buckets: [
              { id: "here", label: "Still here" },
              { id: "gone", label: "Gone" },
            ],
            items: [
              {
                id: "flush-draws",
                label: "Spade draws like [As 7s] and [7s 6s]",
                hands:
                  "AsTs, As8s, As7s, As6s, As5s, As4s, As3s, Ks8s, Ks7s, Ks6s, Ks5s, 8s7s, 7s6s, 6s5s, 5s4s",
                in: "here",
              },
              {
                id: "straight-draws",
                label: "Q-T and suited T-8",
                hands: "QT, T8s",
                in: "here",
                why: "Open-ended. They'd have called $100.",
              },
              {
                id: "jacks",
                label: "A-J, K-J, Q-J, J-T",
                hands: "AJ:0.4, KJ:0.4, QJ:0.4, JT:0.4",
                in: "here",
              },
              {
                id: "nines",
                label: "The last nine, with a good card",
                hands: "A9s, K9s, T9s",
                in: "here",
                why: "You have two of them and the board has one.",
              },
              {
                id: "small-pairs",
                label: "Eights down to fours",
                hands: "88-44",
                in: "gone",
                why: "$10 was the size of their interest.",
              },
              {
                id: "ace-high",
                label: "A-Q, A-T and A-8 to A-4 offsuit",
                hands: "AQo, ATo, A8o-A4o",
                in: "gone",
              },
            ],
            explain:
              "It's natural to put them on a jack. Count it, though: more than half of what's left is **draws**, and jacks are about a third. That comes from the $10. A jack usually bet more. Everything you do next is about this crowd, and nothing in it is ahead of your nines.",
          },
        },
      ],
    },
    {
      id: "set-on-a-blank",
      title: "How do you get the rest in?",
      table: { spot: ninesTurn },
      blocks: [
        {
          kind: "question",
          question: {
            id: "nines-blank",
            think: "choose",
            concepts: ["equity-denial", "value-bet"],
            kind: "act",
            prompt: "$187 in the middle, $208 behind. Draws, mostly, and some jacks.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "This one does like to bet when you check. When they don't, though, all those draws get the river for nothing.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "$60 into $187 is a bargain for a flush draw. When it gets there you'll pay them again on the river.",
              },
              {
                id: "two-thirds",
                act: "bet",
                size: 0.67,
                verdict: "fine",
                why: "Leaves $83 behind a $437 pot. It's nearly the same bet with an extra step.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "A bit over the pot. Jacks don't leave for that and about half the draws don't either. Money in before the deck gets a say.",
              },
            ],
            explain:
              "You win nearly nine times in ten against that crowd. A spade, a ten, an eight, a king or a queen on the river makes them stop paying, or makes them right. Today they'll call with a draw. Tomorrow they'll have missed it.",
          },
        },
        {
          kind: "text",
          text: "Notice what the shove isn't for. If every draw folded you'd have won $187 and that's nice, but you'd rather they paid $208 with one card to come: a flush draw gets there less than one time in six against you, since the cards that pair the board are yours. The size works because **enough of them call it**, and the ones who do are paying full price.",
        },
      ],
    },
    {
      id: "can-you-be-caught",
      title: "Can this hand be caught?",
      table: { spot: ninesPaired },
      blocks: [
        {
          kind: "text",
          text: "Same hand, same action, and the turn is the [2d] instead. Nines full of deuces.\n\nBefore you do anything, ask one question of the hands you just listed: **what could they still catch?**",
        },
        {
          kind: "question",
          question: {
            id: "nines-full",
            think: "choose",
            concepts: ["value-target", "elastic"],
            kind: "act",
            prompt: "$187 in the middle, $208 behind. The board has paired and you're full.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Good against someone who'll bet for you. They can have every free card in the deck.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.3,
                verdict: "best",
                why: "Nearly everybody pays $55, including the flush draws, bless them. Only [Qs Ts] has a way back, and that's two cards.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "The jacks call, and a few of the draws, so it isn't silly. The rest were going to lose to you for free.",
              },
            ],
            explain:
              "A flush loses to you now. So does a straight. A-J has the last two jacks in the deck, and [Qs Ts] has two cards for a straight flush. There's no hurry whatsoever. And people with draws get cautious when the board pairs, because even they can see somebody might be full. So ask for less, and get it from more of them.\n\nWith about one bet behind, it's close whichever way you do it. Twice as deep it isn't: shove $508 there and you've chased off everybody who was drawing dead.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Easy to catch, bet big. Hard to catch, bet small",
          text: "The turn card picks the size. If theirs can still get there, charge them everything now. If they're drawing at two cards or none, you want company, and company likes a small bill.",
        },
      ],
    },
    {
      id: "flush-gets-there",
      title: "It works for draws that arrive, too",
      table: { spot: flushTurn },
      blocks: [
        {
          kind: "text",
          text: "Here's [Ks Qs], raised to $80 on the flop, and the turn is the [3s]. You did it. There's a strong temptation to celebrate with chips.",
        },
        {
          kind: "question",
          question: {
            id: "flush-turn",
            think: "choose",
            concepts: ["value-target", "scare-card"],
            kind: "act",
            prompt: "Second-best flush there is. $187 in the middle, $208 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Some will bet a jack to see if you're bluffing. Most just check and take the free look.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "best",
                why: "Jacks, nines and a lone spade all pay $60 to find out if you've got it.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "Smaller flushes pay it, and the odd stubborn jack. The rest saw the third spade too.",
              },
            ],
            explain:
              "A lone jack is drawing dead. Somebody holding just the [As] can still catch you, or a set can fill up, and that's a short list. You're nearly safe and they've just had a fright, so keep it small enough that a frightened jack still calls.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Betting your mood",
          text: "Flush comes in, hand gets big, bet gets big. But the size isn't there to show how pleased you are. On the blank you shoved because they weren't scared and you were catchable. Here it's the other way round, twice.",
        },
      ],
    },
    {
      id: "weak-draws-stop",
      title: "When you've got nothing yet",
      table: { spot: sixFiveStop },
      blocks: [
        {
          kind: "text",
          text: "Now the hands you raised as bluffs. New flop: you had [6s 5s] on [Kh 7d 4c], they stabbed $10, you made it $60, and they called. The turn's the [Jc]. Any eight or three is still a straight.\n\nDo the same thing as before. Who calls $60 on king-seven-four? There are no flush draws to have. It's kings, sevens, and a stubborn pair of eights.",
        },
        {
          kind: "question",
          question: {
            id: "65-turn",
            think: "choose",
            concepts: ["semi-bluff", "fold-equity"],
            kind: "act",
            prompt: "$147 in the middle, $228 behind, six-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "One card to come, a pair on the other side, and they've already said yes once. Take it free if it's free.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "wrong",
                why: "“I represented a king, so I'll keep representing it.” The king has heard, and it's staying.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "About two in three of these call, and then you win one time in six.",
              },
            ],
            explain:
              "The hands that were going to fold did it on the flop. They fold less now, so your hand needs more, and it hasn't got any more. The raise was reasonable and it didn't work, and plenty of good ones don't. Giving up here only means giving up on the **turn**. If they check behind, you still have the river.",
          },
        },
      ],
    },
    {
      id: "strong-draws-go",
      title: "And when you've got a lot of nothing",
      table: { spot: queenTenTurn },
      blocks: [
        {
          kind: "text",
          text: "Back on jack-nine-deuce with [Qs Ts]. Also no pair. Look at what happens when you shove and they **call**, next to the six-five.",
        },
        {
          kind: "math",
          title: "All in, and they call",
          lines: [
            { say: "Q-T: the pot you're playing for", sum: "187 + 208 + 208", is: 603, unit: "$" },
            { say: "It wins about 46%. Your share", sum: "0.46 * 603", is: 277, unit: "$" },
            { say: "Less what you put in", sum: "277 - 208", is: 69, unit: "$" },
            {
              say: "6-5 on the last screen: the pot",
              sum: "147 + 228 + 228",
              is: 603,
              unit: "$",
            },
            { say: "It wins about 18%. Your share", sum: "0.18 * 603", is: 109, unit: "$" },
            { say: "Less what you put in", sum: "109 - 228", is: -119, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Same size pot, both hands without a pair. Q-T makes $69 when they call and $187 when they don't. The six-five loses $119 every time it's called.\n\nYou'll hear “eight outs or more, keep firing”. That's a decent rule with two cards to come. With one left, count again: eight outs is about 17%, and a plain flush draw is around 20%. The ones that go happily are the giants: a flush draw **and** an {open-ender}.",
        },
        {
          kind: "question",
          question: {
            id: "qt-turn",
            think: "choose",
            concepts: ["semi-bluff", "combo-draw"],
            kind: "act",
            prompt:
              "Fifteen cards make you a straight or a flush. $187 in the middle, $208 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Free cards are nice. But about half the draws would have folded, and every one of those has a better high card or a pair coming.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "It keeps the pot growing, but hardly anybody folds for $60. You're paying for the card without asking the question.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "The most pressure you'll ever have, with a hand that doesn't need it to work.",
              },
            ],
            explain:
              "With $208 behind there's one good bet left, so use all of it. If you'd started deeper there'd be two, and then you'd bet small here and save the scary one for the river.",
          },
        },
      ],
    },
    {
      id: "two-hundred",
      title: "The same hand with two hundred dollars",
      table: { spot: aceJackShort },
      blocks: [
        {
          kind: "text",
          text: "Most of us sit down with $200, so do it again with that. You have [Ah Jh]. They bet $10, you made it **$60**, and they called. Count what's left before you look at the turn.",
        },
        {
          kind: "compare",
          head: ["You both started with", "Flop raise", "Turn pot", "Behind"],
          rows: [
            ["$200", "$60", "$147", "$128: one bet"],
            ["$300", "$80", "$187", "$208: one big bet"],
            ["$600", "$80", "$187", "$508: two bets"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "aj-short",
            think: "choose",
            concepts: ["spr", "commitment"],
            kind: "act",
            prompt:
              "The turn's the [3d]. $147 in the middle, $128 behind, top pair and the best kicker.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You can't fold for $128 into $147. So all a check does is let the draws in free.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.45,
                verdict: "fine",
                why: "It leaves $60-odd that's going in on any river. You've just made two bets out of one.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "Less than the pot. Worse jacks, nines and draws all find a reason to call.",
              },
            ],
            explain:
              "At this depth the turn was decided when you picked $60. One pair is plenty, the draws pay to see one card, and there's no river left to be first on. That's lesson one again: with a good hand and a short stack, shorten the hand.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Your raise, a series of hands",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "draw-turns",
            title: "Bluffs after the call",
            start: {
              table: { spot: eightSevenTurn },
              question: {
                id: "start",
                think: "choose",
                concepts: ["semi-bluff"],
                kind: "act",
                prompt:
                  "You talked yourself into raising [8d 7d]: a {gutshot}, eight-high. They called. $187 in the middle, $208 behind.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "best",
                    why: "Four tens, and an eight or seven that's hardly ever good. Take it free if it's free.",
                  },
                  {
                    id: "small",
                    act: "bet",
                    size: 0.4,
                    verdict: "wrong",
                    why: "$75 folds almost nobody, and it uses up the bet that might have.",
                  },
                  {
                    id: "shove",
                    act: "allin",
                    verdict: "wrong",
                    why: "It needs folds four times in ten. The jacks stay and so do half the draws, so you get about three.",
                  },
                ],
                explain:
                  "Called, it wins about one time in seven. So nearly all of the $208 is riding on folds, from people who've already called once.",
              },
            },
            twists: [
              {
                id: "king-queen",
                changes: "cards",
                from: "start",
                say: "Same turn, same money. You have [Kd Qd].",
                table: { spot: kingQueenTurn },
                question: {
                  id: "king-queen",
                  think: "choose",
                  concepts: ["semi-bluff", "range"],
                  kind: "act",
                  prompt: "The same gutshot, with a king and a queen on it.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "King-high beats every draw that misses, for free. And there are ten cards that make you a pair or a straight.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.4,
                      verdict: "wrong",
                      why: "Everyone calls, including all the jacks, and there's no frightening river bet left.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "It works against somebody you've seen call off a stack with a bare draw. If the weak draws fold, the ones who call are jacks and big spades, and you win about a third.",
                    },
                  ],
                  explain:
                    "Go back to who's here: mostly draws. Seven-six of spades is **losing** to king-high. That sounds like a reason to bet, but look at who folds. The draws you're beating go, and the jacks you aren't beating stay. Check, and you still win when the draws miss.",
                },
                shift:
                  "Same play, different reason. Eight-seven checks because it has nothing. King-queen checks because it has a little something, and a shove folds the hands it beats.",
              },
              {
                id: "queen-ten",
                changes: "cards",
                from: "last",
                say: "And now [Qs Ts].",
                table: { spot: queenTenTurn },
                question: {
                  id: "queen-ten",
                  think: "goal",
                  concepts: ["combo-draw", "semi-bluff"],
                  kind: "choice",
                  prompt: "This one you do shove. What has it got that king-queen hasn't?",
                  options: [
                    {
                      id: "same",
                      label: "A better high card against their missed draws",
                      verdict: "wrong",
                      why: "It's worse. All the ace-high and king-high spade draws are ahead of it.",
                    },
                    {
                      id: "outs",
                      label: "Cards: it gets there a third of the time by itself",
                      verdict: "best",
                      why: "Fifteen cards for a straight or a flush, and a queen or ten that's sometimes good.",
                    },
                    {
                      id: "folds",
                      label: "More folds: they give up more often against it",
                      verdict: "wrong",
                      why: "They can't see your cards. The same hands fold to both.",
                    },
                  ],
                  explain:
                    "When they call, Q-T still wins about 45%, whoever it is. And when a better draw like [As 7s] folds, that's a hand that was ahead of you. With K-Q neither of those is true.",
                },
                shift:
                  "The folds are the same. What moved is what happens when they call, and who you're folding out.",
              },
              {
                id: "deep",
                changes: "depth",
                from: "last",
                say: "Still Q-T. You each started with $600, so there's $508 behind.",
                table: { spot: queenTenDeepTurn },
                question: {
                  id: "deep",
                  think: "choose",
                  concepts: ["spr", "semi-bluff"],
                  kind: "act",
                  prompt: "$187 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Reasonable. You just get to the river with a smaller pot to scare them out of.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.4,
                      verdict: "best",
                      why: "$75 now leaves a real bet for the river, for when you get there or when they don't.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "It folds nearly everybody. The ones who do call are the ones you didn't want, for $508.",
                    },
                  ],
                  explain:
                    "Two bets left now. The frightening one works better on the river, once their draws have missed too and a jack has to call for the lot.",
                },
                shift:
                  "The hand's exactly as good as it was. There's a second bet to use now, so you don't have to spend everything on this street.",
              },
            ],
            lesson:
              "Before you bet again, ask what you win when they call. Q-T had a good answer. K-Q's depends on somebody calling with worse draws, and it wins those by checking anyway. Eight-seven didn't have one.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Read them again. The hands that called the raise aren't the hands that made the bet.",
    "Catchable, bet big. Safe, bet small.",
    "A draw that isn't all right when it's called stops on the turn. You still have the river.",
    "Pick the flop raise so there's one good bet left. At $200 that's $60, at $300 it's $80.",
  ],
  drills: [
    {
      id: "nut-flush",
      table: { spot: nutFlushTurn },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn",
          think: "choose",
          concepts: ["value-target", "scare-card"],
          kind: "act",
          prompt:
            "You raised the nut flush draw, they called, and the [2h] lands. $147 in the middle, $228 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "If they bet queens for you, great. This one mostly pays instead of betting.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.35,
              verdict: "best",
              why: "A queen can call $50 and tell itself you're at it.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "“Until somebody frightens them.” The third heart and $228 is that.",
            },
          ],
          explain:
            "Nothing they have can beat you on this board. The one thing that can go wrong is that they leave, so don't show them the door.",
        },
      ],
    },
    {
      id: "catch-me",
      tags: { level: 1 },
      questions: [
        {
          id: "catchable",
          think: "predict",
          concepts: ["equity-denial", "value-bet"],
          kind: "sort",
          prompt:
            "You check-raised, they called, and this is the turn. Which hands can still be caught?",
          buckets: [
            { id: "big", label: "Catchable: bet big" },
            { id: "small", label: "Safe: bet small" },
          ],
          items: [
            {
              id: "set-wet",
              label: "[7c 7d] on [Th 7h 3s 2c]",
              in: "big",
              why: "Hearts, and 9-8 with straight cards both ways.",
            },
            {
              id: "full",
              label: "[7c 7d] on [Th 7h 3s 3c]",
              in: "small",
              why: "Full house. Hearts are drawing dead and don't know it.",
            },
            {
              id: "nut-flush",
              label: "[Ah 6h] on [Kh 9h 4s 2h]",
              in: "small",
              why: "Nobody's catching this unless the board pairs for a set.",
            },
            {
              id: "aces",
              label: "[As Ac] on [Qd Jd 4s 5c]",
              in: "big",
              why: "Diamonds, K-T, and any Q-J that's already ahead. Don't dawdle.",
            },
            {
              id: "quads",
              label: "[8c 8d] on [Ks 8h 8s 2d]",
              in: "small",
              why: "Four of them. There's no hurry.",
            },
            {
              id: "two-pair",
              label: "[Jc Tc] on [Js Ts 5h 2d]",
              in: "big",
              why: "Spades, K-Q, 9-8. Half the deck has plans.",
            },
          ],
          explain:
            "Picture their best few hands and count what each one can catch. Lots of cards, lots of money. None, and you can be generous.",
        },
      ],
    },
    {
      id: "eights-blank",
      table: { spot: eightsBlank },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "the-king",
          think: "read",
          concepts: ["range"],
          kind: "choice",
          prompt:
            "You raised a set on [8s 6s 3h] and got called. How many of the callers does the [Kd] help?",
          options: [
            {
              id: "few",
              label: "Hardly any. Most hands with a king folded",
              verdict: "best",
              why: "K-Q had king-high on the flop. It wasn't calling $170.",
            },
            {
              id: "lots",
              label: "Plenty. Everybody has a king",
              verdict: "wrong",
              why: "Everybody did, before the raise.",
            },
            {
              id: "sets",
              label: "Pocket kings, so be careful",
              verdict: "wrong",
              why: "They'd have re-raised you before the flop.",
            },
          ],
          explain:
            "An overcard looks scary, but you check it against who's **left**. Here it's as good as a deuce.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["equity-denial", "spr"],
          kind: "act",
          prompt: "$387 in the middle, $810 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They call, they don't bet. And there are spades out there.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "$95 is a cheap look for a spade draw, and it leaves far too much to get in on the river.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "$290 now, $520 for the river into about $970. Two bets, all of it.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Twice the pot. Spades and eights sometimes pay it. The nines and sevens don't.",
            },
          ],
          explain:
            "Catchable, so big. There's a bit more behind than one natural bet can handle, so big means three-quarters now and the rest on the river.",
        },
      ],
    },
    {
      id: "gutshot-stop",
      table: { spot: jackTenStop },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "chance",
          think: "predict",
          concepts: ["out", "gutshot"],
          kind: "number",
          prompt:
            "You raised [Jc Tc] on [Qh 8h 4c], got called, and the turn's the [2s]. Any nine makes your straight. What's the chance on this last card?",
          hint: "Four cards. 46 you haven't seen.",
          answer: 9,
          within: 2,
          unit: "%",
          explain:
            "4 out of 46 is about 9%. A jack or a ten helps too when they've only got an eight, but that's asking for a favour.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["semi-bluff", "fold-equity"],
          kind: "act",
          prompt: "$147 in the middle, $228 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They paid $60 with a queen, an eight or hearts. You've got one shot in eleven and no reason to pay for it.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.65,
              verdict: "wrong",
              why: "Nothing that called $60 is folding to a bit more than that, with nothing new on the board.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$228 to win $147 needs folds more than half the time. You had those on the flop, when it was cheap.",
            },
          ],
          explain:
            "The raise on the flop was right: half of a $9 bet gives up. This is the other half. You lose the $60, keep the $228, and now and then the river's a nine and you've got a lovely problem.",
        },
      ],
    },
    {
      id: "both-called",
      table: { spot: foursBothCall },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "two-of-them",
          think: "read",
          concepts: ["multiway", "blocker"],
          kind: "choice",
          prompt:
            "A set of fours on [Kc Jc 4s], a raise to $130, and **both** of them called. What does that usually look like?",
          options: [
            {
              id: "beat",
              label: "I'm beaten: one of them has a bigger set",
              verdict: "wrong",
              why: "Kings or jacks. They'd often have re-raised those before the flop, and there are six ways in all.",
            },
            {
              id: "king-and-draw",
              label: "A king and a draw, or two draws in each other's way",
              verdict: "best",
              why: "There aren't enough kings for everyone, so somebody's chasing.",
            },
            {
              id: "nothing",
              label: "Two people being stubborn with nothing much",
              verdict: "wrong",
              why: "One might be. $130 twice is more than stubborn.",
            },
          ],
          explain:
            "More callers means more draws, and more draws means more cards you don't want. It also means they hold some of each other's.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["equity-denial", "multiway"],
          kind: "act",
          prompt: "The [7h]. $429 in the middle, $158 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "A free card for two people, with the best hand, in a pot this size.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "$105 now and $53 for the river. You'd be selling tickets, one of them half price.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "Well under half the pot. Nobody's folding, and nobody should get to see a river for less.",
            },
          ],
          explain:
            "There's so little left that it isn't really a decision. That's what a proper raise into a bet and a call buys you: the hard street is gone. You also get to stop being first to act, permanently.",
        },
      ],
    },
    {
      id: "aces-three-turns",
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        pot: "single",
        position: "out",
        depth: "deep",
      },
      questions: [],
      whatIf: {
        id: "aces",
        title: "Aces on eight-seven-trey, three turns",
        start: {
          table: { spot: acesBlank },
          question: {
            id: "blank",
            think: "choose",
            concepts: ["equity-denial", "value-bet"],
            kind: "act",
            prompt:
              "You made it $70 on [8h 7h 3c] and they called. The [2s]. $167 in the middle, $218 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Hearts, nines, tens, fives and sixes would all like to thank you.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "$55 is a bargain for every draw out there, and it leaves $163 to argue about on an ugly river.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "Eights don't fold and the draws hate to. You win about four in five.",
              },
            ],
            explain:
              "One pair, lots of cards that can catch it, one good bet left. So make it now.",
          },
        },
        twists: [
          {
            id: "six",
            changes: "board",
            from: "start",
            say: "The turn's the [6d] instead. Eight-seven-six on the board.",
            table: { spot: acesSix },
            question: {
              id: "six",
              think: "choose",
              concepts: ["scare-card", "range"],
              kind: "act",
              prompt: "It looks horrible. Count who it helped, then decide.",
              hint: "Which hands with a nine or a five called $70?",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Reasonable if you think they call raises with a lot of ten-nine. You're giving a free card to a crowd that needs one.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.33,
                  verdict: "wrong",
                  why: "Nine-eight and ten-eight have a straight draw to go with the pair now. Don't charge them $55.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "best",
                  why: "Ten-nine got there, and that's a handful. Eights and hearts didn't, and there are ten times as many.",
                },
              ],
              explain:
                "You're still about two to one against everything that called. The straights are ten-nine and the odd five-four. Some of the eights picked up a draw to go with the pair, which makes them *more* likely to call and more important to charge.",
            },
            shift:
              "You win less often than on the deuce, and the bet's the same. The card looked like it hit everybody. It hit four or five hands.",
          },
          {
            id: "heart",
            changes: "board",
            from: "start",
            say: "And now the [Jh].",
            table: { spot: acesHeart },
            question: {
              id: "heart",
              think: "choose",
              concepts: ["scare-card", "showdown-value"],
              kind: "act",
              prompt: "Three hearts, and you haven't got one.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "The hands that would pay you just got scared, and the ones that aren't scared beat you.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "Eights might still pay $55. You then have to fold to a shove, and mean it.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "Which worse hand puts in $218 now? Say it out loud.",
                },
              ],
              explain:
                "This one did hit. Flush draws were a quarter or so of what called you, and they're all home. You're about even with their whole range and well behind the part of it that calls a big bet.",
            },
            shift:
              "Your aces are the same aces. What changed is who's left to call: eights that were paying are now hoping you'll check.",
          },
        ],
        lesson:
          "Two ugly cards. One helped a few hands and one helped a crowd. Go through the hands that called the raise before you decide which kind you're looking at.",
      },
    },
    {
      id: "river-after-stopping",
      table: { spot: kingQueenRiver },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn-check",
          at: { street: "river", acts: 0 },
          think: "read",
          concepts: ["capped"],
          kind: "choice",
          prompt:
            "You took the free card on the turn, and they checked behind. What's in a hand that calls $80 and then checks?",
          options: [
            {
              id: "nothing",
              label: "Nothing. They're waiting to be bluffed",
              verdict: "wrong",
              why: "Nothing didn't put in $80.",
            },
            {
              id: "big",
              label: "Two pair and sets, setting a trap",
              verdict: "wrong",
              why: "With $187 out there and spades on the board, most people bet those.",
            },
            {
              id: "medium",
              label: "Middling jacks, nines, and draws that wanted the free card",
              verdict: "best",
              why: "Hands with something, and no wish for a third bet.",
            },
          ],
          explain: "Two kinds: pairs that want to see your cards, and draws that have now missed.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["showdown-value", "bluff"],
          kind: "act",
          prompt: "The river's the [5h]. $187 in the middle, $208 behind. You have king-high.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "King-high beats the missed Q-T and small spades. The pairs weren't folding for a price you'd like.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.35,
              verdict: "fine",
              why: "$65 works about one time in three, which is close to what it needs. Half of those folds are draws you had beaten anyway.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "It needs to work more than half the time against someone holding a pair and a grudge.",
            },
          ],
          explain:
            "Keeping the river open doesn't mean you have to use it. About half of what would fold is hands K-Q already beats. With [8d 7d], which beats none of them, the small bet is the better idea.",
        },
      ],
    },
    {
      id: "deep-draw-size",
      table: { spot: jackTenDeep },
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["spr", "semi-bluff"],
          kind: "size",
          prompt:
            "$600 each. You raised [Jc Tc] to $90 on [Qc 9c 4d], got called, and the [2h] changed nothing. Fifteen cards make a straight or a flush. $207 in the middle, $498 behind. Pick a bet with the river in mind.",
          from: 0.2,
          to: 2,
          bands: [
            {
              upTo: 0.65,
              verdict: "best",
              why: "$90 leaves $408 for a $387 pot. That's a river bet a queen won't enjoy.",
            },
            {
              upTo: 1.1,
              verdict: "fine",
              why: "Decent pressure now. The river bet it leaves is well under the pot, and queens have been known to call those.",
            },
            {
              upTo: 2,
              verdict: "wrong",
              why: "You've spent the big bet on the street where they still have a card to come.",
            },
          ],
          explain:
            "With one bet left you'd use all of it. Here there are two, and the frightening one belongs on the river, when their draws have missed and a queen has to call for everything. If you get there instead, that's a big bet you're happy to make.",
        },
      ],
    },
    {
      id: "fives-full",
      table: { spot: fivesFull },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who-is-drawing",
          think: "read",
          concepts: ["out", "paired-board"],
          kind: "sort",
          prompt:
            "Fives full of queens. They called $75 on [Qd 9c 5d], and the turn's the [Qc]. What does each of these think of a bet now?",
          buckets: [
            { id: "stuck", label: "Pays anything" },
            { id: "small", label: "Pays a small one" },
            { id: "beats", label: "Raises, and it's ahead" },
          ],
          items: [
            { id: "queens", label: "A-Q, K-Q, Q-J, Q-T", hands: "AQ, KQ, QJ, QT", in: "stuck" },
            {
              id: "nines",
              label: "A-9, K-9, J-9, T-9 suited",
              hands: "A9s, K9s, J9s, T9s",
              in: "small",
            },
            {
              id: "diamonds",
              label: "Two diamonds",
              hands: "AdKd, AdJd, AdTd, Ad8d, Ad4d, KdJd, KdTd, JdTd, Td8d, 8d7d",
              in: "small",
              why: "Every flush loses to you. They don't know that, though they've started to wonder.",
            },
            { id: "boats", label: "9-9, Q-9 suited", hands: "99, Q9s", in: "beats" },
          ],
          explain:
            "Half of what called has three queens and isn't leaving. The other half would pay a little. Nobody much is catching you.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["value-target", "elastic"],
          kind: "act",
          prompt: "$177 in the middle, $213 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "A queen might bet it for you. The nines and diamonds won't, and they were good for something.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "best",
              why: "$60 from everybody, and $153 left into about $300. The queens pay that on the river.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "The queens call. You didn't need to hurry them, and the diamonds would've come along.",
            },
          ],
          explain:
            "The hands that would pay a shove pay it in two goes just as well. The small bet costs you nothing with them and picks up the rest. If you had [Qs Js] here it would be the other way round: a diamond beats you, so charge for it.",
        },
      ],
    },
  ],
};
