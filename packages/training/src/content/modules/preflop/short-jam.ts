import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** What three people push $45 in with over a $10 raise: 5%, 9% and 23% of hands. */
const NIT_SHOVE = "TT+, AQs+, AQo+";
const REC_SHOVE = "77+, A9s+, ATo+, KQs";
const STUCK_SHOVE = "22+, A2s+, A5o+, KTs+, KTo+, QTs+, QJo, JTs";

const aceJack: Spot = {
  id: "preflop.ace-jack-short-shove",
  hero: "HJ",
  cards: "Ah Jc",
  villains: {
    CO: { type: "rec", notes: "Calls a lot of raises. Re-raises his big hands." },
    SB: {
      type: "rec",
      stack: 45,
      notes: "Short since ten o'clock. Getting restless, not reckless.",
    },
  },
  line: { pre: "HJ raise 10, CO fold, BTN fold, SB allin, BB fold" },
};
const aceJackNit = vary(aceJack, {
  id: "preflop.ace-jack-short-nit",
  villains: {
    SB: {
      type: "nit",
      notes: "Down to $45. Folded the last twenty hands and didn't look worried.",
    },
  },
});
const aceJackBigger = vary(aceJack, {
  id: "preflop.ace-jack-hundred-ten",
  villains: { SB: { stack: 110 } },
});
/** The same shove with the cutoff in for $10 and still to act. */
const aceJackCaller = vary(aceJack, {
  id: "preflop.ace-jack-short-caller",
  line: { pre: "HJ raise 10, CO call, BTN fold, SB allin, BB fold" },
});
const kingQueenCaller = vary(aceJackCaller, {
  id: "preflop.king-queen-short-caller",
  cards: "Kh Qh",
});
const aceKingCaller = vary(aceJackCaller, {
  id: "preflop.ace-king-short-caller",
  cards: "Ad Ks",
});

const ninesCaller = vary(aceJackCaller, { id: "preflop.nines-short-caller", cards: "9s 9d" });
const fives = vary(aceJack, { id: "preflop.fives-short-rec", cards: "5h 5c" });
const fivesNit = vary(aceJackNit, { id: "preflop.fives-short-nit", cards: "5h 5c" });
const fivesStuck = vary(fives, {
  id: "preflop.fives-short-stuck",
  villains: {
    SB: {
      type: "rec",
      notes:
        "Down two buy-ins. Shoved J-T and K-T in the last half hour, both without looking twice.",
    },
  },
});

const kingQueenStuck: Spot = {
  id: "preflop.king-queen-short-stuck",
  hero: "BTN",
  cards: "Kc Qd",
  villains: {
    BB: {
      type: "rec",
      stack: 38,
      notes: "Two buy-ins down. Shoved Q-J and A-5 in the last half hour. “Let's gamble.”",
    },
  },
  line: { pre: "BTN raise 10, SB fold, BB allin" },
};
const aceTenNit: Spot = {
  id: "preflop.ace-ten-short-nit",
  hero: "CO",
  cards: "As Td",
  villains: { BTN: { type: "nit", stack: 50 } },
  line: { pre: "CO raise 10, BTN allin, SB fold, BB fold" },
};
const notInYet: Spot = {
  id: "preflop.ace-jack-not-in-yet",
  hero: "BTN",
  cards: "Ad Js",
  villains: {
    UTG: { type: "rec", notes: "Raises about one hand in nine from up front." },
    HJ: { type: "rec", stack: 40, notes: "Short for the last hour. Shoved eights and A-9 suited." },
  },
  line: { pre: "UTG raise 10, HJ allin, CO fold" },
};
const kingsCaller: Spot = {
  id: "preflop.kings-short-two-callers",
  stack: 250,
  hero: "CO",
  cards: "Ks Kd",
  villains: {
    UTG: { type: "station", stack: 40, notes: "Limped, then said “all in” and laughed." },
    BTN: { type: "rec", notes: "Called the raise. Hates folding once he's in." },
  },
  line: { pre: "UTG call, CO raise 15, BTN call, SB fold, BB fold, UTG allin" },
};

