import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * Callers here are the usual ones: a rec's call of an early raise (see what-flips.ts) and a reg's
 * (22-JJ, suited aces, K9s+, Q9s+, J9s+, T8s+, 98s, 87s, 76s, 65s, AQo-ATo, KQo-KJo).
 * On Js 9s 2c against two recs and a reg: J-J 79%, A-A 50%. On a ten turn: 51% and 22%.
 */
const LIKES_TO_STAB =
  "When it's checked to him he bets. Twice in the last hour he did it with three people in.";

export const jacksOutFront: Spot = {
  id: "multiway.jj-out-front",
  stack: 300,
  hero: "UTG",
  cards: "Jd Jh",
  villains: {
    HJ: { type: "rec" },
    CO: { type: "rec" },
    BTN: { type: "reg", tendencies: ["stabs-when-checked-to"], notes: LIKES_TO_STAB },
  },
  line: {
    pre: "UTG raise 10, HJ call, CO call, BTN call",
    flop: { cards: "Js 9s 2c", acts: "" },
  },
};

const jacksOnButton = vary(jacksOutFront, {
  id: "multiway.jj-on-the-button",
  hero: "BTN",
  villains: {
    HJ: undefined,
    CO: undefined,
    UTG: { type: "rec" },
    SB: { type: "rec" },
    BB: { type: "reg", tendencies: ["stabs-when-checked-to"], notes: LIKES_TO_STAB },
  },
  line: {
    pre: "UTG call, BTN raise 10, SB call, BB call, UTG call",
    flop: { cards: "Js 9s 2c", acts: "SB check, BB check, UTG check" },
  },
});
const jacksDry = vary(jacksOutFront, {
  id: "multiway.jj-dry-board",
  line: { flop: { cards: "Js 7c 2h", acts: "" } },
});
const jacksStations = vary(jacksOutFront, {
  id: "multiway.jj-three-stations",
  villains: { HJ: { type: "station" }, CO: { type: "station" }, BTN: { type: "station" } },
});
const jacksGotBet = vary(jacksOutFront, {
  id: "multiway.jj-somebody-bet",
  line: {
    flop: { cards: "Js 9s 2c", acts: "UTG check, HJ check, CO bet 25, BTN call" },
  },
});
const jacksCheckedThrough = vary(jacksOutFront, {
  id: "multiway.jj-checked-through",
  line: {
    flop: { cards: "Js 9s 2c", acts: "UTG check, HJ check, CO check, BTN check" },
    turn: { card: "4d", acts: "" },
  },
});
const tensOutFront = vary(jacksOutFront, { id: "multiway.tt-out-front", cards: "Tc Td" });

const topTwoManiac: Spot = {
  id: "multiway.qj-maniac-behind",
  stack: 300,
  hero: "BB",
  cards: "Qd Jd",
  villains: {
    HJ: { type: "rec" },
    CO: { type: "rec" },
    BTN: { type: "maniac", notes: "Hasn't let a checked flop go by since he sat down." },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, BB call",
    flop: { cards: "Qs Js 6h", acts: "" },
  },
};

const sevensLast: Spot = {
  id: "multiway.77-last-to-act",
  stack: 300,
  hero: "BTN",
  cards: "7h 7s",
  villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BB: { type: "station" } },
  line: {
    pre: "UTG raise 10, HJ call, BTN call, BB call",
    flop: { cards: "Kd 7c 2s", acts: "BB check, UTG check, HJ check" },
  },
};

const acesTwoStations: Spot = {
  id: "multiway.aa-stations-behind",
  stack: 300,
  hero: "UTG",
  cards: "As Ac",
  villains: { CO: { type: "station" }, BTN: { type: "station" }, BB: { type: "rec" } },
  line: {
    pre: "UTG raise 12, CO call, BTN call, BB call",
    flop: { cards: "9h 6d 2s", acts: "BB check" },
  },
};

const sixWayAceQueen: Spot = {
  id: "multiway.aq-six-ways",
  stack: 300,
  hero: "UTG",
  cards: "Ac Qd",
  villains: {
    HJ: { type: "rec" },
    CO: { type: "rec" },
    BTN: { type: "reg" },
    SB: { type: "rec" },
    BB: { type: "station" },
  },
  line: {
    pre: "UTG raise 10, HJ call, CO call, BTN call, SB call, BB call",
    flop: { cards: "Qs 7h 3c", acts: "SB check, BB check" },
  },
};

