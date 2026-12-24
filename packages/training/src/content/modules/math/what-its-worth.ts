import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { nutDraw } from "./spots";

const shortShove = vary(nutDraw, {
  id: "math.nut-draw-short-shove",
  villains: { BB: { stack: 40 } },
});
const sixFive = vary(nutDraw, { id: "math.nut-draw-65", cards: "6h 5h" });
const maniacShoves = vary(nutDraw, {
  id: "math.nut-draw-maniac",
  villains: {
    BB: {
      type: "maniac",
      notes:
        "Third turn he's shoved tonight. The other two were queen-ten and jack-nine, without a pair either time.",
    },
  },
});

export const riverPair: Spot = {
  id: "math.worth-river-pair",
  hero: "BTN",
  cards: "As Ts",
  villains: { BB: { type: "unknown", notes: "Sat down twenty minutes ago." } },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Td 6c 2h", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "Qc", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "3s", acts: "BB bet 50" },
  },
};

export const comboShove: Spot = {
  id: "math.worth-fifteen-outs",
  hero: "CO",
  cards: "Js Ts",
  villains: {
    BB: { type: "rec", stack: 60, notes: "Been playing his pairs fast since he lost a big one." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qs 9d 4s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "2h", acts: "BB allin" },
  },
};
const comboTwiceTheStack = vary(comboShove, {
  id: "math.worth-fifteen-outs-deeper",
  villains: { BB: { stack: 120 } },
});

