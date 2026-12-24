import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  aceQueenDryAce,
  floppedNuts,
  floppedNutsStation,
  jackTenDryAce,
  middlePairSmall,
  tag,
} from "./spots";

const nutsTurn = vary(floppedNuts, {
  id: "bet-sizing.jt-nuts-turn",
  line: {
    flop: { cards: "Qs 9s 8c", acts: "CO check, BTN bet 25, CO call" },
    turn: { card: "2d", acts: "CO check, BTN bet 80, CO call" },
    river: { card: "4h", acts: "CO check" },
  },
});

const nutsQuiet = vary(floppedNuts, {
  id: "bet-sizing.jt-flopped-nuts-quiet",
  villains: {
    CO: {
      type: "rec",
      tendencies: ["raises-only-the-nuts"],
      notes: "Just called a $20 bet with a set, on a board as wet as this one.",
    },
  },
});

const middlePairRaised = vary(middlePairSmall, {
  id: "bet-sizing.a9-raised",
  line: { flop: { cards: "Qs 9s 8c", acts: "CO check, BTN bet 25, CO raise 85" } },
});
const nutsRaised = vary(middlePairRaised, {
  id: "bet-sizing.jt-raised",
  cards: "Jd Td",
});

const kingsProtect: Spot = {
  id: "bet-sizing.kk-protect",
  hero: "CO",
  cards: "Kc Kd",
  stack: 300,
  villains: { BTN: { type: "rec", notes: "Has not folded a flush draw in living memory." } },
  line: {
    pre: "CO raise 12, BTN call",
    flop: { cards: "Ts 8s 4d", acts: "CO bet 15, BTN call" },
    turn: { card: "2c", acts: "" },
  },
};

