import type { Spot } from "../../../spot";
import type { Lesson } from "../../types";
import { threeClubs, threeClubsAce, threeClubsNoFlush, threeClubsTopPair } from "./spots";

const setFlushRiver: Spot = {
  id: "facing-bets.set-flush-river",
  hero: "BTN",
  cards: "7d 7s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 7h 4c", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "Jh", acts: "BB allin" },
  },
};
const whaleKings: Spot = {
  id: "facing-bets.king-queen-whale-bets",
  stack: 300,
  hero: "BTN",
  cards: "Ks Qd",
  villains: {
    BB: {
      type: "whale",
      notes: "Bets when it occurs to them. Showed K-6 and T-9 after betting rivers tonight.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 9d 4s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "7h", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "2c", acts: "BB bet 60" },
  },
};
const heartsMissed: Spot = {
  id: "facing-bets.eights-hearts-missed",
  stack: 300,
  hero: "BB",
  cards: "Ts 8s",
  villains: { CO: { type: "reg" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kh 8h 4c", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "Ac", acts: "BB check, CO bet 30, BB call" },
    river: { card: "3d", acts: "BB check, CO bet 70" },
  },
};
const nitAces: Spot = {
  id: "facing-bets.aces-nit-river",
  stack: 300,
  hero: "CO",
  cards: "Ad As",
  villains: { BB: { type: "nit", notes: "Four hours in, hasn't been the first to bet a river." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Td 9c 4s", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "8h", acts: "BB check, CO bet 35, BB call" },
    river: { card: "Tc", acts: "BB bet 100" },
  },
};
const straightDraws: Spot = {
  id: "facing-bets.nines-straights-missed",
  hero: "BTN",
  cards: "9s 9d",
  villains: {
    CO: {
      type: "reg",
      notes:
        "Showed a missed draw after betting a river an hour ago. Somebody had to call to see it.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Jd Tc 4s", acts: "CO bet 12, BTN call" },
    turn: { card: "2h", acts: "CO bet 30, BTN call" },
    river: { card: "2c", acts: "CO bet 65" },
  },
};
/** A small flush when the board pairs: it still beats a lot of what bets. */
const smallFlush: Spot = {
  id: "facing-bets.seven-six-small-flush",
  hero: "BTN",
  cards: "7h 6h",
  villains: { BB: { type: "rec", notes: "Bets three of a kind as if it might evaporate." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh 9h 3s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "9s", acts: "BB bet 60" },
  },
};
const smallLead: Spot = {
  id: "facing-bets.ace-jack-small-river-bet",
  hero: "BTN",
  cards: "Ah Jd",
  villains: {
    BB: { type: "rec", notes: "Bet $25 on an earlier river with king-ten on a king, and said so." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Js 8d 4c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "6h", acts: "BB check, BTN bet 28, BB call" },
    river: { card: "2s", acts: "BB bet 30" },
  },
};
export const whatYouBeat: Lesson = {
  id: "facing-bets.what-you-beat",
  title: "What do I actually beat?",
  asks: "Of the hands *betting*, which lose to mine?",
  summary: "Not the hands they could hold. The hands making this bet.",
  teaches: ["bluff-catcher"],
  steps: [
    {
      id: "a-lead-into-clubs",
      title: "Three clubs, and they bet into you",
      table: { spot: threeClubs, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "$1/$2. You raise to $10 on the button with [Ah 8h] and a loose rec calls from the big blind. The flop is [Jc 8c 6c]. They don't wait for you. They bet $10 into $21.",
        },
        {
          kind: "question",
          question: {
            id: "who-leads",
            think: "read",
            concepts: ["donk-bet", "monotone"],
            kind: "choice",
            prompt:
              "Somebody bets into the raiser on three clubs. What's the most natural hand for that?",
            options: [
              {
                id: "flush",
                label: "A flush already",
                verdict: "wrong",
                why: "Possible. But a made flush has nothing to hurry about, and plenty of people check it and let you bet.",
              },
              {
                id: "pair-club",
                label: "A pair with a club next to it, like [Kc Jd]",
                verdict: "best",
                why: "It likes its hand, it's scared of the next club, and it's half hoping for that club too.",
              },
              {
                id: "nothing",
                label: "Nothing at all. A flush board is easy to represent",
                verdict: "wrong",
                why: "That's how you think. Most people betting into three clubs own at least one.",
              },
            ],
            explain:
              "You have second pair with an ace and it's $10 to win $31. Call. But hold on to the picture: *a pair and a club*. It matters a lot in three minutes.",
          },
        },
      ],
    },
    {
      id: "three-answers",
      title: "Then $20. Then $40.",
      table: { spot: threeClubs },
      blocks: [
        {
          kind: "text",
          text: "The turn's the [3d] and they bet $20. It's a closer call than the flop was. You need 25%, and you've got a bit more, because nervous little pairs and the bare [Ac] are still betting at this price. You call. The river's the [2s] and they bet $40. The pot's $121 and you have a pair of eights.\n\nHere's the question for this whole business of facing bets. **Of the hands making this bet, which ones lose to mine?** It has three possible answers.\n\n- **Some of the good ones.** They're betting a worse hand for value. That's an easy call, sometimes a raise.\n- **Only the ones with nothing.** Now your hand is a {bluff-catcher}. It wins when they're bluffing and at no other time.\n- **None of them.** Fold. It doesn't matter how cheap it is.",
        },
        {
          kind: "question",
          question: {
            id: "which-answer",
            think: "read",
            concepts: ["bluff-catcher", "value-target"],
            kind: "choice",
            prompt: "$40, after $10 and $20. What's your pair of eights?",
            options: [
              {
                id: "value",
                label: "Ahead of some of what they bet for value",
                verdict: "wrong",
                why: "Name one. It would have to be somebody who thought a pair of sixes was worth three bets.",
              },
              {
                id: "catcher",
                label: "A bluff-catcher",
                verdict: "best",
                why: "Flushes, two pair, sets, jacks: all better. You win when there's nothing there.",
              },
              {
                id: "nothing",
                label: "Beating nothing at all",
                verdict: "wrong",
                why: "There are missed hands that could be here, a nine-seven with a club for one. So it isn't zero.",
              },
            ],
            explain:
              "A bluff-catcher isn't a kind of hand. It's what your hand turns into when nobody worse is betting for value. Once that happens, how pretty it is stops mattering, and the only question left is how much rubbish is in there.",
          },
        },
      ],
    },
    {
      id: "what-missed-means",
      title: "“Missed clubs” is about the past",
      table: { spot: threeClubs },
      blocks: [
        {
          kind: "text",
          text: "So what's your list? Most people say “missed flush draws” and reach for a chip.\n\nBut that phrase is about what they were *hoping* for. You need to know what they're *holding*. A flush draw only needs one club here, and the other card can be anything. Quite often it's a jack.",
        },
        {
          kind: "question",
          question: {
            id: "one-club-hands",
            think: "read",
            concepts: ["flush-draw", "combo", "bluff-catcher"],
            kind: "sort",
            prompt:
              "All of these had exactly one club, and no fourth club came. Who wins against [Ah 8h]?",
            buckets: [
              { id: "them", label: "They still win" },
              { id: "you", label: "You win" },
            ],
            items: [
              {
                id: "jacks",
                label: "A jack and a club: [Ac Jd], [Kc Jh], [Qc Js], [Tc Jd]",
                hands: "AcJh, AcJd, AcJs, KcJh, KcJd, KcJs, QcJh, QcJd, QcJs, TcJh, TcJd, TcJs",
                in: "them",
                why: "They “missed” into a pair of jacks.",
              },
              {
                id: "eights",
                label: "An eight or six and a club: [Kc 8d], [9c 8s], [Ac 6d]",
                hands:
                  "Kc8s, Kc8d, Qc8s, Qc8d, Tc8s, Tc8d, 9c8s, 9c8d, 8s7c, 8d7c, Ac6s, Ac6d, Ac6h",
                in: "you",
              },
              {
                id: "straighty",
                label: "9-7 and T-9 with a club",
                hands: "9c7d, 9c7h, 9c7s, 9d7c, 9s7c, 9h7c, Tc9d, Tc9h, Tc9s, Td9c, Ts9c, Th9c",
                in: "you",
              },
              {
                id: "bare-ace",
                label: "The bare ace: [Ac Kd], [Ac Qh], [Ac Ts]",
                hands: "AcKd, AcKh, AcKs, AcQd, AcQh, AcQs, AcTd, AcTh, AcTs",
                in: "you",
              },
            ],
            explain:
              "Twelve of the 46 missed the flush and still beat you. And look at the ones you do beat. How many of them would put in a third bet?",
          },
        },
      ],
    },
    {
      id: "count-it",
      title: "Now put them back in the bet",
      table: { spot: threeClubs },
      blocks: [
        {
          kind: "text",
          text: "Go through your 34 one group at a time.\n\n**Kings-and-eights, ace-six.** They have a small pair. A pair like that led the flop because it was nervous. By the river it checks and hopes to win for free.\n\n**The bare ace.** It could be a bluff, and against some people it is. This rec hasn't shown you one.\n\n**9-7 and T-9.** Nothing at all, and no way to win without betting. If there's a bluff, it lives here.",
        },
        {
          kind: "math",
          title: "What's left",
          lines: [
            {
              say: "Their side: flushes, two pair and sets, a jack with a club",
              sum: "20 + 14 + 12",
              is: 46,
            },
            { say: "Your side, if they fire all the 9-7s and T-9s", sum: "6 + 6", is: 12 },
            { say: "How often you're good", sum: "12 / (46 + 12)", is: 21, unit: "%" },
            { say: "How often you have to be", sum: "40 / (121 + 40)", is: 25, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "river-move",
            think: "choose",
            concepts: ["bluff-catcher", "pot-odds"],
            kind: "act",
            prompt: "$40 to call.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Even giving them every nine-seven, you're a bit short. And they won't bet every nine-seven.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It's close. If you'd seen this person fire a bare ace of clubs, that's nine more bluffs and it's a call.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "A rec who's bet all three streets isn't folding a flush, and the nine-sevens were losing anyway.",
              },
            ],
            explain:
              "The trap was the word “draws”. Counting every club that missed as yours, you'd have had 46 hands on your side and an easy call. Take out the twelve that beat you and the 22 that check, and there are twelve.",
          },
        },
      ],
    },
    {
      id: "rank-does-not-matter",
      title: "A set can be a bluff-catcher too",
      table: { spot: setFlushRiver },
      blocks: [
        {
          kind: "text",
          text: "$1/$2. You flopped a set of sevens. They check and call $15, check and call $35. The third heart lands on the river, and before you can do anything they push in their last $140. It's into $121.",
        },
        {
          kind: "question",
          question: {
            id: "set-is",
            think: "read",
            concepts: ["bluff-catcher", "set"],
            kind: "choice",
            prompt: "Which hands that lose to three sevens would shove here?",
            options: [
              {
                id: "kj",
                label: "King-jack. They just made two pair",
                verdict: "wrong",
                why: "It exists: nine combos. But it's looking at three hearts as well, and mostly it checks or calls. It doesn't leap in.",
              },
              {
                id: "kings",
                label: "Any good king that thinks you're bluffing",
                verdict: "wrong",
                why: "A king that thinks you're bluffing checks and lets you. It has no reason to bet.",
              },
              {
                id: "almost",
                label: "Almost none, unless this person bluffs",
                verdict: "best",
                why: "There are 17 suited hearts here that would do it with a smile. Your set beats only the hands with no business shoving.",
              },
            ],
            explain:
              "Three sevens beat most of what they *have*. They beat very little of what they *shove*. So this set is doing the same job as a pair of eights would: hoping for a bluff. You need 35%, and against this person you haven't got it. Fold, and be annoyed later.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Ask it about the bet",
          text: "“I've got a set” isn't an answer to “what do I beat?”. The answer has *their* hands in it: “I beat king-jack, if king-jack would do this.”",
        },
      ],
    },
    {
      id: "straights-miss-cleaner",
      title: "Which draws really miss?",
      blocks: [
        {
          kind: "text",
          text: "Some boards leave more rubbish behind than others.\n\nA straight draw is made of two cards near each other, both busy. When it misses there's usually nothing in the hand. A flush draw only cares about the suit, so the cards can be any size: an ace, or the king that just paired.",
        },
        {
          kind: "compare",
          head: ["Flop, then turn and river", "Draws that missed", "Now they have"],
          rows: [
            ["[Jd Tc 4s], [2h], [2c]", "K-Q, Q-9, 9-8, 8-7", "Nothing, all of them"],
            ["[Kh 8h 4c], [Ac], [3d]", "[Qh Jh], [Th 9h], [7h 6h]", "Nothing"],
            ["Same again", "[Ah Qh], [Ah Th], [Ah 5h]", "A pair of aces"],
          ],
          note: "Of 20 suited heart draws a raiser could have on that second board, ten end up with an ace.",
        },
        {
          kind: "question",
          question: {
            id: "cleaner",
            think: "read",
            concepts: ["bluff-catcher", "open-ender", "flush-draw"],
            kind: "choice",
            prompt:
              "You have a pair of nines on each river below, and the same person makes the same bet. All the draws missed. Where would you rather call?",
            options: [
              {
                id: "jt",
                label: "[Jd Tc 4s 2h 2c]",
                verdict: "best",
                why: "The draws were king-queen, nine-eight, eight-seven. You beat every one of them.",
              },
              {
                id: "hearts",
                label: "[Ah Js 6h 8d 2s]",
                verdict: "wrong",
                why: "Any heart draw with a jack, an eight or a deuce in it paired. Some of the rest are king-high and will just check. Your list is shorter than it looks.",
              },
              {
                id: "clubs",
                label: "[Kc Tc 6c 3d 2h]",
                verdict: "wrong",
                why: "On three clubs, one-club hands that kept going usually had a pair to go with it. Many of those pairs are kings and tens.",
              },
            ],
            explain:
              "When you hear yourself say “all the draws missed”, picture three of them face up. If two are paired, your bluff-catcher is catching fewer bluffs than you think.",
          },
        },
      ],
    },
    {
      id: "the-easy-kind",
      title: "The easy kind",
      table: { spot: whaleKings },
      blocks: [
        {
          kind: "text",
          text: "Don't turn every river bet into detective work. You have [Ks Qd] on [Kc 9d 4s 7h 2c]. The whale called twice and now bets $60 into $121. They've turned over king-six and ten-nine after betting rivers tonight.",
        },
        {
          kind: "question",
          question: {
            id: "whale-value",
            think: "read",
            concepts: ["value-bet", "whale"],
            kind: "sort",
            prompt: "Which of the hands this whale would bet do you beat?",
            buckets: [
              { id: "you", label: "You beat it" },
              { id: "them", label: "It beats you" },
            ],
            items: [
              {
                id: "kings",
                label: "K-J, K-T, and suited K-8 down to K-3",
                hands: "KJ, KT, K8s, K6s, K5s, K3s",
                in: "you",
              },
              {
                id: "nines",
                label: "A-9, and T-9, J-9, Q-9 suited",
                hands: "A9, Q9s, J9s, T9s",
                in: "you",
              },
              { id: "two-pair", label: "K-9, K-7, K-4, K-2", hands: "K9, K7, K4, K2", in: "them" },
              {
                id: "big",
                label: "A-K, 9-9, 7-7, 4-4, 2-2",
                hands: "AK, 99, 77, 44, 22",
                in: "them",
              },
            ],
            explain:
              "About half and half, and you need 25%. There isn't a single bluff in that list and it's still a clear call. Top pair beating worse value. Put the $60 in and save the hard thinking for later.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Back to the clubs",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "clubs",
            title: "Bet, bet, bet into you",
            start: {
              table: { spot: threeClubs },
              question: {
                id: "start",
                think: "read",
                concepts: ["bluff-catcher"],
                kind: "choice",
                prompt: "[Ah 8h], $10, $20, $40. Which of these is on *your* side of the list?",
                options: [
                  {
                    id: "acj",
                    label: "[Ac Jh]",
                    verdict: "wrong",
                    why: "Missed the flush, made a pair of jacks on the flop.",
                  },
                  {
                    id: "nc7",
                    label: "[9c 7d]",
                    verdict: "best",
                    why: "Straight draw and a club, and now nine-high.",
                  },
                  {
                    id: "kc8",
                    label: "[Kc 8d], every time",
                    verdict: "wrong",
                    why: "You beat it, but it has a pair of eights. It isn't betting a third time with that.",
                  },
                ],
                explain: "It has to lose to you *and* be willing to bet. Nine-seven does both.",
              },
            },
            twists: [
              {
                id: "no-flush",
                changes: "board",
                from: "start",
                say: "Same bets, but the flop was [Jc 8d 6h]. No flush was ever possible.",
                table: { spot: threeClubsNoFlush },
                question: {
                  id: "no-flush",
                  think: "read",
                  concepts: ["bluff-catcher", "open-ender"],
                  kind: "choice",
                  prompt:
                    "They bet $10, $20 and $40 on [Jc 8d 6h 3d 2s]. What's happened to your side of the list?",
                  options: [
                    {
                      id: "shorter",
                      label: "Shorter. There were no flush draws to miss",
                      verdict: "wrong",
                      why: "There are plenty of straight draws, and those miss properly.",
                    },
                    {
                      id: "same",
                      label: "About the same",
                      verdict: "wrong",
                      why: "Before, 9-7 and T-9 needed a club to keep going. Now all sixteen of each belong here.",
                    },
                    {
                      id: "longer",
                      label: "Longer. 9-7 and T-9 in any suits, all missed",
                      verdict: "best",
                      why: "And their side is shorter too: twenty flushes have gone.",
                    },
                  ],
                  explain:
                    "Both columns moved your way. Now it really does come down to whether this person fires a nine-seven three times. That's not a question about cards, so it gets its own lesson.",
                },
                shift:
                  "Your hand still beats exactly one kind of thing: nothing. There's just a lot more nothing about.",
              },
              {
                id: "ace-of-clubs",
                changes: "cards",
                from: "start",
                say: "Three clubs again. You have [Ac 8h], with the big club in your hand.",
                table: { spot: threeClubsAce },
                question: {
                  id: "ace-of-clubs",
                  think: "read",
                  concepts: ["blocker", "bluff-catcher"],
                  kind: "choice",
                  prompt: "What does the [Ac] do for a call?",
                  options: [
                    {
                      id: "helps",
                      label: "Helps. They can't have the best flush now",
                      verdict: "fine",
                      why: "Against somebody who'd never fire the bare ace, that's right, and it's enough: 21% becomes 26%, over the price. What else can't they have, though?",
                    },
                    {
                      id: "both",
                      label: "Takes from both sides, so it depends who's betting",
                      verdict: "best",
                      why: "Nine flushes go, and so does the bare-ace bluff, which was the most natural one on the board.",
                    },
                    {
                      id: "hurts",
                      label: "Nothing. A blocker only matters when you're bluffing",
                      verdict: "wrong",
                      why: "Your cards take away their hands whoever's betting. It's worth checking which ones.",
                    },
                  ],
                  explain:
                    "Against someone who never fires the bare ace, you go from 21% to about 26%, and a fold turns into a thin call. Against someone who does, you drop from about 31% to 26%, and an easy call turns into a thin one. The same card, helping and hurting, depending on who's sitting there.",
                },
                shift:
                  "You still only beat nothing. The {blocker} moved the counts by five points. That close to the price, five points matter, and you'd need to know the person to know which way they go.",
              },
              {
                id: "top-pair",
                changes: "cards",
                from: "start",
                say: "You have [Js Ts]. That's **top** pair.",
                table: { spot: threeClubsTopPair },
                question: {
                  id: "top-pair",
                  think: "read",
                  concepts: ["bluff-catcher", "kicker"],
                  kind: "choice",
                  prompt:
                    "How many more of the hands that bet all three streets do you beat, compared with the eights?",
                  options: [
                    {
                      id: "many",
                      label: "Quite a few: all the eights and sixes",
                      verdict: "wrong",
                      why: "You beat those with eights as well, and they weren't betting the river.",
                    },
                    {
                      id: "jacks",
                      label: "The jacks with a club",
                      verdict: "wrong",
                      why: "A-J, K-J and Q-J beat you on the kicker. J-T splits it.",
                    },
                    {
                      id: "none",
                      label: "Next to none",
                      verdict: "best",
                      why: "The new hands you beat are ones that would have checked.",
                    },
                  ],
                  explain:
                    "Top pair feels like a different hand. Against this bet it's the same bluff-catcher, winning against the same nine-sevens. If the eights were a fold, so is this, give or take a chop.",
                },
                shift:
                  "Your hand jumped a whole pair and the decision hardly moved. That's how you know it's a bluff-catcher.",
              },
            ],
            lesson:
              "The board changed the list. The blocker nudged it. Moving from second pair to top pair did nothing. Look at theirs, not yours.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Which hands making *this bet* lose to mine? Some of the good ones, only the rubbish, or none.",
    "If you only beat rubbish, a set and a pair of eights are doing the same job.",
    "Turn the “missed draws” face up. If they've got a pair, they didn't miss.",
    "Straight draws miss cleaner than flush draws.",
  ],
  drills: [
    {
      id: "three-boxes",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["bluff-catcher", "value-bet"],
          kind: "sort",
          prompt: "A river bet in each of these. What does your hand beat?",
          buckets: [
            { id: "value", label: "Some worse value" },
            { id: "bluffs", label: "Only bluffs" },
            { id: "none", label: "Nothing betting" },
          ],
          items: [
            {
              id: "station",
              label: "A-K on K-9-5-3-2, a whale bets a third of the pot",
              in: "value",
              why: "Any king, some nines, a mood.",
            },
            {
              id: "nit",
              label: "K-K on Q-J-T-4-4, a nit raises your river bet",
              in: "none",
              why: "Ace-king, nine-eight, sets, fours. You won't find many nits raising worse than kings here.",
            },
            {
              id: "reg",
              label: "7-7 on J-8-4-4-2, a reg fires all three streets",
              in: "bluffs",
              why: "Nobody bets sixes for value here. Ten-nine and queen-ten might be bluffing.",
            },
            {
              id: "flush",
              label: "A set with three spades out, a loose reg shoves the river",
              in: "bluffs",
            },
            {
              id: "rec",
              label: "A-J on J-T-6-2-2, a loose rec bets half the pot",
              in: "value",
              why: "K-J, Q-J, and some tens when they feel lucky.",
            },
            {
              id: "straight",
              label: "A-A on 9-8-7-6-2, a station bets out for the first time tonight",
              in: "none",
              why: "Any five or ten. A station betting isn't an idea they had.",
            },
          ],
          explain:
            "Notice that kings and aces are in the worst box and seven-seven isn't. The box is about who's betting, and what they'd bet.",
        },
      ],
    },
    {
      id: "which-made-a-pair",
      table: { spot: heartsMissed },
      tags: {
        level: 1,
        players: ["reg"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "pairs",
          think: "read",
          concepts: ["flush-draw", "bluff-catcher"],
          kind: "pick",
          prompt:
            "You have [Ts 8s]. They had a heart draw on the flop and the hearts didn't come. Which of these beat you anyway?",
          options: [
            { id: "aq", label: "[Ah Qh]", right: true, why: "The turn gave them a pair of aces." },
            { id: "a5", label: "[Ah 5h]", right: true, why: "Same." },
            { id: "qj", label: "[Qh Jh]", right: false },
            {
              id: "54",
              label: "[5h 4h]",
              right: false,
              why: "A pair of fours. You win, though it's a hand that might not bet.",
            },
            { id: "76", label: "[7h 6h]", right: false },
          ],
          explain:
            "There are about 20 suited heart draws that could have come this way, and ten of them have an ace. That card on the turn quietly took half your list.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher", "scare-card"],
          kind: "act",
          prompt: "Third pair now. The reg has bet $12, $30, and now $70 into $105.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "The ace and the king are both in their half of the deck, and the draws you were counting on have aces in them.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd need 28%, from a handful of queen-jacks and seven-sixes against all their aces and kings.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "They've got plenty of aces and kings that aren't going anywhere.",
            },
          ],
          explain:
            "A pair of eights was a fine call on the flop. The [Ac] improved a big share of the hands you were beating, so what's left on your side is thin. Against a reg who fires every missed draw it gets close; most don't.",
        },
      ],
    },
    {
      id: "ace-jack-small-bet",
      table: { spot: smallLead },
      tags: {
        level: 1,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "name-one",
          think: "read",
          concepts: ["value-bet", "kicker"],
          kind: "pick",
          prompt:
            "They called $12 and $28, and now they put $30 into $101 on [Js 8d 4c 6h 2s]. Which of these bet for value and lose to your [Ah Jd]?",
          options: [
            { id: "kj", label: "[Kc Jh]", right: true, why: "Top pair, worse {kicker}." },
            { id: "jt", label: "[Jc Tc]", right: true },
            {
              id: "j8",
              label: "[Jh 8h]",
              right: false,
              why: "For value, yes. It's two pair, so it beats you.",
            },
            {
              id: "t9",
              label: "[Th 9h]",
              right: false,
              why: "You beat it, but it missed. If it bets, that's a bluff.",
            },
          ],
          explain:
            "If you can name one quickly, and this person really does bet it, you aren't catching a bluff. You're just ahead of some of it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "value-target"],
          kind: "act",
          prompt: "$30 to call. $131 out there.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 19%, against somebody who bets a jack this way.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "More worse jacks than two pairs, for less than a third of the pot.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.4,
              verdict: "fine",
              why: "King-jack may well sigh and pay $95. So does the eight-six that got there on the turn, and it doesn't sigh.",
            },
          ],
          explain:
            "About 28 worse jacks and 22 better hands, before you ask why the better ones bet so little. Most people with two pair want more than $30 for it.",
        },
      ],
    },
    {
      id: "does-rank-matter",
      tags: { level: 2 },
      questions: [
        {
          id: "rank",
          think: "read",
          concepts: ["bluff-catcher"],
          kind: "choice",
          prompt:
            "A nit check-calls twice on [Qd 8d 3s 6c]. The river's the [2d] and they bet the pot. You could have [Qs Js], [As Ad] or [8s 8h]. Which one do you call with?",
          options: [
            {
              id: "eights",
              label: "The set, but not the other two",
              verdict: "wrong",
              why: "What does the set beat that the aces don't? Two pair, and this nit isn't betting two pair for the pot when the flush gets there.",
            },
            {
              id: "aces",
              label: "The aces: they have a diamond, so a flush is less likely",
              verdict: "wrong",
              why: "One diamond trims a few flushes. It doesn't create a bluff.",
            },
            {
              id: "none",
              label: "None of them",
              verdict: "best",
              why: "They all beat the same thing, a nit's bluffs, and there aren't enough of those to go round.",
            },
          ],
          explain:
            "When only bluffs are worse, hands from top pair up to a set are worth about the same. That sounds wrong until you list what's betting: flushes, flushes, and the occasional flush.",
        },
      ],
    },
    {
      id: "small-flush",
      table: { spot: smallFlush },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who-leads",
          think: "read",
          concepts: ["trips", "value-bet"],
          kind: "sort",
          prompt:
            "You made a small flush on the turn. The river's the [9s], which pairs the board, and they bet $60 into $105. Here's what might do that. How does [7h 6h] stand?",
          buckets: [
            { id: "you", label: "You beat it" },
            { id: "them", label: "It beats you" },
          ],
          items: [
            {
              id: "trips",
              label: "Three nines: A-9, T-9, and suited nines",
              hands: "A9, Q9s, J9s, T9s, T9o, 98s, 97s",
              in: "you",
            },
            { id: "boats", label: "K-9, 9-9, 3-3, 2-2", hands: "K9, 99, 33, 22", in: "them" },
            {
              id: "flushes",
              label: "A bigger flush",
              hands: "AhQh, AhJh, AhTh, Ah8h, Ah5h, Ah4h, QhJh, QhTh, JhTh, Jh8h, Th8h",
              in: "them",
            },
          ],
          explain:
            "24 each way. With the set of sevens, the hearts arrived and nothing worse wanted to bet. Here somebody with a nine has just made the best hand they've had all night, and they'd like to be paid for it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "value-bet"],
          kind: "act",
          prompt: "$60 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 27%. The nines alone are half of it.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You beat hands that are betting for value. No bluffs required.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "The nines start folding and the full houses don't. You'd be charging the wrong half.",
            },
          ],
          explain:
            "The board's just as frightening as the one that made you fold a set. What changed is that people love betting three of a kind. If this were a nit who'd check trips on a flush board, the good half disappears and so does the call.",
        },
      ],
    },
    {
      id: "aces-fold",
      table: { spot: nitAces },
      tags: {
        level: 2,
        players: ["nit"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "list",
          think: "read",
          concepts: ["nit", "trips"],
          kind: "sort",
          prompt:
            "The nit called $15 on [Td 9c 4s], called $35 on the [8h], and leads $100 on the [Tc]. Sort what they could have.",
          buckets: [
            { id: "bets", label: "Bets $100" },
            { id: "checks", label: "Checks the river" },
          ],
          items: [
            { id: "tens", label: "A-T, K-T suited, J-T suited", hands: "AT, KTs, JTs", in: "bets" },
            { id: "boats", label: "9-9, 8-8, 4-4", hands: "99, 88, 44", in: "bets" },
            {
              id: "straights",
              label: "Q-J suited, 7-6 suited",
              hands: "QJs, 76s",
              in: "bets",
              why: "Q-J has a straight, eight to queen. 7-6 made the low end on the turn. Both are happy, a little less since the board paired.",
            },
            { id: "pairs", label: "J-J, 7-7", hands: "JJ, 77", in: "checks" },
            { id: "nines", label: "A-9 suited", hands: "A9s", in: "checks" },
          ],
          explain:
            "Every hand in the “bets” pile beats two aces. Everything you beat is in the other pile.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "bluff-catcher"],
          kind: "act",
          prompt: "$100 into $121. You've got [Ad As].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "They beat you with everything that bets. This one isn't close.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Four hours without leading a river, and tonight's the night they try it on with jacks?",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "Trip tens has been folding for four hours to have this hand.",
            },
          ],
          explain:
            "The third box: nothing that bets loses to you. At that point the price doesn't come into it.",
        },
      ],
    },
    {
      id: "nines-call",
      table: { spot: straightDraws },
      tags: {
        level: 2,
        players: ["reg"],
        street: "river",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "missed",
          think: "read",
          concepts: ["combo", "open-ender"],
          kind: "number",
          prompt: "You have [9s 9d] on [Jd Tc 4s 2h 2c]. How many combos of K-Q could they have?",
          hint: "You can see no kings and no queens.",
          answer: 16,
          within: 0,
          unit: "combos",
          explain:
            "Four kings times four queens: 16, all missed, all losing to a pair of nines. Then there are four 8-7 suited. Nine-eight and queen-nine missed too, but you've got two of the nines, so there are only two suited combos of each. That's 24.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["bluff-catcher", "read"],
          kind: "act",
          prompt:
            "They've bet $12, $30, and now $65 into $107. An hour ago you saw them get called on a river with a missed draw.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Big pairs, jacks that bet three times and sets are about 72 combos. At 27% you'd need 27 bluffs, and there are only 24 even if they fire every one.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "The draws did miss clean. It works if this reg checks jacks on rivers *and* fires most of what missed. You've seen one bluff, which is neither.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "K-Q folds, and it was already losing. A jack doesn't fold.",
            },
          ],
          explain:
            "A clean miss gives you a list. You still have to put the other list next to it. If you'd seen this reg check king-jack on a river, half of those 72 leave and you'd call.\n\nAnd your nines get in the way: they take away nine-eight and queen-nine, two of the hands you're hoping for.",
        },
      ],
    },
    {
      id: "cleaner-boards",
      tags: { level: 1 },
      questions: [
        {
          id: "which",
          think: "read",
          concepts: ["flush-draw", "open-ender"],
          kind: "choice",
          prompt:
            "You have third pair on the river. The flop had two hearts, and a king came on the turn. Which missed draw are you happiest to see?",
          options: [
            {
              id: "kh",
              label: "[Kh 7h]",
              verdict: "wrong",
              why: "It paired the king while it was missing.",
            },
            {
              id: "ah",
              label: "[Ah 2h]",
              verdict: "wrong",
              why: "Ace-high loses to you, but it might not bluff: ace-high sometimes thinks it's good.",
            },
            {
              id: "jt",
              label: "[Jh Th]",
              verdict: "best",
              why: "Nothing in it, and it knows it can't win without betting.",
            },
          ],
          explain:
            "The best hands to catch have no pair and no hope at showdown. That rules out a fair few flush draws, and most of the big ones.",
        },
      ],
    },
    {
      id: "one-suit",
      table: { spot: threeClubs, at: { street: "turn", acts: 1 } },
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
          id: "still-betting",
          think: "read",
          concepts: ["monotone", "range"],
          kind: "choice",
          prompt:
            "Rewind to the turn. They led $10 on three clubs and now $20 on a blank. What do most of the hands still betting have in common?",
          options: [
            {
              id: "club",
              label: "A club, and usually something to go with it",
              verdict: "best",
              why: "Flushes, a jack with a club, a set that's nervous. Bare nothing has mostly had enough.",
            },
            {
              id: "flush",
              label: "Two clubs. They've got the flush",
              verdict: "wrong",
              why: "Plenty do. But a jack with the king of clubs plays exactly like this too.",
            },
            {
              id: "air",
              label: "Nothing. They're doubling up to push you out",
              verdict: "wrong",
              why: "Some, maybe. It's a real pattern with a few people. You'd want to have seen it from this one.",
            },
          ],
          explain:
            "With three of a suit on the flop, people without that suit tend to leave. So by the river, “they missed” rarely means “they've got nothing”.",
        },
      ],
    },
    {
      id: "rewrite-the-sentence",
      tags: { level: 2 },
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["bluff-catcher"],
          kind: "say",
          prompt:
            "A friend calls a river bet and says: “I had two pair, I'm never folding that.” The board was [Ts 9s 5h 2c 7s] and he had ten-nine. The other guy had check-called twice and then bet $90 into $110. Give him a better sentence.",
          model:
            "“I beat ten-seven, nine-seven and one pair. Would he check-call twice and then bet one of those for $90 when the spade comes? If not, I only beat a bluff, and I haven't seen him bluff.” Then he can call or fold, but at least it's about the right person's cards.",
          points: [
            "You named hands the other player might have",
            "You asked whether *those* hands make this bet",
            "You noticed the seven of spades helped flushes and eight-six",
            "Two pair's rank didn't come into it",
          ],
          explain:
            "Any sentence that starts “I had…” is the wrong way round. Start with “he bets this with…”.",
        },
      ],
    },
  ],
};
