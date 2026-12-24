import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { lead, leadChecked, leadCheckedThrough, leadNutFlush } from "./spots";

const tinyLead: Spot = {
  id: "facing-bets.kings-tiny-lead",
  hero: "BTN",
  cards: "Kh Kc",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "9d 7d 2s", acts: "BB bet 6" } },
};
const sevensSet: Spot = {
  id: "facing-bets.sevens-set-lead",
  hero: "BTN",
  cards: "7c 7h",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Checked to the raiser on every flop so far. Led one river tonight, big, and it had just made their straight.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 9d 7s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "8h", acts: "BB bet 90" },
  },
};
const sevensSetChecked = vary(sevensSet, {
  id: "facing-bets.sevens-set-no-lead",
  line: { river: { card: "8h", acts: "BB check" } },
});
const tinyLeadTopPair: Spot = {
  id: "facing-bets.ace-jack-tiny-lead",
  hero: "CO",
  cards: "As Jd",
  villains: {
    SB: {
      type: "station",
      notes: "Bets a chip or two at flops they like the look of, then calls.",
    },
  },
  line: { pre: "CO raise 10, SB call", flop: { cards: "Jh 8c 4h", acts: "SB bet 5" } },
};
const leadIntoThree: Spot = {
  id: "facing-bets.nines-lead-into-three",
  stack: 300,
  hero: "HJ",
  cards: "9c 9s",
  villains: { BB: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "station" } },
  line: {
    pre: "HJ raise 10, CO call, BTN call, BB call",
    flop: { cards: "Th 8h 5c", acts: "BB bet 30" },
  },
};
const jacksReraised: Spot = {
  id: "facing-bets.jacks-lead-reraised-pot",
  stack: 300,
  hero: "BTN",
  cards: "Js Jd",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN raise 32, CO call",
    flop: { cards: "Td 6c 4h", acts: "CO bet 35" },
  },
};
const kingTenMissed = vary(leadChecked, {
  id: "facing-bets.king-ten-no-lead",
  cards: "Kd Td",
  villains: {
    CO: {
      notes:
        "Checks to the raiser. Bet into somebody once tonight, on a river that made their straight. Folded jacks face up to a big river bet an hour ago.",
    },
  },
});
const habitLeader: Spot = {
  id: "facing-bets.ace-nine-habit-leader",
  hero: "BTN",
  cards: "Ad 9d",
  villains: {
    BB: {
      type: "whale",
      notes:
        "Has bet out on seven of the last eight flops. Showed bottom pair, a gutshot and king-high.",
    },
  },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "9s 5h 3c", acts: "BB bet 15" } },
};
const stabRiver: Spot = {
  id: "facing-bets.eights-river-lead-after-checks",
  hero: "CO",
  cards: "8s 8c",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kc 7d 2h", acts: "BB check, CO check" },
    turn: { card: "4s", acts: "BB check, CO check" },
    river: { card: "Jd", acts: "BB bet 14" },
  },
};

