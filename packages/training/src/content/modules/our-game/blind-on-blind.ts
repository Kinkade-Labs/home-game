import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

const folded = "UTG fold, HJ fold, CO fold, BTN fold";

/** Folded round to the blinds, king-eight in the small one. */
export const kingEight: Spot = {
  id: "our-game.k8-small-blind",
  hero: "SB",
  cards: "Kd 8s",
  villains: {
    BB: { type: "rec", notes: "Folds the junk, calls with anything they can describe." },
  },
  line: { pre: folded },
};
const kingEightNit = vary(kingEight, {
  id: "our-game.k8-small-blind-nit",
  villains: { BB: { type: "nit", notes: "Has let five big blinds go tonight without a word." } },
});
const kingEightManiac = vary(kingEight, {
  id: "our-game.k8-small-blind-maniac",
  villains: { BB: { type: "maniac", notes: "Re-raised the last two people who raised them." } },
});
const sixTreyNit = vary(kingEightNit, { id: "our-game.63-small-blind-nit", cards: "6d 3c" });

/** The other chair: the rec limps in, you've got the big blind. */
export const kingEightBig: Spot = {
  id: "our-game.k8-big-blind",
  hero: "BB",
  cards: "Kd 8s",
  villains: {
    SB: {
      type: "rec",
      notes: "Never folds the small blind when it's folded to them. “It's a dollar.”",
    },
  },
  line: { pre: `${folded}, SB call` },
};

/** King-eight raised, called, and the flop's queen-high. */
const kingEightQueen: Spot = {
  id: "our-game.k8-second-pair",
  hero: "SB",
  cards: "Kd 8s",
  villains: {
    BB: { type: "rec", notes: "Folds the junk, calls with anything they can describe." },
  },
  line: {
    pre: `${folded}, SB raise 7, BB call`,
    flop: { cards: "Qc 8h 3s", acts: "SB check, BB bet 8" },
  },
};
const kingEightTurn = vary(kingEightQueen, {
  id: "our-game.k8-second-pair-turn",
  line: {
    flop: { cards: "Qc 8h 3s", acts: "SB check, BB bet 8, SB call" },
    turn: { card: "5d", acts: "SB check, BB bet 20, SB call" },
    river: { card: "2h", acts: "SB check, BB bet 50" },
  },
});

const jackSix: Spot = {
  id: "our-game.j6-small-blind",
  hero: "SB",
  cards: "Jc 6s",
  villains: { BB: { type: "station", notes: "Hasn't folded a big blind since the summer." } },
  line: { pre: folded },
};
const aceSeven: Spot = {
  id: "our-game.a7-small-blind",
  hero: "SB",
  cards: "Ad 7c",
  villains: { BB: { type: "station", notes: "Hasn't folded a big blind since the summer." } },
  line: { pre: folded },
};
const tenSix: Spot = {
  id: "our-game.t6-bottom-pair",
  hero: "SB",
  cards: "Td 6d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: `${folded}, SB call, BB check`,
    flop: { cards: "Js 8c 6h", acts: "SB check, BB bet 3" },
  },
};
/** Ace-nine raises the limp, misses, and bets once. */
const aceNine: Spot = {
  id: "our-game.a9-big-blind-raise",
  hero: "BB",
  cards: "Ah 9c",
  villains: { SB: { type: "rec", notes: "Limps the small blind with nearly anything." } },
  line: {
    pre: `${folded}, SB call, BB raise 8, SB call`,
    flop: { cards: "Qc 6h 3s", acts: "SB check, BB bet 8, SB call" },
    turn: { card: "Jd", acts: "SB check" },
  },
};
/** The fourth raise in a row from the same person. */
const nineFour: Spot = {
  id: "our-game.94-raised-again",
  hero: "BB",
  cards: "9d 4s",
  villains: { SB: { type: "reg", notes: "Has raised your big blind four times in a row." } },
  line: { pre: `${folded}, SB raise 8` },
};
const tenNine = vary(nineFour, { id: "our-game.t9-raised-again", cards: "Tc 9c" });
const aceFive: Spot = {
  id: "our-game.a5-stubborn",
  hero: "BB",
  cards: "Ac 5d",
  villains: { SB: { type: "reg", notes: "Has raised your big blind four times in a row." } },
  line: {
    pre: `${folded}, SB raise 8, BB call`,
    flop: { cards: "Kd 9h 3c", acts: "SB bet 9, BB call" },
    turn: { card: "Jh", acts: "SB bet 25" },
  },
};

