import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  aceJackBig,
  aceJackSmall,
  nines,
  ninesBig,
  ninesManiac,
  ninesStation,
  ninesThreeWayWet,
  queenTen,
} from "./spots";

const ninesDeep = vary(nines, { id: "out-of-position.nines-deep", stack: 600 });

/** The same, with the two hundred most of us sit down with. */
const aceJackTwoHundred = vary(aceJackSmall, { id: "out-of-position.aj-small-200", stack: 200 });

const aceKingClubs: Spot = {
  id: "out-of-position.ak-clubs",
  stack: 300,
  hero: "UTG",
  cards: "Ac Kc",
  villains: {
    BTN: { type: "rec", notes: "Bets when you check. Has folded to both raises you've made." },
  },
  line: {
    pre: "UTG raise 12, BTN call",
    flop: { cards: "Qc 7c 2d", acts: "UTG check, BTN bet 10" },
  },
};

const secondPair: Spot = {
  id: "out-of-position.76-second-pair",
  stack: 300,
  hero: "CO",
  cards: "7h 6h",
  villains: { BTN: { type: "rec" } },
  line: { pre: "CO raise 12, BTN call", flop: { cards: "Ts 7s 3c", acts: "CO check, BTN bet 10" } },
};

const sixesWet: Spot = {
  id: "out-of-position.66-wet",
  stack: 400,
  hero: "HJ",
  cards: "6c 6d",
  villains: { BTN: { type: "rec", notes: "Never seen them fold a flush draw. Never." } },
  line: { pre: "HJ raise 12, BTN call", flop: { cards: "9h 6h 5c", acts: "HJ check, BTN bet 10" } },
};

const acesDry: Spot = {
  id: "out-of-position.aa-dry",
  stack: 120,
  hero: "HJ",
  cards: "Ac Ad",
  villains: { BTN: { type: "rec" } },
  line: { pre: "HJ raise 12, BTN call", flop: { cards: "Kd 7c 2s", acts: "HJ check, BTN bet 10" } },
};

const aceQueenNit: Spot = {
  id: "out-of-position.aq-nit",
  blinds: [2, 5],
  stack: 800,
  hero: "UTG",
  cards: "As Qc",
  villains: { BTN: { type: "nit", notes: "Last bet you saw them make after the flop was a set." } },
  line: {
    pre: "UTG raise 20, BTN call",
    flop: { cards: "Qs 8d 3s", acts: "UTG check, BTN bet 30" },
  },
};

const kingQueenTwoIn: Spot = {
  id: "out-of-position.kq-two-in",
  blinds: [2, 5],
  stack: 800,
  hero: "UTG",
  cards: "Ks Qs",
  villains: { CO: { type: "rec" }, BTN: { type: "station" } },
  line: {
    pre: "UTG raise 20, CO call, BTN call",
    flop: { cards: "Ts 6s 3d", acts: "UTG check, CO bet 40, BTN call" },
  },
};

const foursMissed: Spot = {
  id: "out-of-position.44-missed",
  stack: 300,
  hero: "HJ",
  cards: "4h 4c",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Ks Jh 4d", acts: "HJ check, BTN check" },
    turn: { card: "7h", acts: "" },
  },
};

const queensWhole: Spot = {
  id: "out-of-position.qq-whole",
  stack: 300,
  hero: "HJ",
  cards: "Qd Qc",
  villains: {
    CO: {
      type: "rec",
      notes: "Small bets with small hands. Doesn't like folding a pair to one raise.",
    },
  },
  line: { pre: "HJ raise 10, CO call", flop: { cards: "Th 8h 3c", acts: "HJ check, CO bet 8" } },
};

