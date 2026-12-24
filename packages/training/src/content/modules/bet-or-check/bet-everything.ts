import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { IN_3BET, IN_100, kingTenDiamonds } from "./spots";

const raisedBack: Spot = vary(kingTenDiamonds, {
  id: "bet-or-check.kt-raised-back",
  line: { flop: { cards: "Qd 7c 2s", acts: "CO check, BTN bet 25, CO raise 80" } },
});
/** Queen-high again, with a nine and two spades: hardly anybody misses it. */
const busyFlop = vary(kingTenDiamonds, {
  id: "bet-or-check.kt-busy-flop",
  line: { flop: { cards: "Qs 9s 3c", acts: "CO check" } },
});
const hitsBack = vary(kingTenDiamonds, {
  id: "bet-or-check.kt-check-raiser",
  villains: {
    CO: {
      type: "reg",
      notes: "Has check-raised three flops in the last hour. Showed a set once and a draw twice.",
    },
  },
});
const acesHere = vary(kingTenDiamonds, { id: "bet-or-check.aces-same-flop", cards: "Ad Ac" });

const kingHigh: Spot = {
  id: "bet-or-check.qj-king-high-raised",
  stack: 300,
  hero: "BTN",
  cards: "Qd Jd",
  villains: {
    CO: {
      type: "rec",
      notes: "Quiet. One flop raise tonight: king-ten on king-high, “to see where I was”.",
    },
  },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "Kh 7c 2d", acts: "CO check, BTN bet 25, CO raise 80" },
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

const wetStation: Spot = {
  id: "bet-or-check.a4-wet-station",
  hero: "BTN",
  cards: "Ad 4d",
  villains: { BB: { type: "station" } },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Jh 9h 7c", acts: "BB check" } },
};

const turnAfter = vary(kingTenDiamonds, {
  id: "bet-or-check.a5-second-street",
  cards: "Ah 5h",
  line: {
    flop: { cards: "Qd 7c 2s", acts: "CO check, BTN bet 25, CO call" },
    turn: { card: "Jc", acts: "CO check" },
  },
});