export const blindOnBlind: Lesson = {
  id: "our-game.blind-on-blind",
  title: "Just us two",
  asks: "Everyone folded to the blinds. Do I raise, call, or let it go?",
  summary: "One opponent, two random cards, and a small pot that gets personal quickly.",
  teaches: ["blinds", "heads-up"],
  steps: [
    {
      id: "looks-left",
      title: "Everybody's looking at you",
      table: { spot: kingEight },
      blocks: [
        {
          kind: "text",
          text: "Four folds, and the hand has landed on the two people who didn't ask for it. You've got $1 in the small blind and [Kd 8s]. The {rec} on your left has $2 in and hasn't looked yet.",
        },
        {
          kind: "question",
          question: {
            id: "k8-first",
            think: "choose",
            concepts: ["blinds", "open-raise", "heads-up"],
            kind: "act",
            prompt: "$3 in the middle. One person left.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You have better than an average hand and one average hand to beat.",
              },
              {
                id: "limp",
                act: "call",
                verdict: "fine",
                why: "Cheap, and it's a fair hand for it. But it hands them a free look with cards they'd have thrown away.",
              },
              {
                id: "raise",
                act: "raise",
                to: 7,
                verdict: "best",
                why: "They fold a bit more than half, and you're holding something decent when they don't.",
              },
            ],
            explain:
              "King-eight offsuit is a fold from most seats, because most seats have several people behind them. Here there's one, with two cards nobody has chosen. King-eight beats two random cards 56% of the time.",
          },
        },
      ],
    },
    {
      id: "random-hand",
      title: "What does a random hand look like?",
      blocks: [
        {
          kind: "text",
          text: "People get this wrong in both directions. They fold jack-seven “because it's rubbish”, or play six-trey “because it's just one person”. So it helps to know where the middle is.",
        },
        {
          kind: "compare",
          head: ["Your hand", "Beats two random cards"],
          rows: [
            ["[Ad 7c]", "59%"],
            ["[Kd 8s]", "56%"],
            ["[Qc 7d]", "52%"],
            ["[Jc 6s]", "48%"],
            ["[Td 4s]", "44%"],
            ["[6d 3c]", "36%"],
          ],
          note: "If all five cards were dealt and nobody bet.",
        },
        {
          kind: "text",
          text: "Queen-seven sits almost exactly in the middle of the deck. Better than that and you're ahead of an unopened hand; worse and you're behind it.\n\nThat's the last easy bit, though. The big blind acts after you on all three streets, so some of your 56% leaks out on the way to the river. Hands near the middle need folds to be worth raising.",
        },
      ],
    },
    {
      id: "this-big-blind",
      title: "Which big blind is it?",
      blocks: [
        {
          kind: "text",
          text: "You've got $1 in already. Making it $7 costs you $6 more, to win the $3 that's there. With nothing but folds to live on, that has to work two times in three. So it matters a lot who's on your left.",
        },
        {
          kind: "compare",
          head: ["Big blind", "Folds to $7", "What you do"],
          rows: [
            ["Nit", "Four in five", "Raise nearly everything"],
            ["Reg", "About two in three", "Raise the better half"],
            ["Rec", "A bit over half", "Raise the better half"],
            ["Station", "Two in five, at most", "Raise good hands, limp some, fold junk"],
            ["Whale", "One in five", "Raise good hands, and make it $10"],
            ["Maniac", "One in three", "Fewer raises. They come back over the top"],
          ],
          note: "A guess at how each kind answers, for when you've got nothing better. Three rounds of watching yours beats it.",
        },
        {
          kind: "question",
          question: {
            id: "price-of-a-dollar",
            think: "predict",
            concepts: ["pot-odds", "limp"],
            kind: "number",
            prompt:
              "Say you'd rather just call the extra $1 and see a flop. $3 is out there already. What share of the pot do you need to win?",
            hint: "Your dollar, over the pot with your dollar in it.",
            answer: 25,
            within: 1,
            unit: "%",
            explain:
              "1 ÷ 4. Most hands can manage a quarter against a random one, even from the bad seat. That's why limping here, one of the few places we'll say so, is respectable: the middling hands that don't want a raised pot out of position can take the discount. And at our table nobody skims the pot. In a casino, the house takes a few dollars from exactly this kind of hand, which is why people there agree to chop.",
          },
        },
      ],
    },
    {
      id: "any-pair",
      title: "Any pair is a hand",
      table: { spot: kingEightQueen },
      blocks: [
        {
          kind: "text",
          text: "They called your $7. The flop's [Qc 8h 3s], you checked your eight, and they've bet $8 into $14.\n\nAt a full table second pair, facing a bet, is where you'd start looking for your coat.",
        },
        {
          kind: "question",
          question: {
            id: "k8-flop",
            think: "choose",
            concepts: ["heads-up", "pot-odds", "bluff-catcher"],
            kind: "act",
            prompt: "$8 to call, $22 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You need 27% and you're ahead more than half the time.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Queens are about a third of what bets here. The rest is ace-high, sevens, draws and hope.",
              },
              {
                id: "raise",
                act: "raise",
                to: 28,
                verdict: "wrong",
                why: "Queens call, everything you beat goes home. You liked the ones who were betting.",
              },
            ],
            explain:
              "They called with two hands in five, so most of the time this flop missed them. Two random-ish hands meet a flop and usually neither has a pair. If you do, it's worth something. {heads-up|Two-handed}, folding second pair to the first bet is how a small blind turns into a donation.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "One bet isn't three",
          text: "Second pair is a call *here*. If the same rec bets $20 on the turn it's close, and if they follow with $50 on the river you're beaten nearly every time: 4% against a 29% price. Fewer people makes your pair stronger. It doesn't make a rec's third bet a bluff.",
        },
      ],
    },
    {
      id: "other-chair",
      title: "Swap chairs",
      table: { spot: kingEightBig },
      blocks: [
        {
          kind: "text",
          text: "Same cards, and now they're the one with the odd dollar. The rec slides it in. Lots of people do this with about anything: six hands in ten, king-four, ten-seven, five-trey suited.",
        },
        {
          kind: "question",
          question: {
            id: "k8-big",
            think: "choose",
            concepts: ["isolation", "in-position", "limp"],
            kind: "act",
            prompt: "$4 in the middle. You can check and see a free flop.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Free cards are nice. So is money from somebody who limped king-four.",
              },
              {
                id: "raise",
                act: "raise",
                to: 8,
                verdict: "best",
                why: "You're a little ahead of what they limp, and last to act for the rest of the hand.",
              },
              {
                id: "big",
                act: "raise",
                to: 25,
                verdict: "wrong",
                why: "$23 to win $4, and only the hands that beat you stay to discuss it.",
              },
            ],
            explain:
              "They'll call $8 most of the time, so this isn't a steal. You have about 53% against their whole limping list, and now every street goes check, and then you decide. From this chair raise your better half. With ten-seven or nine-six, knock the table and take the free flop.",
          },
        },
        {
          kind: "text",
          text: "Then the flop misses you both, which is what flops do. Bet $8 into the $16. It needs to work one time in three, and a rec lets go of about half of it. If they call, that's usually a pair, and you can stop.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Who's on your left tonight?",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "king-eight",
            title: "King-eight in the small blind",
            start: {
              table: { spot: kingEight },
              question: {
                id: "start",
                think: "choose",
                concepts: ["open-raise"],
                kind: "act",
                prompt: "Folded to you, a rec in the big blind.",
                options: [
                  { id: "fold", act: "fold", verdict: "wrong", why: "One random hand to beat." },
                  {
                    id: "limp",
                    act: "call",
                    verdict: "fine",
                    why: "All right. You gave up the 55%.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 7,
                    verdict: "best",
                    why: "Folds half the time, plays fine the other half.",
                  },
                ],
                explain: "Two ways to win, and you've only got one person to get past.",
              },
            },
            twists: [
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "The rec's getting a drink. It's the nit in the big blind.",
                table: { spot: kingEightNit },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit", "fold-equity"],
                  kind: "act",
                  prompt: "Five big blinds gone tonight without a word.",
                  options: [
                    {
                      id: "limp",
                      act: "call",
                      verdict: "wrong",
                      why: "You're offering a free flop to somebody who was about to leave.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 7,
                      verdict: "best",
                      why: "Five raises, five folds. Usually that's the end of it.",
                    },
                    {
                      id: "big",
                      act: "raise",
                      to: 20,
                      verdict: "wrong",
                      why: "$7 folds the same hands. The extra $13 is a gift to aces.",
                    },
                  ],
                  explain:
                    "The $7 raise earns more here than against the rec. And if this one calls, king-eight has gone from a decent hand to a poor one, so give up without a fight.",
                },
                shift:
                  "Same raise, new reason. Against the rec your cards were half the argument. Against the nit they're decoration.",
              },
              {
                id: "six-trey",
                changes: "cards",
                from: "last",
                say: "Still the nit. You look again and it's [6d 3c].",
                table: { spot: sixTreyNit },
                question: {
                  id: "six-trey",
                  think: "choose",
                  concepts: ["fold-equity", "break-even"],
                  kind: "act",
                  prompt: "One of the worst hands there is.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "It costs you a dollar, and if you'd only seen them fold once or twice it'd be the sensible play.",
                    },
                    {
                      id: "limp",
                      act: "call",
                      verdict: "wrong",
                      why: "Now you do have to win with a six-trey.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 7,
                      verdict: "best",
                      why: "It needs to work two times in three, and they've folded five out of five. The six and the trey aren't involved.",
                    },
                  ],
                  explain:
                    "If you see a flop, something's gone wrong, and you're done. If the nit starts looking at you after each raise, or re-raises once, go back to having cards for a while.",
                },
                shift:
                  "Your hand got twenty points worse and the play didn't change. That's how you know it was about them.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "King-eight again, and now it's the maniac over there, who's re-raised the last two people to try this.",
                table: { spot: kingEightManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "out-of-position", "limp"],
                  kind: "act",
                  prompt: "You act first on each street, against somebody who doesn't check much.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "It costs a dollar, and you're ahead of what they play.",
                    },
                    {
                      id: "limp",
                      act: "call",
                      verdict: "best",
                      why: "A small pot, and they'll do the betting. If you flop a pair, let them.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 7,
                      verdict: "fine",
                      why: "Fine for value, if you're happy when it comes back at $25. With king-eight you won't be.",
                    },
                  ],
                  explain:
                    "A raise wants a fold or a quiet call. The maniac gives you a third of one, some of the other, and about a quarter of the time it's $25 to you with king-high.",
                },
                shift:
                  "You're further ahead of the maniac's cards than you were of the rec's. What went wrong is the pot: raising builds one you'll be guessing in.",
              },
            ],
            lesson:
              "Ask who folds, then who fights. Your own cards come third, and against a nit they hardly come at all.",
          },
        },
      ],
    },
    {
      id: "personal",
      title: "It's not about you",
      blocks: [
        {
          kind: "text",
          text: "Four people have folded and they're all watching, because there's nothing else on. The same person has raised your big blind three times. You're holding ace-five and a grievance.\n\nThis is a $15 pot. It has a way of becoming a $200 one with two bad hands in it.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Defending your honor",
          text: "“They can't have it every time.” Right. And you could be right and still have ace-high. If they're raising too much, the fix is a few more calls and re-raises before the flop with hands that can do something. Refusing to fold ace-five on king-jack-nine teaches them nothing, and they'll have a pair or better about two times in three.",
        },
        {
          kind: "question",
          question: {
            id: "what-counts",
            think: "read",
            concepts: ["tilt", "read"],
            kind: "sort",
            prompt: "They raise your blind again. Which of these is a reason to play the hand?",
            buckets: [
              { id: "reason", label: "A reason" },
              { id: "grudge", label: "A grudge" },
            ],
            items: [
              {
                id: "sixty",
                label: "They've raised six of the last eight, with junk shown twice",
                in: "reason",
              },
              { id: "smirk", label: "They're smiling", in: "grudge" },
              {
                id: "last",
                label: "You folded the last three",
                in: "grudge",
                why: "It's how many times you folded, not what they had. The cards don't take turns.",
              },
              {
                id: "suited",
                label: "You've got ten-nine suited and you're last to act",
                in: "reason",
              },
              { id: "gives-up", label: "They bet flops and give up on turns", in: "reason" },
              { id: "watching", label: "Everyone's watching", in: "grudge" },
            ],
            explain:
              "The reasons are about their cards, your cards, or what happens on the turn. Everything in the other pile is about you.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Small blind, one person left: raise your better half. Against a nit, raise nearly everything.",
    "A $1 call needs 25%, so limping a middling hand here is all right.",
    "When they limp, raise your better half and enjoy being last.",
    "Any pair is a hand for one bet. Ace-high with a grudge isn't.",
  ],
  drills: [
    {
      id: "jack-six-station",
      table: { spot: jackSix },
      tags: { level: 1, players: ["station"], street: "pre", position: "out" },
      questions: [
        {
          id: "j6",
          think: "choose",
          concepts: ["limp", "station", "fold-equity"],
          kind: "act",
          prompt: "Jack-six offsuit. The big blind hasn't folded one since the summer.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "You lose a dollar and a headache. Nobody would blame you.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "best",
              why: "25% needed. You have 48% against anything, and flopping a jack against this person is worth a few bets.",
            },
            {
              id: "raise",
              act: "raise",
              to: 7,
              verdict: "wrong",
              why: "It needs folds two times in three, or a hand that likes being called. You have neither.",
            },
          ],
          explain:
            "Against a nit this is a raise. Against somebody who calls it's a cheap flop or nothing. The cards never moved.",
        },
      ],
    },
    {
      id: "ace-seven-station",
      table: { spot: aceSeven },
      tags: { level: 1, players: ["station"], street: "pre", position: "out" },
      questions: [
        {
          id: "a7",
          think: "goal",
          concepts: ["value-bet", "station"],
          kind: "choice",
          prompt:
            "Same station, and this time you've got ace-seven. You make it $8. What's the raise for?",
          options: [
            {
              id: "steal",
              label: "To win the blinds right now",
              verdict: "wrong",
              why: "From somebody who hasn't folded one since the summer? They're going to call.",
            },
            {
              id: "value",
              label: "To get called by worse, which it will be",
              verdict: "best",
              why: "You have about 56% against what calls. More money in with the better hand.",
            },
            {
              id: "info",
              label: "To find out what they have",
              verdict: "wrong",
              why: "They'll call. You'll have found out that they have two cards.",
            },
          ],
          explain:
            "A raise is allowed to want a call. The jack-six and the ace-seven are both 'one person left', and they're trying to do opposite things.",
        },
      ],
    },
    {
      id: "two-in-three",
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "six",
          think: "predict",
          concepts: ["break-even", "blinds"],
          kind: "number",
          prompt:
            "Small blind, $1 already in, $3 in the pot in all. You make it $6 with a hand that can't win if it's called. How often must they fold?",
          hint: "It's costing you $5, not $6.",
          answer: 62,
          within: 2,
          unit: "%",
          explain:
            "5 ÷ (5 + 3) is 62.5%. A nit gives you that. A reg is right about on it. A rec doesn't.",
        },
      ],
    },
    {
      id: "limped-list",
      tags: { level: 2, street: "pre" },
      questions: [
        {
          id: "sort",
          think: "choose",
          concepts: ["isolation", "limp"],
          kind: "sort",
          prompt:
            "You're in the big blind. A rec limps the small blind, as they do with about six hands in ten. Raise it, or take the free flop?",
          buckets: [
            { id: "raise", label: "Raise to $8" },
            { id: "check", label: "Free flop" },
          ],
          items: [
            { id: "a9", label: "A-9 offsuit", in: "raise", why: "61% against their list." },
            { id: "55", label: "5-5", in: "raise", why: "56%, and nobody else to worry about." },
            {
              id: "t7",
              label: "T-7 offsuit",
              in: "check",
              why: "42%. They call too often to steal it.",
            },
            { id: "kq", label: "K-Q offsuit", in: "raise" },
            { id: "q9", label: "Q-9 offsuit", in: ["raise", "check"], why: "51%. Either's fine." },
            {
              id: "j4",
              label: "J-4 offsuit",
              in: "check",
              why: "40%, and free is a good price for it.",
            },
          ],
          explain:
            "They won't fold much, so raise what's ahead and check what isn't. If this limper folds a lot to raises, the second pile gets much smaller.",
        },
      ],
    },
    {
      id: "bottom-pair",
      table: { spot: tenSix },
      tags: { level: 2, players: ["rec"], street: "flop", position: "out", pot: "limped" },
      questions: [
        {
          id: "how-often",
          think: "read",
          concepts: ["range", "heads-up"],
          kind: "choice",
          prompt:
            "You limped, they checked, and the flop is jack-eight-six. You check and they bet $3 into $4. What are they betting?",
          options: [
            {
              id: "jacks",
              label: "Mostly jacks. They bet when they have it",
              verdict: "wrong",
              why: "Jacks and better are a third or so. They started with any two cards.",
            },
            {
              id: "mix",
              label: "Some jacks and eights, and a lot of air and straight draws",
              verdict: "best",
              why: "They never chose this hand, so they haven't got a jack very often.",
            },
            {
              id: "sets",
              label: "Two pair or a set, betting before a straight card comes",
              verdict: "wrong",
              why: "They have those, about once in fifteen.",
            },
          ],
          explain:
            "A free big blind has the whole deck in it. Betting at a $4 pot doesn't take much of a hand.",
        },
        {
          id: "bottom-move",
          think: "choose",
          concepts: ["pot-odds", "bluff-catcher"],
          kind: "act",
          prompt: "Bottom pair, ten kicker. $3 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "30% needed. You're good about half the time.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "One bet, one bottom pair, no drama.",
            },
            {
              id: "raise",
              act: "raise",
              to: 12,
              verdict: "wrong",
              why: "Better pairs aren't leaving, and the air was going to bet again.",
            },
          ],
          explain:
            "With five people in, you'd throw this away without feeling a thing. With one, it's a call, and a fold later if they keep going and nothing changes.",
        },
      ],
    },
    {
      id: "one-and-done",
      table: { spot: aceNine },
      tags: { level: 2, players: ["rec"], street: "turn", position: "in", pot: "single" },
      questions: [
        {
          id: "flop-bet",
          at: { street: "flop", acts: 1 },
          think: "predict",
          concepts: ["c-bet", "break-even"],
          kind: "number",
          prompt:
            "You raised their limp with ace-nine and missed. $16 in the middle, you're thinking of $8. How often does it have to work?",
          answer: 33,
          within: 2,
          unit: "%",
          explain:
            "8 ÷ 24. They limped with anything and this flop is queen-six-three. More than half of it folds, and you even have the best hand some of the time when it doesn't.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["barrel", "rec"],
          kind: "act",
          prompt: "They called. The turn's the jack of diamonds and they check again.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "What's left is pairs and the odd draw. You've got an ace to hit and a hand that wins sometimes for free.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "wrong",
              why: "The hands that could fold did it on the flop. A rec with a six is going to the river.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.3,
              verdict: "wrong",
              why: "They'd call this with the six *and* the three.",
            },
          ],
          explain:
            "Blind against blind, the first bet's nearly free money. The second one's a bluff into somebody who's just told you they have something.",
        },
      ],
    },
    {
      id: "fourth-raise",
      tags: { level: 2, players: ["reg"], street: "pre" },
      questions: [],
      whatIf: {
        id: "again",
        title: "They've done it again",
        start: {
          table: { spot: nineFour },
          question: {
            id: "nine-four",
            think: "choose",
            concepts: ["tilt", "pot-odds"],
            kind: "act",
            prompt: "Fourth small-blind raise in a row from the same reg. $6 to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You need 38% and have about 31%. They could be raising light and still be ahead of nine-four.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You'd be calling with the three previous hands.",
              },
              {
                id: "raise",
                act: "raise",
                to: 26,
                verdict: "wrong",
                why: "Not crazy against somebody who folds to it. You'd want an ace or a suit to go with the attitude.",
              },
            ],
            explain: "Being pushed around costs you $2 a time. Nine-four costs more.",
          },
        },
        twists: [
          {
            id: "ten-nine",
            changes: "cards",
            from: "start",
            say: "Same raise, same smile. This time you have [Tc 9c].",
            table: { spot: tenNine },
            question: {
              id: "ten-nine",
              think: "choose",
              concepts: ["in-position", "implied-odds"],
              kind: "act",
              prompt: "$6 to you.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "41% on paper against a 38% price, and you're last for the whole hand.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Position, a hand that flops things, and one opponent raising too much.",
                },
                {
                  id: "raise",
                  act: "raise",
                  to: 26,
                  verdict: "fine",
                  why: "This is the kind of hand to do it with, now and then.",
                },
              ],
              explain:
                "If you want to push back, this is where. Pick cards that can win the argument after the flop.",
            },
            shift: "How annoyed you are stayed exactly the same. It wasn't in either answer.",
          },
        ],
        lesson: "Four raises in a row is a reason to widen a little. It isn't a hand.",
      },
    },
    {
      id: "stubborn-ace",
      table: { spot: aceFive },
      tags: { level: 2, players: ["reg"], street: "turn", position: "in", pot: "single" },
      questions: [
        {
          id: "a5-turn",
          think: "choose",
          concepts: ["bluff-catcher", "hero-call"],
          kind: "act",
          prompt:
            "You called before the flop and called $9 on king-nine-three with nothing but the ace. A jack, and they bet $25 into $34.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 30%. You have about 9%, and one overcard to your name.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Beating them once at midnight isn't worth $25 at one in eleven.",
            },
            {
              id: "raise",
              act: "raise",
              to: 75,
              verdict: "wrong",
              why: "It could work on somebody. King-jack, queen-ten and king-ten aren't that somebody.",
            },
          ],
          explain:
            "The mistake was a street ago: $9 with ace-high was about break-even if they'd stop, and they don't. The jack filled in a lot of what they raise with.",
        },
      ],
    },
    {
      id: "three-streets",
      table: { spot: kingEightTurn },
      tags: { level: 3, players: ["rec"], street: "river", position: "out", pot: "single" },
      questions: [
        {
          id: "k8-flop-again",
          at: { street: "flop", acts: 2 },
          think: "choose",
          concepts: ["bluff-catcher"],
          kind: "act",
          prompt: "You've seen this one. Second pair, $8 into $14.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're ahead of more than half of it.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Two of you, one pair, a good price.",
            },
          ],
          explain: "So far, so good. Now they keep going.",
        },
        {
          id: "k8-turn",
          at: { street: "turn", acts: 2 },
          think: "read",
          concepts: ["range", "barrel", "rec"],
          kind: "choice",
          prompt: "A five. You check, they bet $20 into $30. How has their hand changed?",
          options: [
            {
              id: "same",
              label: "It hasn't: a five helps nobody",
              verdict: "wrong",
              why: "The card's a blank. The bet isn't.",
            },
            {
              id: "queens",
              label: "It's mostly queens now",
              verdict: "best",
              why: "Ace-high and the sevens usually stop. About two thirds of what's left has a queen.",
            },
            {
              id: "monster",
              label: "Two pair or better, or they'd slow down",
              verdict: "wrong",
              why: "That's about one time in ten. A rec with a queen bets twice.",
            },
          ],
          explain:
            "You have about 25% now and need 29%. Folding is right by a little, calling once more is a small mistake, and which it is depends on whether this rec has ever bet twice with nothing.",
        },
        {
          id: "k8-river",
          think: "choose",
          concepts: ["bluff-catcher", "rec"],
          kind: "act",
          prompt: "Say you called. A deuce, and $50 into $70.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Three bets, each one bigger. You win this about one time in twenty-five.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“It's only the blinds.” The blinds were $3. This is $50.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "They like their queen. Please don't.",
            },
          ],
          explain:
            "Same pair, three answers: easy call, close, easy fold. What changed was how many times they were willing to bet, and a rec doesn't do that three times with a draw.",
        },
      ],
    },
  ],
};
