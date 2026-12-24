import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/*
 * Fast against slow was played out against the app's own practice players: "fast" bets the pot on
 * each street and gets it in if raised; "slow" checks the flop, then bets. Only the direction is
 * quoted, since the players get retuned.
 */

const eightsWet: Spot = {
  id: "your-hand.eights-wet",
  stack: 300,
  hero: "BTN",
  cards: "8s 8c",
  villains: {
    BB: { type: "rec", notes: "Calls raises with anything suited. Bets when he has it." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9d 8h 3h", acts: "BB check" },
  },
};
const eightsDry = vary(eightsWet, {
  id: "your-hand.eights-dry",
  line: { flop: { cards: "Ad 8h 2c", acts: "BB check" } },
});
const eightsDryManiac = vary(eightsDry, {
  id: "your-hand.eights-dry-maniac",
  villains: {
    BB: {
      type: "maniac",
      tendencies: ["stabs-when-checked-to"],
      notes: "Bets the turn every time a flop gets checked. You've counted seven.",
    },
  },
});
const eightsWetManiac = vary(eightsWet, {
  id: "your-hand.eights-wet-maniac",
  villains: {
    BB: {
      type: "maniac",
      tendencies: ["stabs-when-checked-to"],
      notes: "Bets the turn every time a flop gets checked. You've counted seven.",
    },
  },
});

const boatReg: Spot = {
  id: "your-hand.quads-reg",
  hero: "BTN",
  stack: 300,
  cards: "8s 8c",
  villains: {
    BB: { type: "reg", notes: "Bets the turn when nobody else seems to want the pot." },
  },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "8d 8h 4c", acts: "BB check" } },
};