const eightsFlop = vary(kingTenDiamonds, {
  id: "bet-or-check.eights-queen-high",
  cards: "8h 8c",
});
const eightsManiac = vary(eightsFlop, {
  id: "bet-or-check.eights-queen-high-maniac",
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
          text: "You re-raised a {rec|rec's} open with [Kd Td] on the button and they called. The flop is [Qd 7c 2s]. You have king-high and not much of a plan. They check.",
        },
        {
          kind: "question",
          question: {
            id: "kt-move",
            think: "choose",
            concepts: ["c-bet", "range-bet"],
            kind: "act",
            prompt: "$73 in the middle, $265 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You see a free card, which isn't nothing. You also let ace-ten and king-jack see one, and they beat you and were about to leave.",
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
                why: "King-jack was leaving for $25. The extra $30 is mostly talking to queens, and they're not listening.",
              },
            ],
            explain:
              "So you bet $25 with king-high. Now the odd part: with aces here you'd bet $25 as well. And with eights, and with ace-five. You could make this bet **without looking at your cards**.\n\nThat's called a {range-bet|range bet}. You hear people say “I just bet my whole range there”. Sometimes they're right, and it's worth knowing exactly when.",
          },
        },
      ],
    },
    {
      id: "what-it-does",
      title: "What $25 does to them",
      table: { spot: kingTenDiamonds },
      blocks: [
        {
          kind: "range",
          title: "The rec's calls before the flop, facing $25 now",
          board: "Qd 7c 2s",
          dead: "Kd Td",
          layers: [
            { label: "Folds", range: "KJ, KTs, JTs, T9s", tone: "air" },
            { label: "Some fold, some look once", range: "AK, AJ, AT, A9s", tone: "draw" },
            { label: "Calls", range: "QQ, AQ, KQ, QJs, JJ-88, 66-33", tone: "medium" },
            { label: "Raises, or should", range: "77, 22", tone: "value" },
          ],
          note: "They play some of these less often than others, so don't count squares too carefully.",
        },
        {
          kind: "text",
          text: "Look at the top first. Aces and kings would mostly have raised you back before the flop, so there isn't much up there. The middle is queens, which are happy, and pairs, which aren't.\n\nThen there's everything that came along for the big cards. King-jack, jack-ten and ten-nine have nothing and no draw, and they go. So does about a third of the ace-highs. Add it up and roughly **one hand in four** folds to $25.",
        },
        {
          kind: "question",
          question: {
            id: "need-how-often",
            think: "predict",
            concepts: ["break-even", "fold-equity"],
            kind: "number",
            prompt:
              "Forget your cards. You're betting $25 to win $73. For that to break even on its own, they have to fold one time in how many?",
            hint: "What you risk, divided by what you risk plus what's there.",
            answer: 4,
            within: 0.4,
            unit: "",
            explain:
              "$25 ÷ $98 is about 25%, and they fold about that often. So the bet roughly pays for itself with two blank pieces of card.\n\nYou don't have blanks. You have a king to pair, or an ace, or aces, and that's worth something when they call.\n\nIt's worth something when you check, too, so don't count it twice. Breaking even means as good as giving up. The bet has to beat checking. With aces it does that easily, because they get paid. With king-ten it's close: run it out with nobody betting again and it's about $19 for betting and $18 for checking. That's the bottom of your range. It only has to not cost you much, and it doesn't.",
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
          text: "“Bet everything” doesn't mean every hand is betting for the same reason. Each one still has to finish the sentence. What makes this flop special is that they all can, with the same $25.",
        },
        {
          kind: "question",
          question: {
            id: "four-hands",
            think: "goal",
            concepts: ["range-bet", "value-target"],
            kind: "sort",
            prompt: "You could be holding any of these. What's the $25 for?",
            buckets: [
              { id: "paid", label: "To get called" },
              { id: "folds", label: "To get folds" },
              { id: "both", label: "Happy either way" },
            ],
            items: [
              { id: "aces", label: "[Ad Ac]", in: "paid", why: "Queens, jacks, tens, eights." },
              { id: "aq", label: "[Ac Qh]", in: "paid" },
              {
                id: "a5",
                label: "[Ah 5h]",
                in: "folds",
                why: "Ace-ten folds sometimes, and it was beating you.",
              },
              {
                id: "eights",
                label: "[8h 8c]",
                in: ["folds", "both"],
                why: "King-jack had six live cards and it's gone. Pocket sixes might even pay you.",
              },
              {
                id: "sevens",
                label: "[7h 6h]",
                in: ["both", "folds"],
                why: "Every hand with two bigger cards that folds was live against you. Sixes and fives pay.",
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
          text: "Here's the half people leave out. A bet being good doesn't settle it. You have to look at what a check would have made.\n\nCheck this flop and an ordinary rec bets the turn with a queen, checks everything else, and sees two free cards on the way. They don't bluff at you much, and they don't get carried away with tens. There's very little on the check's list.",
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
              text: "If I bet, one in four folds and the rest mostly just call. If I check, they check too.",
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
      title: "Why $25 and not $55?",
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
            { say: "Bet $25: needs folds", sum: "25 / (73 + 25)", is: 26, unit: "%" },
            { say: "Bet $55: needs folds", sum: "55 / (73 + 55)", is: 43, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "Do they fold enough extra to pay for that? King-jack folds to both. Queens call both. A few more ace-highs change their minds, and that gets you from one in four to about one in three. You needed closer to one in two.\n\nIt costs you something at the other end, though. Aces would rather bet $55, because the people who pay $25 mostly pay $55 as well. On this flop you can live with that: nothing much is coming to spoil them, and there are two more streets to charge for. On seven-six-five you can't. The good hands need a proper bet **now**, the bad ones want to spend nothing, and you're back to choosing.",
        },
        {
          kind: "question",
          question: {
            id: "who-pays-for-big",
            think: "predict",
            concepts: ["range-bet", "break-even"],
            kind: "choice",
            prompt:
              "Suppose you bet $55 with your whole range anyway. Which part of it loses the most?",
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
                why: "Queens, jacks and tens mostly still call. The top's fine. It likes it.",
              },
              {
                id: "middle",
                label: "King-queen and jacks, by getting raised",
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
          text: "1. **You act last.** You see their check first, and if they call you can take a free card.\n2. **There's one of them.** Two people miss together far less often than one does.\n3. **They pay or they fold.** They don't {check-raise} much, and they don't sit there trapping.\n4. **When you check, not much happens.** No bluffs, no big stabs.\n\nPlus a flop calm enough that one small bet suits your good hands and your bad ones. A re-raised pot against a rec, on a flop that missed their big cards, has all of it.",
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
                id: "a72-reraised",
                label: "Re-raised pot, rec, [Ad 7s 2h]",
                in: "all",
                why: "Fewer aces out there, and king-queen and king-jack have nothing.",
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
                why: "Same three cards as the one above. But now they have every weak ace there is, so your good aces want a proper bet and your middling pairs want none.",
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
              "Two of these flops came up twice and got two different answers. A range bet is a claim about **the people** and how they got here, as much as about the cards, which is why “I always bet king-high” isn't a plan.",
          },
        },
        {
          kind: "text",
          text: "Solvers do this too, on flops that suit them, because it's close to right against someone defending perfectly. You've got a lazier reason and a better one: this person hardly ever fights back.",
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
          text: "“Bet everything” is a plan for one bet. The moment they make it $80, you've got two particular cards again and an ordinary decision.",
        },
        {
          kind: "question",
          question: {
            id: "kt-raised",
            think: "choose",
            concepts: ["check-raise", "pot-odds"],
            kind: "act",
            prompt: "A quiet rec makes it $80. You have king-high.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "They have you beat with everything they do this with. It cost $25 to hear about it, and you were bluffing anyway.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "$55 more for a king that might not even be good when it comes. You win this about one time in seven and the price wants one in four.",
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
          text: "- You've been check-raised twice and one of them was a draw.\n- They call the flop and then bet the turn themselves.\n- They've started checking big hands to you.\n- A second person came along.\n- The flop is seven-six-five and you're reaching for $25 because that's what you do.",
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
                prompt: "[Qd 7c 2s], the rec checks.",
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
                id: "busy",
                changes: "board",
                from: "start",
                say: "Same everything, and it's queen-high again. This time the queen brought friends: [Qs 9s 3c].",
                table: { spot: busyFlop },
                question: {
                  id: "busy",
                  think: "predict",
                  concepts: ["range-bet", "board-texture"],
                  kind: "choice",
                  prompt: "They check. Is it still $25 with everything?",
                  options: [
                    {
                      id: "no",
                      label: "No. Not enough of their hands missed this one",
                      verdict: "best",
                      why: "King-jack, jack-ten, ten-nine and every pair of spades just found a reason to stay.",
                    },
                    {
                      id: "yes",
                      label: "Yes. Queen-high, same person, same seat, same bet",
                      verdict: "wrong",
                      why: "It's the same top card. The nine and the spades are what the folding hands were missing a minute ago.",
                    },
                    {
                      id: "check-all",
                      label: "No. It's too dangerous, so I check everything",
                      verdict: "wrong",
                      why: "Your aces and queens have never had so many customers. Somebody should be charging them.",
                    },
                  ],
                  explain:
                    "On the first flop about one in four folded. Here it's closer to **one in eight**, and they raise a bit more as well. Twenty-five dollars with six-five is just a donation.\n\nSo choose. Aces and ace-queen bet, and bigger than $25. King-ten can bet too, since any jack makes a straight now, but that's king-ten's own reason. Six-five and ace-five check.",
                },
                shift:
                  "Your seat and the person didn't move, and neither did the top card. What moved is how much of their hand list has nothing. That was paying for the bad half of your bets.",
              },
              {
                id: "raiser",
                changes: "player",
                from: "start",
                say: "Back to [Qd 7c 2s], but it's a {reg} who's been check-raising flops all evening.",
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
                      why: "You see a card with king-high and you don't pay $25 to be pushed off it.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.34,
                      verdict: "fine",
                      why: "They'll still fold king-jack. You just can't do it with everything any more, and this hand can't stand a raise.",
                    },
                  ],
                  explain:
                    "Now go hand by hand. Ace-queen bets and calls a raise. Some of your nothing-hands bet and fold without tears. The ones to check are hands with something to lose and no wish to play for more: eights, a thin queen, ace-king.",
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
                      label: "Bet the same $25, for the opposite reason",
                      verdict: "best",
                      why: "King-ten was hoping king-jack folds. Aces are hoping jacks call. One bet does both.",
                    },
                    {
                      id: "check",
                      label: "Check, so I don't scare them off",
                      verdict: "wrong",
                      why: "Queens, jacks, tens and eights all call $25. Who's scared?",
                    },
                    {
                      id: "big",
                      label: "Bet $55, because now I've got something",
                      verdict: "fine",
                      why: "Against a rec who pays, a bigger bet with aces makes more. The next module makes that case. You give up the simple plan to do it.",
                    },
                  ],
                  explain:
                    "If you're betting $25 with everything, they can't learn anything from it, and you don't have to act. Against someone who isn't watching, going bigger with your aces earns more. The simple version isn't far behind, and it still works at 1 a.m.",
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
            { id: "one", label: "Last to act, one rec, [Ks 7d 2c], re-raised pot", in: "yes" },
            {
              id: "three",
              label: "Last to act, three callers, [Ks 7d 2c]",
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
              why: "The hands that fold to $20 fold most of the time to $7. The kings aren't folding to either.",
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
            prompt: "You bet $25 on [Kh 7c 2d] with queen-jack. The quiet rec makes it $80.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "It was a $25 idea and it didn't work.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Nothing to draw to. You'd be paying $55 to watch them bet again.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "They've got a king at the least, and people don't raise a king to fold it.",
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
              prompt: "$55 more. Top pair, top kicker.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "fine",
                  why: "Right against somebody who only raises sets. This one raised king-ten an hour ago, and three worse kings are enough to make the call good.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "You beat king-queen, king-jack and king-ten. You lose to sevens and deuces. See the turn, and what size comes with it.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "King-queen might fold and sevens won't. You've turned a decent hand into a bluff.",
                },
              ],
              explain:
                "It comes down to a couple of kings. You need to be good 24% of the time. Six sets and nothing else would make this a clear fold. Add two worse kings and you're at 22%. Add three and you're at 29%. There are 24 combos of king-queen, king-jack and king-ten, and this person has shown you one of them doing exactly this.\n\nAgainst a quiet player who'd never raised a king, folding is right. And here, if they bet $100 or more on the turn, let it go: one worried pair usually raises once.",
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
                "So call here too, a bit more happily. You aren't holding a king, so there are half as many again of the worse ones. The sets haven't changed. A hand's rank in the deck matters less than where it sits against what's raising.",
            },
            shift:
              "From ace-king to aces, the play stays where it was. The range bet gave you three very different hands, and the raise made you look at each one.",
          },
        ],
        lesson:
          "Betting everything is one decision. Being raised splits it back into dozens. That's what you paid the $25 to put off.",
      },
    },
    {
      id: "a4-station",
      table: { spot: wetStation },
      tags: { ...IN_100, level: 2, street: "flop", players: ["station"] },
      questions: [
        {
          id: "how-many-fold",
          think: "predict",
          concepts: ["board-texture", "station"],
          kind: "choice",
          prompt:
            "You raised the button, the station called and checked [Jh 9h 7c]. If you bet $7, how much of their range goes away?",
          options: [
            {
              id: "fifth",
              label: "About a fifth",
              verdict: "best",
              why: "Any pair, any heart draw, any eight or ten. It's hard to miss this flop, and this person needs less than most.",
            },
            {
              id: "half",
              label: "About half",
              verdict: "wrong",
              why: "On king-seven-deuce, maybe. This board gave everybody a present.",
            },
            {
              id: "most",
              label: "Most of it, they only called because it was cheap",
              verdict: "wrong",
              why: "They called because they like seeing what happens next, and they still do.",
            },
          ],
          explain:
            "$7 into $21 needs one fold in four. You won't quite get it, and when they do let go it's usually a hand you were beating.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["range-bet"],
          kind: "act",
          prompt: "You have [Ad 4d]. $21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Three aces might help you. Look for one at no charge.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.34,
              verdict: "wrong",
              why: "It needs folds from the one person who doesn't do them, on the one board where they're right.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "wrong",
              why: "Same trouble, for twice the money.",
            },
          ],
          explain:
            "The dull play is right. You raised before the flop and you're allowed to stop. With a jack or better you'd be betting, and not small.",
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
            "You bet everything on [Qd 7c 2s] and the rec called. The turn is the [Jc] and they check. Is it still a bet-everything spot?",
          options: [
            {
              id: "no",
              label: "No: the hands that made it cheap have folded",
              verdict: "best",
              why: "King-ten and ten-nine paid for that flop bet by leaving. What's left mostly has a pair.",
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
              why: "Bigger can be right with some hands. “Everything” isn't, against queens, jacks and pocket pairs.",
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
          prompt: "You're holding [Ah 5h]. $123 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "No pair, no draw, and a caller who has one or the other. It was a good $25 and it's spent.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "wrong",
              why: "So that who folds? Ace-jack just got there, a queen isn't going anywhere, and $60 needs one fold in three.",
            },
          ],
          explain:
            "With ace-queen or a set you'd bet again. With this you let it go. You've stopped betting your range and started playing your hand.",
        },
      ],
    },
    {
      id: "eights-two-people",
      tags: { level: 2, players: ["rec"] },
      questions: [],
      whatIf: {
        id: "eights",
        title: "Eights under a queen",
        start: {
          table: { spot: eightsFlop },
          question: {
            id: "rec",
            think: "choose",
            concepts: ["range-bet"],
            kind: "act",
            prompt: "Re-raised pot. The rec checks [Qd 7c 2s]. $73.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "You'll get to showdown sometimes. But king-jack has six cards to beat you and it'll happily see two more for free.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.34,
                verdict: "best",
                why: "King-jack and ace-ten let go of live cards. Sixes and fives call.",
              },
            ],
            explain:
              "Middling pairs usually like to check. They bet here because the bet is small, some of what folds could have caught you, and nobody's going to raise you off it without a real hand.",
          },
        },
        twists: [
          {
            id: "maniac",
            changes: "player",
            from: "start",
            say: "Same eights, same flop. A {maniac} is the one who checked.",
            table: { spot: eightsManiac },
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
                  why: "Eights can call a bet. They can't enjoy a raise. Let this person do the betting.",
                },
                {
                  id: "small",
                  act: "bet",
                  size: 0.34,
                  verdict: "fine",
                  why: "Fine if you're ready to call when they raise with jack-high. Most people bet, get raised and fold the best hand.",
                },
              ],
              explain:
                "Your eights are probably even better than before, since a maniac has more junk. Betting is just a worse way to collect from them.",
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
            "You bet $25 with king-high and got called. Your friend asks why you'd bet “with nothing”. Tell them, and tell them when you wouldn't.",
          model:
            "I bet there with everything. On queen-seven-deuce their king-jacks and jack-tens have nothing, so they fold about one time in four, and that's about what $25 into $73 needs. With king-ten I gain next to nothing over checking. The money's in my good hands, which get called by worse, and this person hardly ever raises, so I don't get pushed off much. If they were a check-raiser, or the flop had given them all a draw, or somebody else had called too, I'd look at my cards first.",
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
              why: "Your $25 stops buying folds and starts buying you awkward turns. Check some decent hands and let them bet into those.",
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
              why: "You do have more big pairs and big aces. But their list changed plenty as well: a re-raise costs another $25, and that clears out a lot of weak aces.",
            },
          ],
          explain:
            "The cards on the table are the same and the people behind them aren't. How the pot was built decides who's still sitting there with an ace.",
        },
      ],
    },
  ],
};