export const SHORT_JAM: Lesson = {
  id: "preflop.short-jam",
  title: "They shoved for $45",
  asks: "Somebody short is all in and it's back on me. Call?",
  summary: "The one spot before the flop that really is arithmetic. Then look who's behind you.",
  teaches: ["side-pot"],
  steps: [
    {
      id: "ace-jack",
      title: "All in, for not very much",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "You raise [Ah Jc] to $10. The small blind has been sitting on his last $45 for a while, and in it goes. Everyone else folds.\n\nTap his seat before you answer.",
        },
        {
          kind: "question",
          question: {
            id: "ace-jack-move",
            think: "choose",
            concepts: ["pot-odds", "range"],
            kind: "act",
            prompt: "$57 in the middle, $35 to you. There's no more betting after this.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "It's a small mistake, and an easy one to keep making, because “all in” sounds bigger than $35.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You're a little behind, on average, and the price more than covers it.",
              },
            ],
            explain:
              "Against what an ordinary rec shoves when he's down to his last $45, your share is about 42% and you need 38. So you lose this pot more often than you win it, and calling is still right. Those two things bother people when they're put side by side, so let's take them one at a time.",
          },
        },
      ],
    },
    {
      id: "the-price",
      title: "First, the price",
      table: { spot: aceJack },
      blocks: [
        {
          kind: "text",
          text: "Most prices before the flop come with small print: you still have to play the hand, somebody will bet, you'll fold some winners. This one doesn't. His money's all in, there's nobody else, and five cards come out. What it says is what you get.",
        },
        {
          kind: "math",
          title: "A hundred of these calls",
          lines: [
            { say: "What you need", sum: "35 / (57 + 35)", is: 38, unit: "%" },
            {
              say: "You win 36 of them, and each one brings in $92",
              sum: "36 * 92",
              is: 3312,
              unit: "$",
            },
            {
              say: "You split 12 more, mostly with another ace-jack",
              sum: "12 * 46",
              is: 552,
              unit: "$",
            },
            { say: "You paid for all hundred", sum: "100 * 35", is: 3500, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "That's $3,864 back: $364 up, or about $3.60 a time, for a hand you'd describe as “I lost again”. Thirty-six wins and half of twelve is the 42. The $10 you raised with isn't in the sum. It's in the pot now and it belongs to whoever wins.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Beat the price, not the hand",
          text: "You don't have to be the favorite. Against a short shove you nearly always need somewhere between 35 and 45%.",
        },
      ],
    },
    {
      id: "who-shoved",
      title: "Then, who shoved?",
      blocks: [
        {
          kind: "text",
          text: "So where did 42 come from? From a guess at what he does this with: sevens and up, ace-ten, the better suited aces. That's about right for a rec who's been short for a while and is getting restless. Stop the list at eights and ace-jack instead and you'd be at 38, dead level with the price.\n\nSo against somebody you don't know, it's a call by a whisker. Different people get short in different ways, and the hands they turn over tell you which way this one went.",
        },
        {
          kind: "range",
          title: "Three people, the same $45",
          layers: [
            { label: "Two buy-ins down and past caring (23%)", range: STUCK_SHOVE, tone: "air" },
            { label: "This rec (9%)", range: REC_SHOVE, tone: "medium" },
            { label: "A nit (5%)", range: NIT_SHOVE, tone: "value" },
          ],
          note: "Our best guesses, a bit rounded. What you've seen them turn over is worth more than any of these.",
        },
        {
          kind: "compare",
          head: ["You have", "Nit", "Rec", "Past caring"],
          rows: [
            ["A-K", "50%", "56%", "62%"],
            ["9-9", "37%", "48%", "59%"],
            ["A-J", "28%", "42%", "56%"],
            ["K-Q", "28%", "35%", "45%"],
            ["5-5", "37%", "40%", "49%"],
          ],
          note: "Your chances with all five cards to come. The offsuit version of each.",
        },
        {
          kind: "question",
          question: {
            id: "which-moves",
            think: "predict",
            concepts: ["domination", "range"],
            kind: "choice",
            prompt:
              "Between the nit and the rec, A-J gains fourteen points and fives gain three. What's going on?",
            options: [
              {
                id: "domination",
                label: "A-J's trouble is better aces, and the rec shoves worse ones too",
                verdict: "best",
                why: "Add A-T and A-9 to his list and A-J goes from chasing three cards to being chased.",
              },
              {
                id: "pairs-weak",
                label: "Fives are a weak hand, so they lose to everyone",
                verdict: "wrong",
                why: "Against the nit they do *better* than A-J.",
              },
              {
                id: "suits",
                label: "A-J makes more straights and flushes",
                verdict: "wrong",
                why: "The same number against either of them. It's their hands that changed.",
              },
            ],
            explain:
              "Fives are a coin flip against any two big cards and in deep trouble against any bigger pair, and both people have plenty of each. So it hardly matters who shoved. With A-J it's nearly the whole question.",
          },
        },
      ],
    },
    {
      id: "somebody-else",
      title: "There's a man with $190 behind you",
      table: { spot: aceJackCaller },
      blocks: [
        {
          kind: "text",
          text: "Same shove, one difference. The cutoff called your $10, and he hasn't had his turn yet. Now $35 doesn't end anything. If you call, he can call too, and there's a flop to play with him while the short stack watches.\n\nSo there are two ways of saying yes.",
        },
        {
          kind: "compare",
          head: ["You have", "Alone with him", "Cutoff comes too"],
          rows: [
            ["A-A", "$86", "$98"],
            ["A-K", "$57", "$51"],
            ["9-9", "$49", "$49"],
            ["A-J", "$43", "$38"],
            ["K-Q suited", "$40", "$43"],
          ],
          note: "Your share of a $102 pot, or a $137 one. Either way it costs you $35. The cutoff's hand is one a rec would call $10 with and then $35.",
        },
        {
          kind: "text",
          text: "A-J is worth less in a *bigger* pot, because two people are now holding the aces and pairs that beat it. A-K's the same. For those you'd like the cutoff gone, and there's a tool for that: **raise**. He called $10 with a hand he liked for $10. Most of those he won't like for $200.\n\nK-Q suited goes the other way. It wants to make a straight or a flush and it doesn't mind who pays. Just call and leave the door open. Aces? Leave it wide open.",
        },
        {
          kind: "text",
          text: "Nines come out level on paper, but look at what happens after the call. The flop has an {overcard}, the cutoff bets, and you throw away a hand that was beating both of them. So nines would like him gone too. Whether they can afford to chase him is the next question.",
        },
      ],
    },
    {
      id: "how-to-isolate",
      title: "Getting him out",
      table: { spot: aceKingCaller },
      blocks: [
        {
          kind: "question",
          question: {
            id: "ace-king-isolate",
            think: "choose",
            concepts: ["isolation", "commitment"],
            kind: "act",
            prompt:
              "Give yourself [Ad Ks] this time. $67 in the middle, $35 to you, $190 in front of you and in front of the cutoff.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "The cutoff's $10 made the price better: you need 34% now and you've got 56 against the shover.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It makes money. You're also inviting the cutoff in with sixes, and you'll miss most flops, first to act against him.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "best",
                why: "Only $35 of it is against the short stack. The rest asks the cutoff to leave, and you don't mind much if he won't.",
              },
            ],
            explain:
              "If the cutoff folds, everything past $45 comes straight back and you're 56% to win a pot you put $35 in. If he doesn't, he raises his monsters, so think of tens, jacks or ace-queen. Against those and the shover together you still come out about $30 ahead. That's what lets you do this with ace-king: both answers are all right.",
          },
        },
        {
          kind: "text",
          text: "Now do it with the ace-jack. He folds, and you're up about $8. He turns up with tens, jacks or ace-queen, and it costs you about $70, because now you've got $190 in against two hands that beat yours. He'd have to fold nine times in ten for you to break even, and just calling already makes you money. **So shove ace-king, jacks and queens. Call with ace-jack.** Nines are in between: they need him to fold about three times in four.",
        },
        {
          kind: "text",
          text: "Why all of it, and not $90? Because with $200 stacks, $90 is nearly half, and you'd be calling if he shoved. Deeper, you can use a real number. With $400 each, **about two and a half times the shove** does the job: $110 or $120. He'd have to find another hundred with a hand that was only ever worth ten.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Forgetting he's there",
          text: "People do the sum on the shover, get it right, toss in $35, and only then notice someone else picking up chips. Look left first. Then ask the second half of it: if I shove and he *does* call, what's he got?",
        },
      ],
    },
    {
      id: "side-pot",
      title: "If he does come along",
      table: { spot: kingQueenCaller },
      blocks: [
        {
          kind: "text",
          text: "You've got [Kh Qh], you just call, and the cutoff calls too. There are two pots from here on.\n\nThe **main pot** is $137: $45 from each of you, and the big blind's $2. All three of you can win it. Whatever you and the cutoff bet from now on goes in a {side-pot}, and only you two can win that.",
        },
        {
          kind: "question",
          question: {
            id: "bluff-the-side",
            think: "predict",
            concepts: ["bluff", "multiway"],
            kind: "choice",
            prompt:
              "The flop misses you completely. You bet $60 as a bluff and the cutoff folds. What have you won?",
            options: [
              {
                id: "main",
                label: "The $137",
                verdict: "wrong",
                why: "The short stack still has his cards. He can't fold, he's all in.",
              },
              {
                id: "nothing",
                label: "Nothing yet. I still have to beat the short stack",
                verdict: "best",
                why: "With king-high, against somebody who pushed in $45. Your $60 comes back to you, and that's the prize.",
              },
              {
                id: "half",
                label: "The cutoff's share of it, about $45",
                verdict: "wrong",
                why: "His $45 is in the main pot, and it goes to whoever has the best hand at the end.",
              },
            ],
            explain:
              "So don't bluff at an empty side pot. Bet it when you've got a hand, because worse ones can call, and check when you haven't. If the cutoff bets into it, he's usually telling the truth for the same reason.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "The same ace-jack",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-jack",
            title: "Ace-jack against $45",
            start: {
              table: { spot: aceJack },
              question: {
                id: "start",
                think: "choose",
                concepts: ["pot-odds"],
                kind: "act",
                prompt: "An ordinary rec who's been short all evening. $35 to you.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "42% for a price of 38. If you think he'd have waited for eights or ace-jack, it's 38 for 38 and nobody could argue.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "Behind some of it, ahead of some of it, and well paid for the difference.",
                  },
                ],
                explain:
                  "A call by four points. Keep the four in mind, because it won't take much to lose them.",
              },
            },
            twists: [
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "The small blind's a **nit**. He's folded twenty hands in a row with $45 in front of him and didn't mind.",
                table: { spot: aceJackNit },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit", "domination"],
                  kind: "act",
                  prompt: "Same $35.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Tens and up, A-Q and up. You've got 28%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Ten points short, and the price doesn't care that it's only $35.",
                    },
                  ],
                  explain:
                    "A nit with $45 is still a nit. He'd have shoved worse than this twenty hands ago if he was going to.",
                },
                shift:
                  "The price stayed at 38 and your cards stayed put. The only thing that moved was what he'd do it with, and that was worth fourteen points.",
              },
              {
                id: "hundred-ten",
                changes: "depth",
                from: "start",
                say: "Back to the rec. He'd got a bit of it back: it's **$110** that he pushes in, and say he'd do it with the same hands.",
                table: { spot: aceJackBigger },
                question: {
                  id: "hundred-ten",
                  think: "choose",
                  concepts: ["pot-odds", "effective-stack"],
                  kind: "act",
                  prompt: "$122 in the middle, $100 to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Now you need 45% and you've still got 42.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Only a few dollars wrong if he really shoves this wide for $110. Most people tighten up when it's real money, and then it's worse.",
                    },
                  ],
                  explain:
                    "The bigger the shove, the less the dead money helps, and the price creeps up towards 50. At $45 your raise and the blinds were a fifth of the prize.",
                },
                shift:
                  "He has the same cards and you win just as often. Forty-two was enough at one price and isn't at another.",
              },
              {
                id: "caller",
                changes: "action",
                from: "start",
                say: "$45 again. This time the **cutoff called** your $10 before the shove, and he's still to act.",
                table: { spot: aceJackCaller },
                question: {
                  id: "caller",
                  think: "choose",
                  concepts: ["isolation", "multiway"],
                  kind: "act",
                  prompt: "$67 in the middle, $35 to you. The cutoff has $190 behind.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "The price got better. You need 34% now.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Good either way. If the cutoff folds it's the call you just made, and if he comes along your share is worth about $38 instead of $43. Still more than $35.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "Right if you've watched him fold tens and ace-queen to a shove. If he calls with those, one time in ten is enough to eat the whole profit.",
                    },
                  ],
                  explain:
                    "You'd like him gone: it's 42% of the pot against one and about 28% against both. But it's $35 to call and $190 to throw him out, and nearly every hand he'd pay $190 with beats yours.",
                },
                shift:
                  "The sum against the shover got better and the call got more complicated. The person who hasn't acted yet is the decision.",
              },
            ],
            lesson:
              "Price first, then whose shove it is, then who's left. The first takes five seconds and the other two are what you've been watching the table for.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Work out the price. A short shove usually needs 35 to 45%, so you can be behind and still call.",
    "Ask what this person shoves. Big aces and big cards swing by who it is; small pairs hardly move.",
    "Somebody still to act? Shove the hands that don't mind if he calls anyway (A-K, jacks, queens). Just call with the ones that do, like A-J, and with big suited cards and aces, who like company.",
    "Don't bluff at a side pot with nothing in it.",
  ],
  drills: [
    {
      id: "price-thirty-eight",
      table: { spot: kingQueenStuck },
      tags: { level: 1, players: ["rec"], street: "pre", depth: "short" },
      questions: [
        {
          id: "the-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "You raised to $10. He's shoved $38. $49 in the middle, $28 to you. What do you need?",
          hint: "Your call, over the pot with your call in it.",
          answer: 36,
          within: 2,
          unit: "%",
          explain: "28 ÷ 77 is 36%. The smaller the shove, the better the price.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "range"],
          kind: "act",
          prompt: "You've got [Kc Qd], and you've read his note.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Against a nit, yes. This man is shoving Q-J.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "About 45% against somebody who'll push any ace, any pair and most face cards.",
            },
          ],
          explain:
            "K-Q doesn't beat much that's already made. It does beat the K-T, Q-J and J-T he's throwing in, and it's got two live cards against most of the rest.",
        },
      ],
    },
    {
      id: "ace-ten-nit",
      table: { spot: aceTenNit },
      tags: { level: 1, players: ["nit"], street: "pre", depth: "short" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "domination"],
          kind: "act",
          prompt: "The nit pushes his last $50 in. $63 in the middle, $40 to you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 39% and you've got 27. Every ace he has is better than yours.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“He's short, he could have anything.” This one would have shoved an hour ago.",
            },
          ],
          explain: "Being short makes people loosen up. It takes a nit longer than most.",
        },
      ],
    },
    {
      id: "whose-shove",
      tags: { level: 1 },
      questions: [
        {
          id: "read-it",
          think: "read",
          concepts: ["range", "population-read"],
          kind: "choice",
          prompt:
            "He's had about $50 in front of him all night. Twenty times now somebody's raised before it got to him: he's folded nineteen and shoved once, with jacks. Now he shoves over a raise again. What's your best guess?",
          options: [
            {
              id: "wide",
              label: "Any pair, any ace, any two face cards",
              verdict: "wrong",
              why: "That's nearly one hand in four. He'd have shoved about five times by now.",
            },
            {
              id: "tight",
              label: "Nines or tens and up, A-Q, A-K",
              verdict: "best",
              why: "Around one hand in twenty, which is about what you've seen.",
            },
            {
              id: "aces",
              label: "Aces or kings",
              verdict: "wrong",
              why: "He's already shown you jacks.",
            },
          ],
          explain:
            "Count the chances he had, and only the real ones: a raise in front of him and his turn to act. Nineteen of those is a lot of hands he didn't think were good enough. An hour when nobody raised would have told you nothing.",
        },
      ],
    },
    {
      id: "fives-by-person",
      tags: { level: 3, players: ["rec"], street: "pre", depth: "short" },
      questions: [],
      whatIf: {
        id: "fives",
        title: "Pocket fives, and it hardly matters who",
        start: {
          table: { spot: fives },
          question: {
            id: "rec",
            think: "choose",
            concepts: ["pot-odds", "range"],
            kind: "act",
            prompt: "An ordinary rec, short all evening. $35 to win $57, so you need 38%.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "You give up about $2. Nobody will ever notice.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "40%. A flip with his big cards and a mess against his pairs, and it averages out just above the price.",
              },
            ],
            explain: "It's close. The next two show you how little it takes to change it.",
          },
        },
        twists: [
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "The **nit** shoves the $45.",
            table: { spot: fivesNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "pot-odds"],
              kind: "act",
              prompt: "Tens and up, A-Q and up.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "37%, a point under the price. When it's this close, keep the $35 for a hand that wants it.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "A dollar's mistake at worst. About half his list is ace-king and ace-queen, and those are flips.",
                },
              ],
              explain:
                "With A-J this was a fold by ten points. With fives it's a fold by one. His ace-kings beat A-J badly and they're only racing you.",
            },
            shift:
              "He got much tighter and your chances barely noticed, down from 40 to 37. That's a small pair: always in the coin-flip queue, seldom ahead of anyone by much.",
          },
          {
            id: "stuck",
            changes: "player",
            from: "start",
            say: "Now it's somebody two buy-ins down who's shoved J-T and K-T in the last half hour.",
            table: { spot: fivesStuck },
            question: {
              id: "stuck",
              think: "choose",
              concepts: ["tilt", "pot-odds"],
              kind: "act",
              prompt: "Same $35.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "49% for a price of 38. That's real money to leave behind.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "You're level with him, and there's $22 in there that was yours and the big blind's.",
                },
              ],
              explain:
                "Finally, some pairs below yours and a lot of J-T. Even so it's a coin flip. You're being paid to take one.",
            },
            shift:
              "It took somebody shoving a quarter of the deck to turn a close call into an obvious one.",
          },
        ],
        lesson:
          "Fives went 37, 40, 49 while A-J went 28, 42, 56. If your hand can be dominated, find out who shoved. If it's a small pair, do the sum.",
      },
    },
    {
      id: "nines-caller",
      table: { spot: ninesCaller },
      questions: [
        {
          id: "folds-needed",
          think: "predict",
          concepts: ["isolation", "fold-equity"],
          kind: "number",
          prompt:
            "Nines, with the cutoff still to act. Say you shove. When he folds you make about $14 on average. When he calls, with tens, jacks or ace-queen, you lose about $37. How often does he have to fold for you to break even?",
          hint: "$37 against $14. How many folds pay for one call?",
          answer: 73,
          within: 4,
          unit: "%",
          explain: "37 ÷ (37 + 14) is 73%. It takes nearly three folds to pay for one call.",
        },
        {
          id: "shove-or-call",
          think: "choose",
          concepts: ["isolation"],
          kind: "choice",
          prompt: "Just calling the $35 makes a few dollars too. What would make the shove better?",
          options: [
            {
              id: "seen-fold",
              label: "You've seen him fold tens and ace-queen to a big shove",
              verdict: "best",
              why: "Then he's gone nearly every time, and you've got nines with nobody left to bet at them.",
            },
            {
              id: "shover-wide",
              label: "The short stack shoves any pair and any ace",
              verdict: "wrong",
              why: "That makes calling better too. It says nothing about the man with $190.",
            },
            {
              id: "only-ten",
              label: "The cutoff only put in $10",
              verdict: "wrong",
              why: "People put in $10 with tens. What he does for $190 is a different question.",
            },
          ],
          explain:
            "The shover's hands decide if you play at all. The cutoff's decide how. With ace-king or jacks you could skip this, because you're still fine when he calls.",
        },
      ],
      tags: {
        level: 3,
        players: ["rec"],
        street: "pre",
        depth: "short",
        multiway: true,
      },
    },
    {
      id: "king-queen-caller",
      table: { spot: kingQueenCaller },
      tags: { level: 3, players: ["rec"], street: "pre", depth: "short", multiway: true },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["multiway", "isolation"],
          kind: "act",
          prompt: "Same shove, same cutoff behind you, and you've got [Kh Qh].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 34% and you've got 39 against the shover.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "If the cutoff stays out, good. If he comes in, your share of the bigger pot is worth a bit more.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "It works if he folds. But you're chasing out company you didn't mind, and risking $190 on king-high to do it.",
            },
          ],
          explain:
            "Suited and connected at the top end, it makes hands that beat two people as easily as one. If the cutoff hits something too, he'll help pay for it.",
        },
      ],
    },
    {
      id: "kings-leave-the-door-open",
      table: { spot: kingsCaller },
      tags: {
        level: 2,
        players: ["station", "rec"],
        street: "pre",
        depth: "short",
        multiway: true,
      },
      questions: [
        {
          id: "move",
          think: "goal",
          concepts: ["value-target", "isolation"],
          kind: "choice",
          prompt:
            "You made it $15 over a limp with kings and the button called. The limper shoves $40. $25 more to you. What do you want the button to do?",
          options: [
            {
              id: "fold",
              label: "Fold. Get him out, whatever it costs",
              verdict: "wrong",
              why: "That's for hands which are ahead of one person and nervous about two. Kings are well ahead of both.",
            },
            {
              id: "pay",
              label: "Pay something. Raise to $100 or so and hope he hates folding",
              verdict: "best",
              why: "His note says he does. Worse pairs and A-Q put in real money against the best hand.",
            },
            {
              id: "call",
              label: "Call, so I just call",
              verdict: "fine",
              why: "You'll have company and a bigger main pot. An ace will spoil some flops, and he got in cheaply.",
            },
          ],
          explain:
            "The opposite of nines. You raise here too, but you'd be happy for it to be called.",
        },
      ],
    },
    {
      id: "not-in-yet",
      table: { spot: notInYet },
      tags: { level: 2, players: ["rec"], street: "pre", depth: "short", multiway: true },
      questions: [
        {
          id: "the-price",
          think: "predict",
          concepts: ["pot-odds", "cold-call"],
          kind: "number",
          prompt:
            "Somebody else raised to $10, a short stack shoved $40, and you haven't put in a dollar. $53 in the middle, $40 to you. What do you need?",
          answer: 43,
          within: 2,
          unit: "%",
          explain:
            "40 ÷ 93 is 43%. When you'd raised yourself, some of that call was already paid for.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "cold-call"],
          kind: "act",
          prompt: "You've got [Ad Js], and the first raiser hasn't answered yet.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "42% against the shover alone, which is already short of 43, and there's an early raiser on top of that.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Two people ahead of you have said they've got something. One of them has $190 to say it again.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "It gets the raiser out some of the time. The rest of the time he raised up front with a hand that likes this.",
            },
          ],
          explain:
            "The same A-J was a call when *you'd* raised. The $10 you'd already paid made the price, and nobody strong was waiting. With queens you'd push. Even tens and A-K aren't sure things here: when an early raiser calls $200, he has them beaten or tied too often.",
        },
      ],
    },
    {
      id: "how-big",
      tags: { level: 2 },
      questions: [
        {
          id: "push-him-out",
          think: "choose",
          concepts: ["isolation", "commitment"],
          kind: "number",
          prompt:
            "Everyone has $400 except the shover, who's in for $45. You raised to $10 and one player called. You've got jacks, and you'd like the caller gone. About how much do you make it?",
          hint: "Two and a half times the shove, roughly.",
          answer: 115,
          within: 30,
          unit: "$",
          explain:
            "Something like $115. If you only call, he needs $35 to play for $137, and he'd do that with sixes. At $115 it costs him $105 more, and he only ever liked his hand for $10. You've still got $285, so you can get away if he shoves and he's the type who means it.",
        },
      ],
    },
    {
      id: "side-pot-count",
      tags: { level: 2 },
      questions: [
        {
          id: "main-pot",
          think: "predict",
          concepts: ["multiway"],
          kind: "number",
          prompt:
            "You and another player each have about $200. A short stack is all in for $60 and you both call. The blinds folded, leaving $3. How big is the main pot?",
          answer: 183,
          within: 3,
          unit: "$",
          explain: "Three times $60, and the $3. Every dollar after this goes in the side pot.",
        },
        {
          id: "who-wins-what",
          think: "read",
          concepts: ["showdown", "multiway"],
          kind: "choice",
          prompt:
            "On the flop the two of you put another $50 each in the side. At the end you beat the other player, and the short stack beats both of you. What do you get?",
          options: [
            {
              id: "nothing",
              label: "Nothing. The best hand takes it all",
              verdict: "wrong",
              why: "He can only win what he could match, which was $60 from each of you.",
            },
            {
              id: "side",
              label: "The side pot, $100",
              verdict: "best",
              why: "He was never in that one.",
            },
            {
              id: "all",
              label: "Everything past his $60, and half the main pot",
              verdict: "wrong",
              why: "The main pot isn't split. He had the best hand and it's his.",
            },
          ],
          explain:
            "Two pots, two winners. You put in $110 and got $100 back, which isn't a bad evening for the second-best hand.",
        },
      ],
    },
    {
      id: "say-the-sum",
      tags: { level: 2, players: ["rec"] },
      questions: [
        {
          id: "say-it",
          think: "choose",
          concepts: ["pot-odds", "range"],
          kind: "say",
          prompt:
            "You called a $45 shove with A-J, he showed A-K, and you lost. Your neighbor says, “How do you call that? You were way behind.” Answer them.",
          model:
            "I was, that time. But he's been short and fidgety for an hour, so there's plenty in there I'm fine against: sevens, A-T, A-9 suited. It was $35 to win $57, so I only needed 38% of the pot, and against everything he does it with I get about 42. If it'd been a nit I'd have folded.",
          points: [
            "You said the price, or roughly what you needed",
            "You talked about all his hands and not the one he showed",
            "You said who you'd fold to",
          ],
          explain: "Then stop explaining, and let them carry on calling it lucky.",
        },
      ],
    },
  ],
};
