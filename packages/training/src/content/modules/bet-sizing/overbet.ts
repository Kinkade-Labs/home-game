import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  missedFolder,
  missedKingTen,
  missedNutFlush,
  missedStation,
  missedTrapper,
  tag,
} from "./spots";

const nutFlushTrapper = vary(missedNutFlush, {
  id: "bet-sizing.a8-flush-river-trapper",
  villains: missedTrapper.villains,
});

const eightsStation: Spot = {
  id: "bet-sizing.88-overbet-river",
  stack: 300,
  hero: "BTN",
  cards: "8h 8d",
  villains: {
    BB: {
      type: "station",
      notes:
        "Called $180 with queen-four on a queen-high board last week. Raises when they have it.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qc 8s 3d", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "5h", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};

const clubsMissed: Spot = {
  id: "bet-sizing.76-clubs-missed",
  hero: "BTN",
  cards: "7c 6c",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["calls-any-size"],
      notes: "Decent player, stubborn. Hasn't folded a king all night, at any price.",
    },
  },
  line: {
    pre: "BTN raise 8, BB call",
    flop: { cards: "Kh 9c 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2d", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Js", acts: "BB check" },
  },
};

const tinyPot: Spot = {
  id: "bet-sizing.jt-tiny-pot",
  stack: 300,
  hero: "BB",
  cards: "Jc Ts",
  villains: {
    SB: { type: "rec", notes: "Checks when they have nothing. Folds when somebody means it." },
  },
  line: {
    pre: "SB call",
    flop: { cards: "8d 7h 2s", acts: "SB check, BB check" },
    turn: { card: "3c", acts: "SB check, BB bet 4, SB call" },
    river: { card: "Kd", acts: "SB check" },
  },
};

const deadBoard: Spot = {
  id: "bet-sizing.aa-dead-river",
  hero: "BTN",
  cards: "Ac Ah",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["overfolds-to-big-bets"],
      notes: "Small hands, small calls. Raised a boat instantly once.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "As Ad 6c", acts: "BB check, BTN check" },
    turn: { card: "9h", acts: "BB check, BTN check" },
    river: { card: "4s", acts: "BB check" },
  },
};

