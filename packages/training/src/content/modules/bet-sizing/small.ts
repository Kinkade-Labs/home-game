import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { floppedNuts, floppedNutsStation, middlePairSmall, tag } from "./spots";

const setWet: Spot = {
  id: "bet-sizing.99-wet-flop",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "9h 9c",
  villains: {
    BB: { type: "rec", notes: "Loose before the flop. Raises big hands on scary boards." },
  },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Js 9s 2c", acts: "BB check" },
  },
};
const setDry = vary(setWet, {
  id: "bet-sizing.99-dry-ace-flop",
  line: { flop: { cards: "Ad 9s 2h", acts: "BB check" } },
});

const nutsTurn = vary(floppedNuts, {
  id: "bet-sizing.jt-nuts-turn",
  line: {
    flop: { cards: "Qs 9s 8c", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "2d", acts: "CO check, BTN bet 175, CO call" },
    river: { card: "4h", acts: "CO check" },
  },
});

const nutsQuiet = vary(floppedNuts, {
  id: "bet-sizing.jt-flopped-nuts-quiet",
  villains: {
    CO: {
      type: "rec",
      tendencies: ["raises-only-the-nuts"],
      notes: "Just called with two pair and with a set tonight, and called big bets with both.",
    },
  },
});

const middlePairRaised = vary(middlePairSmall, {
  id: "bet-sizing.a9-raised",
  line: { flop: { cards: "Qs 9s 8c", acts: "CO check, BTN bet 50, CO raise 175" } },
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
  blinds: [2, 5],
  stack: 700,
  hero: "BTN",
  cards: "7c 7h",
  villains: { BB: { type: "rec", notes: "Curious for a small price. Sensible for a big one." } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "7s 7d Kh", acts: "BB check, BTN check" },
    turn: { card: "3s", acts: "BB check, BTN bet 15, BB call" },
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

const eightsFlop: Spot = {
  id: "bet-sizing.jj-low-flop-3bet",
  blinds: [2, 5],
  stack: 600,
  hero: "BTN",
  cards: "Jc Jh",
  villains: {
    HJ: { type: "rec", notes: "Check-raises sets on wet boards, every one we've seen." },
  },
  line: {
    pre: "HJ raise 20, BTN raise 65, HJ call",
    flop: { cards: "Td 8d 5s", acts: "HJ check" },
  },
};

export const smallBets: Lesson = {
  id: "bet-sizing.small",
  title: "What a small bet buys",
  asks: "Why would I bet so little?",
  summary: "Two things, and you should be able to say which one you're after.",
  teaches: ["value-target", "capped"],
  steps: [
    {
      id: "fifty-with-the-nuts",
      title: "Fifty dollars, with the nuts",
      table: { spot: floppedNuts },
      blocks: [
        {
          kind: "text",
          text: "You flopped it. [Jd Td] on [Qs 9s 8c], nothing beats you. There's $147 out there and $930 behind, and a voice in your head is saying “big”.",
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
                why: "Sevens can call it and nines can't resist raising it.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "fine",
                why: "Not silly at all. Queens and draws pay it. You lose the bottom of their range, and some of the raises.",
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
              "It's closer than it looks, and it hangs on one thing you know about them: they raise big hands on wet boards. If that's right, $50 gets a set to put in $200 of its own idea. If it's wrong, bet bigger. More on that in a minute.",
          },
        },
      ],
    },
    {
      id: "two-things",
      title: "The two things it buys",
      table: { spot: floppedNuts },
      blocks: [
        {
          kind: "text",
          text: "**One: it keeps the bottom in.** Hands that fold to anything serious will pay a little.\n\n**Two: it invites a raise.** People put in a raise with a strong hand when the bet looks small, and just call when it looks big. Partly fear of the next card, partly the feeling that they'd better get started.\n\nSee who's who.",
        },
        {
          kind: "question",
          question: {
            id: "fifty-or-one-fifty",
            kind: "sort",
            think: "predict",
            concepts: ["elastic", "value-target"],
            prompt: "You might bet $50, you might bet $150. What does each group do?",
            buckets: [
              { id: "raises", label: "Raises $50, calls $150" },
              { id: "both", label: "Calls either" },
              { id: "small", label: "Calls $50 only" },
            ],
            items: [
              { id: "sets", label: "9-9 and 8-8", hands: "99, 88", in: "raises" },
              {
                id: "straight",
                label: "The other J-T suited",
                hands: "JTs",
                in: "raises",
                why: "Same hand as you, same urge to get it in.",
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
                why: "A {gutshot} and an ace. Good for $50 worth of dreaming.",
              },
            ],
            explain:
              "36 hands only come along for the small one, and they're nearly drawing dead. At the other end, nine hands turn into a raise. The queens and spades don't care, and you'll be charging them on the next two streets anyway.",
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
          text: "There's a third thing, and it comes free. You bet $50, they called, and the turn is the [2d].\n\nYou gave them every reason to raise a big hand. They didn't. So they probably haven't got one, and that stays true until a card gives it to them. Their range is {capped}, and it cost you $50 to find out.",
        },
        {
          kind: "question",
          question: {
            id: "what-remains",
            kind: "pick",
            think: "read",
            concepts: ["capped", "range"],
            prompt: "This person raises two pair and sets straight away. Which are still in there?",
            options: [
              { id: "kq", label: "[Kh Qh]", right: true },
              { id: "ak-spades", label: "[As Ks]", right: true },
              {
                id: "eights",
                label: "[8h 8d]",
                right: false,
                why: "It would have raised $50 on a board like that.",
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
              "Queens, draws, small pairs. No monsters, and quite a few hands that don't fold. So now you can bet big with your straight, without wondering what's waiting. $150 to $200 on this turn is good.\n\nThe small bet did the sorting. The big bet does the collecting.",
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
          text: "Not as small as you can go. You want the **biggest** number that still does both jobs: nines still raise it, sevens still call it. In this pot that's about $50. If this person would raise $80 with a set and call it with sevens, bet $80.\n\nA solver bets about a third of the pot here with nearly everything it has. That's fine for the solver, since the player across from it defends the way it should. You're doing it because of how this one reacts. So check that they will.",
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
      id: "where-it-fails",
      title: "Where neither one happens",
      table: { spot: setDry },
      blocks: [
        {
          kind: "text",
          text: "Middle set on [Ad 9s 2h]. Try the two reasons on.\n\nWill a strong hand raise $20? With what in a hurry? There's no draw to be afraid of. Two pair or an ace is quite happy to call and wait. Will a weak hand call? You raised, there's an ace out there, and pocket sixes has met this film before.",
        },
        {
          kind: "question",
          question: {
            id: "dry-set",
            kind: "act",
            think: "choose",
            concepts: ["dry", "static", "inelastic"],
            prompt: "$42 in the middle. They call down with any ace.",
            options: [
              {
                id: "small",
                act: "bet",
                size: 0.45,
                verdict: "wrong",
                why: "Aces call, and that's about it. They'd have called three times as much.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.4,
                verdict: "best",
                why: "The aces are the customers, and A-3 pays $60 as readily as A-J does.",
              },
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "It's a quiet board and you're not in danger. You do need them to have an ace eventually, and those were paying now.",
              },
            ],
            explain:
              "With the same set on [Js 9s 2c], $20 does both jobs: jacks and draws call it, two pair raises it. Here it does neither. What makes a small bet good is a board that gets people moving, whatever you're holding.\n\nIf you're on an ace-high desert and you've got nothing, check. That's fine too.",
          },
        },
        {
          kind: "compare",
          head: ["You bet $20", "[Js 9s 2c]", "[Ad 9s 2h]"],
          rows: [
            ["Their two pair", "Raises: too many bad cards", "Calls. What's the rush?"],
            ["Their small pairs", "Call once, a bit nervous", "Mostly gone. They believe the ace"],
            ["Their draws", "Call", "There aren't any"],
          ],
        },
      ],
    },
    {
      id: "not-protection",
      title: "It isn't protection",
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
                prompt: "You bet $50 with the straight. Which result are you happiest with?",
                options: [
                  {
                    id: "raise",
                    label: "Pocket nines makes it $200",
                    verdict: "best",
                    why: "$930 behind, and somebody else has offered to start.",
                  },
                  {
                    id: "sevens",
                    label: "Pocket sevens calls",
                    verdict: "fine",
                    why: "Found money. It's a nice $50, and it's still $50.",
                  },
                  {
                    id: "fold",
                    label: "Ace-king folds and you take it down",
                    verdict: "wrong",
                    why: "You flopped the nuts and won $147. There's more in this one.",
                  },
                ],
                explain:
                  "The small bet is there for the first two. The raise is the big one: it's how a $50 bet ends up as a $2,000 pot.",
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
                  prompt: "They check. $147.",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      size: 0.34,
                      verdict: "wrong",
                      why: "The sevens you were being kind to would've paid $150.",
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
                  "Your hand and the board are the same. Both things the small bet was buying have gone out of stock.",
              },
              {
                id: "quiet",
                changes: "player",
                from: "start",
                say: "A rec again, but one who just calls with sets. You've seen it twice tonight, both times for big bets.",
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
                      why: "If a set only ever calls, let it call $140.",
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
                      why: "Reasonable. You give a {free-card} to a lot of things that would have paid $50.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.34,
                      verdict: "best",
                      why: "Sevens, gutshots and draws pay it. If a raise comes you're done, for $50.",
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
                  "Same bet, same $50. With the nuts the raise was the prize. With middle pair it's the alarm, and a cheap one.",
              },
            ],
            lesson:
              "Small stayed right when the hand changed and stopped being right when the person did. It depends on what *they* do with it.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "A small bet buys two things: a call from the bottom of their range and a raise from the top.",
    "If neither happens here, it buys nothing. Quiet ace-high boards and people who never raise are the usual places.",
    "When they don't raise it, they're short of big hands. Use that on the turn.",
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
            { id: "bottom", label: "Mostly: weak hands stay" },
            { id: "top", label: "Mostly: strong hands raise" },
            { id: "neither", label: "Neither" },
          ],
          items: [
            {
              id: "aces-four-bet",
              label: "Aces on [As 9c 2d] in a four-bet pot, $50 into $507",
              in: "bottom",
              why: "Kings and queens can only stand a little.",
            },
            {
              id: "straight",
              label: "A straight on [Ts 9s 7c 9d], a rec who loves trips",
              in: "top",
            },
            {
              id: "ace-dry",
              label: "Ace-king on [Ad 8c 2s], $10 into $40, a rec",
              in: "neither",
              why: "An ace calls $10, and also $40. Everyone else has gone.",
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
            "Say which one before the chips go in. If the honest answer is “neither”, pick another size or check.",
        },
      ],
    },
    {
      id: "raised-by-hand",
      tags: tag(2, "flop", "in", "3bet", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "raised",
        title: "They raised your $50",
        start: {
          table: { spot: middlePairRaised },
          question: {
            id: "a9",
            kind: "act",
            think: "choose",
            concepts: ["capped", "pot-odds"],
            prompt:
              "You bet $50 with [Ad 9h]. They make it $175. This rec raises two pair and sets on boards like this.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "That's the message you paid $50 to receive.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "$125 more with middle pair, and two bigger bets to come from a hand that has you beat.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "Worse hands fold, better hands thank you.",
              },
            ],
            explain:
              "Against sets and straights your pair of nines is nearly dead. It would be a call against someone who raises draws here, a maniac or a few of the regs.",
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
              prompt: "$125 to call, $880 behind.",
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
                  act: "raise",
                  size: 0.8,
                  verdict: "best",
                  why: "They've got a set and they like it. Seven cards fill it up on the turn and ten on the river, so get it in now.",
                },
              ],
              explain:
                "The raise is what the $50 was for. Sets aren't folding to a re-raise on this board, and they do have real chances to outdraw you, so the money's better in now than later.",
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
            "You re-raised before the flop, a rec called and checked to you. About a third of the pot with a strong hand: will it get the raises and light calls you want?",
          buckets: [
            { id: "yes", label: "Yes, bet small" },
            { id: "no", label: "Not really" },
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
            "The test is hurry. If the next card can ruin a good hand, good hands raise. Ace-high and quiet, they wait.\n\nBig re-raised pots do make people a little keener to peel for a third, even with an ace out there, so the two “not really” boards are less hopeless than they'd be for $20 in a single-raised pot. They still don't get raised.",
        },
      ],
    },
    {
      id: "after-the-call",
      table: { spot: eightsFlop },
      tags: tag(2, "flop", "in", "3bet", "normal", "rec"),
      questions: [
        {
          id: "bet",
          kind: "act",
          think: "choose",
          concepts: ["elastic", "value-target"],
          prompt: "Jacks on [Td 8d 5s]. $137 in the middle.",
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
            "$50 gets a call from almost everything you beat and a raise from what beats you. That's a good deal for one pair.",
        },
        {
          id: "they-call",
          kind: "sort",
          think: "read",
          concepts: ["capped", "range"],
          prompt:
            "Say you bet $50 and they just call. They've check-raised every set we've seen. What's left?",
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
            "About 30 hands that you're ahead of, against nine that would have told you by now. On a blank turn you can bet $125 or so and feel fine.",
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
          prompt: "Quad sevens. $72 in the middle. They called $15 on the turn. Set your price.",
          hint: "What did they call with on [7s 7d Kh 3s], and what's that worth now?",
          from: 0.15,
          to: 3,
          bands: [
            {
              upTo: 0.5,
              verdict: "best",
              why: "$15 to $35: threes, fours and ace-high can be nosy for that, and kings obviously pay.",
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
            "The best hand of your week, and there's almost nothing out there to pay it. The size comes from what they can call, and most of what they have can call about $25.",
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
              verdict: "wrong",
              why: "Which one's it for? The nines are folding, and the aces wanted to pay more.",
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
              why: "Safe enough, and some people do bet at it. You lose a street from A-7.",
            },
          ],
          explain:
            "This person has an ace or they're leaving. $8 and $25 fold the same hands, so take the $25. A small bet with everything is what a solver does here, because it plays against people who defend. This one doesn't.",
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
            prompt: "$50 on the flop got called. The turn is the [2d]. $247 in the middle.",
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
                size: 0.75,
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
            from: "last",
            say: "You bet $175 and they called. The river is the [4h]. Nothing got there. $597 in the middle.",
            table: { spot: nutsTurn },
            question: {
              id: "river",
              kind: "size",
              think: "choose",
              concepts: ["value-target", "elastic"],
              prompt: "You have $705 behind and you're betting for a queen. How much?",
              from: 0.15,
              to: 1.15,
              bands: [
                {
                  upTo: 0.35,
                  verdict: "wrong",
                  why: "A queen has paid $225 already. It'll go further than this.",
                },
                { upTo: 0.5, verdict: "fine", why: "Called, a little light." },
                {
                  upTo: 0.8,
                  verdict: "best",
                  why: "$300 to $475. One pair, one last bet, about as much as it can take.",
                },
                {
                  upTo: 1.15,
                  verdict: "fine",
                  why: "A stubborn ace-queen looks you up now and then. More of them fold.",
                },
              ],
              explain:
                "The spades and straight draws are done. What's left is mostly A-Q, K-Q and Q-J, on a river, where one pair does start to listen. Come in under the number.",
            },
            shift:
              "On the turn their stubborn hands were queens *and* draws. One card later the draws have gone, and the queens have started thinking.",
          },
        ],
        lesson:
          "Small, big, then as much as one pair can carry. Three sizes in one hand, and each one came from who was left.",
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
