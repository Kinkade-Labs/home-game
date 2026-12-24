import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * A call that's genuinely close: a rec's $35 into $45 here leaves ace-ten with about 33%, and the
 * price is 30%. Timing and talk live in `notes`, since the table can't act them out.
 */
export const closeCall: Spot = {
  id: "players.close-call",
  stack: 300,
  hero: "BTN",
  cards: "Ac Tc",
  villains: { BB: { type: "rec", notes: "Two hours together. Nothing unusual about this one." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Td 8h 5h", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2c", acts: "BB check, BTN check" },
    river: { card: "Kd", acts: "BB bet 35" },
  },
};
const closeShaking = vary(closeCall, {
  id: "players.close-shaking",
  villains: { BB: { notes: "Their hand shakes as they push the chips in. You met them tonight." } },
});
const closeChatty = vary(closeCall, {
  id: "players.close-chatty",
  villains: {
    BB: {
      notes:
        "Twice tonight they've bluffed a river and chatted all the way through it. With three good hands they went silent. Right now they're telling you about their boiler.",
    },
  },
});
const clearNervous = vary(closeCall, {
  id: "players.nit-looks-nervous",
  villains: {
    BB: {
      type: "nit",
      notes:
        "Won't look at you. Swallows. In three hours they haven't bet a river without two pair or better.",
    },
  },
});

