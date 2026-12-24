import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { IN_3BET, IN_100, kingTenDiamonds } from "./spots";

/** They call the re-raise with 22-QQ, A-T suited and up, A-J and up, K-Q, suited broadways. */
const raisedBack: Spot = vary(kingTenDiamonds, {
  id: "bet-or-check.kt-raised-back",
  line: { flop: { cards: "Qs 9s 3c", acts: "CO check, BTN bet 50, CO raise 170" } },
});
const lowFlop = vary(kingTenDiamonds, {
  id: "bet-or-check.kt-low-flop",
  line: { flop: { cards: "7h 6h 5c", acts: "CO check" } },
});
const hitsBack = vary(kingTenDiamonds, {
  id: "bet-or-check.kt-check-raiser",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Has check-raised three flops in the last hour. Showed a set once and a flush draw twice.",
    },
  },
});
const acesHere = vary(kingTenDiamonds, { id: "bet-or-check.aces-same-flop", cards: "Ad Ac" });

const kingHigh: Spot = {
  id: "bet-or-check.qj-king-high-raised",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Qd Jd",
  villains: {
    CO: { type: "rec", notes: "Quiet. This is the first time they've raised after a flop." },
  },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Kh 7c 2d", acts: "CO check, BTN bet 50, CO raise 160" },
  },
};
const kingHighAK = vary(kingHigh, { id: "bet-or-check.ak-king-high-raised", cards: "Ac Ks" });
const kingHighAces = vary(kingHigh, { id: "bet-or-check.aces-king-high-raised", cards: "Ad As" });

const stealNit: Spot = {
  id: "bet-or-check.jt-nit-blind",
  hero: "BTN",
  cards: "Jd Td",
  villains: { BB: { type: "nit", notes: "Folded to a flop bet the last three times." } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Kc 8h 3s", acts: "BB check" } },
};

const lowStation: Spot = {
  id: "bet-or-check.ak-low-station",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "As Kd",
  villains: { CO: { type: "station" } },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "6h 5h 4c", acts: "CO check" },
  },
};

const turnAfter: Spot = {
  id: "bet-or-check.a5-second-street",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "Ah 5h",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Kc Jd 4s", acts: "CO check, BTN bet 50, CO call" },
    turn: { card: "9c", acts: "CO check" },
  },
};

const sixesFlop: Spot = {
  id: "bet-or-check.sixes-jack-paired",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "6s 6c",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 20, BTN raise 70, CO call",
    flop: { cards: "Jd Jh 4c", acts: "CO check" },
  },
};
const sixesManiac = vary(sixesFlop, {
  id: "bet-or-check.sixes-jack-paired-maniac",
  villains: { CO: { type: "maniac", notes: "Raised the flop in five of the last eight hands." } },
});

