import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { jackTenMissed, LAST_TO_ACT } from "./spots";

/**
 * The rec's river hands here, as the sort counts them: QT, Q9 / A8, K8s, T8, 98, 87 / TT, 99 /
 * 77, 66, 44 / A3, A5s, 43s / AT, A9, A7 / KT, J9, T9. 194 combos. 98 fold to $25, 78 call and
 * the 18 small pairs go either way.
 */
export const jackTenStation = vary(jackTenMissed, {
  id: "bluffing.jt-missed-station",
  villains: { BB: { type: "station" } },
});
export const aceJackHigh = vary(jackTenMissed, { id: "bluffing.aj-high", cards: "Ah Jh" });
export const jackTenDeeper = vary(jackTenMissed, { id: "bluffing.jt-missed-deep", stack: 1000 });

export const nineEightNit: Spot = {
  id: "bluffing.98-nit",
  hero: "CO",
  cards: "9h 8h",
  villains: { BB: { type: "nit", notes: "Lets go of small pots without a word." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kc 7s 6d", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2c", acts: "BB check, CO check" },
    river: { card: "Kh", acts: "BB check" },
  },
};

export const sevenSixRaised: Spot = {
  id: "bluffing.76-raised",
  stack: 300,
  hero: "BTN",
  cards: "7s 6s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 8d 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Kc", acts: "BB check, BTN bet 30, BB raise 95" },
  },
};

export const kingTenStreets: Spot = {
  id: "bluffing.kt-three-streets",
  hero: "BTN",
  cards: "Kc Tc",
  villains: { SB: { type: "rec", notes: "Bets a good hand the moment he has one." } },
  line: {
    pre: "BTN raise 10, SB call",
    flop: { cards: "Qd 9h 5s", acts: "SB check, BTN bet 12, SB call" },
    turn: { card: "5d", acts: "SB check, BTN check" },
    river: { card: "3c", acts: "SB check" },
  },
};

export const tenNineWhale: Spot = {
  id: "bluffing.t9-whale",
  stack: 300,
  hero: "CO",
  cards: "Td 9d",
  villains: {
    BB: { type: "whale", notes: "Third buy-in. Called a river with king-high at eight o'clock." },
  },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Jd 7d 2h", acts: "BB check, CO bet 18, BB call" },
    turn: { card: "Ah", acts: "BB check, CO bet 45, BB call" },
    river: { card: "4s", acts: "BB check" },
  },
};