const straightWet: Spot = {
  id: "your-hand.nut-straight-wet",
  hero: "BTN",
  stack: 300,
  cards: "Qd Jc",
  villains: { BB: { type: "rec" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Ts 9h 8s", acts: "BB check" } },
};

const twoPairStation: Spot = {
  id: "your-hand.two-pair-station",
  hero: "BTN",
  stack: 300,
  cards: "Ks Tc",
  villains: {
    BB: {
      type: "station",
      tendencies: ["calls-any-size"],
      notes: "Hasn't bet or raised in two hours. Hasn't folded much either.",
    },
  },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Kh Td 5s", acts: "BB check" } },
};

const topFullManiac: Spot = {
  id: "your-hand.kings-full-maniac",
  hero: "BTN",
  stack: 300,
  cards: "Kh Ks",
  villains: { BB: { type: "maniac", notes: "Has bet every turn that was checked to him." } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Kd 4s 4c", acts: "BB check" } },
};

const setTwoHundred: Spot = {
  id: "your-hand.fives-two-hundred",
  hero: "CO",
  cards: "5s 5d",
  villains: { BB: { type: "rec" } },
  line: { pre: "CO raise 10, BB call", flop: { cards: "Jc Td 5c", acts: "BB check" } },
};

const eightsFillUp: Spot = {
  id: "your-hand.eights-fill-up",
  stack: 300,
  hero: "BTN",
  cards: "8s 8c",
  villains: { BB: { type: "rec", notes: "Loves top pair. Has told you so." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9d 8h 3h", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "9s", acts: "BB check" },
  },
};

const acesEighty: Spot = {
  id: "your-hand.aces-eighty",
  stack: 80,
  hero: "BTN",
  cards: "As Ac",
  villains: {
    BB: { type: "whale", notes: "Down to his last $80 and in a hurry to do something about it." },
  },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Jd 7h 2s", acts: "BB check" } },
};

export const gettingItIn: Lesson = {
  id: "your-hand.getting-it-in",
  title: "I want all of it",
  asks: "I've got a monster. Fast or slow?",
  summary: "Bet, unless the board's asleep and somebody else will do the betting.",
  teaches: ["slowplay"],
  needs: ["your-hand.streets-of-value"],
  steps: [
    {
      id: "three-eights",
      title: "Three eights, trying not to breathe",
      table: { spot: eightsWet },
      blocks: [
        {
          kind: "text",
          text: "You've got pocket eights and the flop is [9d 8h 3h]. The rec in the big blind checks. $21 in the middle, $290 behind, and you'd like the $290.",
        },
        {
          kind: "question",
          question: {
            id: "first-move",
            think: "choose",
            concepts: ["set", "slowplay"],
            kind: "act",
            prompt: "What do you do with it?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "You've hidden your hand from a man who wasn't looking. He checks the turn too and you're playing for $21.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "It's a bet, which is most of the battle. But $7 now makes a small turn and a small river, and there's $290 to move.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "Nines, hearts, jack-ten and pocket pairs all call. Now the pot's $61 and you're on schedule.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$290 to win $21. The nines fold, and the nines were the point.",
              },
            ],
            explain:
              "Bet, and bet properly. This man calls with most of what he's got, he won't bet it for you, and the board's about to change. You don't need to be sneaky when you've got the goods. Sneaky is for people who need help.",
          },
        },
      ],
    },
    {
      id: "two-questions",
      title: "Two questions before you wait",
      table: { spot: eightsWet },
      blocks: [
        {
          kind: "text",
          text: "Playing a big hand quietly is a {slowplay}. It isn't wrong. It's a bet that two things are true at once:\n\n1. **The next card can't take my customer away.** It won't beat me, scare him, or finish off his draw.\n2. **Somebody else will put money in if I don't.**\n\nBoth yes, and waiting is free. One no, and the chips go in now.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "He has nines, eights, smaller pairs, hearts, jack-ten, seven-six. Nearly all behind me.",
            },
            { think: "goal", text: "His whole stack. That's $290 over three streets." },
            {
              think: "predict",
              text: "If I check, he checks, because he bets when he has it. If I bet the pot, all of that calls. A heart or a queen on the turn and the nines go quiet.",
            },
            { think: "choose", text: "Two noes. Pot." },
          ],
        },
      ],
    },
    {
      id: "count-the-trouble",
      title: "How much of the deck is trouble?",
      table: { spot: eightsWet },
      blocks: [
        {
          kind: "text",
          text: "“A bad card might come” is true on almost any board, so on its own it's no use. Say which cards, and who stops paying.\n\nHere: any heart finishes a flush. Jack-ten gets there on a queen or a seven, seven-six on a ten or a five, ten-seven on a jack or a six.",
        },
        {
          kind: "math",
          title: "Turn cards that complete one of his draws",
          lines: [
            { say: "Hearts left", sum: "13 - 2", is: 11 },
            {
              say: "Queens, jacks, tens, sevens, sixes and fives that aren't hearts",
              sum: "6 * 3",
              is: 18,
            },
            { say: "Out of the 47 you can't see", sum: "29 / 47", is: 62, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "name-the-payer",
            think: "predict",
            concepts: ["value-target", "dynamic"],
            kind: "choice",
            prompt: "The turn comes the [Qh]. Who stops paying you?",
            options: [
              {
                id: "nines",
                label: "His nines: ace-nine, king-nine, ten-nine",
                verdict: "best",
                why: "Top pair a minute ago, second pair on a three-heart board now. That's the hand you lose.",
              },
              {
                id: "flushes",
                label: "His flushes: they've got there and won't pay a set",
                verdict: "wrong",
                why: "They'll pay fine. You're the one paying, mostly.",
              },
              {
                id: "nobody",
                label: "Nobody: a set still beats almost all of it",
                verdict: "wrong",
                why: "It does beat almost all of it. Beating people and being paid by them came apart when that card landed.",
              },
            ],
            explain:
              "There are 63 combos of nines in his calling hands, more than anything else. They were good for a stack on [9d 8h 3h]. That's who you're racing: not the flush, the **willingness** of ace-nine.",
          },
        },
      ],
    },
    {
      id: "asleep",
      title: "Same eights, sleepy board",
      table: { spot: eightsDry },
      blocks: [
        {
          kind: "text",
          text: "Now the flop is [Ad 8h 2c]. No flush draw, and the only straight draws are 5-4, 5-3 and 4-3, each waiting on one card. Whoever's ahead now will nearly always be ahead on the river. First question: yes, near enough.",
        },
        {
          kind: "question",
          question: {
            id: "who-bets",
            think: "predict",
            concepts: ["slowplay", "giving-rope"],
            kind: "sort",
            prompt: "So it all hangs on the second question. You check. Who bets for you?",
            buckets: [
              { id: "bets", label: "He'll bet it" },
              { id: "waits", label: "He'll check too" },
            ],
            items: [
              {
                id: "maniac",
                label: "Has fired at every checked flop since seven o'clock",
                in: "bets",
              },
              {
                id: "reg",
                label: "Attacks when both of you look weak, takes it personally",
                in: "bets",
              },
              { id: "rec", label: "Bets when he has it, calls when he might", in: "waits" },
              {
                id: "station",
                label: "Hasn't raised or bet in two hours, hasn't folded either",
                in: "waits",
              },
              {
                id: "nit",
                label: "Plays one hand an hour, studies it carefully",
                in: "waits",
                why: "He bets when he's got the ace. And then he'd have called you anyway.",
              },
            ],
            explain:
              "Two of the five will do your betting. The other three are happy to look at a {free-card} with you, and at the end of it you've won a small pot with a huge hand.",
          },
        },
      ],
    },
    {
      id: "played-out",
      title: "Which one makes more",
      table: { spot: eightsDry },
      blocks: [
        {
          kind: "text",
          text: "You don't usually see what a slowplay cost you, because you win the pot anyway. So put the two side by side. **Fast** is betting the pot on every street. **Slow** is checking the flop and betting the pot after that. He calls everything both times.",
        },
        {
          kind: "math",
          title: "What he's put in by the end",
          lines: [
            {
              say: "Fast: $20, then $60, then the last $210",
              sum: "20 + 60 + 210",
              is: 290,
              unit: "$",
            },
            { say: "Slow: nothing, then $20, then $60", sum: "0 + 20 + 60", is: 80, unit: "$" },
          ],
        },
        {
          kind: "compare",
          head: ["Against a…", "[9d 8h 3h]", "[Ad 8h 2c]"],
          rows: [
            [
              "Rec",
              "Bet. Bad cards coming, and he won't bet it for you",
              "Bet. He won't bet it for you",
            ],
            ["Station", "Bet. The same two reasons", "Bet. He'll call all night and never start"],
            ["Maniac", "Bet. He would, but the cards won't wait", "Close. Both answers are yes"],
          ],
        },
        {
          kind: "text",
          text: "You skipped the smallest bet and lost the biggest one. Every bet is built on the pot the last one left, so a missed street comes off the end, where the money is. To make that up, somebody has to put in chips you'd never have got by asking.\n\nThat makes waiting a poor thing to do on a hunch. Wait when it's wrong and it can cost you $200. Bet when waiting was right and you've lost a few bluffs. So if you can't answer both questions, put the chips in.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I didn't want to scare him off”",
          text: "Scare off which hand? If you can name one that folds to a bet and would've put in money later on its own, wait for it. Usually you can't. You've got a nervous feeling, and a man with ace-nine who'd have called $20.",
        },
      ],
    },
    {
      id: "work-backwards",
      title: "Three bets that end in all of it",
      table: { spot: eightsWet },
      blocks: [
        {
          kind: "text",
          text: "Once you're betting, plan it from the back. You want the last bet, on the river, to be all in **and** to look normal. A shove for four times the pot looks like a trap or a mistake, and he folds either way.",
        },
        {
          kind: "math",
          title: "$290 behind, starting at $21",
          lines: [
            {
              say: "Bet the pot, $20. He calls, and there's",
              sum: "21 + 20 * 2",
              is: 61,
              unit: "$",
            },
            {
              say: "Bet the pot again, $60. He calls, and there's",
              sum: "61 + 60 * 2",
              is: 181,
              unit: "$",
            },
            { say: "You've got left", sum: "290 - 20 - 60", is: 210, unit: "$" },
            {
              say: "So the river shove, against the pot, is",
              sum: "210 / 181",
              is: 116,
              unit: "%",
            },
          ],
        },
        {
          kind: "text",
          text: "Pot, pot, shove. Now try it with half-pot bets: $11, then $20, and at the river there's $83 out there and $259 behind. You did everything right, he called everything, and the biggest hand you'll see tonight is stuck in an $83 pot.",
        },
        {
          kind: "question",
          question: {
            id: "flop-size",
            think: "choose",
            concepts: ["commitment", "spr"],
            kind: "size",
            prompt: "Set the flop bet with the river in mind.",
            from: 0.25,
            to: 3,
            bands: [
              {
                upTo: 0.5,
                verdict: "wrong",
                why: "You'll get to the river with a mountain behind and a puddle in the middle.",
              },
              {
                upTo: 0.8,
                verdict: "fine",
                why: "Good. You'll need a bit more than the pot on one of the later streets.",
              },
              {
                upTo: 1.3,
                verdict: "best",
                why: "Same again on the turn, and the river shove is about the pot.",
              },
              {
                upTo: 3,
                verdict: "wrong",
                why: "It'd get there quicker if he called. A pair of nines starts asking questions at this price.",
              },
            ],
            explain:
              "About the pot at $300 deep. Start with $200 and a shade less does it. With $80 you hardly have to plan: two ordinary bets.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Fast or slow, four times",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "eights",
            title: "Three eights",
            start: {
              table: { spot: eightsWet },
              question: {
                id: "start",
                think: "choose",
                concepts: ["slowplay", "dynamic"],
                kind: "act",
                prompt: "The rec checks to you on [9d 8h 3h].",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "Bad cards coming, and nobody betting.",
                  },
                  {
                    id: "pot",
                    act: "bet",
                    size: 1,
                    verdict: "best",
                    why: "He calls with a truckload of worse hands.",
                  },
                ],
                explain:
                  "Can the deck hurt you? Yes. Will he bet it for you? No. Two reasons to go now.",
              },
            },
            twists: [
              {
                id: "dry",
                changes: "board",
                from: "start",
                say: "Same rec. The flop is [Ad 8h 2c].",
                table: { spot: eightsDry },
                question: {
                  id: "dry",
                  think: "choose",
                  concepts: ["slowplay", "static"],
                  kind: "act",
                  prompt: "He checks. Hardly a draw anywhere.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "It's safe to wait. There's just nothing to wait for: he isn't going to bet.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "Every ace calls, and so do most eights and deuces. He has a lot of aces.",
                    },
                  ],
                  explain:
                    "“It's dry, I can afford to slowplay” is half an argument. You can afford to. What are you getting for it?",
                },
                shift:
                  "Same play, and one of the two reasons is gone. The deck can hardly hurt you any more. The only thing making you bet is that **he won't**.",
              },
              {
                id: "dry-maniac",
                changes: "player",
                from: "last",
                say: "Still [Ad 8h 2c]. The big blind is a {maniac} who bets every turn after a flop checks through.",
                table: { spot: eightsDryManiac },
                question: {
                  id: "dry-maniac",
                  think: "choose",
                  concepts: ["slowplay", "giving-rope", "maniac"],
                  kind: "act",
                  prompt: "He checks to you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "No bad cards, and a man who can't leave a pot alone. Let him have the turn.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "fine",
                      why: "Aces call. But most of his hands are king-seven, and king-seven folds to this and bets the turn at a check.",
                    },
                  ],
                  explain:
                    "Both answers are finally yes. A lot of what he holds here can't call a bet and can absolutely make one. It's still close, because the aces he does have would pay you from the start.",
                },
                shift:
                  "The board stayed asleep. The person changed the second answer, and that was the last thing in the way.",
              },
              {
                id: "wet-maniac",
                changes: "player",
                from: "start",
                say: "Same maniac, and we're back on [9d 8h 3h].",
                table: { spot: eightsWetManiac },
                question: {
                  id: "wet-maniac",
                  think: "choose",
                  concepts: ["slowplay", "maniac", "dynamic"],
                  kind: "act",
                  prompt: "He checks. You know he'll bet the turn if you check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "He'll bet. It might also be on a heart, and then you'd both be guessing.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "best",
                      why: "On this board he's got something to raise or call with, and he will. No need to be patient with a man like that.",
                    },
                  ],
                  explain:
                    "He'd happily bet it for you. But 29 of the next 47 cards help one of his draws, and he plays draws like made hands anyway. Bet, and let him lose his temper now.",
                },
                shift:
                  "The person says wait, the board says go. When the two disagree with a hand this big, take the money that's on offer. The last one was nearly a tie. This one isn't.",
              },
            ],
            lesson:
              "Bet, bet, check, bet. The only check came when the deck was close to harmless **and** he was itching to bet. One yes wasn't enough either time.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Wait only if hardly any card can hurt you and somebody else will bet.",
    "“A bad card might come” needs a name: who stops paying?",
    "Bet so that the river shove is about the size of the pot.",
    "Don't trap a station. He's in there already.",
  ],
  drills: [
    {
      id: "fast-or-slow",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "choose",
          concepts: ["slowplay", "dynamic", "static"],
          kind: "sort",
          prompt:
            "You're in position with a monster and it's checked to you. Bet now, or let it go by once?",
          buckets: [
            { id: "bet", label: "Bet" },
            { id: "check", label: "Check once" },
          ],
          items: [
            { id: "set-wet-rec", label: "[Td Tc] on [Th 9h 6s], rec", in: "bet" },
            {
              id: "boat-maniac",
              label: "[Kh Ks] on [Kd 4s 4c], maniac",
              in: "check",
              why: "Can't be caught, and he can't stop himself.",
            },
            {
              id: "set-dry-station",
              label: "[7h 7c] on [Kc 7d 2s], station",
              in: "bet",
              why: "Safe board. He's never going to bet it.",
            },
            {
              id: "straight-any",
              label: "[Qd Jc] on [Ts 9h 8s], maniac",
              in: "bet",
              why: "He'll put money in either way. Do it before a spade.",
            },
            {
              id: "quads-reg",
              label: "[8s 8c] on [8d 8h 4c], a reg who attacks checks",
              in: "check",
              why: "You've got all the eights. Give him time to find something.",
            },
            { id: "two-pair-rec", label: "[As 6s] on [Ad 6h 5h], rec", in: "bet" },
          ],
          explain:
            "The two checks have the same two things in common: nothing in the deck to worry about, and somebody across the table who likes to bet. Miss either one and you're betting.",
        },
      ],
    },
    {
      id: "nut-straight",
      table: { spot: straightWet },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["nuts", "dynamic"],
          kind: "act",
          prompt: "Nothing beats you right now. He checks, $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "The best hand in the room, for one more card. A spade, a queen, a jack or a paired board and it's a different room.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "They call $7. They'd call three times that with a ten, two spades or a seven.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "This is the flop where everybody's got something. Charge them for it.",
            },
          ],
          explain:
            "Being unbeatable now is the best reason to hurry, not to relax. Lots of worse hands want to call today and many of them won't tomorrow.",
        },
      ],
    },
    {
      id: "two-pair-station",
      table: { spot: twoPairStation },
      tags: {
        level: 1,
        players: ["station"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "if-check",
          think: "predict",
          concepts: ["station", "slowplay"],
          kind: "choice",
          prompt:
            "King-ten on [Kh Td 5s] against a man who hasn't bet in two hours. You check. What happens next?",
          options: [
            {
              id: "he-bets",
              label: "He bets a king on the turn, thinking it's good",
              verdict: "wrong",
              why: "He's had kings all night and hasn't bet one.",
            },
            {
              id: "he-checks",
              label: "He checks, and the turn costs him nothing",
              verdict: "best",
              why: "It's what he does. He'd have called $20 with the same face.",
            },
            {
              id: "he-folds",
              label: "He gets suspicious and folds later",
              verdict: "wrong",
              why: "Suspicion isn't in his toolbox.",
            },
          ],
          explain: "He checks. Passive people are how slowplays die.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["station", "value-bet"],
          kind: "act",
          prompt: "So, your move.",
          options: [
            { id: "check", act: "check", verdict: "wrong", why: "See above." },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "Called. He'd have called double.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "Any king, any ten, queen-jack, jack-nine, a hopeful five. All of it calls the pot.",
            },
          ],
          explain:
            "He'll pay as many streets as you ask him for. Check this one and you've asked for two, starting from $21.",
        },
      ],
    },
    {
      id: "kings-full",
      table: { spot: topFullManiac },
      tags: {
        level: 2,
        players: ["maniac"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-has-he",
          think: "read",
          concepts: ["range", "maniac"],
          kind: "choice",
          prompt:
            "You have kings full. One king is left in the deck. If you bet, what usually happens?",
          options: [
            {
              id: "calls",
              label: "He calls: maniacs don't fold",
              verdict: "wrong",
              why: "They fold jack-six when somebody else has the lead. It's their own bets they can't stop making.",
            },
            {
              id: "folds",
              label: "He folds, holding nothing much",
              verdict: "best",
              why: "You've got the kings. He's got queen-eight and no reason to call with it.",
            },
            {
              id: "raises",
              label: "He raises with a four",
              verdict: "wrong",
              why: "When he's got one, yes. There are two fours left, so don't hold your breath.",
            },
          ],
          explain:
            "Big hand, empty board, and you're holding the cards he'd need to pay you. There's hardly anybody to charge.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["slowplay", "giving-rope"],
          kind: "act",
          prompt: "He checks to you, and you know what he does to checked turns.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "No card hurts you. He'll bet the queen-eight you'd have folded out.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "fine",
              why: "Four times in five it ends right here, for $21. The fifth time, with the king or a four, he pays a lot. It isn't far behind checking.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "The worst of the three. It still folds out the junk he was about to bet, and when he calls you've only got $7.",
            },
          ],
          explain:
            "Both answers are yes, and there's a third thing: you're holding the kings, so there's hardly anybody who can call. When you've got the cards he'd pay you with, all that's left is his bluffs. This is the slowplay people think they're making the other nine times.",
        },
      ],
    },
    {
      id: "quads",
      table: { spot: boatReg },
      tags: {
        level: 2,
        players: ["reg"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["slowplay", "reg"],
          kind: "act",
          prompt: "Pocket eights, and this time all four of them are yours. The reg checks.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "He has ace-high, a pocket pair or air. Give him a street to find something, or to bluff with nothing.",
            },
            {
              id: "third",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Sixes and ace-king might peel for $7. It's what you'd do with your whole range against him, so it hides well.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "What does he call it with? All four eights are spoken for.",
            },
          ],
          explain:
            "The one hand a rec could pay you with is a hand nobody can have. Against a station you'd bet anyway and hope for a four. Checking to a reg who picks up loose pots is a little better than a small bet. The big bet is the only real mistake.",
        },
      ],
    },
    {
      id: "size-it-short",
      table: { spot: setTwoHundred },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["commitment", "spr"],
          kind: "size",
          prompt:
            "$200 stacks this time, so $190 behind and $21 out there. You've got a set of fives on [Jc Td 5c]. Pick a flop bet that makes the river shove look normal.",
          from: 0.25,
          to: 2.5,
          bands: [
            {
              upTo: 0.45,
              verdict: "wrong",
              why: "Three of these and there's still most of a stack behind, with every draw home or gone.",
            },
            { upTo: 0.65, verdict: "fine", why: "Workable. Go bigger on the turn." },
            {
              upTo: 1.2,
              verdict: "best",
              why: "Around $17 now, $45 on the turn, and the last $128 goes into a pot of $145.",
            },
            {
              upTo: 2.5,
              verdict: "wrong",
              why: "Jacks still call some of these. Tens and the weaker draws don't, and you wanted all of it.",
            },
          ],
          explain:
            "Roughly 80% of the pot, three times, gets $190 in. On a board like this you wouldn't mind being a bit over.",
        },
      ],
    },
    {
      id: "lead-or-trap",
      tags: { level: 2 },
      questions: [
        {
          id: "sort",
          think: "predict",
          concepts: ["check-raise", "slowplay"],
          kind: "sort",
          prompt:
            "Now you're first to act. You called in the big blind with [3s 3d] and flopped a set on [Ks 9d 3h]. The raiser's behind you. Check and raise him, or bet out yourself?",
          buckets: [
            { id: "check-raise", label: "Check, then raise" },
            { id: "lead", label: "Bet it myself" },
          ],
          items: [
            { id: "always", label: "Bets nearly every flop after he raises", in: "check-raise" },
            {
              id: "maniac",
              label: "Raises a third of his hands and keeps firing",
              in: "check-raise",
            },
            {
              id: "passive",
              label: "Raised aces an hour ago and checked them all the way down",
              in: "lead",
              why: "If he checks aces, he'll check them again now, and you'll have missed a street.",
            },
            {
              id: "station",
              label: "Calls everything, hasn't put in a bet after the flop",
              in: "lead",
            },
          ],
          explain:
            "Checking to raise only works if there's a bet to raise. It's the same second question: who puts the money in if I don't?",
        },
      ],
    },
    {
      id: "fills-up",
      table: { spot: eightsFillUp },
      tags: {
        level: 3,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "payers",
          think: "read",
          concepts: ["value-target", "paired-board"],
          kind: "sort",
          prompt:
            "You bet $20 on [9d 8h 3h] and he called. The turn is the [9s], and now you're full. Who's still happy to pay?",
          buckets: [
            { id: "happier", label: "Happier than before" },
            { id: "nervous", label: "More nervous than before" },
            { id: "dead", label: "Has you beat" },
          ],
          items: [
            {
              id: "nines",
              label: "A-9, K-9, Q-9, T-9",
              hands: "A9, K9, Q9, T9",
              in: "happier",
              why: "Three nines. He'd mortgage something.",
            },
            {
              id: "hearts",
              label: "Heart draws like [Ah 5h] and [Kh Jh]",
              hands: "Ah5h, Ah4h, Ah7h, KhJh, KhTh, QhJh, 6h5h",
              in: "nervous",
              why: "Drawing dead, and half suspecting it.",
            },
            { id: "jack-ten", label: "J-T", hands: "JT", in: "nervous" },
            {
              id: "nine-eight",
              label: "9-8 and 9-3 suited",
              hands: "98, 93s",
              in: "dead",
              why: "Nines full of anything beats eights full.",
            },
          ],
          explain:
            "The nines just turned into the best customer you'll ever have. The draws are drawing to nothing, and people do slow down on a paired board.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-target", "commitment"],
          kind: "act",
          prompt: "$61 in the middle, $270 behind. He checks.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Three nines are sitting there waiting to be asked.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "Keeps some draws in, and they can't win. It does leave a big river to get in.",
            },
            {
              id: "real",
              act: "bet",
              size: 0.8,
              verdict: "best",
              why: "Three nines won't fold to $50 or to anything else. Set up the shove.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "Even three nines take a breath at $270 into $61. Two bites.",
            },
          ],
          explain:
            "Not quite nothing can go wrong. If he's got ace-nine, three aces, three treys and the last nine all give him a better hand than yours: 7 cards in 44. That's about one time in six, and when it happens you'll lose the lot. It's one more small reason to charge him now, and no reason to be scared.\n\nAgainst somebody who'd fire at a check, this turn is where you could finally let him.",
        },
      ],
    },
    {
      id: "aces-eighty",
      table: { spot: acesEighty },
      tags: {
        level: 2,
        players: ["whale"],
        street: "flop",
        depth: "short",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "job",
          think: "goal",
          concepts: ["hand-category", "spr"],
          kind: "choice",
          prompt: "One pair, $70 behind, $21 in the middle. What are aces for here?",
          options: [
            {
              id: "stacks",
              label: "All of it",
              verdict: "best",
              why: "Three and a bit times the pot, against somebody who came to gamble. This is a stacks hand.",
            },
            {
              id: "thick",
              label: "Three bets, and fold if he raises",
              verdict: "wrong",
              why: "If he raises he's all in, with a jack or a seven or a feeling. You're never folding.",
            },
            {
              id: "trap",
              label: "A slowplay, so he catches up a bit",
              verdict: "wrong",
              why: "He's got enough to call with already. It doesn't take much.",
            },
          ],
          explain: "Monsters are measured against what's behind. For $70, aces are a monster.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["whale", "commitment"],
          kind: "act",
          prompt: "He checks.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "There are only two bets left in this hand. Don't skip one.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.8,
              verdict: "best",
              why: "He calls with any jack, seven, deuce, gutshot or ace, and the turn is a shove for about the pot.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "He might well call. A normal bet gets the same hands and a few extra.",
            },
          ],
          explain: "$17, then the last $53 into $55. Two bets, no cleverness required.",
        },
      ],
    },
    {
      id: "fear-or-reason",
      tags: { level: 3 },
      questions: [
        {
          id: "which-reason",
          think: "goal",
          concepts: ["value-target", "equity-denial"],
          kind: "choice",
          prompt:
            "You've bet the flop with a set and you're betting the turn. Which of these is a reason, and not just a feeling?",
          options: [
            {
              id: "suckout",
              label: "“If I let him see the river for free he might beat me”",
              verdict: "wrong",
              why: "True of nearly any hand against nearly any hand, so it can't tell you what to do with this one.",
            },
            {
              id: "queen-nine",
              label: "“Queen-nine calls now and folds if a king comes”",
              verdict: "best",
              why: "A hand, what it does now, and what takes it away. You can check that.",
            },
            {
              id: "decide",
              label: "“I don't want a tough decision on the river”",
              verdict: "wrong",
              why: "Nobody does. You're paying to avoid thinking, and it's an expensive hobby.",
            },
          ],
          explain:
            "Both of the others might lead you to the same bet, by luck. They'll also lead you to bet when there's nobody to pay you, and that's when it costs.",
        },
      ],
    },
  ],
};