/** Two calls, and the second one came before your chips had landed. */
export const quickCall: Spot = {
  id: "players.quick-call",
  stack: 300,
  hero: "BTN",
  cards: "Ad Jc",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Usually takes three or four seconds. Took ten before raising two pair earlier. Called this turn before you'd let go of your chips.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 8s 3d", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "6s", acts: "BB check, BTN bet 20, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};

const dontBet: Spot = {
  id: "players.if-you-bet",
  stack: 300,
  hero: "CO",
  cards: "Kh Qh",
  villains: {
    BB: {
      type: "rec",
      notes: "As you reach for chips: “If you bet, I'm calling.” They aren't smiling.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ks 9d 4c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "6h", acts: "BB check, CO bet 35, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};

const instantFlush: Spot = {
  id: "players.instant-flush-bet",
  stack: 300,
  hero: "BTN",
  cards: "Qd Qc",
  villains: {
    BB: {
      type: "rec",
      notes: "Thinks before most bets. The heart hit the table and their chips were in.",
    },
  },
  line: {
    pre: "BTN raise 12, BB call",
    flop: { cards: "Jh 7h 3c", acts: "BB check, BTN bet 18, BB call" },
    turn: { card: "4h", acts: "BB bet 45" },
  },
};

const stationTank: Spot = {
  id: "players.station-tanks-and-raises",
  hero: "CO",
  cards: "As Kd",
  villains: {
    BB: {
      type: "station",
      notes:
        "First raise of the night. They sighed, said “I guess”, and looked miserable about it.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ad 9c 5h", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "7s", acts: "BB check, CO bet 38, BB raise 110" },
  },
};

export const TELLS: Lesson = {
  id: "players.tells",
  title: "Reading people, honestly",
  asks: "They looked nervous. Does that mean anything?",
  summary: "Something, and less than you'd like. Know their normal, and use it for close ones.",
  teaches: ["read", "bet-sizing-tell"],
  steps: [
    {
      id: "shaking",
      title: "Shaking hands",
      table: { spot: closeShaking },
      blocks: [
        {
          kind: "text",
          text: "You bet the flop with top pair, checked the turn, and now a king's landed and they bet $35. As the chips go in, their hand is shaking.\n\nYou met this person tonight. What does it mean?",
        },
        {
          kind: "question",
          question: {
            id: "shaking",
            think: "read",
            concepts: ["read"],
            kind: "choice",
            prompt: "Their hand shakes.",
            options: [
              {
                id: "bluff",
                label: "They're bluffing and they're scared",
                verdict: "wrong",
                why: "That's the film version. Plenty of people shake because they've just made the best hand they'll have all week.",
              },
              {
                id: "strong",
                label: "They've got it: that's excitement",
                verdict: "fine",
                why: "More often than the other way round, if you had to bet. You don't know if it's this person's way, though.",
              },
              {
                id: "nothing",
                label: "Can't say: you don't know what their hands usually do",
                verdict: "best",
                why: "They might shake pouring coffee.",
              },
            ],
            explain:
              "A tell is a **difference from how that person normally is**. No normal, no tell. You've got a shaking hand and nothing to hold it up against.",
          },
        },
      ],
    },
    {
      id: "honest",
      title: "How much this is worth",
      blocks: [
        {
          kind: "text",
          text: "Most of what you've learned so far can be counted: combos, prices, how often a bet needs to work. This can't. It's what a lot of careful people think they've noticed, and people are very good at noticing the times they were right.\n\nSo it's the last thing you add, in small amounts. It can tip a close decision. It shouldn't overturn a clear one.",
        },
        {
          kind: "text",
          text: "And you want both sides before you trust one. How are they when they've **got it**? How are they when they **haven't**? If you've only seen them talk with bluffs, you've still got to find out what they do with aces. They may never shut up.",
        },
        {
          kind: "question",
          question: {
            id: "which-baseline",
            think: "read",
            concepts: ["read", "showdown"],
            kind: "choice",
            prompt: "Which of these would you actually use?",
            options: [
              {
                id: "stare",
                label: "A stranger stares you down after betting",
                verdict: "wrong",
                why: "Strength for some people, theatre for others. You haven't met this one.",
              },
              {
                id: "both",
                label:
                  "Someone who was silent with three big hands and chatty in two bluffs starts chatting",
                verdict: "best",
                why: "Both sides, seen, with the cards turned over. It's still only five hands. It counts.",
              },
              {
                id: "once",
                label: "Someone who once sighed and then showed a flush sighs again",
                verdict: "fine",
                why: "It's a start. Now find out how they sigh with nothing.",
              },
              {
                id: "sun",
                label: "A man in sunglasses adjusts his sunglasses",
                verdict: "wrong",
                why: "They're sunglasses. They slip.",
              },
            ],
            explain:
              "Your own game has a huge advantage here. You've known these people for years. You know who goes quiet.",
          },
        },
      ],
    },
    {
      id: "timing",
      title: "The useful ones are dull",
      table: { spot: quickCall },
      blocks: [
        {
          kind: "text",
          text: "How long somebody takes is probably the best of the lot, because it's about a decision and you know what the decision was.\n\nYou bet $20 on the turn, right after the third spade. They normally take a few seconds, and the one time you saw them raise, with two pair, they took ten. This time they called before your chips had stopped moving. Think about what they *didn't* need to think about.",
        },
        {
          kind: "question",
          question: {
            id: "instant-call",
            think: "read",
            concepts: ["read", "range"],
            kind: "sort",
            prompt: "An instant call on [Js 8s 3d 6s]. What does it do to each of these?",
            buckets: [
              { id: "less", label: "Less likely" },
              { id: "same", label: "Still fits" },
            ],
            items: [
              {
                id: "flush",
                label: "A flush: [Ks 7s]",
                in: "less",
                why: "Last time they had something worth raising, it took them a while.",
              },
              {
                id: "set",
                label: "Three eights",
                in: "less",
                why: "Two things to think about: do I raise, and am I beaten?",
              },
              {
                id: "nothing",
                label: "Ace-queen, no spade",
                in: "less",
                why: "That's a fold, or a long look at the ceiling.",
              },
              { id: "jack", label: "A jack: K-J, Q-J", in: "same" },
              { id: "eight-spade", label: "An eight with a spade: [As 8d]", in: "same" },
            ],
            explain:
              "It looks as if raising never came up, so probably not the top. Folding didn't either, so probably not the bottom. What's left is something in the middle whose answer was always “call”.\n\nProbably, twice. Some people decide a street early to just call with a flush, and that call is quick too.",
          },
        },
        {
          kind: "compare",
          head: ["What you see", "What it leans towards"],
          rows: [
            ["Instant call", "The middle: a pair, a draw"],
            ["Long think, then a call", "Nearly folded. Weak-ish"],
            ["Long think, then a raise", "Usually strong. They were counting"],
            ["Instant bet when a draw arrives", "It, or nothing"],
          ],
          note: "Compared with *their* usual speed. Somebody who takes ages over everything is telling you about themselves.",
        },
      ],
    },
    {
      id: "talk",
      title: "What people say",
      table: { spot: dontBet },
      blocks: [
        {
          kind: "text",
          text: "You've bet twice with king-queen and been called twice. The river's a deuce. They check, you reach for your chips, and they say: “If you bet, I'm calling.”\n\nWork out what they want. Somebody who's hoping for a bet doesn't usually warn you off one.",
        },
        {
          kind: "question",
          question: {
            id: "im-calling",
            think: "read",
            concepts: ["read", "elastic"],
            kind: "choice",
            prompt: "What's the likeliest hand behind that sentence?",
            options: [
              {
                id: "monster",
                label: "A set: they want you to think they're weak",
                verdict: "wrong",
                why: "It'd be a clever trick. Most people with a set just check and try to breathe normally.",
              },
              {
                id: "medium",
                label: "A worse king or a nine that would like to get to the end for free",
                verdict: "best",
                why: "They've got something and they don't want to be asked about it.",
              },
              {
                id: "nothing",
                label: "Nothing at all",
                verdict: "wrong",
                why: "With nothing they don't have to be brave. They'll fold and be done.",
              },
            ],
            explain:
              "“Don't bet” in more words. So you bet, because your king-queen's ahead of that, and you make it a size they can live with. They may even keep their promise.",
          },
        },
        {
          kind: "question",
          question: {
            id: "bet-anyway",
            think: "choose",
            concepts: ["thin-value", "elastic"],
            kind: "act",
            prompt: "$121 in the middle. How much?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "They asked nicely and you gave it to them.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.45,
                verdict: "best",
                why: "You'd have bet this river anyway. All the talk did was bring the price down a step.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.2,
                verdict: "wrong",
                why: "A hand that's begging for a check folds to $145.",
              },
            ],
            explain:
              "That's about the right weight for a tell. The bet was already good. What they said moved the size from “most of the pot” to “half”.",
          },
        },
      ],
    },
    {
      id: "close-or-clear",
      title: "Lean or overturn",
      table: { spot: closeCall },
      blocks: [
        {
          kind: "text",
          text: "Here's where it earns its keep. Back to the [Kd] river and the $35 bet, with nothing odd about anybody.",
        },
        {
          kind: "math",
          title: "Ace-ten against $35",
          lines: [
            { say: "You pay $35 to play for", sum: "45 + 35 + 35", is: 115, unit: "$" },
            { say: "So you need", sum: "35 / 115", is: 30, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Against what a rec bets here (some kings, two pair, a slow set, hearts that missed, the odd worse ten) you win about a third of the time. You need 30%. Call or fold, there's almost nothing in it. A small true thing about this person is enough to settle it.\n\nNow suppose you needed 30% and had 5%. For a tell to fix that, it would have to be right nearly every time. None of them are.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "When they disagree",
          text: "If a feeling argues with what this kind of player usually does here, go with the usual. If something you've *watched this person do, on this street* argues with the usual, go with what you watched.",
        },
      ],
    },
    {
      id: "before-a-hand",
      title: "Before a card's been dealt",
      blocks: [
        {
          kind: "text",
          text: "You can learn a bit before the first hand. How do they buy in? For the maximum, topped up after every small loss: that's a reg's habit. A round number, in twenties: here for the evening. Posting straight away in a bad seat instead of waiting: they've come to play some cards.\n\nThey're guesses, and they're good for the first half hour. Then you'll have seen a hand, and one hand played in front of you beats all of it.",
        },
        {
          kind: "question",
          question: {
            id: "buy-in",
            think: "read",
            concepts: ["population-read", "reg"],
            kind: "choice",
            prompt:
              "Full buy-in, neat stacks, knows the dealer's name. Reg, you think. In the first orbit they limp king-four offsuit and call a raise. Now what do you think?",
            options: [
              {
                id: "reg",
                label: "Still a reg, mixing it up",
                verdict: "wrong",
                why: "You're arguing with cards you've seen, on behalf of a neat stack.",
              },
              {
                id: "rec",
                label: "Probably a rec who comes here a lot",
                verdict: "best",
                why: "Knows the dealer because they're here every week. Plays king-four because they like it.",
              },
              {
                id: "whale",
                label: "A whale",
                verdict: "wrong",
                why: "On one hand? Give it an hour.",
              },
            ],
            explain: "The guess did its job and then a fact came along. No shame in it.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "The same $35",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "close",
            title: "Top pair, a king, and a bet",
            start: {
              table: { spot: closeCall },
              question: {
                id: "start",
                think: "choose",
                concepts: ["bluff-catcher", "pot-odds"],
                kind: "act",
                prompt: "[Ac Tc] on [Td 8h 5h 2c Kd]. They bet $35. Nothing unusual about how.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "fine",
                    why: "Costs you almost nothing. It really is close.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "The hearts missed, and you need 30%.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.8,
                    verdict: "wrong",
                    why: "Kings call and missed hearts fold.",
                  },
                ],
                explain: "A shade over the price. If you folded, you'd sleep fine.",
              },
            },
            twists: [
              {
                id: "chatty",
                changes: "player",
                from: "start",
                say: "Now they won't stop talking. You've seen two river bluffs from them tonight, both with a running commentary. Three good hands: not a word.",
                table: { spot: closeChatty },
                question: {
                  id: "chatty",
                  think: "choose",
                  concepts: ["read", "bluff-catcher"],
                  kind: "act",
                  prompt: "You're hearing about a boiler.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "It was a coin flip and somebody's just leaned on the coin.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Their normal, from both sides, with the cards shown. In a close spot that's plenty.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "If you're right, they fold. You only win what a call wins, for more money.",
                    },
                  ],
                  explain:
                    "Same call as before, for a much better reason. If they show you kings, you learned something about boilers.",
                },
                shift:
                  "The play didn't change and the confidence did. Notice what made it usable: you'd seen them both ways.",
              },
              {
                id: "shaking",
                changes: "player",
                from: "start",
                say: "No talk. A shaking hand, from someone you met tonight.",
                table: { spot: closeShaking },
                question: {
                  id: "shaking-again",
                  think: "predict",
                  concepts: ["read"],
                  kind: "choice",
                  prompt: "How far does it move you?",
                  options: [
                    {
                      id: "call-more",
                      label: "Towards calling: they look scared",
                      verdict: "wrong",
                      why: "You've put a story on it. The other story's at least as good.",
                    },
                    {
                      id: "fold",
                      label: "A long way towards folding: that's a monster",
                      verdict: "wrong",
                      why: "It may be. You've got no idea what their hands do on an ordinary Friday.",
                    },
                    {
                      id: "nowhere",
                      label: "Hardly at all: play it as if you hadn't looked",
                      verdict: "best",
                      why: "Close call before, close call now. If anything, a hair towards folding.",
                    },
                  ],
                  explain:
                    "The strongest-looking tell of the three and it's worth the least, because it came without a normal.",
                },
                shift:
                  "Nothing moved. It just *felt* like something did, and that's what costs people money.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Someone else. A {nit} who can't meet your eye. They haven't bet a river tonight without two pair or better.",
                table: { spot: clearNervous },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit", "read"],
                  kind: "act",
                  prompt: "They swallow. $35 to you.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Three hours of river bets say one thing. A swallow says maybe.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "“But they looked so uncomfortable.” They're uncomfortable because it's a big moment for them. They've got two pair.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "On the strength of a swallow.",
                    },
                  ],
                  explain:
                    "The usual wins, easily. The feeling only looks strong because it's in front of you.",
                },
                shift:
                  "It was close against the rec and it isn't against the nit, so there's nothing for the tell to tip.",
              },
            ],
            lesson:
              "Three tells, and one of them was worth something: the one with a normal behind it, in a spot that was close already.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Remembering the hits",
          text: "Everybody has a story about the time they just *knew*. Nobody tells the one where they just knew and paid off a full house. If you want to find out how good you are, keep count for a month.",
        },
      ],
    },
  ],
  takeaways: [
    "No normal, no tell. Learn how they are with it and without it first.",
    "Timing's the best of them: from somebody who usually thinks, an instant call is most often the middle of their range.",
    "People who'd rather you didn't bet often say so.",
    "Tip a close one. Don't overturn a clear one.",
  ],
  drills: [
    {
      id: "signal-or-noise",
      tags: { level: 1 },
      questions: [
        {
          id: "signal-or-noise",
          think: "read",
          concepts: ["read"],
          kind: "sort",
          prompt: "Something to go on, or noise?",
          buckets: [
            { id: "signal", label: "Something to go on" },
            { id: "noise", label: "Noise" },
          ],
          items: [
            {
              id: "speed",
              label: "Always takes five seconds; called in half a second",
              in: "signal",
            },
            { id: "stranger", label: "A stranger scratches their nose", in: "noise" },
            {
              id: "sits-up",
              label:
                "Your friend of ten years sits up straight, and you've seen it before three big hands",
              in: "signal",
            },
            {
              id: "quiet",
              label: "Someone's quiet, and they've been quiet all night",
              in: "noise",
              why: "That's the normal.",
            },
            {
              id: "chips",
              label:
                "Reaches for calling chips before you've finished betting. They haven't done that all night",
              in: "signal",
              why: "It leans weak: they'd like you to think again. Lean, don't jump.",
            },
            { id: "luck", label: "Won the last three hands", in: "noise" },
          ],
          explain:
            "Each of the useful ones is a change, or a repeat of something you've seen end in a showdown.",
        },
      ],
    },
    {
      id: "instant-flush",
      table: { spot: instantFlush },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "what-is-gone",
          think: "read",
          concepts: ["polar", "read"],
          kind: "pick",
          prompt:
            "The third heart falls and they bet $45 instantly. They usually think first. Which hands just got less likely?",
          options: [
            {
              id: "aj",
              label: "Ace-jack, no heart",
              right: true,
              why: "It'd be busy worrying about the heart.",
            },
            {
              id: "set",
              label: "Three sevens",
              right: true,
              why: "Good, and suddenly nervous. That takes a moment.",
            },
            {
              id: "flush",
              label: "[Ah 9h]",
              right: false,
              why: "They'd been waiting for this card with their chips ready.",
            },
            {
              id: "air",
              label: "[Kh Ts], one heart and an idea",
              right: false,
              why: "Also ready to go. Bluffs on scary cards are often planned a street ahead.",
            },
          ],
          explain:
            "Hands with a problem take time. What's quick is what already knew: the flush, and the pretend flush.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["polar", "bluff-catcher"],
          kind: "act",
          prompt: "Black and red queens, no heart. $45 to call into $106.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "For a rec, “the flush or nothing” is a lot more flush than nothing. And your queens can't improve to beat one.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "If you've seen them bluff a scare card, take one more look. Then you'll be facing a river bet with the same hand.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "The flush calls and the pretend one folds. You beat the pretend one for less.",
            },
          ],
          explain:
            "The timing told you the *shape*: it, or nothing. How much of each still comes from who they are, and recs don't bet into a flush card with nothing very often.",
        },
      ],
    },
    {
      id: "station-tank",
      table: { spot: stationTank },
      tags: {
        level: 1,
        players: ["station"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "station-tank",
          think: "choose",
          concepts: ["station", "read"],
          kind: "act",
          prompt:
            "They sigh, say “I guess”, and make it $110. You've got ace-king on [Ad 9c 5h 7s].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "First raise of the night. The sigh's free; the $110 isn't.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Because they looked sad? They're about to be delighted.",
            },
            { id: "shove", act: "allin", verdict: "wrong", why: "You'd be raising a sigh." },
          ],
          explain:
            "What they *did* is the strongest thing they've done all evening. If the face and the chips disagree, listen to the chips.",
        },
      ],
    },
    {
      id: "quick-call-river",
      table: { spot: quickCall },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "quick-call-river",
          think: "choose",
          concepts: ["thin-value", "read"],
          kind: "act",
          prompt: "The instant caller checks the [2h]. You have [Ad Jc] on [Js 8s 3d 6s 2h]. $85.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "One fast call doesn't rule a flush out, and you don't block one. If you think the eights have had enough, this is right.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "Worse jacks, eights, tens. You liked this bet before, and the quick call makes the flush a bit less likely.",
            },
            { id: "shove", act: "allin", verdict: "wrong", why: "It leans. It doesn't promise." },
          ],
          explain:
            "The bet's a thin one without the tell. With it, you can worry a little less about the spades. If this person had ever called quickly with a flush, you'd check.",
        },
      ],
    },
    {
      id: "tell-or-usual",
      tags: { level: 2 },
      questions: [
        {
          id: "tell-or-usual",
          think: "predict",
          concepts: ["population-read", "read"],
          kind: "choice",
          prompt:
            "A rec you met an hour ago raises your river bet all in. In your gut, it's fake: they're breathing fast. In your head: recs hardly ever bluff-raise rivers. Which one do you go with?",
          options: [
            {
              id: "gut",
              label: "The gut: you're here and the averages aren't",
              verdict: "wrong",
              why: "You've been here an hour, and you haven't seen this person breathe with the nuts.",
            },
            {
              id: "head",
              label: "What recs usually do",
              verdict: "best",
              why: "It's built on hundreds of people. The breathing's built on tonight.",
            },
            {
              id: "split",
              label: "Call half the time",
              verdict: "wrong",
              why: "Averaging a good reason with a bad one gives you a worse one.",
            },
          ],
          explain:
            "It would be different if you'd *watched* this person raise a river with nothing. That's an action, with cards. Breathing's an impression.",
        },
      ],
    },
    {
      id: "advert-talk",
      tags: { level: 2 },
      questions: [
        {
          id: "advert-talk",
          think: "read",
          concepts: ["read"],
          kind: "sort",
          prompt: "Things people say. Which way do they usually lean?",
          buckets: [
            { id: "weak", label: "Doesn't want action" },
            { id: "strong", label: "Quite likes this hand" },
          ],
          items: [
            { id: "calling", label: "“If you bet I'm calling”", in: "weak" },
            { id: "careful", label: "“Careful now…” as you count out a bet", in: "weak" },
            {
              id: "home",
              label: "“Well, I suppose it's time I went home” and pushes it all in",
              in: "strong",
              why: "People saying goodbye to their chips usually expect to keep them.",
            },
            {
              id: "show",
              label: "“I'll show if you fold”",
              in: "weak",
              why: "They'd like the fold.",
            },
            {
              id: "how-much",
              label: "Asks how much you've got left, then raises",
              in: "strong",
              why: "They want to know what they're about to win.",
            },
          ],
          explain:
            "Same rule each time: what would they like you to do next? Then remember it's a lean, and that your friend Dave says all five of these every hand.",
        },
      ],
    },
    {
      id: "your-own",
      tags: { level: 1 },
      questions: [
        {
          id: "your-own",
          think: "read",
          concepts: ["table-image", "read"],
          kind: "say",
          prompt:
            "Your group's known you for years. What do *you* do differently with a monster, and with nothing? Say it, and say what you'll do about it.",
          model:
            "I look at my chips straight away when I hit something, and I get chatty when I'm bluffing. So: look at the board for two seconds every time, bet the same way every time, and say nothing until it's over.",
          points: [
            "One thing you do with a big hand",
            "One thing you do with nothing",
            "A habit that looks the same for both",
          ],
          explain:
            "The fix is boring on purpose. A fixed routine, same pause, same way of putting chips in. You don't need a poker face. You need a poker schedule.",
        },
      ],
    },
    {
      id: "looks-back",
      tags: { level: 3 },
      questions: [
        {
          id: "looks-back",
          think: "read",
          concepts: ["read", "flush-draw"],
          kind: "choice",
          prompt:
            "The third club hits the turn and they lift the corner of their cards for another look. What does that hint at?",
          options: [
            {
              id: "has-it",
              label: "A flush: they're checking it's real",
              verdict: "wrong",
              why: "People who have two clubs have been thinking about nothing else since the flop. They know.",
            },
            {
              id: "one",
              label: "Not a flush yet: maybe one club, and they're checking which",
              verdict: "best",
              why: "You remember “ace-ten”. You don't always remember which one's the club.",
            },
            {
              id: "none",
              label: "Nothing: it's a habit",
              verdict: "fine",
              why: "If they do it on every turn, exactly right. That's why you'd have wanted to look on the other turns.",
            },
          ],
          explain:
            "It leans that way for a sensible reason. A sensible reason's worth more than a list of body parts to memorise.",
        },
      ],
    },
  ],
};
