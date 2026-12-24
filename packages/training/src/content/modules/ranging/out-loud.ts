import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { tags } from "./spots";

/** A rec limps, calls, calls, calls, and then bets $30. */
const wholeStory: Spot = {
  id: "ranging.out-loud",
  stack: 250,
  hero: "BTN",
  cards: "As Qd",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO call, BTN raise 12, SB fold, BB fold, CO call",
    flop: { cards: "Qh 7h 4c", acts: "CO check, BTN bet 15, CO call" },
    turn: { card: "7c", acts: "CO check, BTN bet 30, CO call" },
    river: { card: "Kd", acts: "CO bet 30" },
  },
};
const bigFinish = vary(wholeStory, {
  id: "ranging.out-loud-ninety",
  line: { river: { card: "Kd", acts: "CO bet 90" } },
});
const heartAce = vary(wholeStory, { id: "ranging.out-loud-heart-ace", cards: "Ah Qd" });
const turnRaise = vary(wholeStory, {
  id: "ranging.out-loud-turn-raise",
  line: { turn: { card: "7c", acts: "CO check, BTN bet 30, CO raise 90" }, river: null },
});

const nitEights: Spot = {
  id: "ranging.nit-story-eights",
  hero: "BB",
  cards: "Qh Jh",
  villains: { UTG: { type: "nit" } },
  line: {
    pre: "UTG raise 10, BB call",
    flop: { cards: "Jc 8d 3s", acts: "BB check, UTG bet 12, BB call" },
    turn: { card: "8h", acts: "BB check, UTG bet 30" },
  },
};
const kingsAlong: Spot = {
  id: "ranging.kings-three-streets",
  hero: "CO",
  cards: "Kh Kd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jd 9c 4d", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "8s", acts: "BB check, CO bet 30, BB call" },
    river: { card: "2h", acts: "BB check" },
  },
};
const limped: Spot = {
  id: "ranging.limped-nine-seven",
  hero: "BB",
  cards: "9h 7c",
  villains: { BTN: { type: "rec" } },
  line: {
    pre: "BTN call, SB fold, BB check",
    flop: { cards: "9d 5c 2s", acts: "BB bet 4, BTN call" },
    turn: { card: "Kh", acts: "" },
  },
};
const nitCallsTwice: Spot = {
  id: "ranging.same-line-nit",
  hero: "CO",
  cards: "As Kh",
  villains: { BB: { type: "nit" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kd 8c 3h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "5s", acts: "BB check, CO bet 30, BB call" },
    river: { card: "Jc", acts: "BB check" },
  },
};
const stationCallsTwice = vary(nitCallsTwice, {
  id: "ranging.same-line-station",
  villains: { BB: { type: "station" } },
});
const twoStories: Spot = {
  id: "ranging.two-stories",
  stack: 250,
  hero: "HJ",
  cards: "Ad Kc",
  villains: { CO: { type: "nit" }, BB: { type: "whale" } },
  line: {
    pre: "HJ raise 10, CO call, BTN fold, SB fold, BB call",
    flop: { cards: "Ac 7h 4h", acts: "BB check, HJ bet 20, CO call, BB call" },
    turn: { card: "2s", acts: "BB check" },
  },
};
const stationWakes: Spot = {
  id: "ranging.station-wakes-up",
  stack: 250,
  hero: "BTN",
  cards: "Ac Kd",
  villains: { BB: { type: "station", notes: "Hasn't raised anything since you sat down." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 9s 4c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "7d", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "7s", acts: "BB check, BTN bet 60, BB raise 150" },
  },
};
const bomb: Spot = {
  id: "ranging.bomb-pot-first-bet",
  bombPot: 5,
  players: 5,
  hero: "BTN",
  cards: "Ah 8h",
  villains: { BB: { type: "rec" }, SB: { type: "rec" }, HJ: { type: "rec" }, CO: { type: "rec" } },
  line: {
    pre: "",
    flop: { cards: "Kc 8d 4s", acts: "SB check, BB bet 15, HJ fold, CO fold" },
  },
};
const regStops: Spot = {
  id: "ranging.reg-bets-twice-stops",
  stack: 250,
  hero: "BTN",
  cards: "As Jh",
  villains: { CO: { type: "reg" } },
  line: {
    pre: "CO raise 10, BTN call, SB fold, BB fold",
    flop: { cards: "Jd 7c 3s", acts: "CO bet 10, BTN call" },
    turn: { card: "Qh", acts: "CO bet 30, BTN call" },
    river: { card: "4c", acts: "CO check" },
  },
};