export const leads: Lesson = {
  id: "facing-bets.leads",
  title: "They bet into me",
  asks: "I raised. Why are *they* betting?",
  summary: "Most people check to the raiser. When they don't, find out what they were feeling.",
  teaches: ["donk-bet"],
  steps: [
    {
      id: "six-dollars",
      title: "$6, before you've done anything",
      table: { spot: tinyLead },
      blocks: [
        {
          kind: "text",
          text: "$1/$2. You raise kings on the button and the big blind calls. The flop's [9d 7d 2s]. Everyone's waiting for them to check to you, and they put out $6, into $21.\n\nBetting into the raiser is called a {donk-bet}, which isn't kind. Think of it as someone telling you something without meaning to. Regulars rarely do it, so hardly anyone does it on purpose.",
        },
        {
          kind: "question",
          question: {
            id: "why-six",
            think: "read",
            concepts: ["donk-bet", "block-bet"],
            kind: "choice",
            prompt: "What's $6 trying to do?",
            options: [
              {
                id: "monster",
                label: "Get a set of nines paid",
                verdict: "wrong",
                why: "$6 isn't how you get paid. A set checks and lets you bet $15.",
              },
              {
                id: "cheap",
                label: "See the next card on the cheap",
                verdict: "best",
                why: "A nine, a seven, a diamond draw. Something, but not enough to face a real bet.",
              },
              {
                id: "steal",
                label: "Take the pot away",
                verdict: "wrong",
                why: "Nobody's folding ace-king for $6, and they know it.",
              },
            ],
            explain:
              "It's a hand that's scared of the bet you were about to make, so it made a smaller one first. Treat a tiny lead like a check with a tip attached.",
          },
        },
        {
          kind: "question",
          question: {
            id: "kings-move",
            think: "choose",
            concepts: ["value-bet", "donk-bet"],
            kind: "act",
            prompt: "You've got [Kh Kc]. $6 to call.",
            options: [
              { id: "fold", act: "fold", verdict: "wrong", why: "Kings. $6." },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You were going to bet $15 yourself. This is them getting the discount they asked for.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.75,
                verdict: "best",
                why: "Nines, sevens and diamonds have all said they want to stay. Charge them the normal price.",
              },
            ],
            explain:
              "You're about 77% against that sort of hand, and plenty of it pays $30. Act as if they'd checked, and bet your hand.",
          },
        },
      ],
    },
    {
      id: "strength-hope-habit",
      title: "Strength, hope or habit",
      blocks: [
        {
          kind: "text",
          text: "A lead comes from one of three places.\n\n**Hope.** Small, early, before you've shown anything. A pair or a draw that wants a cheap card.\n\n**Strength.** Big, or into several people, or in a pot that was re-raised. Someone who bets into all that has a hand and wants it to grow.\n\n**Habit.** Some people just bet out. You find out by watching them do it four times.",
        },
        {
          kind: "question",
          question: {
            id: "sort-leads",
            think: "read",
            concepts: ["donk-bet", "multiway"],
            kind: "sort",
            prompt: "You raised before the flop in all of these. What's behind the bet?",
            buckets: [
              { id: "strength", label: "Strength" },
              { id: "hope", label: "Hope" },
              { id: "habit", label: "Habit" },
            ],
            items: [
              { id: "five", label: "$5 into $23 from the small blind, heads-up", in: "hope" },
              {
                id: "three",
                label: "$35 into $43 with three people still to act",
                in: "strength",
                why: "They had to be happy to hear from all of you.",
              },
              {
                id: "whale",
                label: "Half the pot, from the whale, for the seventh flop in a row",
                in: "habit",
              },
              { id: "3bet", label: "$90 into a $140 re-raised pot, from a rec", in: "strength" },
              {
                id: "river",
                label: "You bet twice, the flush comes, they lead for $120",
                in: "strength",
              },
              { id: "min", label: "One chip, on a board with a flush draw", in: "hope" },
            ],
            explain:
              "Two things to look at: how much it is, and how many reasons they had not to do it.",
          },
        },
      ],
    },
    {
      id: "the-river-lead",
      title: "You've bet twice. Now this.",
      table: { spot: lead },
      blocks: [
        {
          kind: "text",
          text: "This is the one that costs people money.\n\n$2/$5. The cutoff opens, you make it $70 with [Ac Qc], they call. On [Qs 9s 3c] they check, you bet $50, they call. The [8h] comes, they check, you bet $80, they call. The river's the [2s]. And they bet $250 into $407.\n\nYou've seen them bet into somebody once tonight. It was a river, and it had just made their straight.",
        },
        {
          kind: "question",
          question: {
            id: "why-now",
            think: "read",
            concepts: ["donk-bet", "line"],
            kind: "choice",
            prompt:
              "Suppose they'd flopped a set of nines. How would they usually have played this river?",
            options: [
              {
                id: "lead",
                label: "Exactly like this",
                verdict: "wrong",
                why: "They've had it for two streets and checked it both times. Why start on the card that's bad for it?",
              },
              {
                id: "check",
                label: "Checked again, a bit unhappily",
                verdict: "best",
                why: "The spade hurts nines too. So even the good hands mostly don't do this, except one kind.",
              },
              {
                id: "shove",
                label: "Shoved",
                verdict: "wrong",
                why: "On a third spade? Sets don't get braver when flushes arrive.",
              },
            ],
            explain:
              "They passed up leading the flop and leading the turn. Then the one card arrives that changes which hand is best, and *now* they want to bet, and bet big. They thought you'd check behind if they waited. That's somebody who's just got there, and you've watched them do it before.",
          },
        },
      ],
    },
    {
      id: "count-the-lead",
      title: "What leads, and what checks",
      table: { spot: lead },
      blocks: [
        {
          kind: "question",
          question: {
            id: "lead-or-check",
            think: "read",
            concepts: ["combo", "bluff-catcher"],
            kind: "sort",
            prompt:
              "Here's what called your re-raise and both bets. What does each do on the [2s]?",
            buckets: [
              { id: "leads", label: "Leads big" },
              { id: "checks", label: "Checks" },
            ],
            items: [
              {
                id: "flushes",
                label: "Two spades: A-K, A-J, A-T, K-J, K-T, J-T, and small aces",
                hands: "AsKs, AsJs, AsTs, KsJs, KsTs, JsTs, As5s, As4s",
                in: "leads",
              },
              {
                id: "straight",
                label: "J-T without spades",
                hands: "JhTh, JdTd, JcTc",
                in: ["leads", "checks"],
                why: "It made its straight on the turn. Some lead, some have gone quiet.",
              },
              { id: "sets", label: "9-9, 8-8, 3-3", hands: "99, 88, 33", in: "checks" },
              { id: "queens", label: "K-Q, Q-J, Q-T suited", hands: "KQ, QJs, QTs", in: "checks" },
              {
                id: "middle",
                label: "J-J, T-T, A-9 and T-9 suited",
                hands: "JJ, TT, A9s, T9s",
                in: "checks",
              },
            ],
            explain:
              "Eight flushes, maybe a few straights, and nothing on that side you beat. You'd need three or four bluffs for this to be a call. A bare ace of spades, at a stretch? Most people with nothing check to somebody who's bet twice.",
          },
        },
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["bluff-catcher", "underbluff"],
            kind: "act",
            prompt: "$250 to call, and you'd need 28%.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Nothing you beat wants to bet here. A set would be the same fold.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Name the hand this person leads for $250 that loses to ace-queen.",
              },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "They have a flush. They've been waiting since the flop for you to do that.",
              },
            ],
            explain:
              "Solvers almost never lead rivers in this spot, so there isn't a clever reason they might be doing it. It's a habit, and an honest one. Somebody who leads busted draws too would be a call. You'd have to have seen it.",
          },
        },
      ],
    },
    {
      id: "the-check-talks",
      title: "Now the useful bit",
      table: { spot: leadChecked },
      blocks: [
        {
          kind: "text",
          text: "Rewind. Same hand, same [2s], and this time they check.\n\nIf they lead when they get there, then a check says they probably *didn't*. Most people see the third spade, get nervous and check behind, right after being told it's fine.\n\nIt only works on somebody who does lead. You've seen this one do it. Against a person who checks everything to the bettor, the flushes are all still there.",
        },
        {
          kind: "question",
          question: {
            id: "whats-gone",
            think: "read",
            concepts: ["capped", "donk-bet"],
            kind: "pick",
            prompt:
              "They bet the river that made their straight. They've checked this one. What's now mostly gone?",
            options: [
              { id: "ajss", label: "[As Js]", right: true },
              { id: "ktss", label: "[Ks Ts]", right: true },
              { id: "kq", label: "[Kh Qh]", right: false, why: "It was always going to check." },
              { id: "tt", label: "[Tc Th]", right: false, why: "Still here, and not loving it." },
              {
                id: "99",
                label: "[9c 9h]",
                right: false,
                why: "Sets check this card. Don't bet as though they can't have one.",
              },
            ],
            explain:
              "The top came off their range and they did it for you. What's left is one pair, mostly, with a set here and there.",
          },
        },
        {
          kind: "question",
          question: {
            id: "bet-thin",
            think: "choose",
            concepts: ["thin-value", "capped"],
            kind: "act",
            prompt: "They check. $407 in the middle, and you have [Ac Qc].",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "It's a thin bet. If you don't think jacks and tens pay with three spades out, the sets even it up and this is right.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.3,
                verdict: "best",
                why: "A price that one pair can still say yes to. Twelve worse queens, and about half of the jacks, tens and nines, against nine sets and a few straights and flushes that kept quiet.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "wrong",
                why: "Now nines and jacks go, and it's mostly sets that stay.",
              },
            ],
            explain:
              "And if you had [Kd Td] here, with nothing? The check takes out the hands that would have snapped you off. It doesn't make anybody fold. That one's in the drills.",
          },
        },
      ],
    },
    {
      id: "when-it-is-air",
      title: "When a lead is hot air",
      table: { spot: stabRiver },
      blocks: [
        {
          kind: "text",
          text: "“River lead means the nuts” has a condition on it, and people forget the condition: **you'd been betting.**\n\nHere you haven't. You raised [8s 8c], checked back [Kc 7d 2h], and checked back the [4s]. The river's the [Jd] and they bet $14 into $21. They haven't waited through anything. Nobody's bet. This is just somebody noticing that the pot's lying there.",
        },
        {
          kind: "question",
          question: {
            id: "after-checks",
            think: "choose",
            concepts: ["giving-rope", "stab"],
            kind: "act",
            prompt: "$14 to call with eights.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "The jack helped some hands. If this person only bets when they've got it, sure.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You showed nothing twice. Their sevens, queen-tens and five-threes have all noticed.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "Folds the bluffs, gets called by a jack.",
              },
            ],
            explain:
              "You need 29%. Any lead is read against what they turned down. After you bet twice, they turned down two chances. After two checks, they turned down nothing.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "One rule for every lead",
          text: "Some people fold to all of them. Some call all of them because “it's a donk bet, it's never good”. Ask one thing before you do either: had I shown any strength when they did it?",
        },
      ],
    },
    {
      id: "what-if",
      title: "The [2s], again and again",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-queen",
            title: "Ace-queen and the third spade",
            start: {
              table: { spot: lead },
              question: {
                id: "start",
                think: "choose",
                concepts: ["donk-bet", "bluff-catcher"],
                kind: "act",
                prompt: "They lead $250 into $407.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "Two streets of checking, then this, on that card.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "You only beat a bluff, and this line hardly has any.",
                  },
                ],
                explain: "You bet twice, they waited, the flush came, and then they bet.",
              },
            },
            twists: [
              {
                id: "checks",
                changes: "action",
                from: "start",
                say: "They **check** instead.",
                table: { spot: leadChecked },
                question: {
                  id: "checks",
                  think: "choose",
                  concepts: ["thin-value", "capped"],
                  kind: "act",
                  prompt: "You're in position with top pair, top kicker.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Safe. You've just learned they probably haven't got it, though, and king-queen would pay.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.3,
                      verdict: "best",
                      why: "Worse queens, jacks and nines can still pay $120.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "$800 with one pair for value? Only sets call that.",
                    },
                  ],
                  explain:
                    "A fold and a value bet, with the same two cards, on the same board. Their action was the only thing that moved.",
                },
                shift:
                  "Your hand didn't change and neither did the scary card. The flushes went from nearly all of it to hardly any.",
              },
              {
                id: "checked-through",
                changes: "action",
                from: "start",
                say: "Go back. The flop **and** turn were checked through. Now the [2s], and they bet $90 into $147.",
                table: { spot: leadCheckedThrough },
                question: {
                  id: "checked-through",
                  think: "choose",
                  concepts: ["giving-rope", "stab"],
                  kind: "act",
                  prompt: "$90 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You haven't bet since before the flop. As far as they know you've got ace-king.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Queens, nines, tens, nothing. They've got a wide range and an empty-looking pot.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "Flushes are still in there, and they're the hands that would play on.",
                    },
                  ],
                  explain:
                    "They have the flushes here as well. They also have everything that would have folded to your two bets, and a reason to bet it. You need 28%, and against all of that top pair, top kicker wins something like half the time.",
                },
                shift:
                  "Same card, same flushes. This time you'd shown no strength, so betting didn't take any courage, and a bet that takes no courage says a lot less.",
              },
              {
                id: "nut-flush",
                changes: "cards",
                from: "start",
                say: "Back to the $250 lead. You have [As Ts].",
                table: { spot: leadNutFlush },
                question: {
                  id: "nut-flush",
                  think: "choose",
                  concepts: ["value-bet", "inelastic"],
                  kind: "act",
                  prompt: "They've got a flush. You've got the best one.",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You both know they like their hand. Let them pay for it.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.4,
                      verdict: "fine",
                      why: "It gets called. So would the rest.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "best",
                      why: "Nobody waits three streets for a flush and then folds it.",
                    },
                  ],
                  explain:
                    "$800 in total. The read that made ace-queen an easy fold makes this an easy shove: they have it, and they aren't letting go.",
                },
                shift:
                  "The read stayed exactly the same. It's only good news or bad news depending on what you're holding.",
              },
            ],
            lesson:
              "After you've bet twice, their lead says “I got there”. Fold what loses to that and shove what beats it. If you haven't bet, it doesn't say much at all.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "A tiny lead before you've done anything is a check with a tip. Raise your good hands.",
    "You bet twice, the draw comes, they lead big: they've nearly always got it. Even a set can go.",
    "If this person leads when they get there, a check means they probably didn't. Bet thin. Bluff big only if they fold pairs.",
    "None of that counts if you hadn't been betting.",
  ],
  drills: [
    {
      id: "tiny-lead",
      table: { spot: tinyLeadTopPair },
      tags: {
        level: 1,
        players: ["station"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["donk-bet", "station", "value-bet"],
          kind: "act",
          prompt: "You raised ace-jack. On [Jh 8c 4h] the station slides out $5 into $22.",
          options: [
            { id: "fold", act: "fold", verdict: "wrong", why: "To five dollars, with top pair?" },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "They bet a little and then they call. You've been handed a customer.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.75,
              verdict: "best",
              why: "Eights, hearts, worse jacks and queen-ten all come along for the ride.",
            },
          ],
          explain:
            "Pretend they checked. You'd have bet about $17. Raise by about that much instead.",
        },
      ],
    },
    {
      id: "set-of-sevens",
      table: { spot: sevensSet },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "river-card",
          think: "read",
          concepts: ["open-ender", "set"],
          kind: "choice",
          prompt:
            "[Ts 9d 7s 2c 8h]. You've bet twice with a set. Which hands does the [8h] turn into a straight?",
          options: [
            {
              id: "exact",
              label: "Only jack-six and other odd ones",
              verdict: "wrong",
              why: "Look at the board: 7-8-9-T. How many cards do they need?",
            },
            {
              id: "any",
              label: "Anything with a jack or a six",
              verdict: "best",
              why: "One card does it. Q-J, K-J, A-6, 7-6, J-9: all of them.",
            },
            {
              id: "none",
              label: "None. Straights were already there with J-8",
              verdict: "wrong",
              why: "That one was. It just got a lot of company.",
            },
          ],
          explain:
            "Four in a row on the board. It's one of the worst cards in the deck for you, and one of the best for somebody who'd been calling.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["donk-bet", "bluff-catcher"],
          kind: "act",
          prompt:
            "They've checked to the raiser on every flop tonight. Now they lead $90 into $121.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Three sevens beats two pair and nothing. Two pair checks this.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need 30%. A few ten-nines aren't enough of an answer to all those jacks.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "They have a jack. You're asking them to put more in with it.",
            },
          ],
          explain:
            "It hurts because it was the best hand for two streets. But “I had a set” is history.",
        },
      ],
    },
    {
      id: "sevens-checked",
      table: { spot: sevensSetChecked },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "whats-left",
          think: "read",
          concepts: ["capped"],
          kind: "choice",
          prompt:
            "Same river, and they check. $121 in the middle. What does that do to all those jacks?",
          options: [
            {
              id: "trap",
              label: "Nothing. They could be trapping",
              verdict: "wrong",
              why: "Someone could. This person's river straights are usually in a hurry to bet, in case you check.",
            },
            {
              id: "fewer",
              label: "Makes them much less likely, though not gone",
              verdict: "best",
              why: "A one-card straight worries that you'll check behind. A lot of them lead.",
            },
            {
              id: "gone",
              label: "They're gone. Bet big",
              verdict: "wrong",
              why: "“Mostly gone” is as far as you can go. Someone with a six might be scared of the jacks.",
            },
          ],
          explain:
            "Checks are weaker evidence than bets. People lead with their very best hands and hesitate with their fairly good ones.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["thin-value"],
          kind: "act",
          prompt: "You have three sevens. Now what?",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You win about two times in three if you turn them over now. A bet mostly changes who's left.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Right against somebody who calls with any ten. Most people fold one pair on this board, even for $40.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Who calls the pot here with less than a straight?",
            },
          ],
          explain:
            "Compare it with ace-queen and the third spade. There, king-queen and jacks could look at $120 and pay. Here every worse hand is looking at four to a straight, and the hands that aren't scared have a jack or a six. Their check took some of those away, but it didn't make anybody worse want to call.",
        },
      ],
    },
    {
      id: "had-i-shown",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["donk-bet", "giving-rope"],
          kind: "sort",
          prompt:
            "Each time they lead the river for two-thirds of the pot. Had you shown strength?",
          buckets: [
            { id: "yes", label: "Yes: believe it" },
            { id: "no", label: "No: look closer" },
          ],
          items: [
            { id: "bet-bet", label: "You bet the flop and turn", in: "yes" },
            { id: "check-check", label: "You checked both", in: "no" },
            {
              id: "3bet-check",
              label: "You re-raised before the flop, then checked twice",
              in: "no",
              why: "That re-raise was a long time ago. Two checks later, most people have forgotten it.",
            },
            {
              id: "check-bet",
              label: "You checked the flop and bet the turn big, they called",
              in: "yes",
            },
            { id: "limp", label: "Nobody raised and nobody's bet", in: "no" },
          ],
          explain:
            "“No” doesn't mean call. It means the automatic fold isn't there, so go through the four questions.",
        },
      ],
    },
    {
      id: "into-three",
      table: { spot: leadIntoThree },
      tags: {
        level: 2,
        players: ["rec", "station"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["multiway", "donk-bet"],
          kind: "choice",
          prompt:
            "Four of you see [Th 8h 5c]. The big blind bets $30 into $41, with you, another rec and a station all behind them. What does that say?",
          options: [
            {
              id: "hope",
              label: "A weak pair looking for a cheap card",
              verdict: "wrong",
              why: "$30 with a station still to act isn't cheap.",
            },
            {
              id: "real",
              label: "A real hand, or a really big draw",
              verdict: "best",
              why: "Three people could call or raise. You don't walk into that with a five.",
            },
            {
              id: "habit",
              label: "Not much, people bet all sorts multiway",
              verdict: "wrong",
              why: "It's the other way round. They'd bet all sorts at one person.",
            },
          ],
          explain:
            "Same chips as a heads-up lead, three times the nerve. Count the people it had to get past.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["multiway", "pot-odds"],
          kind: "act",
          prompt: "You have [9c 9s], and two people behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Behind every ten, two pair and set, and only a bit ahead of the draws. And someone might raise.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need 30% and have about 22, before the other two get a say.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "If they lead into three people, they aren't folding to one of you.",
            },
          ],
          explain:
            "Heads-up, against a $6 lead, nines are a raise. Same pair here and it's a fold. With [Ac Tc] you'd call and see what the others do.",
        },
      ],
    },
    {
      id: "reraised-lead",
      table: { spot: jacksReraised },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["donk-bet", "3-bet-pot", "overpair"],
          kind: "act",
          prompt: "You re-raised jacks. On [Td 6c 4h] they lead $35 into $67.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "It's a real hand, and the most common one is a ten or a pair under it.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Ahead of ace-ten, nines and eights, behind queens and sets. In position, that's a call.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "Nines fold, sets don't, and ace-ten was going to bet again anyway.",
            },
          ],
          explain:
            "“Strength” doesn't mean fold. It means don't treat it like the $6 one. You win about 60% here and need 26%. If they fire again on the turn, bigger, think again.",
        },
      ],
    },
    {
      id: "king-ten-bluff",
      table: { spot: kingTenMissed },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "target",
          think: "predict",
          concepts: ["capped", "fold-equity"],
          kind: "sort",
          prompt:
            "You have [Kd Td]. They called twice and checked the [2s]. If you bet about $300, who goes?",
          buckets: [
            { id: "folds", label: "Mostly folds" },
            { id: "calls", label: "Mostly calls" },
          ],
          items: [
            { id: "nines", label: "A-9, T-9 suited", hands: "A9s, T9s", in: "folds" },
            { id: "pairs", label: "J-J, T-T, 7-7", hands: "JJ, TT, 77", in: "folds" },
            {
              id: "high",
              label: "A-J suited, not spades: a gutshot that missed",
              hands: "AhJh, AdJd, AcJc",
              in: "folds",
              why: "There's hardly any ace-high. Who calls $50 and then $80 with nothing but an ace?",
            },
            {
              id: "queens",
              label: "A-Q, K-Q, Q-J suited",
              hands: "AQ, KQ, QJs",
              in: "calls",
              why: "Some fold. Don't count on it.",
            },
            { id: "sets", label: "9-9, 8-8, 3-3", hands: "99, 88, 33", in: "calls" },
          ],
          explain:
            "23 go and 33 stay. That's 41%, and $300 has to work about 42% of the time. It's tempting to add all their ace-kings to the folds. Ask whether those would still be here: they'd have had to call $50 and $80 with ace-high.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff", "capped"],
          kind: "act",
          prompt: "$407 in the middle, king-high, their check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You'll lose, but it's free. The count comes up a little short, and that's with every pair under the queen folding.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.3,
              verdict: "wrong",
              why: "$120 is the price a pair says yes to. That's what you'd bet with ace-queen.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$800 has to work two times in three. For that you'd need most of their queens to go, and you've seen them fold jacks, not queens.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "fine",
              why: "No flush, most likely, and you've seen them fold jacks to this. If a few of the queens go too, it makes money. You haven't seen that part.",
            },
          ],
          explain:
            "Two reads point towards a bluff. The missing lead took out the hands that would have snapped you off, and the folded jacks say the small pairs can go. What's missing is the queens. See this person let go of king-queen on a river like this and the bluff is on. Until then, check and lose quietly.",
        },
      ],
    },
    {
      id: "habit",
      table: { spot: habitLeader },
      tags: {
        level: 1,
        players: ["whale"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["whale", "donk-bet"],
          kind: "act",
          prompt:
            "Seven of the last eight flops they've bet out, and shown bottom pair, a gutshot and king-high. $15 into $21, and you have [Ad 9d] on [9s 5h 3c].",
          options: [
            { id: "fold", act: "fold", verdict: "wrong", why: "To the eighth one?" },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "They'll bet again, which is nice. You do let every overcard come for cheap.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.7,
              verdict: "best",
              why: "They like to put money in with nothing much. Top pair, top kicker is when you help.",
            },
          ],
          explain:
            "When someone does it with everything, the lead has no news in it. Go back to what you know: a whale, a wide range, and you with the best of it.",
        },
      ],
    },
    {
      id: "what-check-means",
      tags: { level: 2 },
      questions: [
        {
          id: "two-people",
          think: "read",
          concepts: ["read", "capped"],
          kind: "choice",
          prompt:
            "You've bet the flop and turn. The flush card comes and they check. Which of these people has told you they *haven't* got it?",
          options: [
            {
              id: "leader",
              label: "The rec who's led out both times they got there tonight",
              verdict: "best",
              why: "You know what they do with it, and they didn't.",
            },
            {
              id: "trapper",
              label: "The rec who checked a full house to you an hour ago",
              verdict: "wrong",
              why: "Their check is where the good hands live.",
            },
            {
              id: "reg",
              label: "The reg who checks every river to the bettor",
              verdict: "wrong",
              why: "If they check everything, a check says nothing. It might well be a flush.",
            },
          ],
          explain:
            "A check only removes the hands that person would have bet. No habit, no information.",
        },
      ],
    },
    {
      id: "explain-lead",
      table: { spot: lead },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "3bet",
        multiway: false,
      },
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["donk-bet", "underbluff"],
          kind: "say",
          prompt:
            "Your friend folds nothing. He says: “He bet into you. Donk bets are weak.” Explain this $250 one to him in a few sentences.",
          model:
            "“They're weak when nobody's shown anything. I re-raised, bet the flop and bet the turn, and he checked to me every time. Then the third spade comes and *that's* when he wants to bet $250. If he had a set or king-queen he'd check again. He's worried I'll check behind his flush.”",
          points: [
            "You said you'd been showing strength",
            "You pointed out he'd passed up two earlier leads",
            "You mentioned which card came",
            "You said what his other good hands would do",
          ],
          explain:
            "If you can explain it to a friend who doesn't fold, you'll believe it yourself when it's your $250.",
        },
      ],
    },
  ],
};