const eightsSmallBlind: Spot = {
  id: "multiway.88-small-blind",
  stack: 300,
  hero: "SB",
  cards: "8c 8h",
  villains: {
    HJ: { type: "reg" },
    CO: { type: "rec" },
    BTN: { type: "rec" },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, SB call",
    flop: {
      cards: "8s 6s 3d",
      acts: "SB check, HJ bet 25, CO fold, BTN call, SB raise 110, HJ fold, BTN call",
    },
    turn: { card: "Kd", acts: "" },
  },
};
const eightsNobodyBet = vary(eightsSmallBlind, {
  id: "multiway.88-nobody-bet",
  line: {
    flop: { cards: "8s 6s 3d", acts: "SB check, HJ check, CO check, BTN check" },
    turn: { card: "Kd", acts: "" },
  },
});

export const WILL_THEY_STAB: Lesson = {
  id: "multiway.will-they-stab",
  title: "Bet it, or let them?",
  asks: "I raised, four of us saw it, I flopped big. Do I bet?",
  summary: "First to act with a big hand: check only if somebody's going to bet.",
  teaches: ["stab", "free-card"],
  steps: [
    {
      id: "top-set-first",
      title: "Top set, worst seat",
      table: { spot: jacksOutFront },
      blocks: [
        {
          kind: "text",
          text: "You raise [Jd Jh] to $10 under the gun. Two {rec|recs} call, a {reg} calls on the button, and there it is: [Js 9s 2c]. $43 in the middle, $290 behind, and you have to go first.\n\nYou want a lot of money to go in. The only question is who should start.",
        },
        {
          kind: "question",
          question: {
            id: "jacks-first-move",
            think: "choose",
            concepts: ["check-raise", "stab"],
            kind: "act",
            prompt:
              "The reg on the button bets when it's checked to him. You've seen him do it twice in the last hour into three people. Your move.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Three people get a chance to bet for you, one of them hardly ever passes, and then you raise with a bet already in there.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "fine",
                why: "Not a mistake. Nines and spades call. You lose the hands that would have bet and wouldn't have called.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "$65 into three people who haven't said a word. The nines go, and the nines were half the point.",
              },
            ],
            explain:
              "Check, *because of who's behind you*. It's closer than people think: with top set on a wet board, betting is never far wrong. Take away that one sentence about the button, put three quiet players there, and I'd bet. The rest of this is about how to tell.",
          },
        },
      ],
    },
    {
      id: "crowd-math-for-you",
      title: "This time the crowd's on your side",
      table: { spot: jacksOutFront },
      blocks: [
        {
          kind: "text",
          text: "You've seen what multiplying does to a bluff: everybody has to fold. Now flip it. For a {check-raise}, you only need **one** of them to bet.\n\nSay each person behind you bets this flop one time in four. That's not a wild table, it's an ordinary one.",
        },
        {
          kind: "math",
          title: "How often somebody bets",
          lines: [
            { say: "One person behind", sum: "1 - 0.75", is: 25, unit: "%" },
            { say: "Two people behind", sum: "1 - 0.75 ^ 2", is: 44, unit: "%" },
            { say: "Three people behind", sum: "1 - 0.75 ^ 3", is: 58, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "So the first test is just counting the chairs that act after you. With one, a check mostly gets checked. With three, it's better than a coin flip before you know a thing about them.\n\nDon't push it too far, though. People get shyer about betting nothing as the pot fills up, so the fifth player doesn't add what the second one did.",
        },
        {
          kind: "question",
          question: {
            id: "better-than-half",
            think: "predict",
            concepts: ["stab", "multiway"],
            kind: "choice",
            prompt: "It's 58% that somebody bets. What happens the other 42%?",
            options: [
              {
                id: "same",
                label: "Nothing much. I just bet the turn instead",
                verdict: "wrong",
                why: "You've got one street fewer to build the pot, and four people took a card for free.",
              },
              {
                id: "tricked",
                label: "They think I'm weak and pay me off later",
                verdict: "wrong",
                why: "Sometimes. It's a nice story to tell about a street you didn't get paid on.",
              },
              {
                id: "free",
                label: "Four people see a free turn and I've won nothing on the flop",
                verdict: "best",
                why: "That's the price of checking. On this board it's a real one.",
              },
            ],
            explain:
              "A check with a big hand only earns something when somebody bets. If you think it's under half, bet the hand yourself.",
          },
        },
      ],
    },
    {
      id: "boards-that-get-bet",
      title: "Does the board make them nervous?",
      blocks: [
        {
          kind: "text",
          text: "Second test: does this board give them a **reason** to bet?\n\nSomeone with top pair on [Js 9s 2c] looks at it and sees spades, tens, queens and trouble. They bet to be rid of you. The same person with an ace on [Ah 7c 2d] sees nothing to fear, thinks “let's keep everyone in”, and taps the table.\n\nThere's a third kind that fools people. [Kh Jd Tc] looks like it should get bet. But half the pairs on it feel like losers already, so a jack or a ten checks and hopes.",
        },
        {
          kind: "question",
          question: {
            id: "which-boards",
            think: "predict",
            concepts: ["wet", "dry", "stab"],
            kind: "sort",
            prompt: "Three people behind you. You check. Which of these flops probably get bet?",
            buckets: [
              { id: "bet", label: "Somebody bets" },
              { id: "through", label: "It gets checked through" },
            ],
            items: [
              {
                id: "kjt",
                label: "[Kh Jd Tc]",
                in: "through",
                why: "Everybody has a bit of it and nobody likes theirs. Straights and two pair do bet.",
              },
              {
                id: "j92",
                label: "[Js 9s 2c]",
                in: "bet",
                why: "A made hand here hates the next card.",
              },
              {
                id: "t85",
                label: "[Td 8c 5d]",
                in: "bet",
                why: "A ten is good now and may not be in one card's time. That gets chips in.",
              },
              {
                id: "772",
                label: "[7s 7d 2h]",
                in: "through",
                why: "Nobody has much, and nobody's drawing.",
              },
              {
                id: "a72",
                label: "[Ah 7c 2d]",
                in: "through",
                why: "Aces feel safe, and everyone without one is done.",
              },
              {
                id: "865",
                label: "[8h 6h 5c]",
                in: "bet",
                why: "Big pairs and eights bet to protect, and draws bet for fun.",
              },
            ],
            explain:
              "These are leans. One wet board with three quiet people gets checked round, and one dry one with a {maniac} doesn't. What you're looking for is a one-pair hand that's *good now and worried*. That's the hand that bets for you.",
          },
        },
      ],
    },
    {
      id: "count-the-bettors",
      title: "You're holding the cards that would've bet",
      table: { spot: jacksOutFront },
      blocks: [
        {
          kind: "text",
          text: "Here's one most people miss. Who bets [Js 9s 2c] for you? Someone with a jack. And where are the jacks? You have two of them. There's one on the board.\n\nCount the {combo|combos} of ace-jack, king-jack, queen-jack and jack-ten that are left:",
        },
        {
          kind: "compare",
          head: ["You flopped", "Jacks left", "Their top pairs"],
          rows: [
            ["Top set, [Jd Jh]", "1", "16"],
            ["Bottom set, [2d 2h]", "3", "48"],
          ],
        },
        {
          kind: "text",
          text: "Three times as many hands to bet for you, or to call you, when you've got the *little* set. Top set is the bigger hand and the lonelier one.\n\nSo with jacks, lean on nines, tens in the pocket, spades and that reg. With deuces you'd be delighted to check, and nearly as delighted to bet, because someone out there has a jack.",
        },
        {
          kind: "question",
          question: {
            id: "blocked",
            think: "predict",
            concepts: ["blocker", "value-target"],
            kind: "choice",
            prompt:
              "Same seat, no history with anyone. For which hand does a check go wrong most often?",
            options: [
              {
                id: "kings",
                label: "[Kd Kh] on [Kc 7s 2d]",
                verdict: "best",
                why: "One king left, a board that scares nobody, and nothing to draw to. It's getting checked.",
              },
              {
                id: "deuces",
                label: "[2d 2h] on [Js 9s 2c]",
                verdict: "wrong",
                why: "Three jacks still out there and a board they want to protect them on.",
              },
              {
                id: "eights",
                label: "[8d 8s] on [Th 8h 4c]",
                verdict: "wrong",
                why: "All the tens are live, and there are hearts and straights to be nervous of.",
              },
            ],
            explain:
              "Top set on a dry board fails both tests: you've got their cards and they've got no reason. Bet it small, over and over, and hope for a stubborn seven.",
          },
        },
      ],
    },
    {
      id: "they-bet",
      title: "Somebody bit. Now make it big",
      table: { spot: jacksGotBet },
      blocks: [
        {
          kind: "text",
          text: "You check, the first rec checks, the cutoff bets $25 and the button calls. This is what the check was *for*.\n\nAnd look what else you got. You've seen three decisions before making yours. One person has nothing, one has something he'd like to protect, and one has something he'd like to see a turn with.",
        },
        {
          kind: "question",
          question: {
            id: "raise-them",
            think: "choose",
            concepts: ["check-raise", "value-bet"],
            kind: "act",
            prompt: "$93 in the middle, $25 to you.",
            options: [
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You trapped them, they walked in, and you've left the door open. Spades and queen-ten get the turn for next to nothing.",
              },
              {
                id: "small",
                act: "raise",
                size: 0.25,
                verdict: "fine",
                why: "$55 gets called, a lot. It also gets called by draws that would've paid more.",
              },
              {
                id: "big",
                act: "raise",
                size: 0.75,
                verdict: "best",
                why: "$115. The pairs and draws in there have already said they like this flop. You'll get at least one of them, often both.",
              },
            ],
            explain:
              "You're better than 80% against the two of them. One caller and there's about $300 in the middle with $175 behind, so the turn finishes it. And nobody holding a jack or two spades feels like folding yet.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "If you're checking, check the lot",
          text: "When the seats and the board say someone will bet, check **everything**: sets, aces, ace-king, air. You get to answer their bet with all of it, and nobody learns that your checks are the bad hands.",
        },
      ],
    },
    {
      id: "nobody-bit",
      title: "It went check, check, check",
      table: { spot: jacksCheckedThrough },
      blocks: [
        {
          kind: "text",
          text: "And here's the other 42%. Everybody checked, the turn's the [4d], and there's still $43 in there.\n\nTemptation says check again, since the trap's still set. But they just told you something. Nobody liked that flop enough to bet it.",
        },
        {
          kind: "question",
          question: {
            id: "turn-after-checks",
            think: "choose",
            concepts: ["value-bet", "multiway"],
            kind: "act",
            prompt: "First to act on the turn, $290 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "If nobody bet a jack-nine flop, they won't start on a four. That's two streets of nothing with top set.",
              },
              {
                id: "most",
                act: "bet",
                size: 0.75,
                verdict: "best",
                why: "$30. Nines, shy jacks, tens and spades all call, and you've got the river to catch up with.",
              },
              {
                id: "tiny",
                act: "bet",
                size: 0.2,
                verdict: "fine",
                why: "It'll get company. $9 with $290 behind isn't going to build much of anything.",
              },
            ],
            explain:
              "One missed street is the price of the trap. Two is a hobby. If the first check didn't work, start betting, and bet a proper amount.",
          },
        },
        {
          kind: "compare",
          head: ["Turn card", "[Jd Jh]", "[Ac Ah]"],
          rows: [
            ["Before the turn", "79%", "50%"],
            ["The [4d]", "88%", "62%"],
            ["A ten, [Ts]", "51%", "22%"],
            ["A king, [Kd]", "78%", "45%"],
          ],
          note: "Your share against all three of them. The free card costs one pair far more than it costs a set.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Getting greedy with one pair",
          text: "Aces on that flop are a coin flip against three callers, and a ten or a queen wrecks them. If you aren't *confident* somebody bets, put the money in yourself. A set can afford to be wrong. Aces can't.",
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
            id: "jacks-what-if",
            title: "A set of jacks, four ways",
            start: {
              table: { spot: jacksOutFront },
              question: {
                id: "start",
                think: "choose",
                concepts: ["stab"],
                kind: "act",
                prompt: "Two recs and that reg behind you. $43 in the middle.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "best",
                    why: "Somebody's going to bet this for you.",
                  },
                  {
                    id: "half",
                    act: "bet",
                    size: 0.5,
                    verdict: "fine",
                    why: "Fine. A bit less money, a bit less often.",
                  },
                ],
                explain:
                  "Three behind, a board that makes people nervous, and one of them can't help himself.",
              },
            },
            twists: [
              {
                id: "button",
                changes: "position",
                from: "start",
                say: "Same three people, same $10. You raised from the button this time, and all of them have already checked.",
                table: { spot: jacksOnButton },
                question: {
                  id: "button",
                  think: "choose",
                  concepts: ["in-position", "value-bet"],
                  kind: "act",
                  prompt: "Check, check, check to you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Who are you waiting for? They've all had their turn.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "best",
                      why: "Nobody else can bet this flop. If it's going to grow, it's you.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1.5,
                      verdict: "wrong",
                      why: "Three checks is mostly weak hands. $60 folds most of them.",
                    },
                  ],
                  explain:
                    "The reg bets when it's checked to him. Nobody's checking to him now. His habit is still true and no longer any use to you.",
                },
                shift:
                  "The cards, the people and the board all stayed. The number of chairs behind you went from three to none, and that alone turned a check into a bet.",
              },
              {
                id: "dry",
                changes: "board",
                from: "start",
                say: "Under the gun again, same three behind. The flop is [Js 7c 2h].",
                table: { spot: jacksDry },
                question: {
                  id: "dry",
                  think: "choose",
                  concepts: ["dry", "stab"],
                  kind: "act",
                  prompt: "Bet it or let them?",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "The reg might still have a go, and no turn card hurts you much. You're relying on one man, though.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.33,
                      verdict: "best",
                      why: "$14. There's one jack left and nobody's worried about anything. The sevens and pocket pairs will look you up for that.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "What calls $45 on this board? One jack and somebody's stubborn uncle.",
                    },
                  ],
                  explain:
                    "The seats still say check. The board now says nobody has a reason to bet, and you're holding the cards they'd bet with. When the tests disagree, a small bet costs you little.",
                },
                shift:
                  "Who's behind you didn't move. Their *reason* to bet did: with nothing to protect against, a pair just taps the table.",
              },
              {
                id: "stations",
                changes: "player",
                from: "start",
                say: "Back to [Js 9s 2c]. The three behind you are all {station|stations}.",
                table: { spot: jacksStations },
                question: {
                  id: "stations",
                  think: "choose",
                  concepts: ["station", "value-bet"],
                  kind: "act",
                  prompt: "$43 in the middle, first to act.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They'd love to call you. They hardly ever bet. A check here just gives away three free cards.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.33,
                      verdict: "fine",
                      why: "Called by everyone. They'd have paid three times as much.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.85,
                      verdict: "best",
                      why: "$35, and you'll get two callers as often as not. Pairs, {gutshot|gutshots}, spades, whatever's in there.",
                    },
                  ],
                  explain:
                    "Three seats behind and a wet board, and it's still a bet. The first two tests only guess at what people do. When you *know* what these people do, use that.",
                },
                shift:
                  "The seats and the board say exactly what they said at the start. The people overruled them.",
              },
            ],
            lesson:
              "Ask it in this order: who's behind me, does the board worry them, and what do *these* people do? The last answer beats the other two.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "First to act with a big hand: will somebody bet if I check? If you wouldn't bet on it, bet the hand.",
    "More people behind and a jumpier board both make a bet more likely. What you've seen them do beats both.",
    "Top set holds the cards that would've paid you. Bottom set doesn't.",
    "If a check gets checked through, stop trapping.",
  ],
  drills: [
    {
      id: "chairs",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "chairs",
          think: "predict",
          concepts: ["stab"],
          kind: "number",
          prompt:
            "Two people behind you, and you think each would bet about 40% of the time if it's checked to them. You check. How often does one of them bet?",
          hint: "Work out how often they both check, then take it from 100.",
          answer: 64,
          within: 3,
          unit: "%",
          explain:
            "They both check 0.6 × 0.6 = 36% of the time, so 64% of the time you get your bet. Call it a bit less in real life. The second one gets nervous when the first one checks too.",
        },
      ],
    },
    {
      id: "will-it-get-bet",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "will-it-get-bet",
          think: "predict",
          concepts: ["stab", "wet", "dry"],
          kind: "pick",
          prompt: "You check a monster. In which of these would you expect somebody to bet?",
          options: [
            {
              id: "wet-three",
              label: "[9d 8d 4s], three behind, two of them ordinary recs and one maniac",
              right: true,
              why: "Seats, board and people all say yes.",
            },
            {
              id: "dry-one",
              label: "[Ac 8d 2h], one nit behind",
              right: false,
              why: "He bets a good ace and checks the rest. That isn't many hands.",
            },
            {
              id: "wet-regs",
              label: "[Tc 7c 6h], a reg behind who bets whenever it's checked to him",
              right: true,
              why: "One person's enough if it's that person.",
            },
            {
              id: "station-pair",
              label: "[Js 9s 2c], two stations behind",
              right: false,
              why: "They're coming along. They aren't leading the way.",
            },
          ],
          explain:
            "If you had to put $20 on it, would you? That's the only test. If not, bet your hand.",
        },
      ],
    },
    {
      id: "maniac-does-the-work",
      table: { spot: topTwoManiac },
      tags: {
        level: 1,
        players: ["maniac", "rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "maniac-does-the-work",
          think: "choose",
          concepts: ["check-raise", "maniac"],
          kind: "act",
          prompt:
            "Top two in the big blind. Three to act behind you, the maniac last. $41 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "He's going to bet, and you're the next to act when he does. Then you raise him.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "Nothing wrong with it on a board this wet. You'll miss the bluffs he'd have fired.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "It tells the one person who bluffs too much that he'd better not.",
            },
          ],
          explain:
            "The best customer at the table acts after you. Checking puts the pot in his hands, and he hasn't once left it there.\n\nKnow who pays, though. He bets last, so the two recs see his bet *and* your raise before they put in a dollar. Plan on playing it with him.",
        },
      ],
    },
    {
      id: "nobody-left",
      table: { spot: sevensLast },
      tags: {
        level: 1,
        players: ["rec", "station"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "nobody-left",
          think: "choose",
          concepts: ["value-bet", "slowplay"],
          kind: "act",
          prompt: "A set of sevens on the button, and everybody's checked.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "“They've got nothing, let them catch up.” Shy kings are in there right now, and you've three streets to charge them.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.4,
              verdict: "best",
              why: "$16. Any king calls, and so do pocket nines and a stubborn pair of fives.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "A weak king checked because it was nervous. $60 won't settle its nerves.",
            },
          ],
          explain:
            "In a crowd, a check doesn't deny a king. Weak kings check all the time with three people watching. Give them a bet they can say yes to.",
        },
      ],
    },
    {
      id: "aces-and-stations",
      table: { spot: acesTwoStations },
      tags: {
        level: 2,
        players: ["station", "rec"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "who-bets",
          think: "predict",
          concepts: ["station"],
          kind: "choice",
          prompt:
            "You have aces. If you check, what do the two stations behind you do most of the time?",
          options: [
            {
              id: "bet-nine",
              label: "Bet any nine, to protect it",
              verdict: "wrong",
              why: "That's a rec's thought. A station's plan with a nine is to call.",
            },
            {
              id: "bluff",
              label: "Have a go at it, since you showed weakness",
              verdict: "wrong",
              why: "Bluffing means thinking about your cards. They're thinking about theirs.",
            },
            {
              id: "check",
              label: "Check along and look at the turn",
              verdict: "best",
              why: "They bet good hands and not much else.",
            },
          ],
          explain: "Two seats behind and neither one bets. So the chairs count for nothing here.",
        },
        {
          id: "aces-act",
          think: "choose",
          concepts: ["value-bet", "station"],
          kind: "act",
          prompt: "$49 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They were going to call. You've handed them a card instead.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Gets everyone in. Light, for people who don't look at the number.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.8,
              verdict: "best",
              why: "$40. Nines, sixes, pocket pairs and hopeful overcards. All of them worse than aces.",
            },
          ],
          explain: "If they'll bet, check. If they'll only call, bet. Stations call.",
        },
      ],
    },
    {
      id: "tens-same-check",
      table: { spot: tensOutFront },
      tags: {
        level: 2,
        players: ["rec", "reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "tens-act",
          think: "choose",
          concepts: ["showdown-value", "stab"],
          kind: "act",
          prompt: "Same seats, same flop, same reg who likes to bet. You've got tens.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You'd check your sets here too, so it says nothing. And tens don't want a big pot.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "To get called by a jack, or by a draw that's nearly even with you?",
            },
            {
              id: "big",
              act: "bet",
              size: 0.8,
              verdict: "wrong",
              why: "Now it's *only* the jacks and the good draws.",
            },
          ],
          explain:
            "It's the same check as the jacks made, and nobody watching can tell the two apart.",
        },
        {
          id: "tens-why",
          think: "goal",
          concepts: ["showdown-value"],
          kind: "choice",
          prompt: "What's the check for, this time?",
          options: [
            {
              id: "raise",
              label: "Raising whoever bets, like with the jacks",
              verdict: "wrong",
              why: "A raise folds the nines and gets called by everything you're scared of.",
            },
            {
              id: "cheap",
              label: "Seeing if this can get to a showdown for not much",
              verdict: "best",
              why: "If someone bets big and gets a call, you're gone. If it's checked round, lovely.",
            },
            {
              id: "give-up",
              label: "Giving up. Second pair is worthless four ways",
              verdict: "wrong",
              why: "It wins when they all missed, which does happen, and it's got a straight draw to come if an eight or a queen turns up.",
            },
          ],
          explain:
            "One action, two jobs. The jacks check so that someone bets. The tens check hoping nobody does.",
        },
      ],
    },
    {
      id: "seats-or-people",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "seats-or-people",
          think: "predict",
          concepts: ["stab", "read"],
          kind: "choice",
          prompt: "You've flopped a set and you're first to act. Which table do you check it at?",
          options: [
            {
              id: "one-stabber",
              label: "One person behind, who's bet the last six flops that were checked to him",
              verdict: "best",
              why: "Six for six is the best evidence on offer.",
            },
            {
              id: "three-quiet",
              label: "Three behind, who've limped and checked all evening",
              verdict: "wrong",
              why: "Three times a small number is still a small number.",
            },
            {
              id: "five-way",
              label: "Four behind, all strangers, on king-seven-two",
              verdict: "wrong",
              why: "Lots of chairs, no reason to bet, and people go quiet when there's a crowd.",
            },
          ],
          explain:
            "Chairs and boards are for when you don't know the people. As soon as you know one of them, he's worth more than the rest of the sum.",
        },
      ],
    },
    {
      id: "six-to-the-flop",
      table: { spot: sixWayAceQueen },
      tags: {
        level: 2,
        players: ["rec", "reg", "station"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "six-to-the-flop",
          think: "choose",
          concepts: ["multiway", "thin-value"],
          kind: "act",
          prompt: "Six of you saw it. Both blinds check. Three people behind, $60 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Six ways is a lot, and one pair doesn't mind a small pot. It mostly gets checked round, though, and worse queens stay for free.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "best",
              why: "$20. Worse queens and nines-to-jacks call. If someone raises through five people, you're done and it was cheap.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "$60 with one pair into five hands. King-queen calls and so do the sets, and you won't know which it was.",
            },
          ],
          explain:
            "A quiet board and a full crowd: nobody's going to have a go at it with nothing. Top pair, top kicker on queen-seven-three is still well ahead of five random-ish hands, so bet a little and be ready to stop.",
        },
      ],
    },
    {
      id: "aces-hate-these",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "aces-hate-these",
          think: "predict",
          concepts: ["free-card", "scare-card"],
          kind: "pick",
          prompt:
            "You checked [Ac Ah] on [Js 9s 2c] and all three of them checked too. Which turn cards make you wish you'd bet?",
          options: [
            {
              id: "2d",
              label: "[2d]",
              right: false,
              why: "It wipes out jack-nine's two pair. That's your friend.",
            },
            {
              id: "8h",
              label: "[8h]",
              right: true,
              why: "Queen-ten and ten-seven are straights now, and nine-eight is two pair.",
            },
            {
              id: "4d",
              label: "[4d]",
              right: false,
              why: "Nobody cares about a four. You went up to 62%.",
            },
            {
              id: "qs",
              label: "[Qs]",
              right: true,
              why: "The flush again, and king-ten and ten-eight get there. About 29%.",
            },
            {
              id: "ts",
              label: "[Ts]",
              right: true,
              why: "A flush, a straight for queen-king, seven-eight or queen-eight, and tens up. You're worth about 22%.",
            },
          ],
          explain:
            "Spades, tens, queens and eights: that's 20 cards out of the 47 you can't see. One pair on a wet board in a crowd can't give away many free ones.",
        },
      ],
    },
    {
      id: "eights-whole-hand",
      tags: {
        level: 3,
        players: ["reg", "rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "eights",
        title: "A set in the small blind",
        start: {
          table: { spot: eightsSmallBlind, at: { street: "flop", acts: 0 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["stab", "check-raise"],
            kind: "act",
            prompt:
              "The reg raised before the flop, two recs called, and you're first with a set of eights. $42 in there.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "The raiser hasn't acted, the board's lively, and there are three of them. Somebody bets this.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "fine",
                why: "It makes sure of a pot. It also tells the raiser to be careful before he's bet a penny.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "Everybody folds sevens. You wanted sevens.",
              },
            ],
            explain:
              "In a raised pot people check to the raiser, and the raiser often bets. You've got him *and* two more chances behind him.",
          },
        },
        twists: [
          {
            id: "caught-two",
            changes: "action",
            from: "last",
            say: "He bets $25. One rec folds and the other calls.",
            table: { spot: eightsSmallBlind, at: { street: "flop", acts: 4 } },
            question: {
              id: "caught-two",
              think: "choose",
              concepts: ["check-raise"],
              kind: "act",
              prompt: "$92 in the middle, $25 to you.",
              options: [
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "Being sneaky twice. Two people have paid to be here, and a spade or a five or a seven slows it all down.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.72,
                  verdict: "best",
                  why: "Overpairs, sevens-with-a-draw and spades all call $110. It sets up the rest for the turn.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$290 into $92. Only the hands you're not that far ahead of would call.",
                },
              ],
              explain: "The check did its job on the flop. Raising is what makes it pay.",
            },
            shift:
              "You learned that one of them likes his hand and another doesn't hate his. Raising was the plan before you checked.",
          },
          {
            id: "king-turn",
            changes: "action",
            next: true,
            from: "last",
            say: "You make it $110. The reg folds, the rec calls. The turn's the [Kd].",
            table: { spot: eightsSmallBlind },
            question: {
              id: "king-turn",
              think: "choose",
              concepts: ["spr", "value-bet"],
              kind: "act",
              prompt: "$287 in the middle and $180 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "He called. He isn't a bettor in this hand. Check now and a spade draw gets there for nothing.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.25,
                  verdict: "fine",
                  why: "He calls, sure. Then you've $110 left for a river that might be a spade.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "best",
                  why: "Under two-thirds of the pot. Pairs and draws that called $110 aren't folding for $180.",
                },
              ],
              explain: "One person left, less than a pot behind, and a set. Nothing to work out.",
            },
            shift:
              "From here it isn't a crowd any more. There's nobody left who might bet for you, so the reason for checking has gone.",
          },
          {
            id: "all-checked",
            changes: "action",
            from: "start",
            say: "Different night. You check the flop and *everybody* checks. The turn is the [Kd].",
            table: { spot: eightsNobodyBet },
            question: {
              id: "all-checked",
              think: "choose",
              concepts: ["value-bet"],
              kind: "act",
              prompt: "Still $42 in there.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "The king might get a bet out of someone. It might also get three more checks, and there's one card to come.",
                },
                {
                  id: "most",
                  act: "bet",
                  size: 0.75,
                  verdict: "best",
                  why: "$30. New kings, sixes, sevens and spades call, and you've a river left to bet too.",
                },
                {
                  id: "overbet",
                  act: "bet",
                  size: 2,
                  verdict: "wrong",
                  why: "Nobody's shown any interest. $85 won't change that.",
                },
              ],
              explain: "A king helped somebody, probably. Bet and find out who.",
            },
            shift:
              "The hand's as good as it was. They've passed on betting once, so you stop asking them to.",
          },
        ],
        lesson: "Check when they'll bet. Raise when they do. Bet when they don't.",
      },
    },
  ],
};