export const checkRaise: Lesson = {
  id: "out-of-position.check-raise",
  title: "Check, then raise",
  asks: "When, with what, and how much?",
  summary: "The play that turns the bad seat around: which hands, what size, and what it needs.",
  teaches: ["check-raise", "fold-equity"],
  needs: ["out-of-position.they-stab"],
  steps: [
    {
      id: "queen-ten",
      title: "Your turn to be difficult",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "text",
          text: "Same flop, new hand: [Qs Ts]. You checked, and the button bet $10. This is the one who bets small when they're not sure.\n\nYou have a flush draw and a king or an eight for the straight. Fifteen cards make you a very big hand, and right now you have queen-high.",
        },
        {
          kind: "question",
          question: {
            id: "qt",
            think: "choose",
            concepts: ["check-raise", "fold-equity"],
            kind: "act",
            prompt: "$10 to call, $37 in the middle, $288 behind.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You're a favourite against most of what bets this. Queen-high, and a favourite.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "You'll get there often enough. You just never win when you don't, and you've left the button in charge.",
              },
              {
                id: "small",
                act: "raise",
                size: 0.46,
                verdict: "fine",
                why: "Right idea. At this price the fives and T-9s come along, and those are what you wanted gone.",
              },
              {
                id: "big",
                act: "raise",
                size: 1.49,
                verdict: "best",
                why: "Weak hands leave. Strong ones call, and you're still about 60% against them.",
              },
            ],
            explain:
              "About half the time they fold and you win $37 with queen-high. The rest of the time they call, and you have the better of it anyway. There aren't many bets in poker you'd be glad to make either way.",
          },
        },
      ],
    },
    {
      id: "undoes-the-seat",
      title: "What the raise does to the seat",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "text",
          text: "Think about what the button's chair was worth a minute ago. They got to see you check, and then choose. So they chose: a loose little bet, with whatever they had, because you looked done.\n\nThen you make it $80. Now **they're** the one facing a number, with $10 already in and a pair of nines in their hand. For once they're the ones guessing, and they paid $10 to get there.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "$10 from this one: draws, little pairs, ace-high, a few jacks. Hardly any two pair or sets.",
            },
            {
              think: "goal",
              text: "I have queen-high. I'd love it to end here, and I don't mind if it doesn't.",
            },
            {
              think: "predict",
              text: "If I call, they get a free river when they want one and a bet in when they don't. If I make it $80, about half of it goes away, and draws, nines and jacks call. I'm fine against those.",
            },
            { think: "choose", text: "So, $80." },
          ],
        },
        {
          kind: "text",
          text: "It doesn't move the button. If they call, you're first on the turn with a big pot, and the next lesson is about exactly that. But the pot's $187 now with $208 behind: one more bet. Remember what a short stack did to the price of the seat? You've just made one.",
        },
      ],
    },
    {
      id: "which-hands",
      title: "Two kinds of hand get to do this",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "text",
          text: "A good raising hand answers one of two questions with a yes. **Do I want a huge pot?** Or: **if they call, am I still all right?**",
        },
        {
          kind: "question",
          question: {
            id: "who-raises",
            think: "goal",
            concepts: ["check-raise", "semi-bluff", "showdown-value"],
            kind: "sort",
            prompt: "Facing the $10. Which yes does each hand have, if either?",
            buckets: [
              { id: "big-pot", label: "Wants a huge pot" },
              { id: "all-right", label: "All right if called" },
              { id: "neither", label: "Neither: just call" },
            ],
            items: [
              {
                id: "set",
                label: "[9c 9d]",
                in: "big-pot",
                why: "Way ahead, and hidden.",
              },
              {
                id: "two-pair",
                label: "[Jd 9d]",
                in: "big-pot",
                why: "Ahead of every pair, and jacks will pay it.",
              },
              {
                id: "aces",
                label: "[Ad Ac]",
                in: "big-pot",
                why: "Against a small bet, yes. Worse jacks and draws call.",
              },
              {
                id: "ks-qs",
                label: "[Ks Qs]",
                in: "all-right",
                why: "Flush draw, {gutshot}, two big cards. Not a hand yet. Hardly an underdog.",
              },
              {
                id: "nut-draw",
                label: "[As 7s]",
                in: "all-right",
                why: "About even against what calls, even though it's ace-high.",
              },
              {
                id: "nine-eight",
                label: "[9h 8h]",
                in: "neither",
                why: "A pair that beats what folds and loses to most of what calls.",
              },
              {
                id: "sevens",
                label: "[7h 7c]",
                in: "neither",
                why: "Same story, smaller pair.",
              },
            ],
            explain:
              "The middle is the trap. A pair of nines feels strong enough to raise, but look at who answers: worse hands fold and better ones don't. It was making money as a call. Big hands and big draws raise. Medium hands call and keep the price down.",
          },
        },
      ],
    },
    {
      id: "how-much",
      title: "Why $80 and not $30",
      table: { spot: queenTen },
      blocks: [
        {
          kind: "text",
          text: "Three times the bet is what most people were taught. $30, please. So go through the button's hands and ask each one about both numbers.",
        },
        {
          kind: "compare",
          head: ["They have", "You make it $30", "You make it $80"],
          rows: [
            ["[Kh Jd]", "Calls", "Calls, with a sigh"],
            ["[As 5s]", "Calls", "Calls"],
            ["[Td 9d]", "Calls", "Could go either way"],
            ["[5c 5d]", "Often calls", "Folds"],
            ["[Ac 8d]", "Folds", "Folds"],
          ],
          note: "A guess about this kind of player, and our bots agree: after a $10 bet the rec calls a raise to $40 a little over half the time, and a raise to $80 a little under.",
        },
        {
          kind: "math",
          title: "What the button pays for the next card",
          lines: [
            { say: "At $30, they call $20 to play for", sum: "37 + 30 + 20", is: 87, unit: "$" },
            { say: "So they need", sum: "20 / 87", is: 23, unit: "%" },
            {
              say: "At $80, they call $70 to play for",
              sum: "37 + 80 + 70",
              is: 187,
              unit: "$",
            },
            { say: "So they need", sum: "70 / 187", is: 37, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "K-J calls both, so the small raise is a $50 gift. The fives call one and fold the other, and folding is what you wanted from them when you've got queen-high. With a set you'd have liked the fives to stay, but they had $20 to give you and that's all they had.\n\nA balanced player raises about three or four times the bet and expects a lot of folds, some of them top pair. People here don't fold top pair to one raise. So charge them for it. Eight times the bet looks odd the first time you do it, and then K-J calls.",
        },
        {
          kind: "question",
          question: {
            id: "set-the-size",
            think: "choose",
            concepts: ["check-raise", "inelastic"],
            kind: "size",
            prompt:
              "Set the raise. The slider is the share of the pot you add on top of their $10.",
            from: 0.4,
            to: 3,
            bands: [
              {
                upTo: 0.9,
                verdict: "fine",
                why: "It's a raise. It lets the weak pairs hang on, and it undercharges the jacks.",
              },
              {
                upTo: 2.1,
                verdict: "best",
                why: "Weak hands go, jacks and draws stay, and there's about one good bet left for the turn.",
              },
              {
                upTo: 3,
                verdict: "wrong",
                why: "Somewhere past $110 the jacks start doing arithmetic. You've left yourself nothing useful to bet on the turn, either.",
              },
            ],
            explain:
              "Anywhere from about $50 to $110 does the job. Go to the top of that when the board's wet and the stacks are deep, and nearer the bottom when it's dry or you're short.",
          },
        },
      ],
    },
    {
      id: "middling-raise",
      title: "The raise that does nothing",
      table: { spot: ninesBig },
      blocks: [
        {
          kind: "text",
          text: "Now the button bets $20, the size they use when they like it. You have [9c 9d] and you're raising. The comfortable number, the one your hand wants to reach for, is about $45.",
        },
        {
          kind: "question",
          question: {
            id: "ninety",
            think: "predict",
            concepts: ["check-raise", "bet-sizing-tell"],
            kind: "choice",
            prompt: "What does $45 do that $100 doesn't?",
            options: [
              {
                id: "discount",
                label: "It lets a jack and a flush draw see the turn at a discount",
                verdict: "best",
                why: "This person calls $100 with both of those. At $45 the draw gets in cheaply, and the rest of your money has to wait for cards that may stop them paying.",
              },
              {
                id: "folds",
                label: "It gets more folds from the weak part of their hands",
                verdict: "wrong",
                why: "Smaller raises get fewer folds. And the weak part mostly bet $10.",
              },
              {
                id: "keeps",
                label: "It keeps in hands that would fold to $100",
                verdict: "wrong",
                why: "A few nines, perhaps. The money's with the jacks and draws, and those are staying for either.",
              },
            ],
            explain:
              "Against somebody who bets $20 with a jack and calls a raise with it, a middling raise is a discount you didn't need to give. It isn't a disaster: there's still room for two good bets. But if your hand's good enough to raise here, it's usually good enough for $100, and if $100 frightens you, call. The time to go smaller is when you've seen this person fold a jack to a big number.",
          },
        },
      ],
    },
    {
      id: "needs-a-bettor",
      title: "Somebody has to bet",
      table: { spot: ninesStation },
      blocks: [
        {
          kind: "text",
          text: "Here's how this goes wrong. You flop the set, you check with a small smile, and the button checks too. The turn's a spade. Nobody's laughing.\n\nYou can only {check-raise} a bet. Check first when there's somebody who'll make one. That's a fact about the person and the board. How pretty your set is doesn't come into it.",
        },
        {
          kind: "question",
          question: {
            id: "nines-station",
            think: "choose",
            concepts: ["check-raise", "station"],
            kind: "act",
            prompt:
              "Still [9c 9d] on this flop. The button's a {station} who hasn't bet in an hour. You're first.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They'll take the {free-card} and thank you for it.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "You get called. You'd have been called for three times that.",
              },
              {
                id: "big",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "Jacks, nines, tens, spades, ace-high with a dream. They all call.",
              },
            ],
            explain:
              "The seat has two tools: the check-raise and the plain old bet. The first one is for people who bet. This person calls, so start building the pot yourself and do it on every street.",
          },
        },
      ],
    },
    {
      id: "bet-and-a-call",
      title: "A bet and a call in front of you",
      table: { spot: ninesThreeWayWet },
      blocks: [
        {
          kind: "text",
          text: "Three-way now. You checked the set, the cutoff bet $20, the button called, and it's back on you with $79 out there.\n\nThis is where checking first to two people pays best. Two of them have put money in, and they did it without knowing you were interested.",
        },
        {
          kind: "question",
          question: {
            id: "nines-crowd",
            think: "choose",
            concepts: ["multiway", "check-raise"],
            kind: "act",
            prompt: "$20 to call. Everybody has about $268 to $288 behind.",
            options: [
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Two people looking at a turn card you don't get to choose, and nobody's paid for it.",
              },
              {
                id: "small",
                act: "raise",
                size: 0.35,
                verdict: "wrong",
                why: "About $55 in a $79 pot. Both of them were staying for that. It's a bill with the total left off.",
              },
              {
                id: "big",
                act: "raise",
                size: 1.15,
                verdict: "best",
                why: "A jack calls, a draw calls, and sometimes both do. This is the good kind of three-way pot.",
              },
            ],
            explain:
              "Big hands like the crowd: more customers, and $40 of theirs already in the middle. The bluffs are what change. Now a raise has to get past two people who've both shown interest, so save it for the monsters and the very best draws. [Kd Qd], which could raise the lone $10, just calls here.",
          },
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
            id: "raise",
            title: "Nines, to start with",
            start: {
              table: { spot: nines },
              question: {
                id: "start",
                think: "choose",
                concepts: ["check-raise", "set"],
                kind: "act",
                prompt: "Middle set. The {rec} stabs $10.",
                options: [
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "They might bet again. This one often doesn't, and the spades come either way.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 1.49,
                    verdict: "best",
                    why: "Jacks and draws pay now. After a spade or a ten they'll pay less, or beat you.",
                  },
                ],
                explain:
                  "A hand that wants a big pot, on a board that won't sit still, against someone who calls.",
              },
            },
            twists: [
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Now the button's a {maniac}: three streets with anything, and the one time they were raised, they folded.",
                table: { spot: ninesManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "giving-rope"],
                  kind: "act",
                  prompt: "Same set, same $10.",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "They have two more bets in them and hardly any hand. Don't interrupt.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 1.49,
                      verdict: "fine",
                      why: "You'll still get paid when they have something. You end the bluffs, and the bluffs are most of it.",
                    },
                  ],
                  explain:
                    "A raise makes money from hands that call. This person's hands mostly don't call, they bet. The board is dangerous and you'll lose a few to it. It's worth it for two more bets out of nothing.",
                },
                shift:
                  "The set still wants a huge pot. What moved is who builds it: against the rec you have to, against this one they will.",
              },
              {
                id: "ace-jack",
                changes: "cards",
                from: "start",
                say: "Back to the rec. You have [Ah Jh].",
                table: { spot: aceJackSmall },
                question: {
                  id: "ace-jack",
                  think: "choose",
                  concepts: ["check-raise", "value-target"],
                  kind: "act",
                  prompt: "Top pair, top kicker, facing $10.",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Safe and sensible. You miss a big payment from K-J and Q-J on the best card they'll see.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 1.49,
                      verdict: "best",
                      why: "The hands that call are worse jacks and draws. That's a value raise.",
                    },
                  ],
                  explain:
                    "Against a small bet there's hardly any two pair over there, so A-J is near the top of everything. Worse jacks call one raise.",
                },
                shift:
                  "One pair now, not a set, and it's still a raise. The reason is them: a small bet leaves so few hands that beat you.",
              },
              {
                id: "ace-jack-big",
                changes: "size",
                from: "last",
                say: "Still A-J. They make it $20.",
                table: { spot: aceJackBig },
                question: {
                  id: "ace-jack-big",
                  think: "choose",
                  concepts: ["bet-sizing-tell", "check-raise"],
                  kind: "act",
                  prompt: "$20 to call, $47 in the middle.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You beat every worse kicker, and that's most of their jacks.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Worse jacks keep betting, two pair doesn't get your stack, and you see the turn for $20.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 1.19,
                      verdict: "best",
                      why: "If they pay it with K-J, and most recs do, this wins more than calling. If they only call $100 with two pair, you've sorted them the wrong way.",
                    },
                  ],
                  explain:
                    "Good players split on this one, and we've marked both right. The usual advice is to slow down, because the big bet has the hands that beat you in it. It does: about one in twelve. It also has three times as many worse jacks. So the thing to know is whether K-J calls a raise. Our bot rec does and the raise comes out well ahead. Against somebody you've seen fold a jack, just call.",
                },
                shift:
                  "Against $10 almost nothing over there beat you, so raising was easy. Against $20 a few things do, and you need a reason: a worse hand, by name, that pays.",
              },
              {
                id: "deep",
                changes: "depth",
                from: "start",
                say: "Nines again, facing $10 again. You each started with $600.",
                table: { spot: ninesDeep },
                question: {
                  id: "deep",
                  think: "choose",
                  concepts: ["spr", "check-raise"],
                  kind: "choice",
                  prompt: "What happens to the raise?",
                  options: [
                    {
                      id: "call",
                      label: "It turns into a call, to hide the hand",
                      verdict: "wrong",
                      why: "You're already hidden. Nobody puts you on nines. What you're short of is money in the pot.",
                    },
                    {
                      id: "smaller",
                      label: "Smaller. There's more to lose now",
                      verdict: "wrong",
                      why: "Also more to win, with a set, from someone who won't fold a jack.",
                    },
                    {
                      id: "bigger",
                      label: "A bit bigger: $100 or so instead of $80",
                      verdict: "best",
                      why: "There's $588 to get in over three streets. It needs a head start.",
                    },
                  ],
                  explain:
                    "At $100 and a call the turn pot is $227 with $488 behind. That's two bets of a size people recognise. Start at $30 and it's an $87 pot with $558 behind, and nobody's paying that off.",
                },
                shift:
                  "The reason to raise is the same. The number goes up, since this bet decides how big the next two can be.",
              },
            ],
            lesson:
              "You kept raising with a different hand and with more behind. You stopped for someone who'll do the betting for you, and you thought twice when their bet got serious.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Raise what wants a huge pot, and draws that don't mind a call. Medium pairs just call.",
    "Go big. The hands you want paid by don't look hard at the number.",
    "No bettor, no check-raise. Against a caller, bet it yourself.",
    "With a crowd in, keep the big hands and drop the thin bluffs.",
  ],
  drills: [
    {
      id: "ak-clubs",
      table: { spot: aceKingClubs },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["check-raise", "semi-bluff"],
          kind: "act",
          prompt: "Nut flush draw and two overcards. They bet $10 into $27.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're ahead, with the best draw in the deck.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Never bad. They've folded to you before, though, and you still have no pair.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.5,
              verdict: "best",
              why: "Sevens and little pairs fold. A queen calls, and you're close to even with it.",
            },
          ],
          explain:
            "Fifteen cards make you a flush or top pair or better. That's a hand that's all right if it's called, against a person who doesn't mind folding.",
        },
      ],
    },
    {
      id: "second-pair",
      table: { spot: secondPair },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["showdown-value", "check-raise"],
          kind: "act",
          prompt: "[7h 6h] on ten-seven-three, two spades. They bet $10 into $27.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Second pair beats most small bets.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Ahead of a lot, and still ahead of it on the turn if you let it stay.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.4,
              verdict: "wrong",
              why: "Tens and spades call. Everything you were beating thanks you and leaves.",
            },
          ],
          explain:
            "The urge is to “protect” the seven. Raise and the hands you're protecting it from (spades) call, while the ones it beats fold.",
        },
      ],
    },
    {
      id: "who-bets",
      tags: { level: 1 },
      questions: [
        {
          id: "who",
          think: "predict",
          concepts: ["check-raise", "giving-rope"],
          kind: "sort",
          prompt:
            "You've flopped a set on a wet board, first to act, one person behind. Check it to them, or bet it yourself?",
          buckets: [
            { id: "check", label: "Check: they'll bet" },
            { id: "bet", label: "Bet it yourself" },
          ],
          items: [
            {
              id: "maniac",
              label: "The maniac",
              in: "check",
              why: "It's their turn, so they'll bet.",
            },
            {
              id: "reg",
              label: "A reg who bets most flops when you check",
              in: "check",
              why: "Half the time they've got nothing, too.",
            },
            {
              id: "nervous",
              label: "A rec who hates giving free cards",
              in: "check",
              why: "Any jack is an emergency on a board like this.",
            },
            { id: "station", label: "The station", in: "bet", why: "Calls. Doesn't bet." },
            {
              id: "nit",
              label: "A nit who has checked behind with top pair twice",
              in: "bet",
              why: "If they won't bet top pair, who's going to put the money in?",
            },
            {
              id: "phone",
              label: "Someone short-stacked and ordering dinner",
              in: "bet",
              why: "Not looking for trouble. Give them something simple to call.",
            },
          ],
          explain: "It's the first question of the whole module: will this person bet if I don't?",
        },
      ],
    },
    {
      id: "wet-and-deep",
      table: { spot: sixesWet },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["check-raise", "inelastic"],
          kind: "size",
          prompt:
            "Middle set on [9h 6h 5c]. $400 stacks at $1/$2, and they bet $10 into $27. How big?",
          from: 0.4,
          to: 3,
          bands: [
            {
              upTo: 1.1,
              verdict: "fine",
              why: "Everyone's delighted to call. You've priced in the hearts and $330 is still sitting behind.",
            },
            {
              upTo: 2.4,
              verdict: "best",
              why: "Hearts, eights and nines pay it, and a pot this size lets you finish the job by the river.",
            },
            {
              upTo: 3,
              verdict: "fine",
              why: "The hearts still call. A few nines begin to have second thoughts.",
            },
          ],
          explain:
            "Wet and deep is where the raise should be at its biggest. The hearts have told you what they do, so pick the most expensive way of letting them.",
        },
      ],
    },
    {
      id: "dry-and-short",
      table: { spot: acesDry },
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "short",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["spr", "check-raise"],
          kind: "act",
          prompt: "Aces on king-seven-deuce, no draws, $108 behind. They bet $10 into $27.",
          options: [
            { id: "fold", act: "fold", verdict: "wrong", why: "Aces. $10." },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Nothing on this board is catching you, and sevens might bet again. You'll get less in, though, and there's only $108.",
            },
            {
              id: "small",
              act: "raise",
              size: 0.53,
              verdict: "best",
              why: "Kings call and a fair few sevens do, and the rest goes in on the turn.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Kings mostly call and everything else mostly leaves. It works. $35 gets the same kings and keeps some of the others.",
            },
          ],
          explain:
            "The reasons for a giant raise were draws to charge and a deep stack to move. Neither is here. So the raise can be three or four times their bet instead of eight, and the whole stack still goes in by the turn.",
        },
      ],
    },
    {
      id: "two-hundred",
      table: { spot: aceJackTwoHundred },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["check-raise", "spr"],
          kind: "size",
          prompt:
            "Friday money: $200 each. You checked ace-jack, they bet $10, and you're raising. Pick the size with the turn in mind.",
          hint: "What's in the middle and what's behind, if they call?",
          from: 0.3,
          to: 3,
          bands: [
            {
              upTo: 0.7,
              verdict: "fine",
              why: "To $40 or less. They call, and there's more than a pot-sized bet to find on the turn.",
            },
            {
              upTo: 1.5,
              verdict: "best",
              why: "$50 to $80. Call it $60: that's $147 in the middle and $128 behind. One bet, and it's a normal one.",
            },
            {
              upTo: 3,
              verdict: "wrong",
              why: "At this depth that's most of your stack. The nines and thin draws go, and they were paying you.",
            },
          ],
          explain:
            "With $300 you made it $80. With $200, $60 does the same thing: it leaves one bet of about the pot. Count what's left behind before you count what's in front.",
        },
      ],
    },
    {
      id: "nit-bets",
      table: { spot: aceQueenNit },
      tags: {
        level: 2,
        players: ["nit"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "why-bet",
          think: "read",
          concepts: ["nit"],
          kind: "choice",
          prompt: "A {nit} called your raise, and now they bet $30 into $47. What's in it?",
          options: [
            {
              id: "stab",
              label: "The usual stab: small pairs and hope",
              verdict: "wrong",
              why: "That's somebody else's habit. This seat has been folding since noon.",
            },
            {
              id: "hands",
              label: "Good queens, jacks and tens feeling brave, a set now and then",
              verdict: "best",
              why: "They bet when they have it, and this is them betting.",
            },
            {
              id: "draws",
              label: "Mostly spade draws",
              verdict: "wrong",
              why: "A few. They'd more often check one and see if it's free.",
            },
          ],
          explain: "Nobody told the nit that people stab too much.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["check-raise", "nit"],
          kind: "act",
          prompt: "You have [As Qc]: top pair, top kicker.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Too soon. K-Q and Q-J are in there too.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You're ahead of their other queens. See if they'll bet it again before you do anything grand.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.4,
              verdict: "wrong",
              why: "K-Q folds and sets don't. Name the worse hand that calls $180 from this chair.",
            },
          ],
          explain:
            "Against the rec's small bet this hand raises. It needs worse hands that call, and a nit runs out of those quickly.",
        },
      ],
    },
    {
      id: "two-in",
      table: { spot: kingQueenTwoIn },
      tags: {
        level: 3,
        players: ["rec", "station"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "folds",
          think: "predict",
          concepts: ["fold-equity", "multiway"],
          kind: "number",
          prompt:
            "Say the cutoff would fold to a big raise half the time and the station one time in five. How often do they **both** fold?",
          hint: "Multiply them.",
          answer: 10,
          within: 2,
          unit: "%",
          explain:
            "0.5 × 0.2 is 0.1. One in ten. So a raise here can't be for the folds. And both calling is 0.5 × 0.8, or 40%. That leaves half the time when you get exactly one of them.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["check-raise", "multiway"],
          kind: "act",
          prompt: "[Ks Qs] on [Ts 6s 3d]. $40 to call, $147 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Second-best flush draw, two overcards, nearly four to one.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You need 21%, nobody can raise behind you, and two people will be there to pay when the spade comes.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.1,
              verdict: "fine",
              why: "It works if both of them come along with any ten and any draw. If only the good ones do, you've built a big pot with king-high.",
            },
          ],
          explain:
            "Against everything these two bet and call with, you win about 45%, and it's tempting to raise for that alone. But that's before they've heard the raise. Make it $245 and half the time you get one caller, with the better end of their hands, and you win about 40% of a pot you've paid half of. There's also $535 behind for one of them to shove at you.\n\nFor $40 you keep both of them in, worse draws included. The raise needs two people you've seen call a big one with almost anything, and a plan for the turn if a blank comes.",
        },
      ],
    },
    {
      id: "it-checked-through",
      table: { spot: foursMissed },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-left",
          think: "read",
          concepts: ["capped"],
          kind: "choice",
          prompt:
            "You checked a set and they checked behind. What does that check mostly rule out?",
          options: [
            {
              id: "big",
              label: "Kings with a good kicker, two pair, the other sets",
              verdict: "best",
              why: "On king-jack with cards coming, people bet those.",
            },
            {
              id: "small",
              label: "Small pairs and ace-high",
              verdict: "wrong",
              why: "Those are the hands that love a free card.",
            },
            {
              id: "nothing",
              label: "Nothing. They could be trapping too",
              verdict: "wrong",
              why: "Could be. Most people don't trap on a board with this much going on.",
            },
          ],
          explain:
            "They're {capped} at about a jack. That's worth knowing, and it isn't very good news for a set.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["check-raise", "value-bet"],
          kind: "act",
          prompt: "The [7h] on the turn. $27 in the middle, and you're first again.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They've shown you they won't always bet it for you, and there are two streets left.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "They call. With hearts and straight draws all over this board, they'd have called twice that.",
            },
            {
              id: "bet",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "A jack, a weak king and every draw pays $25, and it starts to make up for the flop.",
            },
          ],
          explain:
            "The trap didn't work, which happens. Put the money in yourself now, and don't be small about it: the board is full of cards they want to see.",
        },
      ],
    },
    {
      id: "too-thin",
      table: { spot: queenTen },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "not-these",
          think: "goal",
          concepts: ["check-raise", "showdown-value"],
          kind: "pick",
          prompt: "Facing this $10, which of these hands should **not** be making it $80?",
          options: [
            {
              id: "eights",
              label: "[8h 8c]",
              right: true,
              why: "Beats what folds, loses to what calls.",
            },
            {
              id: "k9",
              label: "[Kh 9h]",
              right: true,
              why: "A good call. As a raise it's called by jacks and draws and doesn't enjoy either.",
            },
            {
              id: "deuces",
              label: "[2h 2d]",
              right: false,
              why: "It's a set. A small one with a big appetite.",
            },
            {
              id: "eight-seven",
              label: "[8s 7s]",
              right: false,
              why: "Flush draw and a gutshot. Close to even when called.",
            },
            {
              id: "six-five",
              label: "[6d 5d]",
              right: true,
              why: "No pair, no draw, no point.",
            },
            {
              id: "queens",
              label: "[Qd Qh]",
              right: false,
              why: "An overpair against a small bet. Jacks and draws pay.",
            },
          ],
          explain:
            "Middling pairs want to stay cheap, and nothing-hands need far too many folds. The raise belongs to the two ends that can stand a call.",
        },
      ],
    },
    {
      id: "queens-whole-hand",
      table: { spot: queensWhole },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["bet-sizing-tell"],
          kind: "choice",
          prompt:
            "You checked queens and the cutoff bet $8 into $23. What are you up against, mostly?",
          options: [
            {
              id: "aces",
              label: "Aces or kings",
              verdict: "wrong",
              why: "They'd have told you before the flop.",
            },
            {
              id: "two-pair",
              label: "T-8 or a set, going slowly",
              verdict: "wrong",
              why: "Not at $8, and not on a board this wet.",
            },
            {
              id: "small",
              label: "Eights, small pairs, hearts, straight draws",
              verdict: "best",
              why: "Small bet, small hand. You've seen the pattern.",
            },
          ],
          explain: "Hardly anything that beats queens bets $8 here.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["check-raise", "overpair"],
          kind: "act",
          prompt: "$8 to call, $31 in the middle, $290 behind.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You'll win a small one. Any heart, jack, nine, king or ace makes the next street harder.",
            },
            {
              id: "small",
              act: "raise",
              size: 0.4,
              verdict: "fine",
              why: "Everybody calls, which is friendly, for half of what they'd have paid.",
            },
            {
              id: "big",
              act: "raise",
              size: 1.4,
              verdict: "best",
              why: "Eights call one raise, draws call one raise. This is the one.",
            },
          ],
          explain:
            "You know they don't fold a pair to one raise. You only get to use that once, so use it at $60 or so while queens still look good.",
        },
        {
          id: "after",
          think: "predict",
          concepts: ["scare-card"],
          kind: "pick",
          prompt: "They call. You're first on the turn. Which cards should slow you down?",
          options: [
            {
              id: "nine-h",
              label: "[9h]",
              right: true,
              why: "Hearts and Q-J both arrive on one card.",
            },
            { id: "two-s", label: "[2s]", right: false, why: "Nobody was waiting for that." },
            {
              id: "jack-d",
              label: "[Jd]",
              right: true,
              why: "Q-9 and 9-7 make straights, J-T is two pair.",
            },
            {
              id: "ace-h",
              label: "[Ah]",
              right: true,
              why: "The flush, and an ace for good measure.",
            },
            {
              id: "three-d",
              label: "[3d]",
              right: false,
              why: "Pairs the bottom card. Very few threes called a raise.",
            },
          ],
          explain:
            "Name them now. When the deuce comes you'll bet without thinking about it, and when the nine of hearts does you won't have to pretend you're not upset.",
        },
      ],
    },
  ],
};