export const BET_EVERYTHING: Lesson = {
  id: "bet-or-check.bet-everything",
  title: "Bet your whole range",
  asks: "When can I just bet and not think about my hand?",
  summary: "When one small bet makes money with nearly everything you could be holding.",
  teaches: ["range-bet", "c-bet"],
  steps: [
    {
      id: "king-ten",
      title: "King-high, and you bet it anyway",
      table: { spot: kingTenDiamonds },
      blocks: [
        {
          kind: "text",
          text: "You re-raised a {rec|rec's} open with [Kd Td] on the button and they called. The flop is [Qs 9s 3c]. You have king-high and four jacks to a straight. They check.",
        },
        {
          kind: "question",
          question: {
            id: "kt-move",
            think: "choose",
            concepts: ["c-bet", "range-bet"],
            kind: "act",
            prompt: "$147 in the middle, $930 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You see a free card, which isn't nothing. You also let ace-jack and pocket fives see one, and they were about to leave.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.34,
                verdict: "best",
                why: "Cheap, and it does something useful against nearly every hand they have.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "Ace-jack was leaving for $50. The extra $60 is only talking to queens, and they're not listening.",
              },
            ],
            explain:
              "So you bet $50 with king-high. Now the odd part: with aces here you'd bet $50 as well. And with nines, and with ace-five of spades. You could make this bet **without looking at your cards**.\n\nThat's called a {range-bet|range bet}. You hear people say “I just bet my whole range there”. Sometimes they're right, and it's worth knowing exactly when.",
          },
        },
      ],
    },
    {
      id: "what-fifty-does",
      title: "What $50 does to them",
      table: { spot: kingTenDiamonds },
      blocks: [
        {
          kind: "range",
          title: "The rec's calls before the flop, facing $50 now",
          board: "Qs 9s 3c",
          layers: [
            {
              label: "Folds, mostly",
              range: "AJo, AJs-ATs, 55-44, 22",
              tone: "air",
            },
            {
              label: "Calls",
              range: "AQ, KQ, QJs, JJ-TT, 88-66, JTs, T9s, AK, KJs",
              tone: "medium",
            },
            { label: "Raises, or should", range: "QQ, 99, 33", tone: "value" },
          ],
          note: "Suits don't show on a grid. The two-spade versions of those folding hands call, so count a few of those as staying.",
        },
        {
          kind: "text",
          text: "Aces and kings would mostly have raised you back before the flop, so the top is thin. In the middle are pairs that call and don't love it. At the bottom is a decent pile that missed: ace-jack, ace-ten, small pairs under two big cards.\n\nCall it a little over one hand in four that folds.",
        },
        {
          kind: "question",
          question: {
            id: "need-how-often",
            think: "predict",
            concepts: ["break-even", "fold-equity"],
            kind: "number",
            prompt:
              "Forget your cards. You're betting $50 to win $147. How often do they have to fold for that to break even on its own?",
            hint: "What you risk, divided by what you risk plus what's there.",
            answer: 25,
            within: 3,
            unit: "%",
            explain:
              "$50 ÷ $197 is about 25%, and they fold about that often. So the bet roughly pays for itself with two blank pieces of card.\n\nYou don't have blanks. You have a gutshot and a king, or an ace, or aces. Whatever your hand is worth goes on top. And if this rec is stickier than you thought? Your good hands get paid more, and you lose a little with the worst few.",
          },
        },
      ],
    },
    {
      id: "same-bet",
      title: "One bet, different jobs",
      table: { spot: kingTenDiamonds },
      blocks: [
        {
          kind: "text",
          text: "“Bet everything” doesn't mean every hand is betting for the same reason. Each one still has to finish the sentence. What makes this flop special is that they all can, with the same $50.",
        },
        {
          kind: "question",
          question: {
            id: "four-hands",
            think: "goal",
            concepts: ["range-bet", "value-target"],
            kind: "sort",
            prompt: "You could be holding any of these. What's the $50 for?",
            buckets: [
              { id: "paid", label: "To get called" },
              { id: "folds", label: "To get folds" },
              { id: "both", label: "Happy either way" },
            ],
            items: [
              { id: "aces", label: "[Ad Ac]", in: "paid", why: "Queens, jacks, tens, spades." },
              { id: "aq", label: "[Ac Qd]", in: "paid" },
              {
                id: "a5",
                label: "[Ah 5h]",
                in: "folds",
                why: "Ace-jack folds, and it was beating you.",
              },
              {
                id: "eights",
                label: "[8h 8c]",
                in: ["folds", "both"],
                why: "Ace-jack had six live cards. Pocket sevens might even pay you.",
              },
              {
                id: "spades",
                label: "[As Ts]",
                in: "both",
                why: "Take it now, or build a pot you'll win when a spade comes.",
              },
            ],
            explain:
              "Nobody's stuck with a gift. That's the test for a range bet: go down the list of what you could have, and see whether the same small bet has a job for nearly all of it.",
          },
        },
      ],
    },
    {
      id: "why-not-check",
      title: "And what would a check get you?",
      table: { spot: kingTenDiamonds },
      blocks: [
        {
          kind: "text",
          text: "Here's the half people leave out. A bet being good doesn't settle it. You have to look at what a check would have made.\n\nCheck this flop and an ordinary rec bets the turn with a queen, checks everything else, and sees two free cards on the way. They don't bluff at you much and they don't get carried away with tens. There's very little on the check's list.",
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "Pairs that don't like it, big cards that missed, not many monsters.",
            },
            {
              think: "predict",
              text: "If I bet: one in four folds and the rest mostly just call. If I check: they check too.",
            },
            {
              think: "choose",
              text: "Their mistakes come when I bet. So I bet, whatever I've got.",
            },
          ],
        },
        {
          kind: "callout",
          tone: "key",
          title: "The one question under all of this",
          text: "**Do they make bigger mistakes facing a bet, or facing a check?** If the answer's “a bet” for nearly every hand you could hold, bet them all. That's the entire idea. The rest is knowing when the answer changes.",
        },
      ],
    },
    {
      id: "why-small",
      title: "Why $50 and not $110?",
      table: { spot: kingTenDiamonds },
      blocks: [
        {
          kind: "text",
          text: "Everything you hold is making this bet, the good and the hopeless. So the price has to be one the hopeless ones can afford.",
        },
        {
          kind: "math",
          title: "What the fold has to do",
          lines: [
            { say: "Bet $50: needs folds", sum: "50 / (147 + 50)", is: 25, unit: "%" },
            { say: "Bet $110: needs folds", sum: "110 / (147 + 110)", is: 43, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Do they fold enough extra to pay for that? Ace-jack folds to both. Queens call both. A few tens and eights change their minds, and that's it. You've doubled the bill and bought very little.\n\nIt's also why a range bet stops being right when your **good** hands badly want a bigger one. If aces need $110 because the next card could ruin them, a $50 bet with everything is costing you money at the top. On king-seven-deuce they can wait. Here, with two spades about, it's a toss-up. On seven-six-five they can't wait, and you're back to choosing.",
        },
        {
          kind: "question",
          question: {
            id: "who-pays-for-big",
            think: "predict",
            concepts: ["range-bet", "break-even"],
            kind: "choice",
            prompt:
              "Suppose you bet $110 with your whole range anyway. Which part of it loses the most?",
            options: [
              {
                id: "bottom",
                label: "The misses: ace-five, king-ten, small pairs",
                verdict: "best",
                why: "They live off folds, and you've nearly doubled how many they need.",
              },
              {
                id: "top",
                label: "Aces and ace-queen, by frightening people",
                verdict: "wrong",
                why: "Queens, spades and most tens still call. The top's fine. It might even like it.",
              },
              {
                id: "middle",
                label: "Queen-jack and jacks, by getting raised",
                verdict: "wrong",
                why: "You'd be raised about as often, by the same few hands. That isn't what the size changes.",
              },
            ],
            explain:
              "Which gives you the other option: bet big with the hands that like big, and check the ones that don't. That's a good strategy too. It just isn't “bet everything”.",
          },
        },
      ],
    },
    {
      id: "four-things",
      title: "The four things you need",
      blocks: [
        {
          kind: "text",
          text: "1. **You act last.** You see their check first, and if they call you can take a free card.\n2. **There's one of them.** Two people miss together far less often than one does.\n3. **They pay or they fold.** They don't {check-raise} much, and they don't sit there trapping.\n4. **When you check, not much happens.** No bluffs, no big stabs.\n\nPlus a flop calm enough that one small bet suits your good hands and your bad ones. A re-raised pot against a rec, on an ordinary flop, has all of it.",
        },
        {
          kind: "question",
          question: {
            id: "flops",
            think: "predict",
            concepts: ["range-bet", "board-texture"],
            kind: "sort",
            prompt:
              "You're on the button and one player called. Bet everything small, or stop and choose?",
            buckets: [
              { id: "all", label: "Bet it all" },
              { id: "pick", label: "Stop and choose" },
            ],
            items: [
              { id: "k72", label: "Re-raised pot, rec, [Kh 7c 2d]", in: "all" },
              {
                id: "jj4",
                label: "Re-raised pot, rec, [Jd Jh 4c]",
                in: "all",
                why: "Six times in seven they don't have a jack, and eights hate this flop.",
              },
              {
                id: "765",
                label: "Re-raised pot, rec, [7h 6h 5c]",
                in: "pick",
                why: "Your tens want a big bet before the board changes and your ace-king wants no bet. One size can't do both.",
              },
              {
                id: "a72",
                label: "One raise, rec in the big blind, [Ad 7s 2h]",
                in: "pick",
                why: "Your good aces want more than a small bet and your middling pairs want none.",
              },
              {
                id: "k83nit",
                label: "One raise, nit in the big blind, [Kc 8h 3s]",
                in: "all",
                why: "They fold when they miss, and they've mostly missed.",
              },
              {
                id: "raiser",
                label: "Re-raised pot, [Kh 7c 2d], against someone who check-raises a lot",
                in: "pick",
                why: "Same flop as the first one. Number three on the list just went missing.",
              },
            ],
            explain:
              "The first and the last have the same three cards. A range bet is a claim about **the person** as much as the flop, which is why “I always bet king-high” isn't a plan.",
          },
        },
        {
          kind: "text",
          text: "Solvers do this too, on flops that suit them, because it's close to right against someone defending perfectly. You've got a lazier reason and a better one: this person hardly defends at all.",
        },
      ],
    },
    {
      id: "they-raise",
      title: "They raised. The range bet is over",
      table: { spot: raisedBack },
      blocks: [
        {
          kind: "text",
          text: "“Bet everything” is a plan for one bet. The moment they make it $170, you've got two particular cards again and an ordinary decision.",
        },
        {
          kind: "question",
          question: {
            id: "kt-raised",
            think: "choose",
            concepts: ["check-raise", "pot-odds"],
            kind: "act",
            prompt: "A quiet rec makes it $170. You have a gutshot and a king.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "They have you beat with everything they do this with. It cost $50 to hear about it, and you were bluffing anyway.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "$120 to hit four jacks, one of which brings a spade. The price wants one in four. You're about one in six to get there with two cards coming, if they let you see both.",
              },
              {
                id: "raise",
                act: "allin",
                verdict: "wrong",
                why: "A rec who check-raises isn't looking for a way out.",
              },
            ],
            explain:
              "This is the hidden payment for betting everything against people who don't raise as a bluff. When the raise comes you can believe it: the bad hands go, aces and ace-queen think hard, and sets are delighted. If their raises were often nothing, you'd be folding winners, and the whole policy would leak.",
          },
        },
      ],
    },
    {
      id: "leaving",
      title: "How you'll know you've left",
      blocks: [
        {
          kind: "text",
          text: "Policies go stale quietly. You're betting every flop because it worked at eight o'clock, and it's half past eleven. So keep an ear out for these.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Signs you should be choosing again",
          text: "- You've been check-raised twice and one of them was a draw.\n- They call the flop and then bet the turn themselves.\n- They've started checking big hands to you.\n- A second person came along.\n- The flop is seven-six-five and you're reaching for $50 because that's what you do.",
        },
        {
          kind: "question",
          question: {
            id: "what-broke",
            think: "read",
            concepts: ["range-bet"],
            kind: "choice",
            prompt:
              "You've range-bet the same rec all night. Now: button again, [Kd 8s 4c], one raise before the flop. The rec calls, and so does the small blind. What changed?",
            options: [
              {
                id: "two",
                label: "There are two of them, so someone usually has something",
                verdict: "best",
                why: "One person has to fold and then so does the other. Your blanks stop breaking even.",
              },
              {
                id: "flop",
                label: "The flop: king-high is bad for the button",
                verdict: "wrong",
                why: "It's a fine flop for you. That part still works.",
              },
              {
                id: "nothing",
                label: "Nothing much. The pot's bigger, so bet a bit more",
                verdict: "wrong",
                why: "If each of them folds half the time, both fold one time in four. If they're sticky it's nearer one in six. That's the part a bigger pot hides.",
              },
            ],
            explain:
              "Kings and good draws can still bet. Your queen-ten can't, and that's the difference between a range bet and betting the hands that want to.",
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
            id: "kt",
            title: "King-ten in a re-raised pot",
            start: {
              table: { spot: kingTenDiamonds },
              question: {
                id: "start",
                think: "choose",
                concepts: ["range-bet"],
                kind: "act",
                prompt: "[Qs 9s 3c], the rec checks.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "A free card, and a pot you didn't try for.",
                  },
                  {
                    id: "small",
                    act: "bet",
                    size: 0.34,
                    verdict: "best",
                    why: "All four conditions, one cheap bet.",
                  },
                ],
                explain: "Last to act, one opponent, pays or folds, quiet when checked to.",
              },
            },
            twists: [
              {
                id: "low",
                changes: "board",
                from: "start",
                say: "Same everything. The flop comes [7h 6h 5c].",
                table: { spot: lowFlop },
                question: {
                  id: "low",
                  think: "choose",
                  concepts: ["range-bet", "board-texture"],
                  kind: "act",
                  prompt: "They check to your king-ten.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Two overcards and no draw. Half their hands are pairs that like this flop, and the turn can only help you if it's a king or a ten.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.34,
                      verdict: "fine",
                      why: "Ace-queen folds some of the time, so it isn't silly. It just isn't automatic: when you're called here you're usually in a hole.",
                    },
                  ],
                  explain:
                    "Think about your **good** hands first. Aces and tens don't want to bet $50 on this flop. They want a proper bet, because half the deck is about to spoil things. King-ten wants to spend as little as possible. When your hands want different bets, one bet for all of them is wrong for most of them. So you're back to picking.",
                },
                shift:
                  "Same seat, same person, same cards. The flop went from fairly calm to a minefield, so your strong hands and your weak hands stopped wanting the same thing.",
              },
              {
                id: "raiser",
                changes: "player",
                from: "start",
                say: "Back to [Qs 9s 3c], but it's a {reg} who's been check-raising flops all evening.",
                table: { spot: hitsBack },
                question: {
                  id: "raiser",
                  think: "choose",
                  concepts: ["range-bet", "check-raise"],
                  kind: "act",
                  prompt: "They check. Three check-raises in an hour, two of them draws.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "You keep your gutshot and your king, and you don't pay $50 to be pushed off them.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.34,
                      verdict: "fine",
                      why: "They'll still fold ace-jack a lot of the time. You just can't do it with everything any more, and this is one of the hands that hates a raise.",
                    },
                  ],
                  explain:
                    "Now go hand by hand. Ace-queen bets and calls a raise. Nothing-at-all bets and folds without tears. The hands to check are the ones with something to lose and no wish to play for more: king-ten, eights, a thin queen.",
                },
                shift:
                  "The flop still suits you and they still miss it as often. But “they pay or they fold” isn't true of this person, and it was holding everything up.",
              },
              {
                id: "aces",
                changes: "cards",
                from: "start",
                say: "The rec again, the first flop again. This time you look down and it's [Ad Ac].",
                table: { spot: acesHere },
                question: {
                  id: "aces",
                  think: "goal",
                  concepts: ["range-bet", "value-target"],
                  kind: "choice",
                  prompt: "What do you do differently with aces?",
                  options: [
                    {
                      id: "same",
                      label: "Bet the same $50, for the opposite reason",
                      verdict: "best",
                      why: "King-ten was hoping ace-jack folds. Aces are hoping jacks call. One bet does both.",
                    },
                    {
                      id: "check",
                      label: "Check, so I don't scare them off",
                      verdict: "wrong",
                      why: "Queens, jacks, tens and spades all call $50. Who's scared?",
                    },
                    {
                      id: "big",
                      label: "Bet $150, because now I've got something",
                      verdict: "fine",
                      why: "On a flop with draws and a rec who pays, a bigger bet with aces makes money too. The next module makes that case. You give up the simple plan to do it.",
                    },
                  ],
                  explain:
                    "If you're only ever betting $50 with everything, they can't learn anything from it, and you don't have to act. Against someone who isn't watching you could go bigger with your aces. The simple version is right behind it, and it never gets tired.",
                },
                shift:
                  "The cards couldn't have changed more, and the play didn't. That's what betting your range means: the decision was made before you looked.",
              },
            ],
            lesson:
              "The flop and the person switch it on or off. Your hand doesn't. If your hand is what's deciding, you're not betting your range, and that's fine. Just know which one you're doing.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Bet everything when one small bet has a job for nearly every hand you could hold.",
    "You act last, there's one of them, they pay or fold, and a check gets you nothing.",
    "It's a plan for one bet. If they raise, look at your cards and believe them.",
    "Check-raises, traps, a third player or a flop they love: go back to choosing.",
  ],
  drills: [
    {
      id: "all-or-choose",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-spots",
          think: "predict",
          concepts: ["range-bet"],
          kind: "sort",
          prompt: "You raised before the flop. Which of these are bet-everything spots?",
          buckets: [
            { id: "yes", label: "Bet everything" },
            { id: "no", label: "Something's missing" },
          ],
          items: [
            { id: "one", label: "Last to act, one rec, [Ks 9d 4c], re-raised pot", in: "yes" },
            {
              id: "three",
              label: "Last to act, three callers, [Ks 9d 4c]",
              in: "no",
              why: "Too many people to all miss.",
            },
            {
              id: "first",
              label: "First to act against someone who bets when you check",
              in: "no",
              why: "Their mistake is betting. Let them make it.",
            },
            { id: "nit", label: "Last to act, a nit in the blind, [Qh 7c 2s]", in: "yes" },
            {
              id: "station",
              label: "Last to act, a station, [Js Tc 8s]",
              in: "no",
              why: "They aren't folding any of it. Bet the good ones, bigger.",
            },
            {
              id: "raiser",
              label: "Last to act, someone who's raised your last three flop bets",
              in: "no",
              why: "They hit back. Pick hands that can take it.",
            },
          ],
          explain:
            "The noes all fail for a different reason: too many people, wrong seat, no folds, too many raises. You only need one.",
        },
      ],
    },
    {
      id: "price-of-small",
      tags: { level: 1 },
      questions: [
        {
          id: "fifteen",
          think: "predict",
          concepts: ["break-even"],
          kind: "number",
          prompt:
            "$45 in the middle and you bet $15 with nothing. How often do they need to fold for you to break even, if you never win when they call?",
          answer: 25,
          within: 3,
          unit: "%",
          explain:
            "$15 ÷ $60. One in four. That's why range bets are small: a cheap bet doesn't ask for much. Make it $45 and you need one in two.",
        },
      ],
    },
    {
      id: "nit-blind",
      table: { spot: stealNit },
      tags: { ...IN_100, level: 1, street: "flop", players: ["nit"] },
      questions: [
        {
          id: "nit-has",
          think: "read",
          concepts: ["nit", "range"],
          kind: "choice",
          prompt:
            "The nit called your raise and checked [Kc 8h 3s]. What's most of what they have?",
          options: [
            {
              id: "pairs",
              label: "Pocket pairs that don't want to see a king",
              verdict: "best",
              why: "Fours, sixes, nines, tens. They called to flop a set and didn't.",
            },
            {
              id: "kings",
              label: "Kings with a good kicker",
              verdict: "wrong",
              why: "Some, about 26 combos. There are closer to 45 of pocket pairs.",
            },
            {
              id: "air",
              label: "Seven-six, jack-nine and other junk",
              verdict: "wrong",
              why: "Someone else might. A nit folded those for the extra $8.",
            },
          ],
          explain: "Nits call with pairs and hope. The hoping just ended.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["range-bet", "c-bet"],
          kind: "act",
          prompt: "You have jack-high and no draw to speak of. $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Jack-high doesn't win at showdown, and the person most likely to fold in the entire building has just checked.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.35,
              verdict: "best",
              why: "$7 to win $21. It needs one fold in four and it'll get more than that.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "The hands that fold to $21 fold most of the time to $7. The kings aren't folding to either.",
            },
          ],
          explain:
            "You'd make the same bet with ace-king or with eights. When they call, slow down: a nit who calls twice has a reason both times.",
        },
      ],
    },
    {
      id: "raised-three-hands",
      tags: { level: 2, players: ["rec"] },
      questions: [],
      whatIf: {
        id: "raised",
        title: "You bet your range and they raised it",
        start: {
          table: { spot: kingHigh },
          question: {
            id: "qj",
            think: "choose",
            concepts: ["check-raise"],
            kind: "act",
            prompt: "You bet $50 on [Kh 7c 2d] with queen-jack. The quiet rec makes it $160.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "It was a $50 idea and it didn't work.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Nothing to draw to. You'd be paying $110 to watch them bet again.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "First raise all night. This isn't the one to test.",
              },
            ],
            explain: "No pair, no draw, no argument.",
          },
        },
        twists: [
          {
            id: "ak",
            changes: "cards",
            from: "start",
            say: "Same bet, same raise. You have [Ac Ks].",
            table: { spot: kingHighAK },
            question: {
              id: "ak",
              think: "choose",
              concepts: ["check-raise", "domination"],
              kind: "act",
              prompt: "$110 more. Top pair, top kicker.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "fine",
                  why: "Tight, and against a really silent player not crazy. But king-queen feels like a raise to a lot of recs, and there's plenty of that about.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "You beat king-queen, king-jack and the odd act of bravery. You lose to sevens and deuces. See the turn, and what size comes with it.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "King-queen might fold and sevens won't. You've turned a decent hand into a bluff.",
                },
              ],
              explain:
                "Good enough to call once, not good enough to be thrilled. If a big bet follows on the turn, you can have a second conversation with yourself.",
            },
            shift:
              "Their raise means exactly what it did a second ago. What changed is that you're now ahead of some of it.",
          },
          {
            id: "aa",
            changes: "cards",
            from: "last",
            say: "Now it's [Ad As].",
            table: { spot: kingHighAces },
            question: {
              id: "aa",
              think: "predict",
              concepts: ["check-raise", "hand-category"],
              kind: "choice",
              prompt: "How much better off are you than with ace-king?",
              options: [
                {
                  id: "bit",
                  label: "A little: you now beat their ace-king as well",
                  verdict: "best",
                  why: "Sets beat both. King-queen loses to both. Ace-king itself is the only big change.",
                },
                {
                  id: "lots",
                  label: "Miles: aces are a different class of hand",
                  verdict: "wrong",
                  why: "Before the flop, yes. Here the raise is mostly sets and kings, and aces treat them the way ace-king did.",
                },
                {
                  id: "worse",
                  label: "Worse off: without a king I don't block theirs",
                  verdict: "wrong",
                  why: "They do have more kings when you don't hold one, and you beat every one of them. That's good news.",
                },
              ],
              explain:
                "So call here too. A hand's rank in the deck matters less than where it sits against what's raising.",
            },
            shift:
              "From ace-king to aces, the play stays where it was. The range bet gave you three very different hands, and the raise made you look at each one.",
          },
        ],
        lesson:
          "Betting everything is one decision. Being raised splits it back into dozens. That's what you paid the $50 to put off.",
      },
    },
    {
      id: "ak-low",
      table: { spot: lowStation },
      tags: { ...IN_3BET, level: 2, street: "flop", players: ["station"] },
      questions: [
        {
          id: "whose",
          think: "read",
          concepts: ["board-texture", "station"],
          kind: "choice",
          prompt: "The station called your re-raise. How do they feel about [6h 5h 4c]?",
          options: [
            {
              id: "great",
              label: "Good: small pairs, medium pairs, hearts, straight draws",
              verdict: "best",
              why: "Every pocket pair they own is now an overpair, a set or a pair with a straight draw.",
            },
            {
              id: "missed",
              label: "Bad: they called a re-raise, so they have big cards",
              verdict: "wrong",
              why: "They have some. But this person calls re-raises with fives too, and wouldn't fold either one here.",
            },
          ],
          explain: "Low, wet, and in front of somebody who doesn't fold pairs.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["range-bet"],
          kind: "act",
          prompt: "You have ace-king and it's checked to you. $147.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Six cards might make you a good pair. Look at one for nothing.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.34,
              verdict: "wrong",
              why: "It needs folds from the one person who doesn't do them.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "wrong",
              why: "Same trouble, for $110.",
            },
          ],
          explain:
            "The dull play is right. You raised before the flop and you're allowed to stop. Tens and up would be betting big here, for value.",
        },
      ],
    },
    {
      id: "next-street",
      table: { spot: turnAfter },
      tags: { ...IN_3BET, level: 2, street: "turn", players: ["rec"] },
      questions: [
        {
          id: "still-everything",
          think: "read",
          concepts: ["range-bet", "barrel"],
          kind: "choice",
          prompt:
            "You bet everything on [Kc Jd 4s] and the rec called. The turn is the [9c] and they check. Is it still a bet-everything spot?",
          options: [
            {
              id: "no",
              label: "No: the hands that made it cheap have folded",
              verdict: "best",
              why: "Pocket fives and ace-nine paid for that flop bet by leaving. What's left has a piece of the board.",
            },
            {
              id: "yes",
              label: "Yes: same opponent, same seat, so the same plan",
              verdict: "wrong",
              why: "Same person, but a different set of hands. You filtered them yourself.",
            },
            {
              id: "bigger",
              label: "Yes, but bigger, to finish the job",
              verdict: "wrong",
              why: "Bigger can be right with some hands. “Everything” isn't, against kings, jacks and ace-queen.",
            },
          ],
          explain:
            "A range bet works once because their range is full of misses. Their call takes the misses out.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["barrel", "air"],
          kind: "act",
          prompt: "You're holding [Ah 5h]. $247 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "No pair, no draw, and a caller who has one or the other. It was a good $50 and it's spent.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "So that who folds? A jack isn't leaving yet, and a king isn't leaving at all.",
            },
          ],
          explain:
            "With ace-king or a set you'd bet again. With this you let it go. You've stopped betting your range and started playing your hand.",
        },
      ],
    },
    {
      id: "sixes-two-people",
      tags: { level: 2, players: ["rec"] },
      questions: [],
      whatIf: {
        id: "sixes",
        title: "Sixes on two jacks",
        start: {
          table: { spot: sixesFlop },
          question: {
            id: "rec",
            think: "choose",
            concepts: ["range-bet", "paired-board"],
            kind: "act",
            prompt: "Re-raised pot. The rec checks [Jd Jh 4c]. $147.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You'll get to showdown sometimes. But ace-queen has six cards to beat you and it'll happily see two more for free.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.3,
                verdict: "best",
                why: "Ace-ten and king-queen fold some of the time. Fives call. A jack is rare.",
              },
            ],
            explain:
              "Two jacks showing leaves two in the deck, so about six times in seven they don't have one. Neither do you, usually. You're the one betting.",
          },
        },
        twists: [
          {
            id: "maniac",
            changes: "player",
            from: "start",
            say: "Same sixes, same flop. A {maniac} is the one who checked.",
            table: { spot: sixesManiac },
            question: {
              id: "maniac",
              think: "choose",
              concepts: ["maniac", "range-bet"],
              kind: "act",
              prompt: "They raise flops for fun. They've checked, for once.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "best",
                  why: "Sixes can call a bet. They can't enjoy a raise. Let this person do the betting.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.3,
                  verdict: "fine",
                  why: "Fine if you're ready to call when they raise with queen-high. Most people bet, get raised and fold the best hand.",
                },
              ],
              explain:
                "Your sixes are probably even better than before, since a maniac has more junk. Betting is just a worse way to collect from them.",
            },
            shift:
              "You're further ahead and you bet less. The rec's mistakes come when you bet; the maniac's come when you don't.",
          },
        ],
        lesson: "The flop said “bet everything” both times. The person had a vote too.",
      },
    },
    {
      id: "say-kt",
      table: { spot: kingTenDiamonds },
      tags: { ...IN_3BET, level: 2, street: "flop", players: ["rec"] },
      questions: [
        {
          id: "explain-it",
          think: "predict",
          concepts: ["range-bet"],
          kind: "say",
          prompt:
            "You bet $50 with king-high and got called. Your friend asks why you'd bet “with nothing”. Tell them, and tell them when you wouldn't.",
          model:
            "I bet there with everything. They miss and fold about one time in four, and that's all $50 into $147 needs. My good hands get called by worse, and this person hardly ever raises, so I don't get pushed off anything. If they were a check-raiser, or it was seven-six-five, or somebody else had called too, I'd have checked king-ten.",
          points: [
            "You said it's the same bet with your good hands",
            "You said what the fold needs to be, roughly, and why they get there",
            "You said what they do when you check, or that they seldom raise",
            "You named at least one thing that would have made you check",
          ],
          explain:
            "The last point matters most. If you can't say when it stops, you've got a habit and not a plan.",
        },
      ],
    },
    {
      id: "simple-costs",
      tags: { level: 3 },
      questions: [
        {
          id: "when",
          think: "predict",
          concepts: ["range-bet"],
          kind: "choice",
          prompt:
            "Betting your whole range is simple, and simple is worth something at 1 a.m. Which of these makes it cost more than it saves?",
          options: [
            {
              id: "floats",
              label: "They call every flop and bet every turn you check",
              verdict: "best",
              why: "Your $50 stops buying folds and starts buying you awkward turns. Check some decent hands and let them bet into those.",
            },
            {
              id: "boring",
              label: "They've noticed you always bet the same amount",
              verdict: "wrong",
              why: "Noticing does nothing by itself. Same amount with everything is hard to read. What matters is what they start doing.",
            },
            {
              id: "losing",
              label: "It's been called and beaten three times in a row",
              verdict: "wrong",
              why: "Three in a row happens to good bets all the time. Ask what they called with, not how it felt.",
            },
          ],
          explain:
            "Watch actions, not results. More raises, more calls followed by turn bets, more traps: those are changes in them. Losing three pots is just Friday.",
        },
      ],
    },
    {
      id: "single-raised-rec",
      tags: { level: 3 },
      questions: [
        {
          id: "sr-vs-3b",
          think: "predict",
          concepts: ["range-bet", "3-bet-pot"],
          kind: "choice",
          prompt:
            "Same rec, same flop, [Ad 7s 2h]. In a re-raised pot you bet small with everything. In a single-raised pot you don't. What's different about their hands?",
          options: [
            {
              id: "pairs",
              label:
                "In the re-raised pot they have fewer aces and more pairs that fold or pay once",
              verdict: "best",
              why: "Ace-four and ace-nine offsuit folded to the re-raise. Eights, nines and tens didn't. One small bet bothers all of those.",
            },
            {
              id: "scared",
              label: "Nothing. A bigger pot just makes people fold more",
              verdict: "wrong",
              why: "If anything they hold on harder. It's the hands that differ, not the mood.",
            },
            {
              id: "me",
              label: "Theirs are the same; I'm the one with better hands",
              verdict: "wrong",
              why: "You do have more big pairs and big aces. But their list changed plenty as well: a re-raise costs $50 more, and that clears out a lot of weak aces.",
            },
          ],
          explain:
            "The cards on the table are the same and the people behind them aren't. How the pot was built decides who's still sitting there with an ace.",
        },
      ],
    },
  ],
};
