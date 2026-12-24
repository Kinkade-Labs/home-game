import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { aceQueen, aceQueenRec, aceQueenSmall, aceQueenTurnChecked, ninesStab } from "./spots";

const nitTriple: Spot = {
  id: "facing-bets.king-queen-nit-triple",
  hero: "BTN",
  cards: "Ks Qh",
  villains: {
    CO: {
      type: "nit",
      notes: "Tight, patient, and bets when they've got it.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Kd 9d 4s", acts: "CO bet 12, BTN call" },
    turn: { card: "7c", acts: "CO bet 35, BTN call" },
    river: { card: "2h", acts: "CO bet 90" },
  },
};
const regSeen: Spot = {
  id: "facing-bets.queen-jack-reg-triple",
  hero: "BTN",
  cards: "Qs Js",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Last week you called them on a river and they had nine-eight of a suit that missed. Then it happened again on Thursday.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Qh Tc 5h", acts: "CO bet 12, BTN call" },
    turn: { card: "3d", acts: "CO bet 30, BTN call" },
    river: { card: "2s", acts: "CO bet 65" },
  },
};
const recStack: Spot = {
  id: "facing-bets.ace-jack-rec-stack",
  hero: "BTN",
  cards: "Ad Jc",
  villains: { HJ: { type: "rec" } },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Js 7h 4s", acts: "HJ bet 20, BTN call" },
    turn: { card: "2d", acts: "HJ bet 45, BTN call" },
    river: { card: "9c", acts: "HJ allin" },
  },
};
const stationLead: Spot = {
  id: "facing-bets.king-ten-station-leads",
  hero: "BTN",
  cards: "Kc Tc",
  villains: { BB: { type: "station", notes: "Has called eleven bets tonight and made none." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks Td 6s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "8s", acts: "BB bet 100" },
  },
};
const whaleStab: Spot = {
  id: "facing-bets.ace-six-whale-stab",
  hero: "BTN",
  cards: "Ac 6c",
  villains: {
    BB: { type: "whale", notes: "Bet a river an hour ago with queen-high and laughed about it." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks 9h 6d", acts: "BB check, BTN check" },
    turn: { card: "3s", acts: "BB check, BTN check" },
    river: { card: "2h", acts: "BB bet 15" },
  },
};
const strangerPot: Spot = {
  id: "facing-bets.tens-stranger-pot-bet",
  hero: "HJ",
  cards: "Td Tc",
  villains: { BTN: { type: "unknown", notes: "Sat down ten minutes ago." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "9d 6d 3s", acts: "HJ bet 15, BTN call" },
    turn: { card: "Kc", acts: "HJ check, BTN bet 35, HJ call" },
    river: { card: "2h", acts: "HJ check, BTN bet 110" },
  },
};

export const wouldThey: Lesson = {
  id: "facing-bets.would-they",
  title: "Could they? Would they?",
  asks: "They *could* be bluffing. Are they?",
  summary: "The deck says what they could be bluffing with. The person says whether they do.",
  teaches: ["bluff-catcher", "underbluff", "giving-rope"],
  steps: [
    {
      id: "the-shove",
      title: "$300, and a flush card",
      table: { spot: aceQueen },
      blocks: [
        {
          kind: "text",
          text: "$2/$5. Ace-queen on [Qs Jd 9d]. You bet $20, then $50 when the [5h] came, and the big blind called both. The river is the [3d] and they shove $300 into $182.\n\nThe diamonds got there. Your stomach has an opinion. Park it, because first there's something to notice about the two calls. This is a {maniac} who raises big hands and big draws the moment they get them.",
        },
        {
          kind: "question",
          question: {
            id: "what-calls-removed",
            think: "read",
            concepts: ["maniac", "range"],
            kind: "choice",
            prompt:
              "They didn't raise the flop or the turn. What does that make *less* likely now?",
            options: [
              {
                id: "weak",
                label: "Weak straight draws and little diamonds",
                verdict: "wrong",
                why: "Those are the hands that just call. They're what's left.",
              },
              {
                id: "strong",
                label: "Sets, two pair, and the ace-high flush draw with extras",
                verdict: "best",
                why: "They had two chances to raise with those, and raising is their favourite thing.",
              },
              {
                id: "nothing",
                label: "Nothing. Calling twice looks strong",
                verdict: "wrong",
                why: "From a nit, maybe. From somebody who raises when they like it, two calls mean they didn't love it.",
              },
            ],
            explain:
              "People who can't help raising tell you something when they don't. The very best hands are mostly gone from here. Not all of them, and the flush that just arrived is real. But the top's been trimmed.",
          },
        },
      ],
    },
    {
      id: "could",
      title: "First column: could they?",
      table: { spot: aceQueen },
      blocks: [
        {
          kind: "text",
          text: "So what's in this person's hand? Not what you fear, and not what you hope. Everything that calls a raise, calls $20 and calls $50, and is looking at that [3d] now.",
        },
        {
          kind: "question",
          question: {
            id: "river-hands",
            think: "read",
            concepts: ["combo", "bluff-catcher"],
            kind: "sort",
            prompt: "Sort what they turn up with. The count is how many of each they can have.",
            buckets: [
              { id: "beats", label: "Beats you" },
              { id: "nothing", label: "Missed, has nothing" },
              { id: "pair", label: "A worse pair" },
            ],
            items: [
              {
                id: "flushes",
                label: "Two diamonds they just called with, ace-high down to five-high",
                hands:
                  "Ad8d, Ad7d, Ad6d, Ad5d, Ad4d, Ad2d, Kd8d, Kd7d, Kd6d, Kd5d, Kd4d, Kd2d, Td7d, 8d7d, 8d6d, 7d6d, 7d5d, 6d5d, 6d4d, 5d4d",
                in: "beats",
              },
              {
                id: "straights",
                label: "T-8, half the time (they'd often have raised it)",
                hands: "T8o:0.5",
                in: "beats",
              },
              {
                id: "tens",
                label: "A ten with a small card: T-7, T-6, T-4",
                hands: "T7o, Ts7s, Th7h, Tc7c, Ts6s, Th6h, Tc6c, Ts4s, Th4h, Tc4c",
                in: "nothing",
                why: "9-T-J-Q: open-ended for two streets, and now ten-high.",
              },
              {
                id: "eights",
                label: "8-7, half the time (only a {gutshot}, so some folded the turn)",
                hands: "87o:0.5, 8s7s:0.5, 8h7h:0.5, 8c7c:0.5",
                in: "nothing",
                why: "A ten would have done it. Eight-high.",
              },
              {
                id: "pairs",
                label: "J-8, J-7, 9-8, 9-7, Q-8, Q-7",
                hands: "J8, J7s, J7o, 98o, 97o, Q8o, Q7o",
                in: "pair",
              },
            ],
            explain:
              "26 beat you. About 28 have nothing at all. The worse pairs mostly check and hope to win for free, so leave them out. That 28 is the **could** column: hands they could be bluffing with. It comes from what this person plays before the flop and what they'll call $50 with. Somebody who folds ten-six and lets gutshots go has a much shorter one.",
          },
        },
      ],
    },
    {
      id: "would",
      title: "Second column: would they?",
      table: { spot: aceQueen },
      blocks: [
        {
          kind: "text",
          text: "Now the part that isn't about the deck. Of those 28, how many does *this person* push in for $300?\n\nMost people, most of the time: hardly any. They look at ten-high, look at the pot, sigh, and check. Holding a missed draw is common. Betting it is a personality trait. At $1/$2 and $2/$5 people hold missed draws far more often than they bet them, and the bigger the bet the wider that gap gets.\n\nSo don't ask “could they have ten-seven?”. Yes. Ask four things, in this order.",
        },
        {
          kind: "compare",
          head: ["Ask", "The maniac", "A friendly rec"],
          rows: [
            ["**1.** Is there anything to bluff with?", "28 hands with nothing", "Nearly as many"],
            [
              "**2.** Do they bluff like this?",
              "It's the thing that makes them a maniac",
              "Hardly ever, and not for this much",
            ],
            ["**3.** Did I give them a reason?", "Doesn't need one", "You bet twice. No"],
            [
              "**4.** Does this size look like it?",
              "Shoves both kinds",
              "Their bluffs are small and shy",
            ],
          ],
          note: "The first row is the only one about cards.",
        },
        {
          kind: "question",
          question: {
            id: "which-row",
            think: "read",
            concepts: ["underbluff", "read"],
            kind: "choice",
            prompt:
              "Swap one player for the other. How many of the 28 *possible* bluffs disappear?",
            options: [
              {
                id: "most",
                label: "Most of them. The rec doesn't get here with ten-seven",
                verdict: "wrong",
                why: "A rec calls with ten-seven too. An open-ended draw is exactly what they call with.",
              },
              {
                id: "none",
                label: "Hardly any. They still hold them. They just check",
                verdict: "best",
                why: "A rec plays a few less of the worst tens. The big change is what happens to the rest on the river.",
              },
              {
                id: "half",
                label: "About half",
                verdict: "wrong",
                why: "That mixes the two questions together. Count the cards first, then think about the person.",
              },
            ],
            explain:
              "This is where most bad calls come from. Somebody lists the missed draws, sees a long list, and calls. The list was right. It was the wrong list.",
          },
        },
      ],
    },
    {
      id: "why-people-check",
      title: "Why most of them get checked",
      table: { spot: aceQueenRec },
      blocks: [
        {
          kind: "text",
          text: "It helps to sit in their chair for a minute. You're the rec. You have ten-seven, you called $20 and $50, and you missed.\n\nThe other person has bet twice. They obviously like something. Your last $300 is in front of you. If you shove and get called, you have to turn over ten-high with everybody watching, and explain it. If you check, you lose the $90 you've already said goodbye to.\n\nSo you check. Nearly everyone does. They're not bad at poker. Bluffing big is unpleasant, and checking is free.",
        },
        {
          kind: "question",
          question: {
            id: "what-makes-it-easier",
            think: "read",
            concepts: ["underbluff", "giving-rope"],
            kind: "choice",
            prompt: "Still in that chair. What would make you most likely to go for it?",
            options: [
              {
                id: "scarier",
                label: "An even scarier river card",
                verdict: "wrong",
                why: "It helps the story. It doesn't change who you're telling it to, or how much it costs.",
              },
              {
                id: "weak",
                label: "They'd checked twice, and it only took $25",
                verdict: "best",
                why: "Now they look like they don't want it, and being wrong costs lunch.",
              },
              {
                id: "more-draws",
                label: "More draws having missed",
                verdict: "wrong",
                why: "You only have the one hand. You don't know or care how many other draws there were.",
              },
            ],
            explain:
              "Look at the draws again. “So many draws missed” is a reason *you* think of when you're calling. It never crosses the mind of the person holding one. They bluff when it's cheap and when you look like you'll fold.",
          },
        },
      ],
    },
    {
      id: "price-it",
      title: "How many of them do you need?",
      table: { spot: aceQueen },
      blocks: [
        {
          kind: "math",
          title: "$300 to win $482",
          lines: [
            { say: "The price", sum: "300 / (482 + 300)", is: 38, unit: "%" },
            { say: "If they shove all 28 with nothing", sum: "28 / (26 + 28)", is: 52, unit: "%" },
            { say: "If they shove half", sum: "14 / (26 + 14)", is: 35, unit: "%" },
            { say: "If they shove one in ten", sum: "3 / (26 + 3)", is: 10, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "So it's a call if they fire a bit more than half of what they missed with: 16 of the 28. Now you've got something to judge. Not “is he bluffing?”, but “does this person shove ten-seven here more often than they check it?”\n\nThat's a question about a person, and you can have a decent guess at it. Somebody who shoves rivers with good hands and bad ones alike isn't checking many of their misses.",
        },
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["maniac", "bluff-catcher"],
            kind: "act",
            prompt:
              "They shove rivers with all sorts. You haven't seen this one do it with a flush card out. Over to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "The flush card did come, and you're leaning on what maniacs do and not on anything you've seen here. If they slow down when a draw gets there, this is right.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need them to fire a bit more than half of what missed. Not checking is what this person is known for.",
              },
            ],
            explain:
              "You'll lose this fairly often, and it'll be a flush, and somebody will say “well, the diamonds came”. It's close, and it's only a call because of who it is. Whatever they turn over, remember it. The next one won't be as much of a guess.",
          },
        },
      ],
    },
    {
      id: "same-shove-rec",
      title: "The same shove, from a nicer person",
      table: { spot: aceQueenRec },
      blocks: [
        {
          kind: "text",
          text: "Everything's the same but the seat. This is a sociable rec who hasn't turned over a river bluff. They called $20, called $50, and pushed.",
        },
        {
          kind: "question",
          question: {
            id: "rec-move",
            think: "choose",
            concepts: ["rec", "underbluff"],
            kind: "act",
            prompt: "$300 to call with ace-queen.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "They hold the ten-sevens as well. They'd have checked them.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You'd need this person to shove ten-high more often than they check it. Can you picture it?",
              },
            ],
            explain:
              "You showed strength twice and they put their whole stack in on the scariest card in the deck. A rec doing that has a flush, or a straight that's stopped being nervous. It's a fold with top pair, top kicker, and it isn't close.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“There are so many draws”",
          text: "There are. You've proved they *could* be bluffing, which was never in doubt. Before you call, say the other half out loud: “…and this person bets them.” If your voice goes up at the end, fold.",
        },
      ],
    },
    {
      id: "a-reason",
      title: "Did you give them a reason?",
      table: { spot: ninesStab },
      blocks: [
        {
          kind: "text",
          text: "The third question works backwards from what *you* did. A bluff has to start somewhere, and people mostly start one when nobody seems to want the pot.\n\n$1/$2. You raise with [9h 9c], a rec calls, the flop is [Qs 8s 4d], and it goes check, check. The turn goes check, check. On the river, [3c], they bet $11 into $21.\n\nThis is the same sort of player who'd never shove a stack at you. But look at what they've seen.",
        },
        {
          kind: "question",
          question: {
            id: "stab-move",
            think: "choose",
            concepts: ["giving-rope", "stab", "bluff-catcher"],
            kind: "act",
            prompt: "$11 to call, with a pair of nines under the queen.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You checked twice. You told them it was free, and now somebody's helping themselves.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "A small bet, after two checks, on a board where spades and straights all missed.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "Everything you beat goes away. Everything that beats you stays.",
              },
            ],
            explain:
              "They could have 60-odd missed hands: spades, J-T, T-9, 7-6. The queens and threes come to about 30. If just one in four of the missed ones takes a stab, you're good about a third of the time, and the price is 26%. The strange thing about live poker: you often fold top pair to a shove and call with a small pair to a stab, on the same night, against the same person.",
          },
        },
      ],
    },
    {
      id: "when-they-do",
      title: "When ordinary people bluff",
      blocks: [
        {
          kind: "text",
          text: "It isn't that recs don't bluff. They do it at particular times. Learn those and you'll call more *and* fold more.",
        },
        {
          kind: "question",
          question: {
            id: "more-less",
            think: "read",
            concepts: ["underbluff", "giving-rope", "population-read"],
            kind: "sort",
            prompt:
              "An ordinary rec bets the river. Does each of these make a bluff more likely or less?",
            buckets: [
              { id: "more", label: "More likely" },
              { id: "less", label: "Less likely" },
            ],
            items: [
              { id: "checked-twice", label: "You checked the flop and the turn", in: "more" },
              { id: "small", label: "It's half the pot, into a small pot", in: "more" },
              {
                id: "bet-twice",
                label: "You bet the flop and the turn",
                in: "less",
                why: "You've told them you have something. Few people bluff at that.",
              },
              {
                id: "raise",
                label: "It's a raise",
                in: "less",
                why: "The rarest bluff there is at these stakes.",
              },
              { id: "stack", label: "It's most of their stack", in: "less" },
              {
                id: "completed",
                label: "The obvious draw just came in",
                in: "less",
                why: "The hands you wanted to be missed are now made.",
              },
              { id: "missed", label: "The obvious draw just missed", in: "more" },
              {
                id: "crowd",
                label: "Three other people are still in",
                in: "less",
                why: "You'd have to be brave three times over.",
              },
            ],
            explain:
              "Small, late, after you've looked weak: suspicious. Big, into strength, on the scary card: believe it. A solver would bluff in all of these spots at some rate. People leave the big ones out, which is why folding to them is so cheap.",
          },
        },
        {
          kind: "text",
          text: "One thing beats all of that: having seen it. If you called this person last month and they turned over air in this exact spot, use that. If they *showed* you a bluff after you folded, be careful. It's real, so you know they can. But they picked it, and you'll never see the ones they didn't show.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Same ace-queen, four nights",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-queen",
            title: "Top pair and a river bet",
            start: {
              table: { spot: aceQueen },
              question: {
                id: "start",
                think: "choose",
                concepts: ["maniac", "bluff-catcher"],
                kind: "act",
                prompt: "The maniac shoves $300 on the third diamond.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "fine",
                    why: "It's close, and the flush did get there.",
                  },
                  { id: "call", act: "call", verdict: "best", why: "Could, and would." },
                ],
                explain:
                  "The price needs a bit more than half of their misses to shove, and this is somebody who hates checking.",
              },
            },
            twists: [
              {
                id: "rec",
                changes: "player",
                from: "start",
                say: "It's the **rec** again.",
                table: { spot: aceQueenRec },
                question: {
                  id: "rec",
                  think: "read",
                  concepts: ["rec", "underbluff"],
                  kind: "choice",
                  prompt: "Which answer sinks the call?",
                  options: [
                    {
                      id: "none",
                      label: "There's nothing on this board to bluff with",
                      verdict: "wrong",
                      why: "There's loads. T-7 and 8-7 both missed.",
                    },
                    {
                      id: "do-they",
                      label: "They don't bluff like this",
                      verdict: "best",
                      why: "Everything else could be argued. This can't.",
                    },
                    {
                      id: "price",
                      label: "The price got worse",
                      verdict: "wrong",
                      why: "It's 38% in both. The price doesn't know who's betting.",
                    },
                  ],
                  explain:
                    "Same 26 hands ahead of you. The 28 behind you turned into two or three.",
                },
                shift:
                  "The cards, the count and the price are identical. The person emptied the second column.",
              },
              {
                id: "ninety",
                changes: "size",
                from: "start",
                say: "Back to the maniac. They bet **$60** instead of everything.",
                table: { spot: aceQueenSmall },
                question: {
                  id: "ninety",
                  think: "choose",
                  concepts: ["pot-odds", "thin-value"],
                  kind: "act",
                  prompt: "$60 into $182.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You need to win one time in five.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Now K-Q and Q-T are betting for value too, on top of the rubbish.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "Flushes call, ten-high folds, and king-queen starts to think. Take the pot you've got.",
                    },
                  ],
                  explain:
                    "The size let some hands you beat back in: worse queens that would never shove but are happy to bet $60. And the price dropped from 38% to 20%. It's the easier call of the two, though nobody will remember it.",
                },
                shift:
                  "You still call, for a different reason. Against $300 you were only beating bluffs. Against $60 you beat some of the value as well.",
              },
              {
                id: "turn-checked",
                changes: "action",
                from: "start",
                say: "This time you **checked the turn**. The river's the [3d] and they bet $80 into $82.",
                table: { spot: aceQueenTurnChecked },
                question: {
                  id: "turn-checked",
                  think: "read",
                  concepts: ["giving-rope", "maniac"],
                  kind: "choice",
                  prompt: "What did your check do to their range?",
                  options: [
                    {
                      id: "stronger",
                      label: "Made it stronger. They get to the river with more flushes",
                      verdict: "wrong",
                      why: "They kept all their flush draws when you bet, too. What you kept in this time is everything else.",
                    },
                    {
                      id: "wider",
                      label: "Kept the junk in, and told them you don't have much",
                      verdict: "best",
                      why: "King-eight and seven-four were folding to $50. Now they're here, and they've got an idea.",
                    },
                    {
                      id: "same",
                      label: "Nothing. They call the turn with everything anyway",
                      verdict: "wrong",
                      why: "Even they fold king-high to a real bet now and then. More hands got here for free.",
                    },
                  ],
                  explain:
                    "More rubbish, and a reason to bet it. You need 33% and it's a quick call. With this player the check is worth doing on purpose; that's called {giving-rope}.",
                },
                shift:
                  "Same person, same river card, smaller pot. The diamonds are as likely as before. The nothing got much bigger.",
              },
            ],
            lesson:
              "Four bets, and the board was no help with any of them. The answer was in who bet, how much, and what you'd shown them first.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "“They could have missed” is about the deck. “They'd bet it” is about them. You need both.",
    "Anything to bluff with? Do they do this? Did I give them a reason? Does this size look like it?",
    "Ordinary people bluff small, after you've looked weak. Big bets into strength are what they look like.",
    "A bluff you paid to see is evidence. One they showed you for free is evidence they picked.",
  ],
  drills: [
    {
      id: "could-or-would",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["read", "combo"],
          kind: "sort",
          prompt:
            "Which of these tells you what they *could* have, and which tells you what they *do*?",
          buckets: [
            { id: "could", label: "Could" },
            { id: "would", label: "Would" },
          ],
          items: [
            { id: "spades", label: "The spade draw didn't come in", in: "could" },
            {
              id: "called",
              label: "I called them on a river last week and saw jack-high",
              in: "would",
            },
            { id: "sixteen", label: "There are sixteen ways to have king-ten", in: "could" },
            {
              id: "checks",
              label: "They've checked three missed draws tonight that I know of",
              in: "would",
            },
            { id: "ace", label: "I don't have the ace of spades, so they might", in: "could" },
            {
              id: "calls-flops",
              label: "They call flops with any two cards, so they arrive with a lot of junk",
              in: "could",
              why: "Tempting to call this one “would”. But it's about how junk gets to the river, not what they do with it there.",
            },
          ],
          explain:
            "You need something from both lists before you put money in. A pile of “could” isn't half a “would”.",
        },
      ],
    },
    {
      id: "nit-three-streets",
      table: { spot: nitTriple },
      tags: {
        level: 1,
        players: ["nit"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "bluffs-there",
          think: "read",
          concepts: ["flush-draw", "nit"],
          kind: "choice",
          prompt:
            "[Ks Qh] on [Kd 9d 4s 7c 2h]. Is there anything here a nit *could* be bluffing with?",
          options: [
            {
              id: "yes-few",
              label: "A few: ace-queen or queen-jack of diamonds",
              verdict: "best",
              why: "Right. Call it five hands.",
            },
            {
              id: "none",
              label: "Nothing. Every draw came in",
              verdict: "wrong",
              why: "The diamonds didn't.",
            },
            {
              id: "loads",
              label: "Loads. There were two diamonds on the flop",
              verdict: "wrong",
              why: "They'd have to raise it before the flop first. A nit's suited hands are a short list.",
            },
          ],
          explain: "So there's something to bluff with, just not much. Keep going.",
        },
        {
          id: "capable",
          think: "read",
          concepts: ["nit", "underbluff"],
          kind: "choice",
          prompt: "Bet, bet, and now $90 into $117. How many of those five does a nit fire?",
          options: [
            {
              id: "all",
              label: "All five, or they'd never win a pot",
              verdict: "wrong",
              why: "They win pots. They do it with aces.",
            },
            {
              id: "maybe-one",
              label: "One, on an adventurous day",
              verdict: "best",
              why: "Nits check their misses. One is being generous.",
            },
            {
              id: "half",
              label: "Two or three. Everybody bluffs sometimes",
              verdict: "wrong",
              why: "“Everybody” isn't sitting there. This one is.",
            },
          ],
          explain:
            "Ace-king, aces, kings, nines, fours: 21 hands beat you. You'd need nine bluffs to call and they've got five, before you ask about nerve.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "bluff-catcher"],
          kind: "act",
          prompt: "$90 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Top pair, second-best kicker, in front of three bets from a nit. It's a routine fold.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Which hand are you calling to beat? K-J didn't bet three times.",
            },
          ],
          explain: "If you've been calling here “to keep them honest”, they already were.",
        },
      ],
    },
    {
      id: "reg-three-streets",
      table: { spot: regSeen },
      tags: {
        level: 2,
        players: ["reg"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "bluffs-there",
          think: "read",
          concepts: ["open-ender", "combo"],
          kind: "pick",
          prompt: "[Qs Js] on [Qh Tc 5h 3d 2s]. Which of these missed and could be bluffing?",
          options: [
            {
              id: "kj",
              label: "[Kd Jd]",
              right: true,
              why: "Open-ended on the flop, king-high now.",
            },
            { id: "87", label: "[8h 7h]", right: true },
            {
              id: "aj",
              label: "[Ah Jh]",
              right: true,
              why: "Flush draw and a gutshot, both missed.",
            },
            {
              id: "a5",
              label: "[Ah 5s]",
              right: false,
              why: "Not a natural hand to bet twice, and it has a pair.",
            },
            { id: "tt", label: "[Ts Td]", right: false, why: "That's a set." },
          ],
          explain:
            "About 11 heart draws, a dozen K-Js, a few J-9s. Two dozen hands with nothing, against about 36 that beat you, or a few more if they bet two pair here as well.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["read", "bluff-catcher"],
          kind: "act",
          prompt:
            "$65 into $107. You've called this person on two rivers and seen a missed draw both times.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Against the room it's right. Here you've got two hands, on other boards, and you need about 15 of the two dozen to be firing.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You need 27% of these bets to be nothing. You've paid to see two of this person's river bets and both were.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "You only beat the bluffs, and they don't call raises.",
            },
          ],
          explain:
            "The hand hasn't got better than the king-queen you folded to the nit. The board has more missed draws and the person has a history. Two hands isn't a lot. It's two more than you had on the nit.",
        },
      ],
    },
    {
      id: "rec-stack",
      table: { spot: recStack },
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
          id: "sinks",
          think: "read",
          concepts: ["underbluff", "rec"],
          kind: "choice",
          prompt:
            "The rec raised, bet $20, bet $45, and shoved $123. You have top pair, ace kicker, and the spades missed. Which of the four questions does the damage?",
          options: [
            {
              id: "one",
              label: "There's nothing to bluff with",
              verdict: "wrong",
              why: "King-queen of spades, ace-queen of spades, queen-ten of spades. All possible.",
            },
            {
              id: "two",
              label: "Recs don't often bluff for their stack over three streets",
              verdict: "best",
              why: "They might do it for $15. This is the whole evening.",
            },
            {
              id: "four",
              label: "The size is too small to be a bluff",
              verdict: "wrong",
              why: "It's most of the pot. If anything it's too big to be one.",
            },
          ],
          explain:
            "Bluffs exist on this board, maybe seven or eight. Queens or better, the sets, and the ten-eight that just made a straight come to about thirty.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher", "overpair"],
          kind: "act",
          prompt: "$123 to win $280.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Even if they shoved every missed spade they could have, you'd be well short of the 31% you need.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“They'd bet an overpair the same way” is exactly the trouble.",
            },
          ],
          explain:
            "Your hand didn't get worse. It's been losing to queens since the flop, and two calls were right because worse jacks and tens were still betting. Three streets is where those drop out.",
        },
      ],
    },
    {
      id: "station-leads",
      table: { spot: stationLead },
      tags: {
        level: 2,
        players: ["station"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["station"],
          kind: "choice",
          prompt:
            "Eleven calls tonight, no bets. The third spade falls on the river and they push out $100. What changed for them?",
          options: [
            {
              id: "bored",
              label: "They got tired of calling",
              verdict: "wrong",
              why: "On the one card that finishes the flush? What a coincidence.",
            },
            {
              id: "made-it",
              label: "They made a hand they want paid for",
              verdict: "best",
              why: "It takes a lot to get this person to put chips in first. A flush would do it.",
            },
            {
              id: "scared",
              label: "They're scared of the spade and betting to find out",
              verdict: "wrong",
              why: "Someone who's scared checks and calls. They've had eleven goes at it.",
            },
          ],
          explain:
            "When somebody does a thing for the first time all night, the first explanation is the simple one.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["station", "bluff-catcher"],
          kind: "act",
          prompt: "You have [Kc Tc], top two. $100 into $131.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Two pair is miles ahead of what they call with, and behind what they bet with.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd need K-Q to be betting $100 here three times in ten. It's never bet $5.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "It'll get called. Hold that thought.",
            },
          ],
          explain:
            "The same hand would have bet and been called all night long. You still made money on two streets. This one's free if you fold.",
        },
      ],
    },
    {
      id: "whale-stab",
      table: { spot: whaleStab },
      tags: {
        level: 1,
        players: ["whale"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["whale", "stab", "giving-rope"],
          kind: "act",
          prompt:
            "Two streets of checking, then the whale bets $15 into $21. You have third pair, ace kicker.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You've shown nothing twice, and this person bluffs for company.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "They'd have bet a king already. Queen-jack, ten-eight and seven-five are all just as likely as a nine.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "You'd fold out the queen-highs and get called by nines.",
            },
          ],
          explain:
            "All four answers point the same way: lots that missed, a person who does it, two checks from you, a small bet into a small pot. You need 29%.",
        },
      ],
    },
    {
      id: "stranger-pot",
      table: { spot: strangerPot },
      tags: {
        level: 3,
        players: ["unknown"],
        street: "river",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn-river",
          think: "read",
          concepts: ["population-read", "underbluff"],
          kind: "choice",
          prompt:
            "You checked the king on the turn and called $35. Now it's $110 into $121 from somebody you've known for ten minutes. What do you go on?",
          options: [
            {
              id: "gut",
              label: "How they put the chips in",
              verdict: "wrong",
              why: "You don't know how they put chips in when they're bluffing. You've known them ten minutes.",
            },
            {
              id: "room",
              label:
                "What people in this seat usually have when they bet two streets, bigger each time",
              verdict: "best",
              why: "It's a guess about the room. It beats a guess about a stranger's hands.",
            },
            {
              id: "draws",
              label: "The diamonds missed, so there are plenty of bluffs",
              verdict: "wrong",
              why: "That's the could column again. Do strangers fire the big ones?",
            },
          ],
          explain:
            "Without a read on the person, use the read on the room: second and third bets, and big ones, are mostly real. You can change your mind when they give you a reason.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher", "pot-odds"],
          kind: "act",
          prompt: "$110 to call with pocket tens.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 32%, and most of this is a king or a set.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "One check from you and a missed flush draw: there's an argument. It's a $110 argument with no evidence behind it.",
            },
          ],
          explain:
            "It's closer than the last few. You did check once, and diamonds did miss. If the bet were $45, the same reasoning tips the other way, since the price drops and so does the average hand behind it.",
        },
      ],
    },
    {
      id: "rope-or-not",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "predict",
          concepts: ["giving-rope"],
          kind: "sort",
          prompt:
            "Each time, an ordinary rec bets the river into you. Did your line give them a reason to try something?",
          buckets: [
            { id: "yes", label: "Gave them a reason" },
            { id: "no", label: "Didn't" },
          ],
          items: [
            { id: "check-check", label: "You raised, then checked flop and turn", in: "yes" },
            { id: "bet-bet", label: "You bet the flop, bet the turn, they called both", in: "no" },
            {
              id: "bet-check",
              label: "You bet the flop, then checked the turn",
              in: "yes",
              why: "One bet and a shrug. A lot of people read that as “gave up”.",
            },
            { id: "raised", label: "You raised their flop bet", in: "no" },
            { id: "limped", label: "You limped, and nobody's bet until now", in: "yes" },
            {
              id: "threebet",
              label: "You re-raised before the flop and bet two streets",
              in: "no",
            },
          ],
          explain:
            "The bet on the river might be the same $30 in all six. In three of them you've been telling the table you're strong, and somebody bet anyway.",
        },
      ],
    },
    {
      id: "shown-bluff",
      tags: { level: 2 },
      questions: [
        {
          id: "advert",
          think: "read",
          concepts: ["read", "showdown"],
          kind: "choice",
          prompt:
            "You fold top pair to a big river bet. They smile and flip over eight-high. An hour later, in a nearly identical spot, they make the same big bet. What did the eight-high teach you?",
          options: [
            {
              id: "bluffer",
              label: "They bluff here. Call this one",
              verdict: "wrong",
              why: "You've gone from “they can” to “they are”. You'd need more of these bets turned over, and not only the ones they liked.",
            },
            {
              id: "advert",
              label: "They can bluff here. How often is still a blank",
              verdict: "best",
              why: "It's a real hand, so it counts for that. But they chose it, and you don't know what they chose not to show.",
            },
            {
              id: "nothing",
              label: "Nothing. One hand is one hand",
              verdict: "wrong",
              why: "It's not much, but it isn't nothing. An hour ago you didn't know they had it in them.",
            },
          ],
          explain:
            "If you'd *called* and seen eight-high, you'd weigh it more: nobody picked that one. As for why they showed it, you can guess. Maybe they'd like a call next time, maybe they were just pleased with themselves. A guess about that isn't a reason to call or to fold.",
        },
      ],
    },
    {
      id: "who-gets-more",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["maniac", "nit", "station", "reg"],
          kind: "sort",
          prompt:
            "You bet the flop and turn, the draws miss, and they bet the pot on the river. Do you give them more bluffs than most, or fewer?",
          buckets: [
            { id: "more", label: "More" },
            { id: "fewer", label: "Fewer" },
          ],
          items: [
            { id: "nit", label: "The nit", in: "fewer" },
            {
              id: "station",
              label: "The station",
              in: "fewer",
              why: "It doesn't occur to them that you'd fold, so why would they try?",
            },
            { id: "maniac", label: "The maniac", in: "more" },
            { id: "reg-seen", label: "A reg you've twice called and caught", in: "more" },
            {
              id: "tired",
              label: "A maniac who's lost three buy-ins and hasn't bet for an hour",
              in: "fewer",
              why: "Quiet isn't their style. When it changes, so does the bet.",
            },
            {
              id: "rec",
              label: "A rec who shows you their bluffs",
              in: "fewer",
              why: "They can bluff. But you only see the ones they pick, so start from what recs usually do here.",
            },
          ],
          explain:
            "The label starts the read. What you've seen finishes it, including seeing the label stop fitting.",
        },
      ],
    },
    {
      id: "nines-again",
      table: { spot: ninesStab },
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
          id: "turn",
          think: "predict",
          concepts: ["giving-rope", "showdown-value"],
          at: { street: "turn", acts: 1 },
          kind: "choice",
          prompt:
            "Go back a street. You have nines on [Qs 8s 4d 3h], checked to you again. If you check a second time, what are you buying?",
          options: [
            {
              id: "nothing",
              label: "Nothing. I'm giving a spade draw a free card",
              verdict: "fine",
              why: "You are, and betting the turn here is a perfectly good play too.",
            },
            {
              id: "bluffs",
              label: "A river bet from hands that would have folded",
              verdict: "best",
              why: "Jack-ten folds to a turn bet. After two checks it bets the river into you.",
            },
            {
              id: "fold",
              label: "The right to fold the river",
              verdict: "wrong",
              why: "If you're going to check twice and fold, bet the turn instead and take it now.",
            },
          ],
          explain:
            "The check only pays if you call the river. Checking twice to look weak and then believing them is the worst of both.",
        },
        {
          id: "river",
          think: "predict",
          concepts: ["pot-odds", "underbluff"],
          kind: "number",
          prompt:
            "You checked. The river's a [3c] and they bet $11 into $21. What share of the time do your nines need to win?",
          answer: 26,
          within: 2,
          unit: "%",
          explain:
            "11 ÷ 43 is 26%. Against about 30 hands that beat you, that's ten or eleven bluffs. They have around sixty to pick from.",
        },
      ],
    },
    {
      id: "say-would",
      table: { spot: recStack, at: { street: "turn", acts: 1 } },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "turn-plan",
          think: "choose",
          concepts: ["rec", "bluff-catcher"],
          kind: "say",
          prompt:
            "Ace-jack on [Js 7h 4s 2d]. The rec has bet $20 and now $45. You're calling. Say what you'll do on the river, and why, before it comes.",
          model:
            "I call $45, because worse jacks and tens still bet here and so do some spades. If they check the river I bet something they'll call with a pair. If they shove, I fold, unless a jack or an ace comes: spades might have missed, but this person doesn't fire three streets with them.",
          points: [
            "You had a reason to call the turn that wasn't “I've got top pair”",
            "You had an answer for a check",
            "You had an answer for a big river bet",
            "The answer mentioned what *this person* does with a missed draw",
          ],
          explain: "Deciding it now means the river is a look-up and not a staring contest.",
        },
      ],
    },
  ],
};