export const why: Lesson = {
  id: "bluffing.why",
  title: "Why bother?",
  asks: "They call too much. Why bluff at all?",
  summary: "Most hands miss, and a missed hand earns nothing until you bet it.",
  teaches: ["bluff", "break-even"],
  steps: [
    {
      id: "nobody-wants-it",
      title: "Nobody wants this one",
      table: { spot: jackTenMissed },
      blocks: [
        {
          kind: "text",
          text: "You raised [Jh Th], had a go at the flop with a {gutshot}, and got one call. The turn went check, check. Now the river's a deuce and he checks again.\n\nYou have jack-high. There's $41 out there.",
        },
        {
          kind: "question",
          question: {
            id: "first-look",
            think: "choose",
            concepts: ["bluff", "fold-equity"],
            kind: "act",
            prompt: "He's checked three times. What do you do?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Jack-high wins about one time in eight here. Nothing bad happens when you check, which is why nobody notices it.",
              },
              {
                id: "tiny",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Some of his nothing goes away. Ace-high looks at $14 and thinks “oh, go on then”.",
              },
              {
                id: "most",
                act: "bet",
                size: 0.66,
                verdict: "best",
                why: "Big enough that ace-high and a pair of threes can't shrug it in, and small enough that it doesn't need a miracle.",
              },
            ],
            explain:
              "He bets when he likes his hand, and he hasn't bet. A lot of what's left is ace-high and small stuff that beats jack-high and doesn't want to pay $25 to prove it. We'll count it in a minute.",
          },
        },
      ],
    },
    {
      id: "what-its-worth",
      title: "What jack-high earns by itself",
      table: { spot: jackTenMissed },
      blocks: [
        {
          kind: "text",
          text: "Think about how often you get here. You pair the flop about one time in three. The rest of the night is hands like this one: you raised, you missed, the pot's sitting there.\n\nCheck this jack-high down and it beats the odd ten-nine and jack-nine. That's all it beats. So the check earns you five dollars or so, on average, out of forty-one.",
        },
        {
          kind: "math",
          title: "Two ways to finish the hand",
          lines: [
            { say: "Check: you win about 12% of the time", sum: "0.12 * 41", is: 5, unit: "$" },
            {
              say: "Bet $25 and get 55% folds: the pot, that often",
              sum: "0.55 * 41",
              is: 22.6,
              unit: "$",
            },
            {
              say: "Less the $25 you lose the rest of the time",
              sum: "0.45 * 25",
              is: 11.3,
              unit: "$",
            },
            { say: "So the bet makes", sum: "0.55 * 41 - 0.45 * 25", is: 11.3, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "That's $6 better than checking. It won't make a story. Most people check this one every time it comes up, and nobody will ever mention it to them.",
        },
      ],
    },
    {
      id: "whos-left",
      title: "Where the 55% comes from",
      table: { spot: jackTenMissed },
      blocks: [
        {
          kind: "text",
          text: "Not from a mood. Go through what calls $10 on queen-eight-three and then checks twice. A good queen would have bet by now. That leaves weak queens, eights, small pairs, and everything that peeled one card and missed.",
        },
        {
          kind: "question",
          question: {
            id: "sort-the-rec",
            think: "predict",
            concepts: ["fold-equity", "range"],
            kind: "sort",
            prompt: "You bet $25 into $41. Which pile does each group go in?",
            buckets: [
              { id: "folds", label: "Folds" },
              { id: "calls", label: "Calls" },
            ],
            items: [
              { id: "queens", label: "Weak queens: Q-T, Q-9", hands: "QT, Q9", in: "calls" },
              {
                id: "eights",
                label: "Eights: A-8 down to 8-7",
                hands: "A8, K8s, T8, 98, 87",
                in: "calls",
                why: "Second pair, two checks from you, a price he can live with. He looks you up.",
              },
              { id: "tens", label: "T-T and 9-9", hands: "TT, 99", in: "calls" },
              {
                id: "small-pairs",
                label: "7-7, 6-6 and 4-4",
                hands: "77, 66, 44",
                in: ["folds", "calls"],
                why: "Depends how he feels. Count half of them.",
              },
              {
                id: "threes",
                label: "A-3, A-5 suited, 4-3 suited",
                hands: "A3, A5s, 43s",
                in: "folds",
                why: "It's a pair, and it knows what it is.",
              },
              {
                id: "ace-high",
                label: "Ace-high: A-T, A-9, A-7",
                hands: "AT, A9, A7",
                in: "folds",
                why: "He paid $10 for one more card with these, the way most people do. That was worth one look, and this is the third.",
              },
              {
                id: "missed",
                label: "Missed: K-T, J-9, T-9",
                hands: "KT, J9, T9",
                in: "folds",
                why: "King-ten beats you. It folds all the same.",
              },
            ],
            explain:
              "98 combos fold, 78 call and the 18 small pairs split. That's 107 of 194, about 55%. Most of the folding hands beat you, and they're leaving.",
          },
        },
      ],
    },
    {
      id: "the-bar",
      title: "Is 55% enough?",
      table: { spot: jackTenMissed },
      blocks: [
        {
          kind: "math",
          title: "How often $25 has to work",
          lines: [
            {
              say: "What you risk, over what you risk plus what's there",
              sum: "25 / (25 + 41)",
              is: 38,
              unit: "%",
            },
            {
              say: "But checking wins 12% of the time, so to beat *that*",
              sum: "(25 + 0.12 * 41) / (25 + 41)",
              is: 45,
              unit: "%",
            },
            { say: "What you counted", sum: "107 / 194", is: 55, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "That first number is the {break-even|break-even point}: past it, the bet makes money. The second is the one you play by, because a check was worth something too. Even that's lower than it feels. You can be called four times in ten, hear about it from the whole table, and still have done better than checking.",
        },
        {
          kind: "compare",
          head: ["Ace-highs that called the flop", "He folds", "So"],
          rows: [
            ["All 44", "55%", "Bet"],
            ["Half of them", "49%", "Bet, just"],
            ["None", "42%", "Check"],
          ],
          note: "The ace-highs are the biggest group on the list, and some people fold them on the flop. That's the thing to notice about him before this comes up again.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Names first",
          text: "A {bluff} is a bet with a list of names on it: ace-ten, king-ten, a pair of threes. Read the list, count it, compare it with the bar. Then ask of each name whether it would still be here. If you can't write the list, check.",
        },
      ],
    },
    {
      id: "perfect-record",
      title: "A perfect record is bad news",
      blocks: [
        {
          kind: "text",
          text: "Here's a check on yourself that needs no read on anybody.",
        },
        {
          kind: "question",
          question: {
            id: "all-worked",
            think: "goal",
            concepts: ["bluff", "break-even"],
            kind: "choice",
            prompt:
              "A friend says: “I've bluffed eight rivers this month, about half the pot each, and every one got through.” What do you tell them?",
            options: [
              {
                id: "more",
                label: "You're skipping bluffs that would have made money",
                verdict: "best",
                why: "A half-pot bluff only has to work one time in three. Someone who's never caught is waiting for certainty.",
              },
              {
                id: "great",
                label: "You've got this figured out, keep doing it",
                verdict: "wrong",
                why: "Those eight were fine. It's the ones they checked because they were “only” 60% sure that cost them.",
              },
              {
                id: "luck",
                label: "You've been lucky, so cut down before it turns",
                verdict: "wrong",
                why: "Possible, over eight hands. But the pattern of only firing when it's a lock is much more common than a hot streak.",
              },
              {
                id: "size",
                label: "You should be betting smaller for the same result",
                verdict: "wrong",
                why: "Sometimes true, and it saves a few dollars. The money's in the bluffs that never happened.",
              },
            ],
            explain:
              "If nearly all your bluffs work, you're only making the free ones. If nearly none do, you're betting at people who don't fold. Getting caught now and then is what the right amount looks like.",
          },
        },
        {
          kind: "text",
          text: "At most home games it's the first problem. People remember the bluff that got snapped off. The check that gave away $41 doesn't leave a mark.\n\nA solver would bluff in a fixed proportion to its good hands, so nobody could take advantage. You bluff in proportion to how much **this person** folds. Sometimes that's a lot more than the solver would. Against some people it's zero.",
        },
      ],
    },
    {
      id: "bad-reasons",
      title: "Four reasons that aren't",
      blocks: [
        {
          kind: "text",
          text: "Now the other side, because “bluff more” is how people light money on fire. Some reasons for betting a missed hand have no names in them.",
        },
        {
          kind: "compare",
          head: ["What people say", "What's wrong with it"],
          rows: [
            [
              "“So my good hands get paid”",
              "Nobody here is keeping that ledger. Your good hands get paid because people like calling.",
            ],
            [
              "“I haven't bluffed in an hour”",
              "He doesn't know that, and his pair of nines doesn't either.",
            ],
            ["“It's the only way I can win”", "True. That's a wish. What folds?"],
            [
              "“I can represent the ace”",
              "To someone who's looking at your story. Most people are looking at their own cards.",
            ],
          ],
          note: "The first one has a little truth against a {reg} who watches you all night. That's one or two people, and they're not who you're usually bluffing.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The bored bet",
          text: "You've folded for forty minutes, you finally see a flop, you miss, and it feels like your turn. Same chips, same action, no list. A bet like that has no idea who it's talking to.",
        },
      ],
    },
    {
      id: "it-got-raised",
      title: "It got raised. Was it a waste?",
      table: { spot: sevenSixRaised },
      blocks: [
        {
          kind: "text",
          text: "Different hand. [7s 6s] on [Js 8d 4c]: a gutshot, needing a five. You bet, he called, a king came, you bet $30 at his jacks and eights, and he made it $95.",
        },
        {
          kind: "question",
          question: {
            id: "what-it-bought",
            think: "goal",
            concepts: ["bluff"],
            kind: "choice",
            prompt: "You're folding. How should you feel about the $30?",
            options: [
              {
                id: "cheap",
                label: "It had a target and hit a real hand, so it's a normal cost",
                verdict: "best",
                why: "Jacks and eights were in there and hate that king. This time he had king-jack or a set, and he told you before you put in a river bet.",
              },
              {
                id: "never",
                label: "I should have checked, I only had seven-high",
                verdict: "wrong",
                why: "Seven-high is why you bet. Judge it by who could fold, and plenty could.",
              },
              {
                id: "info",
                label: "Good either way, since information is worth paying for",
                verdict: "wrong",
                why: "Not either way. Fire into someone who never folds and all the raise tells you is what you already knew.",
              },
            ],
            explain:
              "The bet bought two things: folds from jacks and eights most of the time, and an early warning the rest of it. That second part only counts because the first part was real.",
          },
        },
      ],
    },
    {
      id: "change-something",
      title: "Same river, one thing different",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "jt-river",
            title: "Jack-ten that missed",
            start: {
              table: { spot: jackTenMissed },
              question: {
                id: "start",
                think: "choose",
                concepts: ["bluff"],
                kind: "act",
                prompt: "Back where we began. $41, and he's checked.",
                options: [
                  { id: "check", act: "check", verdict: "wrong", why: "Five dollars' worth." },
                  {
                    id: "bet",
                    act: "bet",
                    size: 0.66,
                    verdict: "best",
                    why: "Ace-high, king-ten and threes go away.",
                  },
                ],
                explain: "More than half his hands fold, and a bit under half would do.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Same cards, same board. The {station} is in the big blind instead.",
                table: { spot: jackTenStation },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "fold-equity"],
                  kind: "act",
                  prompt: "Check, says the station. You?",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "You lose the pot, quietly, for nothing extra.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.66,
                      verdict: "wrong",
                      why: "Sixes, threes and the odd ace-high all want to see it. What's left folding isn't four hands in ten.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.5,
                      verdict: "wrong",
                      why: "They weren't confused about the price. They'd just like to see it.",
                    },
                  ],
                  explain:
                    "The same list of names, and now half of them call. You're down to jack-nines, king-highs and some of the aces, and that comes out a hair under the bar. A hair under, against somebody who loves to call, is a check.",
                },
                shift:
                  "Your hand, the pot and the bar didn't move. The list got shorter than the bar, and that's enough.",
              },
              {
                id: "ace-jack",
                changes: "cards",
                from: "start",
                say: "Back to the rec. Now you're holding [Ah Jh].",
                table: { spot: aceJackHigh },
                question: {
                  id: "ace-jack",
                  think: "choose",
                  concepts: ["showdown-value", "bluff"],
                  kind: "act",
                  prompt: "He checks. You've missed, too, but not as badly.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Ace-jack beats his ace-ten, his ace-nine, his king-ten and his jack-nine. Let them be beaten.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.66,
                      verdict: "wrong",
                      why: "Read the list of folds again. You're ahead of most of it now.",
                    },
                  ],
                  explain:
                    "The hands that fold to $25 are nearly the same hands you beat for free. Ace-high has some {showdown-value}, and a bluff has to earn more than that.",
                },
                shift:
                  "He folds exactly as often as before. What changed is who you're folding out: people who had you beat, or people you had beat.",
              },
              {
                id: "deeper",
                changes: "depth",
                from: "start",
                say: "[Jh Th] again. This time you both sat down with $1,000.",
                table: { spot: jackTenDeeper },
                question: {
                  id: "deeper",
                  think: "choose",
                  concepts: ["bluff", "effective-stack"],
                  kind: "act",
                  prompt: "$41 in the pot, $980 behind each of you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Because the stacks look big? The pot's the same $41 it was.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.66,
                      verdict: "best",
                      why: "His ace-ten folds to $25 with $980 behind just as it did with $280.",
                    },
                    {
                      id: "huge",
                      act: "bet",
                      size: 5,
                      verdict: "wrong",
                      why: "It folds the eights as well, but it needs to work five times in six. You were already getting what you came for.",
                    },
                  ],
                  explain:
                    "It's the last bet of the hand. Nothing behind it matters unless somebody raises, and you're folding to that at any depth.",
                },
                shift:
                  "Everything looked bigger and nothing moved. Same names, same price, same bet.",
              },
            ],
            lesson:
              "The player changed **how many** fold. Your cards changed **who** folds. The stacks changed the view and that's all.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "A missed hand earns nothing until you bet it. The checked river is a cost, even though nobody sees it.",
    "Name who folds, count them, compare with the bar. No names, no bluff.",
    "If your bluffs always work, you're making too few. If they never do, you're making them at the wrong people.",
  ],
  drills: [
    {
      id: "either-or",
      questions: [
        {
          id: "contradiction",
          think: "predict",
          concepts: ["fold-equity", "value-bet"],
          kind: "choice",
          prompt:
            "Someone at the table says two things about the same player: “You can't bluff him, he never folds” and “I don't bet my good hands big, he just folds.” What do you make of it?",
          options: [
            {
              id: "one-wrong",
              label: "One of those is wrong, and it's worth finding out which",
              verdict: "best",
              why: "He folds or he doesn't. If he folds to your good hands, some of your bad ones should be betting.",
            },
            {
              id: "both",
              label: "Both true: he can smell a bluff, and he can smell the nuts",
              verdict: "wrong",
              why: "He'd have to see your cards. He's looking at his own and at the price.",
            },
            {
              id: "check-all",
              label: "Then the answer is to check everything against him",
              verdict: "wrong",
              why: "That's what the two beliefs add up to, and it's how people lose slowly to a player they think they've worked out.",
            },
          ],
          explain:
            "Bluffing and value betting ask the same question about him, how often he folds here, and use opposite answers. Pick one.",
        },
      ],
      tags: { level: 1 },
    },
    {
      id: "income-or-donation",
      questions: [
        {
          id: "sort-bets",
          think: "goal",
          concepts: ["bluff", "fold-equity"],
          kind: "sort",
          prompt: "Five river bets with nothing in hand. Which ones had somebody to talk to?",
          buckets: [
            { id: "income", label: "Had a target" },
            { id: "donation", label: "Donation" },
          ],
          items: [
            {
              id: "gave-up",
              label:
                "Half pot at a rec who checked the turn and river on a board full of missed draws",
              in: "income",
            },
            {
              id: "third-barrel",
              label: "Third bet at a nit who has called two already",
              in: "donation",
              why: "The part of a nit that folds left on the flop.",
            },
            {
              id: "station",
              label: "Pot-size bet at the station, to “make it expensive”",
              in: "donation",
            },
            {
              id: "ace-high",
              label: "Two-thirds of the pot at somebody who mostly has ace-high here",
              in: "income",
            },
            {
              id: "due",
              label: "A bet because you hadn't won a pot since the pizza came",
              in: "donation",
              why: "It might even work. It still didn't have a reason.",
            },
          ],
          explain:
            "Two of the five can say who they were folding out. The rest are chips with a feeling attached.",
        },
      ],
      tags: { level: 1 },
    },
    {
      id: "average",
      questions: [
        {
          id: "worth",
          think: "predict",
          concepts: ["break-even", "ev"],
          kind: "number",
          prompt:
            "You bluff $30 into $50 on the river. Say it works 60% of the time and you lose the rest. What does it make on average?",
          hint: "Win $50 that often, lose $30 the rest.",
          answer: 18,
          within: 2,
          unit: "$",
          explain:
            "0.6 × $50 is $30, and 0.4 × $30 is $12. So $18 a go, while getting caught four times in ten.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "nit-small-pot",
      table: { spot: nineEightNit },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["nit", "range"],
          kind: "choice",
          prompt:
            "He called $12 on king-seven-six, then checked twice. What does this nit have most?",
          options: [
            {
              id: "pairs",
              label: "A pocket pair or a seven that wants a cheap showdown",
              verdict: "best",
              why: "Eights to jacks, ace-seven suited. Good enough for $12, never in love.",
            },
            {
              id: "king",
              label: "A king that's waiting for you to bet it",
              verdict: "wrong",
              why: "He bets those when he has them, and with two on board there are only two left in the deck.",
            },
            {
              id: "draws",
              label: "A straight draw that missed",
              verdict: "wrong",
              why: "He doesn't show up with many ten-nines or five-fours. That's you.",
            },
          ],
          explain:
            "Checking twice from him is one pair or less. And the second king on the river makes a king less likely, though it won't feel that way to him.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "nit"],
          kind: "act",
          prompt: "$45 in the middle and nine-high in your hand.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Nine-high beats nothing he called the flop with. This is the one you don't notice missing.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Needs to work one time in four and does better than that. Eights and jacks might pay $15 to go to bed.",
            },
            {
              id: "real",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "$35 with two kings out there. Pocket nines from a nit is a fold, and he'll be fine about it.",
            },
          ],
          explain:
            "He has pocket pairs, and you're betting like someone with a king. If he'd called a turn bet as well, those pairs would mean more and you'd stop.",
        },
      ],
      tags: { level: 2, players: ["nit"], street: "river", depth: "normal", ...LAST_TO_ACT },
    },
    {
      id: "whale-two-calls",
      table: { spot: tenNineWhale },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["whale", "bluff"],
          kind: "act",
          prompt:
            "Your flush draw and your straight draw both missed. $151 in the middle, and the whale's humming.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Ten-high loses. So does ten-high with $75 on top.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "It needs one fold in three. He's called a river with king-high, so what's left to fold is busted diamonds, and you're holding two of them.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "A bigger number is an argument, and you'd be making it to someone who isn't in the argument.",
            },
          ],
          explain:
            "Your first two bets were good: you had twelve cards coming. Now you have none and the only way to win is a fold, from the one person here who doesn't sell them.",
        },
      ],
      tags: { level: 1, players: ["whale"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "king-high-three-streets",
      whatIf: {
        id: "kt",
        title: "King-ten, three streets",
        start: {
          table: { spot: kingTenStreets, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["semi-bluff"],
            kind: "act",
            prompt:
              "Queen-nine-five. You have king-high and a gutshot, and the small blind checks.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "A free look at four jacks. You'll often have to pay for the next one, though, or give up the pot.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.55,
                verdict: "best",
                why: "Ace-seven and pocket fours might go right now, and a jack makes you the best hand.",
              },
            ],
            explain: "A bet with two ways to win: they fold, or you get there.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "He calls $12. The turn is the [5d] and he checks.",
            table: { spot: kingTenStreets, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["bluff", "free-card"],
              kind: "act",
              prompt: "$46 in the middle.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Queens and nines aren't folding yet, and a five that nobody noticed won't change their mind. Take the free card.",
                },
                {
                  id: "bet",
                  act: "bet",
                  size: 0.66,
                  verdict: "fine",
                  why: "A second bet does move eights and small pairs. Fine if you also plan to bet the river.",
                },
              ],
              explain:
                "Close. The hands he'd fold now are few, and most of them will still be there, and weaker, on the river.",
            },
            shift:
              "Still a gutshot, still king-high. But he's told you he has something, so the easy folds are gone for a street.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "You check. The river's the [3c]. He checks for the third time.",
            table: { spot: kingTenStreets },
            question: {
              id: "river",
              think: "choose",
              concepts: ["bluff", "fold-equity"],
              kind: "act",
              prompt: "$46, and the draw's gone.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "King-high wins this now and then. A man who bets when he has something has just passed twice.",
                },
                {
                  id: "third",
                  act: "bet",
                  size: 0.33,
                  verdict: "fine",
                  why: "Cheap, and it folds the ace-highs. His nines shrug and call.",
                },
                {
                  id: "most",
                  act: "bet",
                  size: 0.75,
                  verdict: "best",
                  why: "Ace-high goes, small pairs go, some nines go. It has to work about 43% of the time.",
                },
              ],
              explain:
                "He'd have bet a queen he liked. What's left is nines, small pairs, ace-high and missed jack-tens. Enough of that folds.",
            },
            shift: "Your hand got worse and your bluff got better. His two checks did that.",
          },
        ],
        lesson:
          "Bet with help, take the free card, then bet again when he's told you twice that he doesn't love it. The river is the one most people skip.",
      },
      questions: [],
      tags: { level: 2, players: ["rec"], street: "flop", depth: "normal", ...LAST_TO_ACT },
    },
    {
      id: "raised-off",
      table: { spot: sevenSixRaised },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["bluff", "pot-odds"],
          kind: "act",
          prompt: "Your $30 got raised to $95. You need a five.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Four outs is about one in eleven and the price asks for better than one in four.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "$65 more to hit four cards. Even if he pays you off every time, there isn't enough behind to make that up.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "It'd need him to raise and then fold. Recs raise turns with hands they're proud of.",
            },
          ],
          explain:
            "The bluff was fine and it's over. Bluffing well includes this part: he said he has it, and you say “nice hand” with $248 still in front of you.",
        },
      ],
      tags: { level: 1, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "last-month",
      questions: [
        {
          id: "which-problem",
          think: "goal",
          concepts: ["bluff", "break-even"],
          kind: "choice",
          prompt:
            "You wrote down your river bluffs for a month: twenty of them, about pot-size, and six worked. What should change?",
          options: [
            {
              id: "targets",
              label: "Who I'm bluffing, before anything else",
              verdict: "best",
              why: "A pot-size bluff needs one in two. Six in twenty says a lot of those went at people with no fold in them.",
            },
            {
              id: "nothing",
              label: "Nothing, since bluffs are supposed to get caught",
              verdict: "wrong",
              why: "Some of the time. Half would be break-even at this size, and you're at a third.",
            },
            {
              id: "bigger",
              label: "The size: bigger bets get more folds",
              verdict: "wrong",
              why: "They also need more folds. If the hands were calling stations, twice the pot costs twice as much.",
            },
            {
              id: "stop",
              label: "Give up bluffing at this game",
              verdict: "wrong",
              why: "Six of those worked. Find out what those six had in common and do that.",
            },
          ],
          explain:
            "Getting caught is nothing to be ashamed of, and it's worth writing down. Look for the ones where you couldn't have said who was folding.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "say-the-list",
      table: { spot: jackTenMissed },
      questions: [
        {
          id: "say",
          think: "predict",
          concepts: ["bluff", "fold-equity"],
          kind: "say",
          prompt:
            "One more time with jack-ten. Someone asks why on earth you'd bet jack-high. Give them the answer in two or three sentences.",
          model:
            "He bets when he likes his hand and he's checked twice, so it's mostly eights, small pairs and ace-high. I bet $25, ace-high and king-high and the threes fold, and that's more than half of it. I only need four in ten.",
          points: [
            "You said what he has left, from what he did",
            "You named at least two hands that fold and beat you",
            "You had a size and the bar that goes with it",
            "You didn't say “to represent” anything",
          ],
          explain:
            "If your answer had the word “scary” in it and no hands, have another go. It's the hands that fold, not the story.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
  ],
};