/** Our stakes: the same missed draw before and after you know something about their top pairs. */
const queenJackHome: Spot = {
  id: "bet-sizing.qj-missed-home",
  stack: 300,
  hero: "BTN",
  cards: "Qh Jh",
  villains: {
    BB: {
      type: "rec",
      notes: "Raises two pair and better the moment they make it.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 8h 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "3d", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};
const queenJackFolder = vary(queenJackHome, {
  id: "bet-sizing.qj-missed-home-folder",
  villains: {
    BB: {
      tendencies: ["overfolds-to-big-bets"],
      notes:
        "Raises two pair and better the moment they make it. Folds top pair face up when a river bet gets past $120 or so. You've seen it most Fridays.",
    },
  },
});
const eightsFullHome = vary(queenJackFolder, { id: "bet-sizing.88-full-home", cards: "8c 8d" });

export const overbets: Lesson = {
  id: "bet-sizing.overbet",
  title: "More than the pot",
  asks: "When is it right to bet more than what's in there?",
  summary: "When the top of their range is missing, and what's left does what you want.",
  teaches: ["overbet"],
  steps: [
    {
      id: "king-high",
      title: "King-high and $800",
      table: { spot: missedKingTen },
      blocks: [
        {
          kind: "text",
          text: "You raised, bet the flop, bet the turn, and the jack never came. King-high. $407 in the middle, and they've checked the river as the third spade lands.\n\nYou won't win this by checking. A half-pot bet is what your hand does by itself. Think first.",
        },
        {
          kind: "question",
          question: {
            id: "what-size",
            kind: "act",
            think: "choose",
            concepts: ["overbet", "fold-equity"],
            prompt: "Mostly, they have a queen. You haven't seen them face a really big bet.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "King-high loses, and it loses only what's already out there. You don't know enough yet to spend $600.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "A queen has called two of these already. It'll call a third.",
              },
              {
                id: "over",
                act: "bet",
                to: 600,
                verdict: "wrong",
                why: "It might be the best bet of the night. It might be $600 to a queen that wasn't going anywhere. You'd want to know which.",
              },
            ],
            explain:
              "$200 is the next installment of something they've already agreed to pay. $600 is a question they haven't been asked before, and that's the only kind of bet that could win this.\n\nA bet bigger than the pot is an {overbet}, and it isn't bravery. It's a count: how many of their hands fold at this price? Two questions get you there. Tonight you can answer one of them.",
          },
        },
      ],
    },
    {
      id: "top-is-gone",
      title: "One: the top is missing",
      table: { spot: missedKingTen },
      blocks: [
        {
          kind: "text",
          text: "If they can have a flush, you're mailing them $600. So check that they can't, or nearly can't. Not by hoping. Go back through the hand and ask where each big hand would have made a noise.\n\nIt's a question for turns and rivers. On the flop nobody has had a chance to make one yet.",
        },
        {
          kind: "question",
          question: {
            id: "where-the-noise",
            kind: "sort",
            think: "read",
            concepts: ["capped"],
            prompt: "A rec who plays big hands fast. When would you have heard from each?",
            buckets: [
              { id: "flop", label: "Raised the flop" },
              { id: "turn", label: "Raised the turn" },
              { id: "river", label: "Bet the river" },
            ],
            items: [
              { id: "sets", label: "9-9 and 3-3", hands: "99, 33", in: "flop" },
              {
                id: "straight",
                label: "J-T suited",
                hands: "JTs",
                in: "turn",
                why: "The eight made it a straight.",
              },
              {
                id: "flush",
                label: "[As Ks], [As Js], [Ks Js]",
                hands: "AsKs, AsJs, KsJs",
                in: "river",
                why: "This one bets a flush the moment it gets there. It got there. They checked.",
              },
            ],
            explain:
              "Each of them had a street to speak up on, and nobody spoke. So their range is {capped} at a queen. That's the first condition, and you can only claim it for people who really do play their big hands fast.",
          },
        },
      ],
    },
    {
      id: "what-is-left",
      title: "Two: what's left does what you want",
      table: { spot: missedKingTen },
      blocks: [
        {
          kind: "text",
          text: "This is where it goes wrong for people. They get as far as “they're capped” and push the chips in. But what do you *want* the rest to do?\n\nIf you're bluffing, what's left has to be able to fold. If you've got it, what's left has to be unable to. The same range can't be good for both.",
        },
        {
          kind: "question",
          question: {
            id: "count-the-folds",
            kind: "sort",
            think: "predict",
            concepts: ["elastic", "fold-equity", "combo"],
            prompt:
              "$600 into $407. Which of these are you sure about, and which are you guessing at?",
            buckets: [
              { id: "folds", label: "Folds" },
              { id: "mostly", label: "I'd be guessing" },
            ],
            items: [
              { id: "queens", label: "A-Q, K-Q, Q-J suited", hands: "AQ, KQ, QJs", in: "mostly" },
              { id: "tens", label: "J-J and T-T", hands: "JJ, TT", in: "folds" },
              { id: "nines", label: "A-9 and T-9 suited", hands: "A9s, T9s", in: "folds" },
              {
                id: "missed",
                label: "K-J, K-T suited: missed {gutshot|gutshots}",
                hands: "KhJh, KcJc, KhTh, KcTc",
                in: "folds",
              },
            ],
            explain:
              "24 queens, 18 others. The others are easy. It all comes down to how many queens go.",
          },
        },
        {
          kind: "math",
          title: "How many queens have to fold?",
          lines: [
            { say: "$600 into $407 needs folds", sum: "600 / (600 + 407)", is: 60, unit: "%" },
            {
              say: "Say 6 monsters kept quiet after all. Hands in total",
              sum: "24 + 18 + 6",
              is: 48,
            },
            { say: "So this many folds", sum: "0.6 * 48", is: 29 },
            { say: "The 18 others go. That leaves, out of 24 queens", sum: "29 - 18", is: 11 },
          ],
        },
        {
          kind: "text",
          text: "Eleven only gets you level with losing the pot. Checking does a hair better than that, because their two K-T hands split with you. So call it 12: **half their queens**. If you think K-J and K-T had already gone home on the turn, it's 13.\n\nNow you know what you'd have to believe. An ordinary rec at an ordinary table calls too much, so half is a hope, and you check. If you've watched this one fold top pair to a big river bet, and then watched it again, half is a modest guess and you bet. Once isn't enough. Everybody folds a queen once.",
        },
        {
          kind: "compare",
          head: ["What's left…", "You're bluffing", "You've got it"],
          rows: [
            ["Can fold at a price", "Overbet, past the price", "Come in under the price"],
            ["Can't fold", "Check. Really", "Overbet"],
            ["Can't call anything", "Small is enough", "Check, or something tiny"],
          ],
          note: "The missing top matters when you're bluffing, or when your hand can be beaten. Holding the nuts yourself, you'd love them to have a second-best flush in there.",
        },
      ],
    },
    {
      id: "which-of-mine",
      title: "It has to be all or nothing",
      table: { spot: missedKingTen },
      blocks: [
        {
          kind: "text",
          text: "You've met this already: when the caller gets pickier, the big bet belongs to your best hands and your worst ones. At one and a half times the pot, the caller is as picky as they come.",
        },
        {
          kind: "question",
          question: {
            id: "worse-as-it-grows",
            kind: "choice",
            think: "goal",
            concepts: ["polar", "linear", "showdown-value"],
            prompt: "Same river. Which of these gets *worse* the more you bet?",
            options: [
              {
                id: "air",
                label: "[Kd Td]",
                verdict: "wrong",
                why: "It can only win if they fold, and they fold more as the price goes up.",
              },
              {
                id: "top-pair",
                label: "[Ad Qd]",
                verdict: "best",
                why: "At $130 a weaker queen or a pair of tens pays you. At $600 they've all gone, and whoever's left has you beat.",
              },
              {
                id: "nuts",
                label: "[As 5s]",
                verdict: "wrong",
                why: "Nothing beats it. It never minds a call.",
              },
            ],
            explain:
              "A huge bet says “I have it or I have nothing”. That's {polar}, and medium hands hate the sentence: it folds out everybody they were beating.",
          },
        },
      ],
    },
    {
      id: "as-big-as-the-job",
      title: "Now they've got a history",
      table: { spot: missedFolder },
      blocks: [
        {
          kind: "text",
          text: "Same hand, and this time you've been paying attention. Three big river bets into their top pair, three folds, the last for $550. Half the queens looks easy now. So you bet.\n\nIf $600 is good, isn't $800 better? You've got it right there. But what's the last $200 for? A queen that folds to $800 and calls $600 would have to be a very particular queen. If there's hardly one of those, you're risking $200 more and buying nothing.",
        },
        {
          kind: "math",
          title: "How often they need to fold",
          lines: [
            { say: "$600 into $407", sum: "600 / (600 + 407)", is: 60, unit: "%" },
            { say: "$800 into $407", sum: "800 / (800 + 407)", is: 66, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "smallest-that-works",
            kind: "size",
            think: "choose",
            concepts: ["overbet", "break-even"],
            prompt: "The last top pair they folded was to $550. Set your bluff.",
            from: 0.25,
            to: 1.95,
            bands: [
              {
                upTo: 0.9,
                verdict: "wrong",
                why: "Tens fold. Queens don't, and it's mostly queens.",
              },
              {
                upTo: 1.24,
                verdict: "fine",
                why: "Near the line. It might do it, and if it does it did it cheaply.",
              },
              {
                upTo: 1.65,
                verdict: "best",
                why: "$510 to $670: at or a bit past the price you've seen a queen fold for.",
              },
              {
                upTo: 1.95,
                verdict: "fine",
                why: "Works about as often. When it doesn't, you've lost an extra $200 for the drama.",
              },
            ],
            explain:
              "Solvers bet more than the pot all the time on turns and rivers, whenever one side can't have the best hands. At our stakes it's the least-used good idea there is, partly because people think it has to mean everything they've got. It doesn't. The size is set by the hand you want gone. Stacks only tell you whether you can reach it.\n\nThere's one time you can stop being careful: when nothing they have calls at any price. Then small wins the same pot, so be small.",
          },
        },
      ],
    },
    {
      id: "for-value",
      title: "With the real thing",
      table: { spot: missedNutFlush },
      blocks: [
        {
          kind: "text",
          text: "Same river, same person, and now you've got [As 8s]. The nuts. You just worked out that they fold a queen to $600 often enough to be bluffed.\n\nSo you know what not to bet.",
        },
        {
          kind: "question",
          question: {
            id: "nuts-under",
            kind: "act",
            think: "choose",
            concepts: ["overbet", "value-target"],
            prompt: "$407 in the middle.",
            options: [
              {
                id: "small",
                act: "bet",
                size: 0.25,
                verdict: "fine",
                why: "Even a nine might look. Queens would've gone a good deal further.",
              },
              {
                id: "under",
                act: "bet",
                size: 0.85,
                verdict: "best",
                why: "Their number for a queen is somewhere near $500. This is under it.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "The bluff worked because nothing can call this. That hasn't changed.",
              },
            ],
            explain:
              "They've got the same hands both times, and it leads to two different bets. A value overbet needs worse hands that *can't* fold: queens and flush draws on a blank turn, or a station on any street. You've made that bet already: $75 into $49, with the sixes.\n\nOr it needs somebody who hides big hands. Hold the nuts against a person who checks a king-high flush to you and waits, and the top of their range isn't a danger any more. It's the customer.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“They're capped, ship it”",
          text: "That's half a thought. Capped, and they can fold: go big with nothing. Capped, and they can't fold: go big with everything good. Get those two the wrong way around and you'll do it for your whole stack.",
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
            id: "king-ten",
            title: "King-high on the river",
            start: {
              table: { spot: missedKingTen },
              question: {
                id: "start",
                kind: "choice",
                think: "read",
                concepts: ["capped", "fold-equity"],
                prompt:
                  "Back to the start, before you knew them. You'd like to bet $600 with king-high. Which piece of the case haven't you got?",
                options: [
                  {
                    id: "top",
                    label: "That they'd have bet a flush",
                    verdict: "wrong",
                    why: "You've seen that. Spades came, they checked, and that isn't how they play spades.",
                  },
                  {
                    id: "folds",
                    label: "That a queen folds at that price",
                    verdict: "best",
                    why: "Half of 24 queens have to go. All you know is that they called $80.",
                  },
                  {
                    id: "no-showdown",
                    label: "That king-high can't win by checking",
                    verdict: "wrong",
                    why: "You've got that, near enough. It's a reason to want to bluff. It isn't a reason it works.",
                  },
                ],
                explain: "The top's missing. The second question has no answer yet, so you check.",
              },
            },
            twists: [
              {
                id: "folder",
                changes: "player",
                from: "start",
                say: "Now you've sat with them for a few months. Top pair, big river bet: you've seen it three times, and they've folded all three. The last was $550.",
                table: { spot: missedFolder },
                question: {
                  id: "folder",
                  kind: "act",
                  think: "choose",
                  concepts: ["overbet", "fold-equity"],
                  prompt: "They check. $407 in the middle, and you have king-high.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Costs nothing. You've been waiting three months to use this, though.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "wrong",
                      why: "What you've seen is that they fold to a *big* bet. This is the other kind.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      to: 600,
                      verdict: "best",
                      why: "The 18 small hands go, and you need 12 queens out of 24 from somebody who's three for three.",
                    },
                  ],
                  explain:
                    "$600 has to work 60% of the time. That's still the number. What's different is that you've got a reason to believe it.",
                },
                shift:
                  "The cards, the money and the sum are what they were. One thing you'd seen, more than once, turned a check into the biggest bet you'll make all night.",
              },
              {
                id: "trapper",
                changes: "player",
                from: "start",
                say: "This time it's a rec who checked a rivered flush to you last orbit, waited, and enjoyed it.",
                table: { spot: missedTrapper },
                question: {
                  id: "trapper",
                  kind: "act",
                  think: "choose",
                  concepts: ["slowplay", "capped"],
                  prompt: "They check. Spades got there.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Their check doesn't rule out the hand you're afraid of. It might even be the sign of it.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      to: 600,
                      verdict: "wrong",
                      why: "You know how this went last orbit.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "wrong",
                      why: "Doesn't fold a queen, does pay a flush.",
                    },
                  ],
                  explain:
                    "Flushes, sets that never raised, straights: that's a dozen {combo|combos}, and they can all be sitting there. $600 needs to work 60% of the time, and now some of the 40 is waiting for you on purpose.",
                },
                shift:
                  "Queens still fold to $600 from this one, as far as you know. It's the first condition that broke.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Now a station, who hasn't folded a queen since you sat down. They do bet their flushes.",
                table: { spot: missedStation },
                question: {
                  id: "station",
                  kind: "act",
                  think: "choose",
                  concepts: ["station", "inelastic"],
                  prompt: "Top's missing, same as before. You have king-high.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "They've got a queen, and you've got a story they won't listen to.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      to: 600,
                      verdict: "wrong",
                      why: "A fine bet for value. Shame about the hand.",
                    },
                    {
                      id: "all",
                      act: "allin",
                      verdict: "wrong",
                      why: "“Surely they'll fold for *this* much.” People have been saying it for years.",
                    },
                  ],
                  explain:
                    "As capped as anyone, and it doesn't help. Everything left calls. With king-high you check and lose the minimum.",
                },
                shift:
                  "The first condition held and the second one broke. The answer's the same as with the trapper, for the opposite reason: there you were scared of the top of their range, here it's the middle.",
              },
              {
                id: "flush",
                changes: "cards",
                from: "last",
                say: "Same station. Now you have [As 8s], the nut flush.",
                table: {
                  spot: {
                    ...missedNutFlush,
                    id: "bet-sizing.a8-flush-river-station",
                    villains: missedStation.villains,
                  },
                },
                question: {
                  id: "flush",
                  kind: "act",
                  think: "choose",
                  concepts: ["overbet", "inelastic", "station"],
                  prompt: "They still have a queen, and they still don't fold it.",
                  options: [
                    {
                      id: "under",
                      act: "bet",
                      size: 0.85,
                      verdict: "fine",
                      why: "That was the right number for someone who folds to $600.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "best",
                      why: "Twice the pot, from a queen, because it's a queen.",
                    },
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They're not going to bluff at it for you.",
                    },
                  ],
                  explain:
                    "The top's missing and the rest can't fold. That's what a value overbet is made of. The bluff that was hopeless a moment ago is the same bet, and it's now your best one of the night.",
                },
                shift:
                  "They're exactly as stubborn as they were a minute ago. Only your two cards changed, and the worst $800 you could bet became the best.",
              },
            ],
            lesson:
              "Two questions, asked separately. Until you could answer the second, you checked. The trapper fails the first, the station fails the second, and with the nuts the second one turns inside out.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before a big bluff on a turn or river: is the top of their range missing, and will enough of the rest fold at this price?",
    "Bluff big at people who can fold. Value-bet big when worse hands can't, and that includes a trapper's second-best flush when you have the nuts.",
    "Medium hands don't go in a huge bet. The best and the worst do.",
    "Only as big as the job. The chips past that point are buying nothing.",
  ],
  drills: [
    {
      id: "which-is-missing",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "sort-failures",
          kind: "sort",
          think: "read",
          concepts: ["overbet", "capped", "fold-equity"],
          prompt: "Someone wants to bluff for twice the pot. What's wrong with it?",
          buckets: [
            { id: "top", label: "They can have it" },
            { id: "folds", label: "They won't fold" },
            { id: "fine", label: "Nothing: both check out" },
          ],
          items: [
            {
              id: "nit-raise",
              label: "A nit raised the turn, then checked the river",
              in: "top",
              why: "A nit's turn raise is two pair at the very least.",
            },
            {
              id: "station",
              label: "A station with one pair, who'd have raised two pair",
              in: "folds",
            },
            {
              id: "short",
              label: "A rec with top pair and $70 left in a $90 pot",
              in: "folds",
              why: "There isn't even an overbet to make. They're putting it in.",
            },
            {
              id: "slow",
              label: "A rec who flat-called a set an hour ago",
              in: "top",
            },
            {
              id: "good",
              label: "A reg, deep, checked twice on a board where they bet good hands",
              in: "fine",
            },
          ],
          explain:
            "Run them in order: can they have it, will the rest go? Most bad big bluffs fail the second one, and most of those were against someone who'd already told us.",
        },
      ],
    },
    {
      id: "folds-needed",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "twice-pot",
          kind: "number",
          think: "predict",
          concepts: ["break-even", "overbet"],
          prompt: "A bluff of twice the pot. How often does it need to work to break even?",
          hint: "Call the pot $100.",
          answer: 67,
          within: 2,
          unit: "%",
          explain:
            "200 ÷ 300. Two times in three. For a pot-sized bet it's one in two, and one and a half times the pot is 60%. Notice how slowly that climbs: going from pot to double costs you 17 points. If it doubles how many hands fold, that's cheap.",
        },
      ],
    },
    {
      id: "station-set",
      table: { spot: eightsStation },
      tags: tag(1, "river", "in", "single", "deep", "station"),
      questions: [
        {
          id: "set",
          kind: "act",
          think: "choose",
          concepts: ["overbet", "inelastic", "station"],
          prompt: "Middle set. $131 in the middle, $235 behind, a queen-high board.",
          options: [
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "They paid $180 with queen-four. This is a present.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "fine",
              why: "Good money. There's another hundred that a queen would also have put in.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "They raise when they have it, and they haven't. A queen's calling. So let it call everything.",
            },
          ],
          explain:
            "No raise from them, so the top's missing. A queen-high board and someone who doesn't fold queens, so the rest can't leave. Both boxes ticked, for value. $235 into $131 isn't reckless, it's just the price here.",
        },
      ],
    },
    {
      id: "clubs-reg",
      table: { spot: clubsMissed },
      tags: tag(2, "river", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "seven-high",
          kind: "act",
          think: "choose",
          concepts: ["overbet", "fold-equity", "rec"],
          prompt:
            "Your clubs missed. $111 in the middle and $145 behind. They called twice and checked.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They have a king a lot, and they've been calling with it. Seven-high goes in the muck.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "You're risking $145 to fold a king, and the one thing you know is that this one doesn't fold kings.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Folds a nine. There are more kings than nines by now.",
            },
          ],
          explain:
            "Their sets probably raised, so sure, they're capped. At a king. And this one's kings don't fold. A reg who lets one pair go would be a different story: the same $145 needs to work 57% of the time, and against them it might. Read first, then the cards.",
        },
      ],
    },
    {
      id: "home-overbet",
      tags: tag(2, "river", "in", "single", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "ten-high",
        title: "Same river, nothing and then everything",
        start: {
          table: { spot: queenJackHome },
          question: {
            id: "nothing",
            kind: "act",
            think: "choose",
            concepts: ["overbet", "fold-equity", "capped"],
            prompt: "Your straight draw missed. $95 in the middle, $253 behind, queen-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Nearly two in five of their hands are a ten or better, and you've no idea what makes a ten fold.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "$50 is the next installment. Tens and eights have been paying those.",
              },
              {
                id: "over",
                act: "bet",
                size: 1.35,
                verdict: "wrong",
                why: "It needs to work 58% of the time. You'd get there only if everything but a ten folds, with nothing to spare.",
              },
            ],
            explain:
              "Check one passes: two pair and better would have raised, so the top is missing. Check two is a blank. Say every eight, small pair and missed draw folds to $130. That gets you level with giving up, and queen-high was beating those missed draws anyway. So you need some tens too, and nobody's told you anything about their tens.",
          },
        },
        twists: [
          {
            id: "folder",
            changes: "player",
            from: "start",
            say: "Same hand, and it's somebody you know. They fold top pair face up when a river bet gets past $120 or so. You've seen it most Fridays.",
            table: { spot: queenJackFolder },
            question: {
              id: "folder",
              kind: "act",
              think: "choose",
              concepts: ["overbet", "fold-equity"],
              prompt: "$95 in the middle, queen-high.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Safe. You'd be throwing away something it took weeks to learn.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.5,
                  verdict: "wrong",
                  why: "Under their number, so a ten pays it.",
                },
                {
                  id: "over",
                  act: "bet",
                  size: 1.35,
                  verdict: "best",
                  why: "$130, just past the price. One ten in five folding is enough, and theirs mostly do.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "The tens left at $130. The other $123 is only for people who have you beat.",
                },
              ],
              explain:
                "You were about level before a single ten folded. All you needed was a few on top, and this is somebody who lets most of them go.",
            },
            shift:
              "The sum still says 58%. The guess about their tens turned into something you know.",
          },
          {
            id: "boat",
            changes: "cards",
            from: "last",
            say: "Same person, same river. You have [8c 8d]: eights full.",
            table: { spot: eightsFullHome },
            question: {
              id: "boat",
              kind: "act",
              think: "choose",
              concepts: ["value-target", "elastic", "overbet"],
              prompt: "$95 in the middle.",
              options: [
                {
                  id: "under",
                  act: "bet",
                  size: 0.5,
                  verdict: "best",
                  why: "The installment they keep agreeing to.",
                },
                {
                  id: "over",
                  act: "bet",
                  size: 1.35,
                  verdict: "wrong",
                  why: "You've just used this bet to fold everyone who'd pay you.",
                },
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Tens were going to call something.",
                },
              ],
              explain:
                "The top's missing for both hands. With queen-high you wanted the rest to fold, so you went over their number. With a full house you want them in, so you come under it.",
            },
            shift:
              "The first check gave the same answer and the second one flipped, because what you want from their tens flipped.",
          },
        ],
        lesson:
          "“They're capped” was true all three times and didn't pick a single bet. What their tens do picked all three.",
      },
    },
    {
      id: "tiny-pot",
      table: { spot: tinyPot },
      tags: tag(2, "river", "in", "limped", "deep", "rec"),
      questions: [
        {
          id: "ten-dollars",
          kind: "act",
          think: "choose",
          concepts: ["overbet", "fold-equity"],
          prompt:
            "Blind against blind, nobody raised, and there's $12 out there. You have jack-high. They check for the third time.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "It's $12. But jack-high isn't winning it.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "Nobody has ever folded a pair for $6.",
            },
            {
              id: "over",
              act: "bet",
              to: 20,
              verdict: "best",
              why: "In a pot this small, it takes more than the pot to look like you mean it.",
            },
          ],
          explain:
            "They've checked every street and they fold when somebody means it. The king is a card you could have. $20 needs to work 63% of the time, and a pair of sevens or deuces doesn't love it.\n\nAn overbet in a tiny pot is still a small bet. It's the cheapest place to practice one.",
        },
      ],
    },
    {
      id: "suits-value-or-bluff",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "which-overbet",
          kind: "sort",
          think: "goal",
          concepts: ["overbet", "inelastic", "elastic"],
          prompt: "The top is missing from all of these. What kind of big bet do they suit?",
          buckets: [
            { id: "value", label: "Big with a good hand" },
            { id: "bluff", label: "Big with nothing" },
            { id: "none", label: "Neither" },
          ],
          items: [
            { id: "turn-draws", label: "Top pair and flush draws, blank turn, rec", in: "value" },
            {
              id: "deep-river",
              label: "One pair, river, $1,200 behind, a rec who counts",
              in: "bluff",
            },
            { id: "station-any", label: "Any pair, station", in: "value" },
            {
              id: "missed",
              label: "Missed draws and nothing else, river",
              in: "none",
              why: "They fold to $20. Why use $200?",
            },
            { id: "nit-pair", label: "Queens on a king-high turn, nit", in: "bluff" },
          ],
          explain:
            "Can't fold: value. Can fold, at a price: bluff. Folding already: save your chips.",
        },
      ],
    },
    {
      id: "nuts-and-a-trapper",
      table: { spot: nutFlushTrapper },
      tags: tag(3, "river", "in", "3bet", "deep", "rec"),
      questions: [
        {
          id: "who-pays-all",
          kind: "choice",
          think: "predict",
          concepts: ["overbet", "slowplay", "value-target"],
          prompt:
            "The nut flush, $407 in the middle, $800 behind. This one checked a rivered flush to you last orbit and waited. The other rec, a seat over, always bets a flush. Both fold a queen to $600. Against which of them does all in make more sense?",
          options: [
            {
              id: "trapper",
              label: "This one, who might have a flush too",
              verdict: "best",
              why: "[Ks Js] checks, waits, and calls $800. So does a set that never spoke up.",
            },
            {
              id: "honest",
              label: "The other one, who can't have a flush",
              verdict: "wrong",
              why: "That's who you'd bluff. With the nuts, there's nobody over there to pay $800.",
            },
            {
              id: "neither",
              label: "Neither: a queen folds either way",
              verdict: "fine",
              why: "Then you're betting for queens, about $345. That's fine, and it's level or so until you think the trapper has a dozen big hands in there.",
            },
          ],
          explain:
            "Big hands in their range are bad news for a bluff and good news for the nuts. Say 12 traps would pay $800 and nothing else would: $9,600. Say those 12 and 16 of the 24 queens would pay $345: $9,660. So it's close even here, and it comes down to how often they really trap.",
        },
      ],
    },
    {
      id: "wasted-chips",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "find-the-waste",
          kind: "choice",
          think: "choose",
          concepts: ["overbet", "fold-equity"],
          prompt:
            "River, $400 in the middle, $900 behind, you have nothing. You're sure their nines fold at $475, and that their queens never fold. They have nines about two times in three. What do you bet?",
          options: [
            {
              id: "shove",
              label: "$900, for the most pressure",
              verdict: "wrong",
              why: "The nines had already gone. That's $425 of extra risk, and it only ever meets a queen.",
            },
            {
              id: "just-over",
              label: "$475 to $500",
              verdict: "best",
              why: "It does the whole job.",
            },
            {
              id: "three",
              label: "$300, to risk less",
              verdict: "wrong",
              why: "Less risk, no folds. You can also risk less by checking.",
            },
            {
              id: "check",
              label: "Nothing: check",
              verdict: "fine",
              why: "Costs nothing. But two folds in three is comfortably more than $475 needs.",
            },
          ],
          explain:
            "$475 to win $400 needs a fold 54% of the time, and the nines give you two in three. $900 needs 69%, so the same nines aren't enough and the good bluff becomes a bad one. Pressure isn't something you pile up. The nines have a line, you cross it, and everything after that is a donation to the queens.",
        },
      ],
    },
    {
      id: "nuts-nobody",
      table: { spot: deadBoard },
      tags: tag(2, "river", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "quads",
          kind: "size",
          think: "choose",
          concepts: ["elastic", "value-target"],
          prompt: "You have all four aces. $21 in the middle, and nobody has bet yet. How much?",
          from: 0.2,
          to: 3,
          bands: [
            {
              upTo: 0.7,
              verdict: "best",
              why: "$4 to $15. A nine, a six or a stubborn king might pay it.",
            },
            {
              upTo: 1.2,
              verdict: "fine",
              why: "A nine, on a good day.",
            },
            {
              upTo: 3,
              verdict: "wrong",
              why: "The biggest hand you'll ever hold, and there isn't a hand out there that can pay for it.",
            },
          ],
          explain:
            "The top's missing, since you've got all of it. But the second condition for value is hands that can't fold, and all they have is little pairs that can. How big your hand is has nothing to do with it.",
        },
      ],
    },
    {
      id: "polar-pick",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "who-goes-in",
          kind: "pick",
          think: "choose",
          concepts: ["polar", "showdown-value"],
          prompt:
            "River on [Kc 9h 5d 2s 7h], $100 in the middle, a rec who doesn't fold kings has checked. Which of your hands want to bet $180?",
          options: [
            { id: "set", label: "[9c 9d]", right: true },
            { id: "two-pair", label: "[Kh 9s]", right: true },
            {
              id: "king",
              label: "[Kd Jd]",
              right: false,
              why: "It beats K-T and K-8 and loses to A-K, K-Q and everything that enjoys $180. Something nearer $80 suits it.",
            },
            {
              id: "nine",
              label: "[As 9s]",
              right: false,
              why: "Which worse hand pays $180?",
            },
            {
              id: "air",
              label: "[Qh Jh]",
              right: false,
              why: "Polar usually has bluffs in it. Not against someone who doesn't fold kings.",
            },
          ],
          explain:
            "In theory a huge bet is the best hands plus bluffs. Against a person who won't fold, the bluffs come out and it's just the best hands. That isn't balanced, and nobody here is going to send you a letter about it.",
        },
      ],
    },
    {
      id: "king-ten-to-river",
      tags: tag(3, "turn", "in", "3bet", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "kt",
        title: "King-ten, from the turn",
        start: {
          table: { spot: missedKingTen, at: { street: "turn", acts: 1 } },
          question: {
            id: "turn",
            kind: "choice",
            think: "predict",
            concepts: ["capped", "barrel"],
            prompt:
              "You bet $50 on [Qs 9s 3c] and got called. The turn is the [8h]. You're about to bet $80 into $247. What's a small bet doing here with nothing?",
            options: [
              {
                id: "fold-queen",
                label: "Getting a queen to fold right now",
                verdict: "wrong",
                why: "Not for $80. You'll need a different number for that.",
              },
              {
                id: "sort-and-stay",
                label: "Finding J-T, and keeping the rest in",
                verdict: "best",
                why: "Straights raise it. Nines, tens and queens call, and they're who you'd like to meet on the river.",
              },
              {
                id: "cheap-card",
                label: "Paying to see my jack",
                verdict: "fine",
                why: "It does that too. Three of the four jacks would give you the best hand there is, and the [Js] brings a flush with it. But you could have checked and seen it for free.",
              },
            ],
            explain:
              "The small bet gets their strong hands to raise and lets weak ones stay. If they just call, you arrive on the river with a range that can't have much, and a lot of money behind.",
          },
        },
        twists: [
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "They called $80. River [2s], and they check. $407 in the middle, $800 behind.",
            table: { spot: missedKingTen },
            question: {
              id: "river",
              kind: "act",
              think: "choose",
              concepts: ["overbet", "capped"],
              prompt: "No jack, and no bet from them.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "You've found out they can't have much. You haven't found out that a queen folds.",
                },
                {
                  id: "eighty",
                  act: "bet",
                  size: 0.35,
                  verdict: "wrong",
                  why: "Small was for keeping them in. You don't want that any more.",
                },
                {
                  id: "over",
                  act: "bet",
                  to: 600,
                  verdict: "wrong",
                  why: "Half their queens have to go. That's a lot to ask of somebody you've only seen call.",
                },
              ],
              explain:
                "Half the case is there: small, small, and no raise, so the top's missing. The other half is about this person, and you'd be making it up.",
            },
            shift:
              "On the turn you wanted queens to call. Now you'd like them gone, and wanting it isn't a read.",
          },
          {
            id: "seen-it",
            changes: "player",
            from: "last",
            say: "The same river, against somebody whose top pairs you've watched. Three big river bets, three folds.",
            table: { spot: missedFolder },
            question: {
              id: "seen-it",
              kind: "act",
              think: "choose",
              concepts: ["overbet", "capped"],
              prompt: "$407 in the middle, $800 behind, king-high.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "fine",
                  why: "Not a crime. You've given up on a pot this person usually lets go of.",
                },
                {
                  id: "eighty",
                  act: "bet",
                  size: 0.35,
                  verdict: "wrong",
                  why: "They fold to big ones. A queen calls this from the next room.",
                },
                {
                  id: "over",
                  act: "bet",
                  to: 600,
                  verdict: "best",
                  why: "All that small betting was so that this one means something.",
                },
              ],
              explain:
                "Small, small, then very big. The first two found out what they didn't have. The third asks one pair for more than one pair has, and you've seen what this one says to that.",
            },
            shift:
              "Now both halves are there. The turn bet gave you the first and three Fridays gave you the second.",
          },
        ],
        lesson:
          "The small bets tell you nobody has a monster. Only the person tells you whether the rest folds. You need both before you reach for the big one.",
      },
    },
  ],
};