export const OUT_LOUD: Lesson = {
  id: "ranging.out-loud",
  title: "Tell me what they've got",
  asks: "Can I say their whole hand, while it's happening?",
  summary: "One hand, told from the deal to the river. Then you do it.",
  teaches: ["range", "line"],
  needs: ["ranging.your-two-cards"],
  steps: [
    {
      id: "opening-sentence",
      title: "The opening sentence",
      table: { spot: wholeStory, at: { street: "pre", acts: 5 } },
      blocks: [
        {
          kind: "text",
          text: "You've got all the parts now. This is the bit where they run together, at the speed cards come out.\n\nThe cutoff is an ordinary {rec}. He limps for $2. You make it $12 with [As Qd], the blinds fold, and he calls. No flop yet, and you already owe the first sentence.",
        },
        {
          kind: "question",
          question: {
            id: "first-sentence",
            think: "read",
            concepts: ["range", "limp", "capped"],
            kind: "choice",
            prompt: "Which one would you say to yourself?",
            options: [
              {
                id: "anything",
                label: "“He limped, so he could have anything”",
                verdict: "wrong",
                why: "9-3 didn't pay $12. And aces would have raised at one of two chances.",
              },
              {
                id: "right",
                label: "“Small pairs, suited cards, so-so aces and kings. No big ones”",
                verdict: "best",
                why: "Wide, with a shape, and with the top off for a reason you could name.",
              },
              {
                id: "medium",
                label: "“He likes his hand. Tens, jacks, A-Q, that sort of thing”",
                verdict: "wrong",
                why: "He likes it enough for $12. Those would have been worth a raise to him when it was $2.",
              },
            ],
            explain:
              "He passed on a raise twice. That's tens and up, A-K, A-Q and A-J gone, near enough. What's left is about a fifth of the deck: 250 combos or so with your two cards out.",
          },
        },
      ],
    },
    {
      id: "the-flop",
      title: "Flop: the card, then what he did",
      table: { spot: wholeStory, at: { street: "flop", acts: 3 } },
      blocks: [
        {
          kind: "text",
          text: "[Qh 7h 4c]. Two jobs, always in the same order.\n\n**The card.** Who on that list just got something? Queens, sevens, hearts. Pocket sevens and fours made sets.\n\n**What he did.** You bet $15 into $27 and he called. This flop can change, so his sets would have raised. K-J with no heart is gone, and so is everything else that missed.\n\nSo you say: *“a queen, a seven, a pocket pair, or hearts. No sets.”*",
        },
        {
          kind: "spectrum",
          title: "What that sentence did",
          rows: [
            {
              label: "He sees the flop: 223",
              parts: [
                { label: "Sets", share: 3, tone: "value" },
                { label: "Queens", share: 9, tone: "accent" },
                { label: "Other pairs", share: 22, tone: "medium" },
                { label: "Draws", share: 10, tone: "draw" },
                { label: "Nothing", share: 56, tone: "air" },
              ],
            },
            {
              label: "He calls $15: 92",
              parts: [
                { label: "Queens", share: 22, tone: "accent" },
                { label: "Sevens", share: 23, tone: "medium" },
                { label: "Pairs in the pocket, fours", share: 31, tone: "medium" },
                { label: "Hearts, 6-5", share: 24, tone: "draw" },
              ],
            },
          ],
          note: "Counted from: twos to nines, suited aces up to A-T, K-7 suited and up, the pretty suited cards, A-7 to A-T, K-T, K-J, Q-T, Q-J and J-T.",
        },
      ],
    },
    {
      id: "the-turn",
      title: "Turn: your go",
      table: { spot: wholeStory, at: { street: "turn", acts: 3 } },
      blocks: [
        {
          kind: "text",
          text: "The turn's the [7c]. He checks, you bet $30 into $57, and he calls.\n\nThe card first. Then the call. Say it before you tap anything.",
        },
        {
          kind: "question",
          question: {
            id: "turn-story",
            think: "read",
            concepts: ["range", "trips"],
            kind: "say",
            prompt: "What did the seven do to your list, what did $30 do to it, and what's left?",
            model:
              "The seven turned his sevens into trips, and nobody else got better. Then he only called. Some of the trips would have raised, so keep about half. The little pocket pairs and the fours mostly don't want to pay $30. So it's a queen, nines or eights, hearts, and a few sevens lying low.",
            points: [
              "You named the sevens as the group that moved",
              "You did the card before the call",
              "You trimmed the bottom: small pairs, fours",
              "You kept some sevens and didn't keep them all",
            ],
            explain:
              "About 61 hands: 20 queens, 19 hearts, 12 nines and eights, 7 sevens and three 6-5s. You don't need the numbers. You need the four groups, and roughly which are big.",
          },
        },
      ],
    },
    {
      id: "the-river",
      title: "River: finish it",
      table: { spot: wholeStory },
      blocks: [
        {
          kind: "text",
          text: "The river's the [Kd]. Before you've had time to look at it he puts out $30, into $117.\n\nThe card did two small things. The hearts missed, and four of them (K-J, K-T, K-9, K-8) made a pair of kings on the way past. Eleven of his hands beat you now, counting the sevens. About fifty don't.\n\nNow the bet.",
        },
        {
          kind: "question",
          question: {
            id: "who-bets-thirty",
            think: "read",
            concepts: ["bet-sizing-tell", "range"],
            kind: "sort",
            prompt: "He's first to act and he picks $30. Which of his hands pick that?",
            buckets: [
              { id: "often", label: "Plenty of these" },
              { id: "rarely", label: "Not many" },
            ],
            items: [
              {
                id: "queens",
                label: "Queens",
                hands: "QJ, QT, Q9s, Q8s",
                in: "rarely",
                why: "The king scared them. They check and hope you do too.",
              },
              {
                id: "misses",
                label: "Hearts and 6-5 that missed",
                hands:
                  "AhTh, Ah9h, Ah8h, Ah6h, Ah5h, Ah3h, Ah2h, JhTh, Jh9h, Jh8h, Th9h, Th8h, 9h8h, 8h6h, 6h5h, 6s5s, 6d5d, 6c5c",
                in: "often",
                why: "They can't win by checking, and $30 is as brave as they feel.",
              },
              {
                id: "kings",
                label: "Hearts with a king in them",
                hands: "KhJh, KhTh, Kh9h, Kh8h",
                in: "often",
                why: "Pleased, not certain. A small bet suits them.",
              },
              {
                id: "sevens",
                label: "Three sevens, the half that didn't raise",
                hands: "A7:0.5, K7s:0.5, 97s:0.5, 87s:0.5, 75s:0.5",
                in: "rarely",
                why: "They've waited two streets for this. When a rec's pleased, he asks for more than $30.",
              },
              {
                id: "pairs",
                label: "Nines and eights",
                hands: "99, 88",
                in: "rarely",
                why: "They've been looking for a way out since the turn.",
              },
            ],
            explain:
              "So the last sentence is: *“mostly hearts that missed, a few kings, now and then a seven.”* You need to win one time in six, and you win more often than not. Call, and you'll even know what you're about to see.",
          },
        },
      ],
    },
    {
      id: "four-beats",
      title: "The same four beats",
      blocks: [
        {
          kind: "compare",
          head: ["", "The card", "What he did"],
          rows: [
            ["Before the flop", "None yet", "Limped, called $12: no big hands"],
            ["[Qh 7h 4c]", "Queens, sevens, hearts, sets", "Called $15: no sets, no misses"],
            ["[7c]", "Sevens are trips", "Called $30: fewer trips, no small pairs"],
            ["[Kd]", "Hearts missed. A few kings", "Bet $30 first: misses, kings"],
          ],
        },
        {
          kind: "callout",
          tone: "key",
          title: "Start. Card. Action. Now.",
          text: "**Start** with a sentence before the flop. On each street, ask what the **card** did to it, then what their **action** took out. Finish with what they have **now**: three or four groups, and whether the big hands are still there.",
        },
        {
          kind: "text",
          text: "Then you know the shape, so you know what sort of decision it is. All middle: it's up to you to bet. Top down: how does your hand rank? Two ends: how many misses? That last river was two ends, and mostly the bottom one.",
        },
      ],
    },
    {
      id: "without-chips",
      title: "Practice on hands you folded",
      blocks: [
        {
          kind: "text",
          text: "It's hard to do this with $90 of your own in the middle, so don't learn it there. You'll fold most hands tonight. Pick **one** player who's still in, and tell their hand silently, street by street. If it gets to a showdown, you find out how you did.\n\nThe first night you'll lose the thread by the turn. That's normal. Three groups is plenty: hands that beat a decent pair, decent pairs, and hands that are still hoping.",
        },
        {
          kind: "question",
          question: {
            id: "wrong-groups",
            think: "read",
            concepts: ["range", "read"],
            kind: "choice",
            prompt:
              "You had him on a queen or hearts. He turns over pocket fives. What do you do with that?",
            options: [
              {
                id: "useless",
                label: "Decide it doesn't work: people play too strangely",
                verdict: "wrong",
                why: "You were wrong about one step. You know which one, because you said it.",
              },
              {
                id: "fix",
                label: "Find the street where you'd dropped fives, and change it for him",
                verdict: "best",
                why: "“He pays $30 on the turn with fives.” That's a real thing to know about somebody.",
              },
              {
                id: "luck",
                label: "Nothing. It was one hand out of sixty",
                verdict: "wrong",
                why: "If fives were on your list, fine. They weren't: you'd crossed them off.",
              },
            ],
            explain:
              "This is why you say it out loud. When you're wrong you can point at the sentence that was wrong, and the next time you play him your list is better than anyone else's.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Putting hands back",
          text: "On the river, with a big bet in front of you, hands you'd crossed off start to creep back in. “What if it *is* a set?” It might be. But you took sets out on the flop for a reason. Has the reason changed, or has the pot got bigger?",
        },
      ],
    },
    {
      id: "what-if",
      title: "Change one line of it",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "one-line",
            title: "Same story, different ending",
            start: {
              table: { spot: wholeStory },
              question: {
                id: "start",
                think: "choose",
                concepts: ["bet-sizing-tell", "pot-odds"],
                kind: "act",
                prompt: "$30 to call, $147 out there. You've told the story. So?",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You need 17%. Missed hearts alone get you past that.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "best",
                    why: "The king is only bad if he has one, and most of what he brought here doesn't.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.7,
                    verdict: "wrong",
                    why: "The misses go, and you hear from kings and sevens.",
                  },
                ],
                explain: "Two ends with a lot of misses in it. Middling hands call.",
              },
            },
            twists: [
              {
                id: "ninety",
                changes: "size",
                from: "start",
                say: "He bets $90 instead of $30.",
                table: { spot: bigFinish },
                question: {
                  id: "ninety",
                  think: "choose",
                  concepts: ["bet-sizing-tell", "trips"],
                  kind: "act",
                  prompt: "$90 to you. Everything before the river was the same.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "This is the number the sevens pick. You need 30%, and you'd get about 25.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You'd need his missed hearts to find $90. You've no reason to think he does that.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "Three sevens isn't folding.",
                    },
                  ],
                  explain:
                    "If you'd ever seen him fire big with nothing, call. On what you know, big from a rec who's been calling all hand is the hand he was waiting to show you.",
                },
                shift:
                  "The list of 61 is the same. A different part of it stepped forward: the size picked out the sevens and left the misses at home.",
              },
              {
                id: "heart-ace",
                changes: "cards",
                from: "start",
                say: "Back to $30. But your ace is the [Ah].",
                table: { spot: heartAce },
                question: {
                  id: "heart-ace",
                  think: "read",
                  concepts: ["blocker", "bluff-catcher"],
                  kind: "choice",
                  prompt: "What does the ace of hearts do to your story?",
                  options: [
                    {
                      id: "fewer-misses",
                      label: "He has fewer misses, and you still call",
                      verdict: "best",
                      why: "Seven of the eighteen had the ace of hearts in them. Eleven's still plenty for $30.",
                    },
                    {
                      id: "fold",
                      label: "He has fewer misses, so now it's a fold",
                      verdict: "wrong",
                      why: "It would matter a lot if it were close. At one win in six, it isn't.",
                    },
                    {
                      id: "better",
                      label: "He has fewer flushes, so it's an easier call",
                      verdict: "wrong",
                      why: "There aren't any flushes. The hearts missed, and those are the ones you beat.",
                    },
                  ],
                  explain:
                    "Your card took out hands you wanted to see. That's a small step in the wrong direction, from a long way inside.",
                },
                shift:
                  "The play's the same with less behind it. If he'd bet $90 and you'd been wavering, this is the card that would settle it, towards folding.",
              },
              {
                id: "turn-raise",
                changes: "action",
                from: "start",
                say: "Go back a street. On the [7c], instead of calling your $30, he makes it $90.",
                table: { spot: turnRaise },
                question: {
                  id: "turn-raise",
                  think: "choose",
                  concepts: ["trips", "check-raise"],
                  kind: "act",
                  prompt: "Which part of the list is this? Then: $60 more.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "The seven moved one group and that group just raised.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Two queens in the deck save you, and there's a river bet coming.",
                    },
                    {
                      id: "raise",
                      act: "allin",
                      verdict: "wrong",
                      why: "Queens fold and sevens don't. Wrong way round.",
                    },
                  ],
                  explain:
                    "Queens call. Hearts call. Nines call or fold. All of them had something easier to do than this, and you said who the seven helped before he'd even moved his chips.",
                },
                shift:
                  "Same first two sentences. Then one action took the list from 85 hands to about ten. That's how much a turn raise says, from someone who doesn't raise much.",
              },
            ],
            lesson:
              "You never went back to the start. You changed one sentence and read on from there.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Start. Card. Action. Now. In that order, every street.",
    "Three or four groups is enough, and say if the big hands are still in.",
    "Tell the hands you've folded. When they turn over something else, find the sentence that was wrong.",
  ],
  drills: [
    {
      id: "one-bad-line",
      table: { spot: nitEights },
      tags: tags(1, "turn", "out", ["nit"], { depth: "normal" }),
      questions: [
        {
          id: "broken",
          think: "read",
          concepts: ["line", "nit"],
          kind: "choice",
          prompt:
            "Your friend tells it like this. “He raised first in from up front, so big pairs and big cards. He bet the flop, and he does that with most of those. The eight paired, so now he's got a lot of eights. And he bet again, so A-K and A-Q have mostly stopped.” Where does it go wrong?",
          options: [
            {
              id: "start",
              label: "“Big pairs and big cards”",
              verdict: "wrong",
              why: "That's what a nit opens from there.",
            },
            {
              id: "eights",
              label: "“Now he's got a lot of eights”",
              verdict: "best",
              why: "Which ones? He never raised 9-8 or A-8 from up front. A card can only lift hands that were already there.",
            },
            {
              id: "flop",
              label: "“He does that with most of those”",
              verdict: "wrong",
              why: "Dry flop, one caller. Even a nit tries once with ace-king.",
            },
            {
              id: "stopped",
              label: "“A-K and A-Q have mostly stopped”",
              verdict: "wrong",
              why: "A second bet from a nit is a real hand. That's a good cut.",
            },
          ],
          explain:
            "The pair of eights on the board looks scary and does nothing for him. There's one combo of 8-8 left, and that's about it. What does beat your jacks is A-J, queens, kings and aces, and those were there from the first sentence.",
        },
      ],
    },
    {
      id: "say-it-three-times",
      table: { spot: kingsAlong },
      tags: tags(2, "river", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "start",
          think: "read",
          at: { street: "pre", acts: 2 },
          concepts: ["range"],
          kind: "say",
          prompt:
            "You raise to $10 with kings and an ordinary rec calls in the big blind. First sentence?",
          model:
            "Any pair up to jacks or so, suited aces, most pretty suited cards, two face cards. A quarter of the deck, maybe more. Probably no aces or queens, because most people do raise those.",
          points: [
            "Wide, and you still named groups",
            "You said something about the top",
            "You didn't say “anything”",
          ],
          explain: "Four seconds. The flop's not even out.",
        },
        {
          id: "flop",
          think: "read",
          at: { street: "flop", acts: 3 },
          concepts: ["range", "capped"],
          kind: "say",
          prompt:
            "Flop [Jd 9c 4d]. She check-calls your $12. The cards, then the call, then what's left.",
          model:
            "Jacks, nines, diamonds, Q-T, T-8 all got something. Sets and J-9 would mostly raise on a board like that. So she has a jack, a nine, a smaller pocket pair, or a draw. I don't want to see a diamond, an eight, a queen or a king.",
          points: [
            "You named the draws as well as the pairs",
            "You took the big hands off, and said why",
            "You said which turn cards you don't want",
          ],
          explain: "The last part is a bonus. If you got it, you've been doing the reading.",
        },
        {
          id: "turn",
          think: "read",
          at: { street: "turn", acts: 3 },
          concepts: ["range", "runout"],
          kind: "say",
          prompt: "Turn [8s]. She check-calls $30. Go on.",
          model:
            "The eight finished Q-T and T-7, gave 9-8 and J-8 two pair, and T-9 and J-T picked up more. She only called, and a straight would mostly raise with diamonds out. So: jacks, some nines, pairs with a straight draw, diamonds. A few two pairs I can't rule out.",
          points: [
            "You named at least one hand the eight helped",
            "You used the call to take some of those back out",
            "You kept the diamonds",
          ],
          explain:
            "If you left all the straights in, you're being careful. If you never mentioned them, go back and look at that eight.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["condensed", "value-target"],
          kind: "act",
          prompt: "River [2h]. She checks. All that talking was for this.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You just said “jacks and nines”. Those pay.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "fine",
              why: "Everything with a pair calls. Her jacks would have called double.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.52,
              verdict: "best",
              why: "All middle, and she's not going to bet it herself. Jacks and stubborn nines pay this.",
            },
          ],
          explain:
            "The deuce changed nothing and the diamonds missed. When she calls you're good about four times in five.",
        },
      ],
    },
    {
      id: "nobody-raised",
      table: { spot: limped, at: { street: "turn", acts: 0 } },
      tags: tags(2, "turn", "out", ["rec"], { depth: "normal", pot: "limped" }),
      questions: [
        {
          id: "start",
          think: "read",
          at: { street: "pre", acts: 3 },
          concepts: ["limp", "capped"],
          kind: "choice",
          prompt:
            "Everyone folds to the button, who limps. He's a rec. The small blind folds and you check. Opening sentence?",
          options: [
            {
              id: "wide",
              label: "“A third of the deck or more, and not the good part”",
              verdict: "best",
              why: "He'd have raised eights, A-T, K-Q from there. Everything else that costs $2 is in.",
            },
            {
              id: "trap",
              label: "“Careful. Limping the button is what traps do”",
              verdict: "wrong",
              why: "Up front, sometimes. On the button most people with aces want more than a dollar out of the small blind.",
            },
            {
              id: "nothing",
              label: "“Nothing. Nobody raised, so there's no read”",
              verdict: "wrong",
              why: "He had the best seat and didn't raise. That's a read.",
            },
          ],
          explain:
            "Limped pots have the longest lists in poker, so this habit is worth more there. Everybody else is saying “anything”.",
        },
        {
          id: "the-king",
          think: "read",
          concepts: ["range", "overcard"],
          kind: "choice",
          prompt:
            "You bet $4 on [9d 5c 2s] with [9h 7c] and he called. Now the [Kh]. How much did that card do for him?",
          options: [
            {
              id: "lot",
              label: "A lot. He limps every king there is",
              verdict: "wrong",
              why: "He limps them. Most of them folded a flop with no king on it.",
            },
            {
              id: "little",
              label: "A little: K-9, K-5, K-2, and a king-high that got curious",
              verdict: "best",
              why: "You're asking which kings called $4 on nine-five-deuce. Not many had a reason.",
            },
            {
              id: "none",
              label: "Nothing at all",
              verdict: "wrong",
              why: "For $4 he does peel now and then, and a few of his pairs had a king with them.",
            },
          ],
          explain:
            "The card is scary because *you* don't have it. Your nine is still good more often than not.",
        },
        {
          id: "bet-again",
          think: "choose",
          concepts: ["value-target"],
          kind: "act",
          prompt: "$13 in the middle and it's on you.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Not terrible. You'll give a free look to a lot of hands with six cards to beat you.",
            },
            {
              id: "eight",
              act: "bet",
              size: 0.62,
              verdict: "best",
              why: "Worse nines, fives, small pairs and draws are most of his list, and they call.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "What do you want to call $20 into $13? Only the kings will.",
            },
          ],
          explain: "If he raises, believe him: that's the K-9 you put on the list yourself.",
        },
      ],
    },
    {
      id: "same-line-two-people",
      whatIf: {
        id: "who-is-telling-it",
        title: "Call, call, check",
        start: {
          table: { spot: nitCallsTwice },
          question: {
            id: "nit",
            think: "read",
            concepts: ["nit", "condensed"],
            kind: "choice",
            prompt:
              "A nit called your raise from the big blind, called $12 on [Kd 8c 3h], called $30 on the [5s], and checked the [Jc]. Last sentence?",
            options: [
              {
                id: "short",
                label: "“A decent king, a pair he hates folding, now and then a set”",
                verdict: "best",
                why: "Two calls from him mean a real hand each time. It's a list of two or three dozen.",
              },
              {
                id: "any-pair",
                label: "“Any pair at all, and some ace-highs he got fond of”",
                verdict: "wrong",
                why: "He let second pair go somewhere around the $30.",
              },
              {
                id: "scared",
                label: "“Nothing. He's checking and giving up”",
                verdict: "wrong",
                why: "What nothing calls $42? Not his.",
              },
            ],
            explain:
              "Your ace-king is still ahead, and K-J just went past it. You're good a bit more than half the time, which isn't as comfortable as it looks.",
          },
        },
        twists: [
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "Exactly the same calls and the same check, from the station.",
            table: { spot: stationCallsTwice },
            question: {
              id: "station",
              think: "read",
              concepts: ["station", "range"],
              kind: "choice",
              prompt: "What's the last sentence now?",
              options: [
                {
                  id: "same",
                  label: "“A decent king, or a pair he hates folding”",
                  verdict: "wrong",
                  why: "He hates folding all of them.",
                },
                {
                  id: "wide",
                  label: "“Any king, any eight, sixes, a five, an ace he likes”",
                  verdict: "best",
                  why: "Two hundred hands, and yours beats more than four in five.",
                },
                {
                  id: "trap",
                  label: "“Strong. He's paid $42 to get here”",
                  verdict: "wrong",
                  why: "Eight-seven would have paid both of those bets, and so would sixes. Two calls from him don't need a strong hand.",
                },
              ],
              explain:
                "Every action's the same. The story is about eight times longer, and all the extra pages are hands you beat.",
            },
            shift:
              "The cards, the bets and the check didn't move. Each call cut the nit's list hard and barely marked the station's, so two streets later you're looking at different people.",
          },
        ],
        lesson: "The four beats are the same for everybody. The scissors aren't.",
      },
      questions: [],
      tags: tags(2, "river", "in", ["nit"], { depth: "normal" }),
    },
    {
      id: "two-stories-at-once",
      table: { spot: twoStories },
      tags: tags(3, "turn", "middle", ["nit", "whale"], { depth: "normal", multiway: true }),
      questions: [
        {
          id: "sort",
          think: "read",
          at: { street: "flop", acts: 4 },
          concepts: ["multiway", "range"],
          kind: "sort",
          prompt:
            "You raised, the nit called, the whale called. You bet $20 on [Ac 7h 4h] and both called again. Whose hand is each of these?",
          buckets: [
            { id: "nit", label: "The nit's" },
            { id: "whale", label: "The whale's" },
            { id: "neither", label: "Neither's" },
          ],
          items: [
            {
              id: "aq",
              label: "A-Q suited",
              in: ["nit", "whale"],
              why: "Either of them. It's a good part of the nit's short list, and two hands out of a hundred for the whale.",
            },
            {
              id: "a3",
              label: "A-3 offsuit",
              in: "whale",
              why: "An ace. He's never folded one.",
            },
            {
              id: "sevens",
              label: "7-7",
              in: ["nit", "whale"],
              why: "Either. It's a much bigger slice of the nit's list.",
            },
            {
              id: "kq",
              label: "K-Q with no heart",
              in: ["neither", "whale"],
              why: "The nit folded it. The whale might not have, on a good night.",
            },
            { id: "six-five", label: "6-5 of hearts", in: "whale" },
            {
              id: "aces",
              label: "A-A",
              in: "neither",
              why: "One combo with your ace and the board's gone, and both of them had a reason to raise it by now.",
            },
          ],
          explain:
            "Two lists, one board. Don't blend them into “somebody's got something”. The nit has a good ace or a set. The whale has an ace, a seven, a four or a dream.",
        },
        {
          id: "whose-bet",
          think: "predict",
          concepts: ["multiway", "nit"],
          kind: "choice",
          prompt:
            "Turn [2s], and the whale checks. You have ace-king. If you bet $60, whose call should worry you?",
          options: [
            {
              id: "whale",
              label: "The whale's. He could have anything, even 5-3",
              verdict: "wrong",
              why: "He could. He'd also call with A-3, 7-6 and any two hearts.",
            },
            {
              id: "nit",
              label: "The nit's. A third call from him is a short list",
              verdict: "best",
              why: "A-Q might fold by now. What doesn't is sevens and fours.",
            },
            {
              id: "same",
              label: "Both the same. A call's a call",
              verdict: "wrong",
              why: "One of them calls to win. The other one calls to see.",
            },
          ],
          explain:
            "Still bet: the whale is why you're here. Just know which of the two is telling you something.",
        },
      ],
    },
    {
      id: "nobody-chose",
      table: { spot: bomb },
      tags: tags(2, "flop", "in", ["rec"], { depth: "normal", pot: "bomb", multiway: true }),
      questions: [
        {
          id: "start",
          think: "read",
          at: { street: "flop", acts: 0 },
          concepts: ["range"],
          kind: "choice",
          prompt:
            "Bomb pot. Five of you put in $5 without looking, and here's the flop, [Kc 8d 4s]. What's the opening sentence?",
          options: [
            {
              id: "any",
              label: "“Any two cards. Nobody's told me a thing yet”",
              verdict: "best",
              why: "Nobody folded and nobody raised, so nothing's been cut. This is the one time “anything” is right.",
            },
            {
              id: "no-aces",
              label: "“No big pairs, or they'd have raised”",
              verdict: "wrong",
              why: "They weren't allowed to. Someone gets aces here as often as ever.",
            },
            {
              id: "kings",
              label: "“Somebody has a king, with five of us in”",
              verdict: "wrong",
              why: "More often than not nobody else does. Don't write it down as a fact.",
            },
          ],
          explain: "So the first person to put money in is telling you a lot more than usual.",
        },
        {
          id: "first-bet",
          think: "read",
          at: { street: "flop", acts: 2 },
          concepts: ["multiway", "bet-sizing-tell"],
          kind: "choice",
          prompt:
            "The big blind bets $15 into $25 with three people still to act behind. What's in it?",
          options: [
            {
              id: "king-up",
              label: "A king or better, most of the time",
              verdict: "best",
              why: "It has to get past everybody, and he knows somebody always has something.",
            },
            {
              id: "anything",
              label: "Still anything. It's a bomb pot",
              verdict: "wrong",
              why: "He was dealt anything. He didn't bet anything.",
            },
            {
              id: "steal",
              label: "A steal. Everyone has rubbish",
              verdict: "wrong",
              why: "Against one person, maybe. Against four, somebody's rubbish made a pair.",
            },
          ],
          explain: "One action, and the longest list there is becomes a fairly short one.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["multiway", "pot-odds"],
          kind: "act",
          prompt: "Two folds. You have [Ah 8h] on the button. $15 to you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You're behind nearly every king, and the small blind is still there.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "It's right about at the price, 27%, if he does this with an eight as well. You won't enjoy the turn.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.7,
              verdict: "wrong",
              why: "Worse eights fold and kings don't.",
            },
          ],
          explain:
            "Second pair with an ace feels like a lot with random cards going round. It was a lot, until somebody bet into four people.",
        },
      ],
    },
    {
      id: "the-station-wakes",
      table: { spot: stationWakes },
      tags: tags(2, "river", "in", ["station"], { depth: "normal" }),
      questions: [
        {
          id: "before",
          think: "read",
          at: { street: "turn", acts: 3 },
          concepts: ["station", "range"],
          kind: "choice",
          prompt:
            "He's a station. He called $15 on [Kh 9s 4c] and $35 on the [7d]. Best sentence going into the river?",
          options: [
            {
              id: "pairs",
              label: "“Any pair, any draw. The big ones are in there too”",
              verdict: "best",
              why: "His sets call as well, so nothing's come off the top.",
            },
            {
              id: "kings",
              label: "“A king. You don't pay $50 with less”",
              verdict: "wrong",
              why: "You don't. He does it with a nine and with a four.",
            },
            {
              id: "capped",
              label: "“One pair. He'd have raised anything better”",
              verdict: "wrong",
              why: "He hasn't raised since you sat down. You can't use a raise he doesn't make.",
            },
          ],
          explain: "Long list, top still on. Your ace-king beats most of it easily.",
        },
        {
          id: "raise",
          think: "read",
          concepts: ["station", "trips"],
          kind: "choice",
          prompt: "River [7s]. You bet $60 and he makes it $150. What happened to all those pairs?",
          options: [
            {
              id: "still-there",
              label: "Still there. He's got a king and he's excited",
              verdict: "wrong",
              why: "In all this time he hasn't raised a king once.",
            },
            {
              id: "gone",
              label: "Gone, all of them. It's a full house, or near enough",
              verdict: "best",
              why: "His pairs call. You've watched them. This is a hand that doesn't.",
            },
            {
              id: "bluff",
              label: "He missed something and he's stealing",
              verdict: "wrong",
              why: "It doesn't occur to him that people fold.",
            },
          ],
          explain:
            "Two hundred hands down to about a dozen, in one move. Some actions trim. This one takes the whole list except the very top.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["station"],
          kind: "act",
          prompt: "$90 more, for a pot of $331.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 21% and against this you have close to none.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Great price, for a look at 9-9 or seven-something.",
            },
          ],
          explain:
            "It's the best fold in poker, because it's the cheapest read in poker. Bet all day, and stop when he wakes up.",
        },
      ],
    },
    {
      id: "all-of-it",
      table: { spot: regStops },
      tags: tags(3, "river", "in", ["reg"], { depth: "normal" }),
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["range", "line", "showdown-value"],
          kind: "say",
          prompt:
            "A decent reg raised, bet $10 on [Jd 7c 3s], bet $30 on the [Qh], and checked the [4c]. You called with [As Jh] all the way. No help this time: the whole thing, in one go.",
          model:
            "He opened the cutoff, so a wide list of good and pretty hands. He bets most flops, so nothing changed. The queen helped A-Q, K-Q and Q-T, and gave K-T and T-9 a straight draw, and he bet again: queens, big pairs, draws, a few others. The four's a blank. A reg would bet a good queen or better again, so the check leaves weak queens, jacks, tens, ace-king and draws that missed.",
          points: [
            "You started before the flop",
            "You said the small flop bet didn't cut much",
            "The queen helped somebody, and you said who",
            "You used the river check to take out his best hands",
          ],
          explain:
            "If you got three of the four, you can do this at a table. The missing one is your homework for Friday.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["showdown-value", "value-target"],
          kind: "act",
          prompt: "$103 out there. He's checked to you.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You win about seven times in ten as it is. His misses won't pay you and his queens will.",
            },
            {
              id: "thin",
              act: "bet",
              size: 0.34,
              verdict: "fine",
              why: "It comes out about level. Tens might look you up, and so might Q-T.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Name a worse hand that calls it.",
            },
          ],
          explain:
            "You're ahead of his list and behind what calls. From a station you'd bet this without thinking.",
        },
      ],
    },
  ],
};