export const WHAT_ITS_WORTH: Lesson = {
  id: "math.what-its-worth",
  title: "What a play is worth",
  asks: "I lost. Was it wrong?",
  summary: "Play it four times in your head, then add up.",
  teaches: ["ev", "variance"],
  steps: [
    {
      id: "the-shove",
      title: "All of it, right now",
      table: { spot: nutDraw },
      blocks: [
        {
          kind: "text",
          text: "You raise [Ah Qh] on the button, the big blind calls, and he calls $10 more on [Kh 7c 4h]. The turn is the [2s] and he slides in his last $80.\n\nHe's a {rec}, and this is what it looks like when he's found a king: king-queen, king-ten, now and then two pair. You have a good draw. Nine hearts win it, and so do three aces if a king is all he's got.",
        },
        {
          kind: "question",
          question: {
            id: "shove-move",
            think: "choose",
            concepts: ["ev"],
            kind: "act",
            prompt: "$121 in the middle, $80 to call, one card to come.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You win this about one time in four, and one time in four doesn't pay for an $80 call. It won't feel good.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "The best draw on the board still only gets there about one time in four. For this to be right he'd have to be shoving hands that ace-high already beats.",
              },
            ],
            explain:
              "Twelve cards out of the 46 you can't see win it for you. That's 26%, or about one in four. (The aces are only good because he's mostly got king-and-something. If he turns over ace-king you're down to the nine hearts.)\n\nSo the question isn't whether it's a good draw. It is. The question is what one win in four is worth when it costs $80 to find out.",
          },
        },
      ],
    },
    {
      id: "a-coin",
      title: "Start with a coin",
      blocks: [
        {
          kind: "text",
          text: "Leave the cards for a second. I'll flip you for it. Heads, you win $30. Tails, you pay me $20.\n\nYou have no idea what the next flip does, and neither do I. You can still say what flipping is worth.",
        },
        {
          kind: "question",
          question: {
            id: "coin",
            think: "predict",
            concepts: ["ev"],
            kind: "number",
            prompt: "What do you make per flip, on average?",
            hint: "Flip it twice in your head and get one of each.",
            answer: 5,
            within: 0,
            unit: "$",
            explain:
              "Two flips, one of each: up $30, down $20. That's $10 for two, so $5 a flip. It's called the {ev}, short for expected value.\n\nNo single flip pays $5. You'll win $30 or lose $20, and lose half the time, and you should still keep me flipping until I go home.",
          },
        },
      ],
    },
    {
      id: "four-times",
      title: "Now play the hand four times",
      table: { spot: nutDraw },
      blocks: [
        {
          kind: "text",
          text: "Same trick. You win about one in four, so call four times in your head. Win once, lose three times.",
        },
        {
          kind: "math",
          title: "The quick way",
          lines: [
            { say: "The one you win", sum: "1 * 121", is: 121, unit: "$" },
            { say: "The three you lose", sum: "3 * 80", is: 240, unit: "$" },
            { say: "Down, after four", sum: "240 - 121", is: 119, unit: "$" },
            { say: "So each call costs you", sum: "119 / 4", is: 30, unit: "$" },
          ],
        },
        {
          kind: "math",
          title: "The long way",
          lines: [
            { say: "Twelve cards out of 46", sum: "12 / 46", is: 26, unit: "%" },
            { say: "That share of the $201 pot", sum: "201 * 12 / 46", is: 52, unit: "$" },
            { say: "You paid $80 for it, so you're down", sum: "80 - 52", is: 28, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "$30 the quick way, $28 the long way. You were two dollars off, and both of them say fold.\n\nFolding is worth exactly zero from here. The $20 you put in earlier is in the pot now, and the pot doesn't remember who it came from.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Say your chance as “one in something”",
          text: "One in four? Play it four times. One in three? Three times. One win, the rest are losses, add it up. If you finish ahead, it's a call.",
        },
      ],
    },
    {
      id: "then-a-heart",
      title: "So you fold, and the river's a heart",
      blocks: [
        {
          kind: "text",
          text: "Of course it is. He turns over [Kd Jc], the dealer puts out the [3h], and you'd have dragged a $201 pot.\n\nNothing went wrong. That three was one of the twelve cards you counted. One time in four it comes, and you folded knowing it.\n\nHere's how often somebody making this bad call would be **ahead** anyway:",
        },
        {
          kind: "compare",
          head: ["Calls made", "Ahead so far"],
          rows: [
            ["1", "26% of the time"],
            ["10", "25%"],
            ["50", "2%"],
            ["100", "Next to nobody"],
          ],
          note: "Ten bad calls in, a quarter of the people making them are up money and will tell you about it. Results swing around the average, which is all {variance} means. By a hundred calls the average has won, and it's $28 a time.",
        },
        {
          kind: "question",
          question: {
            id: "what-it-told-you",
            think: "read",
            concepts: ["variance", "ev"],
            kind: "sort",
            prompt: "His [Kd Jc] is face up. What did you just learn, and about what?",
            buckets: [
              { id: "him", label: "Something about him" },
              { id: "thinking", label: "Something about my thinking" },
              { id: "nothing", label: "Nothing" },
            ],
            items: [
              {
                id: "shoves-kj",
                label: "He'll shove the turn with king-jack",
                in: "him",
                why: "You paid nothing for that and it's worth something next time you have ace-king.",
              },
              {
                id: "would-have-won",
                label: "Calling would have won, so calling was right",
                in: "nothing",
                why: "One river card. The other 34 were in there too.",
              },
              {
                id: "put-him-on",
                label: "I put him on a king, and he had one",
                in: "thinking",
                why: "Your read is something a showdown can check. Your fold isn't.",
              },
              {
                id: "hearts-running",
                label: "Hearts are running tonight",
                in: "nothing",
                why: "The deck gets shuffled.",
              },
            ],
            explain:
              "A showdown tells you what this person does with a hand like that. It can also send you back over your own read. What it can't do is mark the decision, because the river card wasn't there when you made it.",
          },
        },
      ],
    },
    {
      id: "no-pardon",
      title: "It works the other way too",
      blocks: [
        {
          kind: "text",
          text: "Now the comfortable half. If a good fold can lose you a pot, a bad call can win one. That one's harder to spot, because you're busy stacking chips.",
        },
        {
          kind: "question",
          question: {
            id: "gutshot-hit",
            think: "choose",
            concepts: ["ev", "variance"],
            kind: "choice",
            prompt:
              "Your friend calls $80 to win $121 on the turn with four cards that help him. One of them comes. “That's poker,” he says. What is it?",
            options: [
              {
                id: "bad-won",
                label: "A losing call that got paid this time",
                verdict: "best",
                why: "Four cards in 46 is about one in eleven. Play it eleven times: win $121, lose $800.",
              },
              {
                id: "good",
                label: "A good call, with the pot to prove it",
                verdict: "wrong",
                why: "The pot proves a card came. It comes about one time in eleven whether or not he's happy.",
              },
              {
                id: "cant-know",
                label: "Impossible to say with one hand",
                verdict: "wrong",
                why: "You can't tell from the result. You can tell from the price and the outs, and you had both before the river.",
              },
            ],
            explain:
              "You judge it on what he knew when the chips went in: $80 for a shot at $121, about one time in eleven. That's roughly $62 burned per call, including the one where he's grinning.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“Just variance”",
          text: "It's a real thing and a great place to hide. Unlucky means the sum was good and the card wasn't. If you haven't done the sum, you don't know which one happened to you.",
        },
      ],
    },
    {
      id: "change-it",
      title: "Change one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "shove-run",
            title: "Ace-queen of hearts, facing a shove",
            start: {
              table: { spot: nutDraw },
              question: {
                id: "run-start",
                think: "predict",
                concepts: ["ev"],
                kind: "pick",
                prompt:
                  "You're folding ace-queen of hearts to $80 into $41. Three changes are coming, one at a time. Before you see them: which ones do you think turn this into a call?",
                options: [
                  {
                    id: "shorter",
                    label: "He only had $20 left to shove",
                    right: true,
                    why: "Same cards, much smaller bill.",
                  },
                  {
                    id: "bigger-draw",
                    label: "You have a bigger draw: fifteen good cards, not twelve",
                    right: false,
                    why: "The tempting one. Do the sum when you get there.",
                  },
                  {
                    id: "looser",
                    label: "The one shoving is a maniac who turns up with nothing",
                    right: true,
                    why: "Then ace-high is sometimes winning already.",
                  },
                ],
                explain:
                  "What it costs, and how often you win. Every change you'll ever meet at a table moves one of those two. The trick is seeing how far. Play each one out.",
              },
            },
            twists: [
              {
                id: "short",
                changes: "depth",
                from: "start",
                say: "He only started the hand with $40, so the same shove is $20.",
                table: { spot: shortShove },
                question: {
                  id: "run-short",
                  think: "choose",
                  concepts: ["ev"],
                  kind: "act",
                  prompt: "$61 in the middle, $20 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "You give up about a dollar. Nobody's going broke on this one either way.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Four calls: win $61, lose $60. By the exact count it's worth about $1.",
                    },
                  ],
                  explain:
                    "It scrapes in. And look at what a correct call feels like: you lose it three times out of four.",
                },
                shift:
                  "Your cards, his cards and your chances are what they were. Only the bill changed, and it took the answer with it.",
              },
              {
                id: "six-five",
                changes: "cards",
                from: "start",
                say: "Back to the $80 shove. Now you have [6h 5h]: the hearts, plus any three or eight for a straight.",
                table: { spot: sixFive },
                question: {
                  id: "run-six-five",
                  think: "choose",
                  concepts: ["ev"],
                  kind: "act",
                  prompt: "Fifteen cards help you now. $80 to win $121.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "One in three. Play it three times: win $121, lose $160.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "A much bigger draw, and still $39 down over three tries.",
                    },
                  ],
                  explain:
                    "Fifteen outs is 33%, up from 26%. It's a monster of a draw and it's still short, because the price wants two wins in five.",
                },
                shift:
                  "The hand got a lot better and the answer didn't move. A big draw against a bigger bill is a fold.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "You have [Ah Qh] again. The one shoving is a {maniac}, and you've seen what the last two looked like.",
                table: { spot: maniacShoves },
                question: {
                  id: "run-maniac",
                  think: "choose",
                  concepts: ["ev", "maniac"],
                  kind: "act",
                  prompt: "Same $80, same $121.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "He shows up here with queen-ten and jack-nine. You have those beaten already.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "You're one in four against his kings and nine in ten against his junk. If even a quarter of these are junk, you win more than two in five.",
                    },
                  ],
                  explain:
                    "Now ace-high is sometimes the best hand as it stands. Three-quarters kings at 26% and one-quarter junk at 92% averages out to about 42%, and you needed 40%. Somebody who's shown you two of these has plenty more junk than that.",
                },
                shift:
                  "The price is the same $80 and the hearts are the same hearts. What he can have changed, so how often you win changed.",
              },
            ],
            lesson:
              "The sum has two halves: what it costs, and how often you win. The shorter stack moved the first one. The cards and the player moved the second. The river card isn't in it anywhere.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Say your chance as one in something, play it that many times, add it up.",
    "A good call can lose three times out of four.",
    "The showdown tells you about them. It doesn't mark your decision.",
  ],
  drills: [
    {
      id: "one-in-three",
      table: { spot: riverPair },
      tags: {
        level: 1,
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "worth",
          think: "predict",
          concepts: ["ev"],
          kind: "number",
          prompt:
            "$149 in the middle, $50 to call. Suppose you're good here one time in three. What's calling worth, on average?",
          hint: "Three calls. You win $149 once.",
          answer: 16,
          within: 2,
          unit: "$",
          explain:
            "Win $149, lose $50 twice: up $49 over three calls, about $16 each. And two times out of three somebody else is stacking the pot while you're right.",
        },
        {
          id: "how-it-feels",
          think: "predict",
          concepts: ["variance"],
          kind: "choice",
          prompt:
            "You make that call four times tonight and lose all four. What's the likeliest story?",
          options: [
            {
              id: "normal",
              label: "Nothing odd: that happens about one night in five",
              verdict: "best",
              why: "Two-thirds, four times over, is about 20%.",
            },
            {
              id: "wrong",
              label: "You're good less than one time in three, clearly",
              verdict: "wrong",
              why: "Could be, but four hands can't show it. What they turned over might.",
            },
            {
              id: "due",
              label: "You're owed one, so call the next one too",
              verdict: "wrong",
              why: "Call the next one if it's a good call. The last four aren't in the pot.",
            },
          ],
          explain:
            "A call that's right one time in three loses four straight about 20% of the time. Check the hands they showed you, not the score.",
        },
      ],
    },
    {
      id: "good-losers",
      tags: { level: 1 },
      questions: [
        {
          id: "which",
          think: "choose",
          concepts: ["ev", "variance"],
          kind: "pick",
          prompt: "Five pots you didn't win. Which ones did you play right?",
          options: [
            {
              id: "cheap-draw",
              label: "Called $20 to win $80 with a one-in-four draw, last card to come. Missed.",
              right: true,
              why: "Four calls: win $80, lose $60.",
            },
            {
              id: "aces",
              label: "Got aces all in before the flop against kings. King on the flop.",
              right: true,
              why: "You're 82% there. The other 18% is this.",
            },
            {
              id: "four-outs",
              label: "Called $60 to win $90 on the turn with four outs. Missed.",
              right: false,
              why: "One in eleven or so. That call needs about $600 out there, not $90.",
            },
            {
              id: "see-it",
              label: "Called a nit's river shove with one pair, just to see it. Saw it.",
              right: false,
              why: "You paid full price for something you knew.",
            },
            {
              id: "folded-winner",
              label: "Folded a flush draw to a turn shove for twice the pot. The flush came.",
              right: true,
              why: "It comes about one time in five with one card left. You needed two in five.",
            },
          ],
          explain:
            "Cover the result with your thumb and ask what you knew when you put the money in, or didn't. Three of these hold up.",
        },
      ],
    },
    {
      id: "bad-winner",
      tags: { level: 1 },
      questions: [
        {
          id: "which",
          think: "choose",
          concepts: ["ev"],
          kind: "choice",
          prompt: "Four pots you won. Which one should bother you?",
          options: [
            {
              id: "gutshot",
              label: "Called $100 to win $120 on the turn with a gutshot, and it came",
              verdict: "best",
              why: "Eleven of those: win $120, lose $1,000. Tonight you were the one.",
            },
            {
              id: "bluff",
              label: "Bet $60 into $60 with nothing, and they folded a pair",
              verdict: "wrong",
              why: "If you had a reason to think that pair folds more than half the time, this was fine. Winning isn't what makes it fine, though.",
            },
            {
              id: "station",
              label: "Bet top pair three times and a station paid with third pair",
              verdict: "wrong",
              why: "That's the whole plan against a station.",
            },
            {
              id: "small",
              label: "Raised the button with nine-seven suited and everyone folded",
              verdict: "wrong",
              why: "$3 is $3.",
            },
          ],
          explain:
            "The gutshot is the only one with bad numbers. It's also the one you'll remember fondly, which is how it gets made again.",
        },
      ],
    },
    {
      id: "correct-and-losing",
      tags: { level: 1 },
      questions: [
        {
          id: "lose",
          think: "predict",
          concepts: ["ev", "variance"],
          kind: "number",
          prompt:
            "They bet $30 into $90 on the river. You have to be good one time in five to break even, and say that's exactly how often you are. How often do you call and lose?",
          answer: 80,
          within: 0,
          unit: "%",
          explain:
            "Four times in five. Play it five times: win $120 once, lose $30 four times, all square. A perfectly reasonable river call can look terrible for a month.",
        },
      ],
    },
    {
      id: "fifteen-outs",
      table: { spot: comboShove },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "short",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "worth",
          think: "predict",
          concepts: ["ev"],
          kind: "choice",
          prompt:
            "He shoves $38 and there's $83 in the middle. Spades, kings and eights are all good: that's fifteen cards, about one in three. Quick, what's a call worth?",
          options: [
            {
              id: "little-up",
              label: "A couple of dollars up",
              verdict: "best",
              why: "Three calls: win $83, lose $76. Up $7, so about $2 each.",
            },
            {
              id: "way-up",
              label: "$20 up or more",
              verdict: "wrong",
              why: "The draw is huge, but he's charging nearly full price for it.",
            },
            {
              id: "down",
              label: "A few dollars down",
              verdict: "wrong",
              why: "You lose twice as often as you win, but the win is more than twice the size: $83 against $38.",
            },
          ],
          explain:
            "The long way: 15 of 46 is 32.6%, and 32.6% of $121 is $39.50 for a $38 call. About $1.50 up. The shortcut said $2.",
        },
      ],
    },
    {
      id: "same-draw-changed",
      tags: { level: 2, players: ["rec"], street: "turn", pot: "single", position: "in" },
      questions: [],
      whatIf: {
        id: "fifteen-run",
        title: "Fifteen outs, facing a shove",
        start: {
          table: { spot: comboShove },
          question: {
            id: "start",
            think: "choose",
            concepts: ["ev"],
            kind: "act",
            prompt: "$38 to call, $83 in the middle, and you win about one in three.",
            options: [
              { id: "fold", act: "fold", verdict: "fine", why: "You miss out on a dollar or two." },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Win $83 once, lose $76 over the other two.",
              },
            ],
            explain:
              "Call. You'll lose it two times in three and you should do it again tomorrow. When it's this close, though, neither answer costs you much. Save your worrying for the ones that do.",
          },
        },
        twists: [
          {
            id: "deeper",
            changes: "depth",
            from: "start",
            say: "He started with $120, so the shove is $98.",
            table: { spot: comboTwiceTheStack },
            question: {
              id: "deeper",
              think: "choose",
              concepts: ["ev"],
              kind: "act",
              prompt: "$143 in the middle now, and $98 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Three calls: win $143, lose $196. That's about $18 lost each time.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "Same draw, but the pot didn't grow as fast as the bill.",
                },
              ],
              explain: "One win in three has to pay for two losses. $143 doesn't cover $196.",
            },
            shift:
              "You win exactly as often. Each miss now costs $98, and the extra dollars he put in don't make up for it.",
          },
          {
            id: "top-pair",
            changes: "cards",
            from: "last",
            say: "Same $98 shove. You have [Ad Qd] this time: top pair, top kicker.",
            table: {
              spot: vary(comboTwiceTheStack, { id: "math.worth-aq-deeper", cards: "Ad Qd" }),
            },
            question: {
              id: "top-pair",
              think: "choose",
              concepts: ["ev"],
              kind: "act",
              prompt: "$98 to call. He's the same man with the same habit of playing pairs fast.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "You'd have to think he only does this with two pair or better. He's shoving queens and draws too.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "You need to win about two in five and you're ahead of every queen he can have except the two pairs.",
                },
              ],
              explain:
                "The bill is the same $98. But king-queen, queen-ten and the flush draws are all behind you now, so you win well over half.",
            },
            shift: "The price stayed put. You went from chasing his pair to beating it.",
          },
        ],
        lesson:
          "Cost on one side, how often you win on the other. Change either and add it up again.",
      },
    },
    {
      id: "pocket-pair-bet",
      tags: { level: 2 },
      questions: [
        {
          id: "cost",
          think: "predict",
          concepts: ["ev"],
          kind: "number",
          prompt:
            "Somebody at the table offers you this: $50 if your next hand is a pocket pair, and you pay him $5 if it isn't. You get a pair one hand in 17. What does the bet cost you each time, on average?",
          hint: "Seventeen hands: one pair, sixteen misses.",
          answer: 1.76,
          within: 0.5,
          unit: "$",
          explain:
            "One $50 win against sixteen $5 losses: down $30 in 17 hands, so about $1.75 a go. Ten to one sounds generous until you notice the true odds are sixteen to one.",
        },
      ],
    },
    {
      id: "up-three-nights",
      tags: { level: 2 },
      questions: [
        {
          id: "what-do-you-know",
          think: "read",
          concepts: ["variance"],
          kind: "choice",
          prompt:
            "Someone's won three nights running while playing more than half his hands and calling every river. What do you believe now?",
          options: [
            {
              id: "same-read",
              label: "The way he plays, and ignore the score for now",
              verdict: "best",
              why: "You've watched him play dozens of hands. That's far better evidence than three totals.",
            },
            {
              id: "he-knows",
              label: "He's onto something, so loosen up to match",
              verdict: "wrong",
              why: "Someone has to run hot at every table. Copying the calls doesn't copy the cards.",
            },
            {
              id: "cold-soon",
              label: "He's due to lose, so wait for it",
              verdict: "wrong",
              why: "He'll lose over time because of how he plays. The last three nights don't bring it any closer.",
            },
          ],
          explain:
            "Three nights is nothing. Watching how he puts money in for three nights is a lot. Use the second one.",
        },
      ],
    },
    {
      id: "tell-a-friend",
      tags: { level: 3 },
      questions: [
        {
          id: "say-it",
          think: "choose",
          concepts: ["ev", "variance"],
          kind: "say",
          prompt:
            "A friend calls $25 to win $100 on the turn with nine outs, misses, and says he played it badly. What do you tell him? Use numbers.",
          model:
            "Nine outs is about one in five. Play it five times: you win $100 once and lose $25 four times, so it comes out even. It was a break-even call before a card ever came, and anything you'd win on the river when you hit is extra. Missing doesn't make it a mistake. Now, what did he have?",
          points: [
            "You turned nine outs into about one in five",
            "You compared one $100 win with four $25 losses",
            "You didn't use the missed river as evidence",
            "You asked what the other person's hand was",
          ],
          explain:
            "Even money on the cards alone, with the river bet as a bonus when he hits. A fine call that lost.",
        },
      ],
    },
  ],
};