const quadsRiver: Spot = {
  id: "bet-sizing.77-quads-river",
  hero: "BTN",
  cards: "7c 7h",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["overfolds-to-big-bets"],
      notes: "Curious for a small price. Sensible for a big one.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "7s 7d Kh", acts: "BB check, BTN check" },
    turn: { card: "3s", acts: "BB check, BTN bet 7, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

const aceQueenDry: Spot = {
  id: "bet-sizing.aq-dry-ace",
  hero: "HJ",
  cards: "Ah Qd",
  villains: { BB: { type: "rec", notes: "Will call down with any ace. Folds nines to an ace." } },
  line: {
    pre: "HJ raise 12, BB call",
    flop: { cards: "As 8c 3d", acts: "BB check" },
  },
};

const queenJackDry: Spot = {
  id: "bet-sizing.qj-dry-ace-turn",
  hero: "CO",
  cards: "Qh Jh",
  villains: { BB: { type: "rec", notes: "Sees a lot of flops. Gives up on most of them." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ac 8d 3s", acts: "BB check, CO bet 7, BB call" },
    turn: { card: "5d", acts: "BB check" },
  },
};

const jacksFlop: Spot = {
  id: "bet-sizing.jj-low-flop-3bet",
  hero: "BTN",
  cards: "Jc Jh",
  villains: {
    HJ: { type: "rec" },
  },
  line: {
    pre: "HJ raise 10, BTN raise 35, HJ call",
    flop: { cards: "Td 8d 5s", acts: "HJ check" },
  },
};

export const smallBets: Lesson = {
  id: "bet-sizing.small",
  title: "What a small bet buys",
  asks: "Why would I bet so little?",
  summary: "Three things, and you should be able to say which one you're after.",
  teaches: ["value-target", "capped"],
  steps: [
    {
      id: "small-with-the-nuts",
      title: "Twenty-five dollars, with the nuts",
      table: { spot: floppedNuts },
      blocks: [
        {
          kind: "text",
          text: "You flopped it. [Jd Td] on [Qs 9s 8c], and nothing beats you. There's $73 out there and $265 behind, and a voice in your head is saying “big”.",
        },
        {
          kind: "question",
          question: {
            id: "first-try",
            kind: "act",
            think: "choose",
            concepts: ["elastic", "value-bet"],
            prompt: "What do you do with it?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "This is the wettest board you'll see all night. The next card can cost you customers, or the pot.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.34,
                verdict: "best",
                why: "Sevens can call it and a set can't resist raising it.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "Just as good. Queens and draws pay it now. You lose the bottom of their range, and the raises.",
              },
              {
                id: "huge",
                act: "bet",
                size: 2,
                verdict: "wrong",
                why: "Now it's sets, straights and the odd stubborn queen. Everyone else has gone to get a drink.",
              },
            ],
            explain:
              "These two are about level. $75 collects more tonight from the queens and draws. $25 collects something from hands that would fold to $75, and it gets a set to put in $85 of its own idea.\n\nThat last part rests on a guess about people: they raise a small bet with a big hand and only call a large one. Most recs do that on a board like this. If this one turned out not to, you'd want the $75. Most people never even look at the $25, though, so let's see what it does.",
          },
        },
      ],
    },
    {
      id: "two-things",
      title: "Two things it buys",
      table: { spot: floppedNuts },
      blocks: [
        {
          kind: "text",
          text: "**One: it keeps the bottom in.** Hands that fold to anything serious will pay a little.\n\n**Two: it invites a raise.** People put in a raise with a strong hand when the bet looks small, and just call when it looks big. Partly fear of the next card, partly the feeling that they'd better get started.\n\nSee who's who.",
        },
        {
          kind: "question",
          question: {
            id: "small-or-pot",
            kind: "sort",
            think: "predict",
            concepts: ["elastic", "value-target"],
            prompt: "You might bet $25, you might bet $75. What does each group do?",
            buckets: [
              { id: "raises", label: "Raises $25, calls $75" },
              { id: "both", label: "Calls either" },
              { id: "small", label: "Calls $25 only" },
            ],
            items: [
              { id: "sets", label: "9-9 and 8-8", hands: "99, 88", in: "raises" },
              {
                id: "straight",
                label: "The other J-T suited",
                hands: "JTs",
                in: "raises",
                why: "Same hand as you, same urge to get it in. You'll usually split.",
              },
              { id: "queens", label: "A-Q, K-Q, Q-J suited", hands: "AQ, KQ, QJs", in: "both" },
              {
                id: "spades",
                label: "Two big spades",
                hands: "AsKs, AsJs, AsTs, KsJs, KsTs",
                in: "both",
              },
              { id: "small-pairs", label: "7-7, 6-6, 5-5", hands: "77-55", in: "small" },
              {
                id: "gutshots",
                label: "A-J and A-T offsuit",
                hands: "AJo, ATo",
                in: "small",
                why: "A {gutshot} and an ace. Good for $25 worth of dreaming.",
              },
            ],
            explain:
              "Add it up. 36 hands only come along for the small one, and at $25 each that's $900. The 31 queens and spades would put in another $50 each for the big one: $1,550. So today the big bet is ahead.\n\nTwo things pull it back. You'll be charging those queens on the next two streets either way, so most of that $50 is late, not lost. And six sets turn into a raise, with all their chips behind it. Call it even.",
          },
        },
      ],
    },
    {
      id: "who-just-called",
      title: "And then they just call",
      table: { spot: nutsTurn, at: { street: "turn", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "Something else comes with it for free. You bet $25, they called, and the turn is the [2d].\n\nYou gave them every reason to raise a big hand. They didn't. So they probably haven't got one, and that stays true until a card gives it to them. Their range is {capped}, and it cost you $25 to find out.",
        },
        {
          kind: "question",
          question: {
            id: "what-remains",
            kind: "pick",
            think: "read",
            concepts: ["capped", "range"],
            prompt:
              "Say this one's like most recs, and raises two pair and sets straight away on a board like that. Which are still in there?",
            options: [
              { id: "kq", label: "[Kh Qh]", right: true },
              { id: "ak-spades", label: "[As Ks]", right: true },
              {
                id: "eights",
                label: "[8h 8d]",
                right: false,
                why: "It would have raised $25 on a board like that.",
              },
              { id: "sevens", label: "[7c 7d]", right: true },
              {
                id: "nines",
                label: "[9h 9d]",
                right: false,
                why: "Same. You'd have heard from it.",
              },
            ],
            explain:
              "Queens, draws, small pairs. No monsters, and quite a few hands that don't fold. So now you can bet big with your straight without wondering what's waiting. $80 or so on this turn is good.\n\nThe small bet did the sorting. The big one does the collecting.",
          },
        },
      ],
    },
    {
      id: "how-small",
      title: "How small is small?",
      table: { spot: floppedNuts },
      blocks: [
        {
          kind: "text",
          text: "Not as small as you can go. You want the **biggest** number that still does both jobs: a set still raises it, sevens still call it. In this pot that's about $25. If this person would raise $40 with a set and call it with sevens, bet $40.\n\nBoth jobs need people who react, so check that they will.",
        },
        {
          kind: "question",
          question: {
            id: "who-hurries",
            kind: "sort",
            think: "predict",
            concepts: ["wet", "slowplay", "elastic"],
            prompt: "They flopped a set and you bet small. Do they raise it now, or sit on it?",
            buckets: [
              { id: "raise", label: "Usually raises" },
              { id: "sit", label: "Usually sits" },
            ],
            items: [
              {
                id: "wet-first",
                label: "[Th 9h 4c], a rec who has to act first",
                in: "raise",
                why: "Half the deck scares them, and they don't want you checking behind.",
              },
              {
                id: "dry",
                label: "[Kc 7d 2s], a rec",
                in: "sit",
                why: "What's going to go wrong?",
              },
              {
                id: "wet-last",
                label: "[Th 9h 4c], a reg who acts after you",
                in: "sit",
                why: "Closer than the others. With position they can afford to wait and let you bet again.",
              },
              { id: "connected", label: "[8s 7s 6d], a rec with 7-7", in: "raise" },
              {
                id: "station",
                label: "[Th 9h 4c], a station",
                in: "sit",
                why: "They call. It's the whole personality.",
              },
            ],
            explain:
              "Fear makes people raise: cards that can beat them, and not getting the last word. Take away the scary cards, or give them position, and they relax and trap. Then a small bet has lost its better half.",
          },
        },
      ],
    },
    {
      id: "cheap-steal",
      title: "The third thing: a cheap steal",
      table: { spot: jackTenDryAce },
      blocks: [
        {
          kind: "text",
          text: "Now a flop where nobody's in a hurry. [Ad 7s 2h], and you've got [Js Ts]: no pair, no draw. $21 in the middle. They check.\n\nYou don't want a raise and you don't want a call. So is there anything left for a small bet to buy?",
        },
        {
          kind: "question",
          question: {
            id: "seven-dollars",
            kind: "number",
            think: "predict",
            concepts: ["break-even", "fold-equity"],
            prompt:
              "Say you bet $7 into the $21. How often do they have to fold for it to break even?",
            hint: "What you risk, over what you risk plus what's there.",
            answer: 25,
            within: 2,
            unit: "%",
            explain:
              "7 ÷ 28. One time in four.\n\nNow look at what this person calls raises with: anything pretty. More than half of those hands have no pair on this flop, and hardly any have a draw: 5-4 and its cousins have a gutshot, and that's about it. King-ten, queen-nine, nine-eight have nothing. If only half of the nothing lets go for $7, you've already got your quarter.",
          },
        },
        {
          kind: "question",
          question: {
            id: "steal-size",
            kind: "act",
            think: "choose",
            concepts: ["fold-equity", "dry", "c-bet"],
            prompt: "So what do you do with jack-ten?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Costs nothing. Wins about as often as jack-high usually does.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "best",
                why: "It has to work a quarter of the time, and more than half of what they hold has nothing.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "Folds a few more small pairs. King-ten was leaving for $7, and an ace isn't leaving for $20.",
              },
            ],
            explain:
              "The hands with nothing are inelastic: they fold to any bet at all, so pay as little as you can for it. The aces are inelastic too, the other way.\n\nIt needs a person who gives up when they miss. Somebody who calls once with any two overcards, or likes to {check-raise} a small bet, takes the profit out of it.\n\nThen stop. If they call, they've got an ace or a pair, and the folding part of their range went home on the flop. A second bet is asking the people who stayed.",
          },
        },
      ],
    },
    {
      id: "good-ace",
      title: "Same flop, and now you've got the ace",
      table: { spot: aceQueenDryAce },
      blocks: [
        {
          kind: "text",
          text: "[Ah Qc] on the same flop. Try the first two reasons on it. Will a strong hand raise $7? With what in a hurry? A set or two pair is happy to call and wait. Will weak hands come along? King-ten has just left, and it wasn't going to pay you anyway.\n\nSo the only customers are the aces. 64 hands' worth of them are worse than yours.",
        },
        {
          kind: "question",
          question: {
            id: "ace-size",
            kind: "act",
            think: "choose",
            concepts: ["dry", "inelastic", "value-target"],
            prompt: "$21 in the middle. They don't fold an ace.",
            options: [
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Called by every ace. They'd have paid three times as much.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.95,
                verdict: "best",
                why: "A-3 pays $20 as readily as it pays $7.",
              },
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "It's a quiet board and you're in no danger. You do need three streets out of A-6, and this was one of them.",
              },
            ],
            explain:
              "The same person, the same flop, and two sizes: big with the ace, small with nothing. Each one's aimed at a group that isn't listening to the price.\n\nYou'll have noticed that it's readable. Big means an ace, small means air. A balanced player, or a {balance|solver}, bets the third with nearly everything here so that it means nothing. Do that against somebody who's keeping track. Against a rec who's looking at their own cards, take the extra $13.",
          },
        },
        {
          kind: "compare",
          head: ["You bet small", "[Js 9s 2c]", "[Ad 7s 2h]"],
          rows: [
            ["Their big hands", "Raise: too many bad cards", "Call. What's the rush?"],
            ["Their draws", "Call", "Hardly any: 5-4, 5-3, 4-3"],
            ["Their nothing", "Has a gutshot, calls", "Folds, for any price"],
            ["Good for", "Your good hands", "Your nothing hands, once"],
          ],
        },
      ],
    },
    {
      id: "not-protection",
      title: "One thing it doesn't buy",
      table: { spot: kingsProtect },
      blocks: [
        {
          kind: "text",
          text: "Kings, and a board full of spades and straights. $57 in the middle. The feeling is “I'd better put something out there”, and the something is usually $15.",
        },
        {
          kind: "math",
          title: "A flush draw looking at $15 into $57",
          lines: [
            { say: "It pays $15 to play for", sum: "57 + 15 + 15", is: 87, unit: "$" },
            { say: "So it needs", sum: "15 / 87", is: 17, unit: "%" },
            { say: "It gets there on the river", sum: "9 / 44", is: 20, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "the-comfort-bet",
            kind: "act",
            think: "choose",
            concepts: ["equity-denial", "pot-odds", "inelastic"],
            prompt: "They never fold a flush draw. Your kings, your move.",
            options: [
              {
                id: "comfort",
                act: "bet",
                size: 0.26,
                verdict: "wrong",
                why: "You've sold the draw a ticket for less than it's worth.",
              },
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Free is cheaper still.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.9,
                verdict: "best",
                why: "They call $50 too. That's a 32% price for a 20% chance, and tens are paying as well.",
              },
            ],
            explain:
              "A small bet pushes nobody off anything. If you want the draw gone, name the price that does it, and for this person there isn't one. So stop protecting and start charging. “I'm betting so they pay too much” is a real reason. “I'm betting so I feel better” isn't.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The feel-better bet",
          text: "$15 into $57 has a purpose, it's just not a poker one. If you can't say who calls it or who raises it, it was for your nerves.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "jt",
            title: "Small, on Q-9-8",
            start: {
              table: { spot: floppedNuts },
              question: {
                id: "start",
                kind: "choice",
                think: "goal",
                concepts: ["value-target", "elastic"],
                prompt: "Say you bet $25 with the straight. Which result are you happiest with?",
                options: [
                  {
                    id: "raise",
                    label: "Pocket nines makes it $85",
                    verdict: "best",
                    why: "$240 behind, and somebody else has offered to start.",
                  },
                  {
                    id: "sevens",
                    label: "Pocket sevens calls",
                    verdict: "fine",
                    why: "Found money. It's a nice $25, and it's still $25.",
                  },
                  {
                    id: "fold",
                    label: "Ace-king folds and you take it down",
                    verdict: "wrong",
                    why: "You flopped the nuts and won $73. There's more in this one.",
                  },
                ],
                explain:
                  "The small bet is there for the first two. The raise is the big one: it's how a $25 bet ends up as a $600 pot.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Now the cutoff is a station. Calls any pair, any draw, and hasn't raised a flop all night.",
                table: { spot: floppedNutsStation },
                question: {
                  id: "station",
                  kind: "act",
                  think: "choose",
                  concepts: ["station", "inelastic"],
                  prompt: "They check. $73.",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      size: 0.34,
                      verdict: "wrong",
                      why: "The sevens you were being kind to would've paid $75.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "Any pair, any draw, for the full amount. Then again on the turn.",
                    },
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They're not going to bet for you.",
                    },
                  ],
                  explain:
                    "Neither reason for small survives. Their weak hands don't need a low price to stay, and their strong ones don't raise whatever you bet. So the small size buys nothing and you'd be paying for it.",
                },
                shift:
                  "Both things the small bet was buying have gone out of stock, and it didn't take a card to do it. It took a different person.",
              },
              {
                id: "quiet",
                changes: "player",
                from: "start",
                say: "A rec again, but this one you've watched. Somebody bet small into them on a board like this earlier, and they just called with a set.",
                table: { spot: nutsQuiet },
                question: {
                  id: "quiet",
                  kind: "act",
                  think: "choose",
                  concepts: ["slowplay", "value-target"],
                  prompt: "Same straight.",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      size: 0.34,
                      verdict: "fine",
                      why: "Still gets the sevens. The other half of the reason has gone, though.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 0.95,
                      verdict: "best",
                      why: "If a set only ever calls, let it call $70.",
                    },
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Two spades and a lot of straights. This is no board for patience.",
                    },
                  ],
                  explain:
                    "You bet small to be raised. This one doesn't raise, so charge the set and the queens now. Against a person like this your turn bets need care when you *don't* have the nuts, because a call from them can be anything.",
                },
                shift:
                  "One of the two reasons left and the other stayed, and the one that left was the valuable one.",
              },
              {
                id: "a9",
                changes: "cards",
                from: "start",
                say: "Back to the first rec. You have [Ad 9h]: middle pair, top kicker.",
                table: { spot: middlePairSmall },
                question: {
                  id: "a9",
                  kind: "act",
                  think: "choose",
                  concepts: ["showdown-value", "elastic"],
                  prompt: "They check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Reasonable. You give a {free-card} to a lot of things that would have paid $25.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.34,
                      verdict: "best",
                      why: "Sevens, gutshots and draws pay it. If a raise comes you're done, for $25.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "Everything you beat folds, everything that beats you doesn't.",
                    },
                  ],
                  explain:
                    "Here you're not hoping for a raise. You'd like it to be rare and honest, and against someone who raises only the big ones it's both. When they just call you're up against queens, draws and small pairs, and you can check the turn and think about a cheap showdown.",
                },
                shift:
                  "Another $25. With the nuts the raise was the prize. With middle pair it's the alarm, and a cheap one.",
              },
            ],
            lesson:
              "With the first rec it was $25 or $75, take your pick. Change the hand and small was still fine. Change the person and it wasn't. It depends on what *they* do with it.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "With a good hand, a small bet buys a call from the bottom of their range or a raise from the top. If they won't do either, bet more.",
    "When they don't raise it, they're short of big hands. Use that on the turn.",
    "On a quiet ace-high flop with nothing, a third of the pot is a cheap steal. Once.",
    "It doesn't protect anything. Nobody folds a flush draw for $15.",
  ],
  drills: [
    {
      id: "which-one",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "sort-purchases",
          kind: "sort",
          think: "goal",
          concepts: ["elastic", "value-target"],
          prompt: "Each of these is a small bet. What's it buying?",
          buckets: [
            { id: "bottom", label: "Weak hands stay in" },
            { id: "top", label: "Strong hands raise" },
            { id: "steal", label: "Their nothing folds" },
            { id: "neither", label: "Not much at all" },
          ],
          items: [
            {
              id: "aces-four-bet",
              label: "Aces on [As 9c 2d] in a four-bet pot, $20 into $183",
              in: "bottom",
              why: "Kings and queens can only stand a little.",
            },
            {
              id: "straight",
              label: "A straight on [Ts 9s 7c 9d], a rec who loves trips",
              in: "top",
            },
            {
              id: "air-dry",
              label: "King-queen on [Ad 8c 2s], $7 into $21, a rec",
              in: "steal",
              why: "It only has to work a quarter of the time.",
            },
            {
              id: "station-set",
              label: "A set, against a station who calls any bet and raises none",
              in: "neither",
              why: "You're giving them a discount they never asked for.",
            },
            {
              id: "quads",
              label: "Quads on [Kh 7s 7d 3s 2h], after two checks",
              in: "bottom",
              why: "There's hardly anything out there to raise. You need ace-high to be curious.",
            },
          ],
          explain:
            "Say which one before the chips go in. If the honest answer is “not much”, pick another size or check.",
        },
      ],
    },
    {
      id: "raised-by-hand",
      tags: tag(2, "flop", "in", "3bet", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "raised",
        title: "They raised your $25",
        start: {
          table: { spot: middlePairRaised },
          question: {
            id: "a9",
            kind: "act",
            think: "choose",
            concepts: ["capped", "pot-odds"],
            prompt: "You bet $25 with [Ad 9h]. They make it $85.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "That's the message you paid $25 to receive.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "$60 more with middle pair, and the rest of your stack to come, from a hand that has you beat.",
              },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "Worse hands fold, better hands thank you.",
              },
            ],
            explain:
              "A rec's raise on this board is two pair, a set or a straight, and against those your pair of nines is nearly dead. It would be a call against someone who raises draws here, a maniac or a few of the regs.",
          },
        },
        twists: [
          {
            id: "jt",
            changes: "cards",
            from: "start",
            say: "Same bet, same raise. You have [Jd Td].",
            table: { spot: nutsRaised },
            question: {
              id: "jt",
              kind: "act",
              think: "choose",
              concepts: ["value-bet", "wet"],
              prompt: "$60 to call, $240 behind.",
              options: [
                { id: "fold", act: "fold", verdict: "wrong", why: "You have the nuts. Breathe." },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "They'll probably keep betting. But a pairing board or a spade can freeze them, or beat you.",
                },
                {
                  id: "raise",
                  act: "allin",
                  verdict: "best",
                  why: "They've got a set and they like it. Seven cards fill it up on the turn and ten on the river, so get it in now.",
                },
              ],
              explain:
                "The raise is what the $25 was for. Sets aren't folding on this board, and they do outdraw you about a third of the time, so the money's better in now than later.",
            },
            shift:
              "Their range is the same in both. With nines you were being told to leave. With the straight you were being told dinner's ready.",
          },
        ],
        lesson:
          "A small bet makes the next decision easy with nearly every hand you have. That's part of the price being worth it.",
      },
    },
    {
      id: "six-boards",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "boards",
          kind: "sort",
          think: "predict",
          concepts: ["wet", "dry", "elastic"],
          prompt:
            "You re-raised before the flop, a rec called and checked to you. You bet $25 into $73. Will their *big* hands raise it?",
          buckets: [
            { id: "yes", label: "Yes, they hurry" },
            { id: "no", label: "No, they sit there" },
          ],
          items: [
            { id: "b1", label: "[Js Ts 7d]", in: "yes" },
            { id: "b2", label: "[9h 8h 4c]", in: "yes" },
            {
              id: "b3",
              label: "[Ac 7d 2s]",
              in: "no",
              why: "Nothing to fear and nothing to chase.",
            },
            { id: "b4", label: "[Qd Td 9c]", in: "yes" },
            {
              id: "b5",
              label: "[Ah 6c 6d]",
              in: "no",
              why: "A six sits there and grins. An ace calls anything.",
            },
            {
              id: "b6",
              label: "[7c 6c 5h]",
              in: "yes",
              why: "Everyone who hit it wants the money in before the turn.",
            },
          ],
          explain:
            "If the next card can ruin a good hand, good hands raise. Ace-high and quiet, they wait.\n\nThat doesn't make $25 a bad bet on the two quiet ones. In a re-raised pot they've got tens, jacks and eights, and those will pay $25 to look you up. It keeps the bottom in. It just won't start a fight, so don't read a call as “no big hands” there.",
        },
      ],
    },
    {
      id: "after-the-call",
      table: { spot: jacksFlop },
      tags: tag(2, "flop", "in", "3bet", "normal", "rec"),
      questions: [
        {
          id: "bet",
          kind: "act",
          think: "choose",
          concepts: ["elastic", "value-target"],
          prompt: "Jacks on [Td 8d 5s]. $73 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Any queen, king, ace or diamond makes this worse, and tens are ready to pay.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.36,
              verdict: "best",
              why: "Nines, sevens, tens and ace-high diamonds all call, and sets speak up.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "fine",
              why: "Draws and tens pay it. You lose the small pairs and hear less from the sets.",
            },
          ],
          explain:
            "$25 gets a call from almost everything you beat and a raise from what beats you. That's a good deal for one pair.",
        },
        {
          id: "they-call",
          kind: "sort",
          think: "read",
          concepts: ["capped", "range"],
          prompt: "Say you bet $25 and they just call. What's left?",
          buckets: [
            { id: "here", label: "Still likely" },
            { id: "gone", label: "Mostly gone" },
          ],
          items: [
            { id: "tens", label: "A-T suited, K-T suited", hands: "ATs, KTs", in: "here" },
            { id: "sets", label: "T-T, 8-8, 5-5", hands: "TT, 88, 55", in: "gone" },
            { id: "pairs", label: "9-9, 7-7, 6-6", hands: "99, 77, 66", in: "here" },
            {
              id: "diamonds",
              label: "Big diamonds",
              hands: "AdKd, AdQd, AdJd, KdQd, KdJd, QdJd",
              in: "here",
            },
          ],
          explain:
            "About 30 hands that you're ahead of, against nine that would mostly have told you by now, on a board with that much to be afraid of. On a blank turn you can bet $65 or so and feel fine.",
        },
      ],
    },
    {
      id: "small-to-protect",
      table: { spot: kingsProtect },
      tags: tag(1, "turn", "out", "single", "deep", "rec"),
      questions: [
        {
          id: "friend-says",
          kind: "choice",
          think: "goal",
          concepts: ["equity-denial", "inelastic"],
          prompt:
            "Your friend would bet $15 into $57 here, “to protect my hand”. What's the most useful thing to ask them?",
          options: [
            {
              id: "who-folds",
              label: "“Which hand folds?”",
              verdict: "best",
              why: "There's a pause, and in the pause they work it out.",
            },
            {
              id: "why-not-check",
              label: "“Why not check and see the river?”",
              verdict: "wrong",
              why: "That's even kinder to the spades.",
            },
            {
              id: "why-not-shove",
              label: "“Why not go all in, then?”",
              verdict: "wrong",
              why: "That would fold a draw or two, along with every ten that was going to pay.",
            },
          ],
          explain:
            "Protection means a hand with real chances folds. Name it, and name the price it folds at. If nothing with a chance folds for $15, the bet protects nothing.",
        },
      ],
    },
    {
      id: "quads-river",
      table: { spot: quadsRiver },
      tags: tag(1, "river", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "size",
          kind: "size",
          think: "choose",
          concepts: ["elastic", "value-target"],
          prompt: "Quad sevens. $35 in the middle. They called $7 on the turn. Set your price.",
          hint: "What did they call with on [7s 7d Kh 3s], and what's that worth now?",
          from: 0.15,
          to: 3,
          bands: [
            {
              upTo: 0.5,
              verdict: "best",
              why: "$5 to $18: threes, fours and ace-high can be nosy for that, and kings obviously pay.",
            },
            {
              upTo: 1,
              verdict: "fine",
              why: "Kings pay. The rest of them don't, and you don't see kings that often after a flop with no bet.",
            },
            {
              upTo: 3,
              verdict: "wrong",
              why: "You've got all the sevens. Nobody has a hand that can pay this.",
            },
          ],
          explain:
            "The best hand of your week, and there's almost nothing out there to pay it. The size comes from what they can call, and most of what they have can call about $12.",
        },
      ],
    },
    {
      id: "dry-ace-act",
      table: { spot: aceQueenDry },
      tags: tag(2, "flop", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "aq",
          kind: "act",
          think: "choose",
          concepts: ["dry", "inelastic", "value-target"],
          prompt: "Ace-queen on a very still board. $25 in the middle.",
          options: [
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Any ace calls. Any ace wanted to pay more.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "Any ace calls. There are plenty of worse aces in a big blind.",
            },
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You're in no danger. But a rec with A-6 won't bet it for you, and that's a street gone from your best customer.",
            },
          ],
          explain:
            "This person has an ace or they're leaving. $8 and $25 fold the same hands, so take the $25.",
        },
      ],
    },
    {
      id: "dry-ace-nothing",
      table: { spot: queenJackDry },
      tags: tag(2, "turn", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "first",
          at: { street: "flop", acts: 1 },
          kind: "act",
          think: "choose",
          concepts: ["fold-equity", "dry", "c-bet"],
          prompt: "Queen-high on a still ace-high flop. $21 in the middle, and they check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Free, and there's no shame in it. A cheap bet does a little better.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "best",
              why: "King-ten, nine-seven and friends are gone for $7, and it needs one fold in four.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "“Representing the ace” costs three times as much and moves the same people.",
            },
          ],
          explain:
            "With nothing, on a board with nothing, their nothing folds to any price. So choose the lowest.",
        },
        {
          id: "second",
          kind: "act",
          think: "choose",
          concepts: ["barrel", "capped", "fold-equity"],
          prompt:
            "They called the $7. The turn's the [5d], $35 in the middle, and they check again.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You asked who had nothing. This person put their hand down.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "It needs one fold in three. What called the flop is aces, eights and pocket pairs, and most of them came to stay.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Aces are most of what's here, and you know how this person feels about aces.",
            },
          ],
          explain:
            "The first bet worked on people with nothing. There aren't any left. Against a careful player you'd have a case for a second one on a king, since nines and tens would hate it. Not on a five.",
        },
      ],
    },
    {
      id: "nuts-to-river",
      tags: tag(3, "turn", "in", "3bet", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "nuts",
        title: "The straight, after the small bet",
        start: {
          table: { spot: nutsTurn, at: { street: "turn", acts: 1 } },
          question: {
            id: "turn",
            kind: "act",
            think: "choose",
            concepts: ["capped", "inelastic"],
            prompt: "$25 on the flop got called. The turn is the [2d]. $123 in the middle.",
            options: [
              {
                id: "small",
                act: "bet",
                size: 0.25,
                verdict: "wrong",
                why: "The sorting's done. Queens and spades would pay a good deal more, and spades won't pay later.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.65,
                verdict: "best",
                why: "Their big hands spoke up on the flop or don't exist. What's left can stand this.",
              },
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You had one card left to charge the spades for.",
              },
            ],
            explain:
              "Small on the flop, bigger on the turn. It looks odd and it's quite deliberate: first find out who's in, then charge them.",
          },
        },
        twists: [
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "You bet $80 and they called. The river is the [4h]. Nothing got there. $283 in the middle.",
            table: { spot: nutsTurn },
            question: {
              id: "river",
              kind: "act",
              think: "choose",
              concepts: ["value-target", "spr"],
              prompt: "They check. You have $160 behind and you're betting for a queen.",
              options: [
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "wrong",
                  why: "A queen has paid $105 already. It'll go further than $70.",
                },
                {
                  id: "all",
                  act: "allin",
                  verdict: "best",
                  why: "$160 into $283. A bit over half the pot, for one pair's last decision.",
                },
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "The spades missed and won't bluff often enough to make up for the queens who'd have paid.",
                },
              ],
              explain:
                "The spades and straight draws are done. What's left is mostly A-Q, K-Q and Q-J, on a river, where one pair does start to listen. Lucky for you, “all in” is only a bit over half the pot. That wasn't luck: the $80 on the turn made it so.",
            },
            shift:
              "On the turn their stubborn hands were queens *and* draws. One card later the draws have gone, and the queens have started thinking.",
          },
        ],
        lesson:
          "Small, bigger, then all of it. Three sizes in one hand, and each one came from who was left.",
      },
    },
    {
      id: "price-they-get",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "their-price",
          kind: "number",
          think: "predict",
          concepts: ["pot-odds"],
          prompt:
            "You bet $25 into $75. What share of the final pot does their call have to win to break even?",
          answer: 20,
          within: 2,
          unit: "%",
          explain:
            "$25 to win a pot of $125. An open-ended straight draw with one card to come gets there about 18% of the time and usually wins something extra when it does. So a third of the pot is a perfectly good price for them. That can be fine, if you know why you're selling at it.",
        },
      ],
    },
  ],
};
