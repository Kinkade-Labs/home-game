import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { queenNine, tags } from "./spots";

const onTurn = { street: "turn", acts: 0 } as const;

const deuceTurn = vary(queenNine, {
  id: "ranging.queen-nine-deuce",
  line: {
    turn: { card: "2h", acts: "CO check, BTN bet 80, CO call" },
    river: { card: "4d", acts: "CO check" },
  },
});
const kingRiver = vary(queenNine, {
  id: "ranging.queen-nine-king",
  line: { river: { card: "Kd", acts: "CO check" } },
});
const nineTurn = vary(queenNine, {
  id: "ranging.queen-nine-nine",
  line: { turn: { card: "9h", acts: "CO check, BTN bet 80, CO call" } },
});

const sevensUp: Spot = {
  id: "ranging.jack-seven-four",
  hero: "BTN",
  cards: "Ah Jc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 7d 4c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "7s", acts: "BB check" },
  },
};
const jacksUp = vary(sevensUp, {
  id: "ranging.jack-seven-four-diamond",
  line: { turn: { card: "Td", acts: "BB check" } },
});
const threeStreets: Spot = {
  id: "ranging.king-eight-three",
  stack: 300,
  hero: "CO",
  cards: "As Kd",
  villains: { BB: { type: "rec", notes: "Raised a set of fours on a flop with two clubs." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kh 8h 3c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "8d", acts: "BB check, CO bet 35, BB call" },
    river: { card: "5h", acts: "BB check" },
  },
};
const nitThreeBets: Spot = {
  id: "ranging.nit-bombs-king-high",
  stack: 300,
  hero: "CO",
  cards: "Kc Qc",
  villains: { BTN: { type: "nit" } },
  line: {
    pre: "CO raise 10, BTN raise 35, SB fold, BB fold, CO call",
    flop: { cards: "Kd 7s 2h", acts: "CO check, BTN bet 65" },
  },
};
const oneLiner: Spot = {
  id: "ranging.ten-nine-eight",
  stack: 250,
  hero: "BB",
  cards: "Ah Td",
  villains: { UTG: { type: "nit" } },
  line: {
    pre: "UTG raise 10, BB call",
    flop: { cards: "Ts 9c 4h", acts: "BB check, UTG bet 12, BB call" },
    turn: { card: "8d", acts: "BB check, UTG check" },
    river: { card: "7c", acts: "BB check, UTG bet 30" },
  },
};
const flushRiver: Spot = {
  id: "ranging.nit-heart-river",
  stack: 300,
  hero: "BTN",
  cards: "Ac As",
  villains: { UTG: { type: "nit" } },
  line: {
    pre: "UTG raise 10, BTN raise 35, SB fold, BB fold, UTG call",
    flop: { cards: "Jh 6h 3s", acts: "UTG check, BTN bet 30, UTG call" },
    turn: { card: "4c", acts: "UTG check, BTN bet 65, UTG call" },
    river: { card: "2h", acts: "UTG check" },
  },
};

export const CARDS_MOVE_IT: Lesson = {
  id: "ranging.cards-move-it",
  title: "The card moves it too",
  asks: "The turn came. Is it still the range I had?",
  summary: "What they do takes hands away. What the dealer does shuffles the ones that are left.",
  teaches: ["range", "runout"],
  needs: ["ranging.subtract"],
  steps: [
    {
      id: "the-eight-lands",
      title: "Nobody did anything",
      table: { spot: queenNine, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "The cutoff, a {rec}, raised to $20. You made it $70 with [Ac Qc] and he called. Then [Qs 9s 3c]: he checked, you bet $50, he called.\n\nYou've done the work, so you know what he has. Queens, a few nines, pocket pairs, spades, some straight draws. No sets, because he'd have raised those with two spades out. Your hand beats every one of them or ties.\n\nThen the dealer turns over the [8h]. Nobody has said a word.",
        },
        {
          kind: "question",
          question: {
            id: "who-improved",
            think: "read",
            concepts: ["range"],
            kind: "pick",
            prompt: "Which of his hands just got better in a way that matters to you?",
            options: [
              {
                id: "jt",
                label: "[Jd Td]",
                right: true,
                why: "It was a straight draw. Now it's the nuts.",
              },
              {
                id: "sevens",
                label: "[7h 7c]",
                right: false,
                why: "One more card above it. It got worse, if anything.",
              },
              {
                id: "kq",
                label: "[Kh Qd]",
                right: false,
                why: "Same queen, same kicker, still behind yours.",
              },
              {
                id: "ak",
                label: "[As Ks]",
                right: false,
                why: "Same spade draw it had a minute ago, with one card left to get there instead of two.",
              },
              {
                id: "eights",
                label: "[8d 8c]",
                right: true,
                why: "It was a hopeless pair under two others. Now it's a set.",
              },
            ],
            explain:
              "J-T and 8-8 went past you without putting in a chip. A second ago nothing in his list beat A-Q. Now something does, and all that happened was a card.",
          },
        },
      ],
    },
    {
      id: "two-movers",
      title: "Two things change a list",
      table: { spot: queenNine, at: onTurn },
      blocks: [
        {
          kind: "text",
          text: "**What they do** takes hands out. It can't put any in. If someone calls, checks or raises, the list gets shorter.\n\n**What the dealer does** changes what the remaining hands are worth. A draw becomes a flush. A pair becomes two pair. Your friend's top pair becomes second pair.\n\nSo here's a useful rule: if a *hand* got stronger since the last street, a card did it. An action can leave him with a better average, because the bad end left, the way her tens thickened up in the last lesson. It can't give him anything he didn't have.",
        },
        {
          kind: "spectrum",
          title: "His hands, before and after the [8h]",
          rows: [
            {
              label: "He called the flop: 62 combos",
              parts: [
                { label: "Queens", share: 29, tone: "accent", does: "Ties you at best" },
                { label: "Nines", share: 8, tone: "medium" },
                { label: "J-J, T-T, 8-8, 7-7", share: 39, tone: "medium" },
                { label: "Draws", share: 24, tone: "draw" },
              ],
            },
            {
              label: "The eight lands: 59 combos",
              parts: [
                { label: "Beats you now", share: 12, tone: "value", does: "J-T and 8-8" },
                { label: "Queens", share: 30, tone: "accent" },
                { label: "Nines", share: 9, tone: "medium" },
                { label: "J-J, T-T, 7-7", share: 30, tone: "medium" },
                { label: "Draws", share: 19, tone: "draw" },
              ],
            },
          ],
          note: "Counted with A-9 suited and up, A-J and up, K-T suited and up, K-Q, J-T suited, T-9 suited and the pairs, less what raised or folded. The bottom row still has nobody's action in it.",
        },
        {
          kind: "question",
          question: {
            id: "beats-you-now",
            think: "read",
            concepts: ["combo"],
            kind: "number",
            prompt:
              "He'd only play J-T *suited* in a re-raised pot. So how many {combo|combos} of J-T and 8-8 can he have? The [8h] is on the board.",
            hint: "One combo of J-T for each suit. Three eights are left for a pair of them.",
            answer: 7,
            within: 0,
            unit: "combos",
            explain:
              "Four of J-T suited and three of 8-8. That's seven out of 59, about one time in eight. Worth knowing. Not worth folding top pair over.",
          },
        },
      ],
    },
    {
      id: "both-in-order",
      title: "Card first, then action",
      table: { spot: queenNine, at: { street: "turn", acts: 2 } },
      blocks: [
        {
          kind: "text",
          text: "So each street you do two small jobs, in this order. **Re-sort** the list for the new card. **Then** cut it for what he does.\n\nHe checks the eight, and you bet $80 into $247. That's cheap. Remember who we're dealing with: he raises big hands on boards that scare him, and three to a straight with two spades is a scary board.",
        },
        {
          kind: "question",
          question: {
            id: "sort-turn",
            think: "read",
            concepts: ["range", "combo"],
            kind: "sort",
            prompt: "What does each group do with $80?",
            buckets: [
              { id: "raise", label: "Raises" },
              { id: "call", label: "Calls" },
              { id: "fold", label: "Folds" },
            ],
            items: [
              { id: "queens", label: "A-Q, K-Q, Q-J, Q-T", hands: "AQ, KQ, QJs, QTs", in: "call" },
              {
                id: "spades",
                label: "Spade draws, like [As Ks]",
                hands: "AsKs, AsJs, AsTs, KsJs, KsTs",
                in: "call",
                why: "$80 to win $327, with one card to come. He doesn't do the sum. He just calls.",
              },
              { id: "eights", label: "8-8", hands: "88", in: "raise" },
              {
                id: "nines",
                label: "A-9 and T-9 suited",
                hands: "A9s, T9s",
                in: ["call", "fold"],
                why: "Either. At this price most recs stay.",
              },
              {
                id: "straight",
                label: "J-T suited",
                hands: "JTs",
                in: "raise",
                why: "Any spade, any jack or ten could ruin his night. He wants it in now.",
              },
              {
                id: "sevens",
                label: "7-7",
                hands: "77",
                in: "fold",
                why: "Three cards above it now. This is where hope runs out.",
              },
              {
                id: "jacks-tens",
                label: "J-J and T-T",
                hands: "JJ, TT",
                in: "call",
                why: "A pair and now a {gutshot} too. They're not going for $80.",
              },
            ],
            explain:
              "He calls. The straight and the set mostly go back out, because they'd have raised. So the eight let seven hands past you, and his flat call took most of them away again. If you'd done only one of the two jobs you'd be wrong in one direction or the other.",
          },
        },
        {
          kind: "range",
          title: "What's left before the river",
          board: "Qs 9s 3c 8h",
          layers: [
            { label: "Folded, now or on the flop", range: "77-44, AJo, AKo", tone: "gone" },
            { label: "Raised, now or on the flop", range: "99, QQ, 88, JTs", tone: "accent" },
            { label: "Only in spades", range: "AKs, AJs-ATs, KJs-KTs", tone: "draw" },
            { label: "One pair", range: "AQ, KQ, QJs-QTs, A9s, T9s, JJ-TT", tone: "medium" },
          ],
          note: "He came to the flop with all of these. You carry the pairs to the river, plus the one spade combo in each of those five suited squares: about 40 combos. The grid can't see suits or your own two cards, so its totals run high.",
        },
      ],
    },
    {
      id: "river-paint",
      title: "The third spade",
      table: { spot: queenNine },
      blocks: [
        {
          kind: "text",
          text: "The river is the [2s] and he checks. There's $407 in the middle and three spades on the board.\n\nBefore you frighten yourself, use the list. A flush needs two spades that raised before the flop, called your re-raise, called the flop and called the turn.",
        },
        {
          kind: "question",
          question: {
            id: "paint-flushes",
            think: "read",
            concepts: ["range", "flush-draw"],
            kind: "range",
            prompt:
              "Paint the suited hands that could be a flush here. One box per hand; we'll take the spades as read.",
            hint: "It's only the ones that were in the list from the start.",
            must: "AKs, AJs, ATs, KJs, KTs",
            not: "A2s-A8s, K2s-K8s, 32s, 42s, 43s, 52s-54s, 62s-65s, 72s-76s, 82s-87s",
            explain:
              "A-K, A-J, A-T, K-J, K-T, and J-T if he somehow didn't raise the turn. That's six combos at the very most. [7s 6s] would be a flush too, but he never had it: that hand folded to $70 before the flop. The river can't deal it back to him.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "One list, all the way down",
          text: "You had about 40 combos after the turn. The river doesn't start a new list. It takes that one and moves five or six hands from “draw” to “flush”.",
        },
      ],
    },
    {
      id: "walk-it-back",
      title: "Walk it backwards",
      table: { spot: queenNine },
      blocks: [
        {
          kind: "text",
          text: "Here's the test for any river hand you're worried about. Walk it back to the deal. Would it have called the turn? Would it have only *called* the flop? Would it have been here at all?\n\nOne “no” and it's gone. Most of the hands that haunt people on the river fail at the first or second step.",
        },
        {
          kind: "question",
          question: {
            id: "backwards",
            think: "read",
            concepts: ["range", "line"],
            kind: "sort",
            prompt: "Walk each one back. Can he really be here with it?",
            buckets: [
              { id: "yes", label: "It fits" },
              { id: "no", label: "It breaks somewhere" },
            ],
            items: [
              {
                id: "nines",
                label: "[9h 9d]",
                in: "no",
                why: "Breaks on the flop. A set with two spades out, and he only called?",
              },
              {
                id: "q2",
                label: "[Qd 2d]",
                in: "no",
                why: "Two pair now! It also folded before the flop, like a sensible hand.",
              },
              { id: "kq", label: "[Kh Qh]", in: "yes", why: "Top pair the whole way." },
              {
                id: "jj",
                label: "[Jh Jd]",
                in: "yes",
                why: "Stubborn, but it fits. He called with a pair and a gutshot.",
              },
              {
                id: "asts",
                label: "[As Ts]",
                in: "yes",
                why: "Called a re-raise, had a flush draw, called twice. No problem anywhere.",
              },
              {
                id: "sevens-six",
                label: "[7s 6s]",
                in: "no",
                why: "Doesn't call $50 more before the flop.",
              },
            ],
            explain:
              "A break isn't proof. He could have been feeling cute with the nines. But you'd need a reason to think so, and “it would be just my luck” is not one.",
          },
        },
      ],
    },
    {
      id: "dropping-it",
      title: "Two ways to lose the thread",
      blocks: [
        {
          kind: "text",
          text: "**Starting again on the river.** The third spade lands and out comes “he could have anything”. He couldn't. He had 124 combos when he called your re-raise, about 60 after the flop and 40 after the turn. Starting again throws away three streets of evidence at the exact moment the pot is biggest.\n\n**Dropping it when it gets in the way.** The quietest player in the room re-raises before the flop. It comes king-seven-deuce, he bets big, you don't want to fold your K-Q, and a voice says “maybe he's got seven-deuce”. It's a joke, but people pay money for smaller versions of it all night. If he didn't have the hand on Tuesday he doesn't have it on Wednesday.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "A quick check",
          text: "Say the hand you're worried about, then say what it did on each street. “Ten-seven of spades. Called a re-raise, with ten-seven.” You'll usually hear it before you finish.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Change the card",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "turn-cards",
            title: "Queen-nine-three, and then…",
            start: {
              table: { spot: queenNine, at: onTurn },
              question: {
                id: "start",
                think: "read",
                concepts: ["range"],
                kind: "choice",
                prompt:
                  "He called $50 on [Qs 9s 3c] and the turn is the [8h]. What happened to his list?",
                options: [
                  {
                    id: "stronger",
                    label: "It got stronger all over. That card fits him",
                    verdict: "wrong",
                    why: "Seven combos of 59 improved a lot. K-Q, A-9 and the spades are no better than they were.",
                  },
                  {
                    id: "nothing",
                    label: "Nothing. He hasn't acted yet",
                    verdict: "wrong",
                    why: "He hasn't, and it still moved. That's the bit people miss.",
                  },
                  {
                    id: "resorted",
                    label: "Same hands, and a few of them got very good",
                    verdict: "best",
                    why: "J-T and 8-8 jumped the queue. The rest is where it was.",
                  },
                ],
                explain: "About one combo in eight now beats you, up from none.",
              },
            },
            twists: [
              {
                id: "deuce",
                changes: "board",
                from: "start",
                say: "Make the turn the [2h] instead.",
                table: { spot: deuceTurn, at: onTurn },
                question: {
                  id: "deuce",
                  think: "read",
                  concepts: ["brick", "range"],
                  kind: "choice",
                  prompt: "What now beats your A-Q that didn't on the flop?",
                  options: [
                    {
                      id: "twos",
                      label: "2-2, which just made a set",
                      verdict: "wrong",
                      why: "Twos don't call $50 on queen-nine-three. That hand left on the flop.",
                    },
                    {
                      id: "none",
                      label: "Nothing worth counting",
                      verdict: "best",
                      why: "To like this card he'd need 2-2 or Q-2, and those folded a long time ago.",
                    },
                    {
                      id: "some",
                      label: "About one hand in eight, as before",
                      verdict: "wrong",
                      why: "That came from the eight. This is a different card, so count it fresh.",
                    },
                  ],
                  explain:
                    "A {brick}. His list is exactly what the flop call left: queens, nines, pocket pairs and draws, and the draws have one less chance.",
                },
                shift:
                  "Nothing moved, and that's an answer. You carry the flop list straight into the next bet.",
              },
              {
                id: "nine",
                changes: "board",
                from: "start",
                say: "Now make it the [9h].",
                table: { spot: nineTurn, at: onTurn },
                question: {
                  id: "nine",
                  think: "read",
                  concepts: ["trips", "combo"],
                  kind: "choice",
                  prompt: "Who got promoted this time?",
                  options: [
                    {
                      id: "nines",
                      label: "A-9 and T-9: from second pair to way ahead",
                      verdict: "best",
                      why: "Three combos, and every one went from paying you off to beating you.",
                    },
                    {
                      id: "draws",
                      label: "The spade draws: they have more ways to win",
                      verdict: "wrong",
                      why: "They have fewer. A flush can now run into a full house.",
                    },
                    {
                      id: "queens",
                      label: "K-Q and Q-J: they made two pair",
                      verdict: "wrong",
                      why: "They did, and so did you, with a better kicker. Nothing changed between you.",
                    },
                  ],
                  explain:
                    "Only three combos of A-9 and T-9 suited are left in his list, because he doesn't play the offsuit ones in a re-raised pot. In a pot with one raise he'd have a pile of them, and this same card would matter a lot more.",
                },
                shift:
                  "A smaller move, about one hand in twenty, and a *different* group did the moving. The groups you'd been counting as customers are the ones to watch when their card repeats.",
              },
              {
                id: "river-king",
                changes: "action",
                next: true,
                from: "start",
                say: "Back to the [8h]. He checks, you bet $80, he calls, and the river is the [Kd]. He checks.",
                table: { spot: kingRiver },
                question: {
                  id: "river-king",
                  think: "read",
                  concepts: ["range", "runout"],
                  kind: "choice",
                  prompt: "No spade. Which of his hands just went past your A-Q?",
                  options: [
                    {
                      id: "none",
                      label: "None. The draws bricked",
                      verdict: "wrong",
                      why: "As draws, yes. Look at the other card in some of them.",
                    },
                    {
                      id: "kings",
                      label: "K-Q, and the missed spades with a king in them",
                      verdict: "best",
                      why: "K-Q made two pair. A-K, K-J and K-T of spades missed the flush and paired the king.",
                    },
                    {
                      id: "all-draws",
                      label: "All the draws, since the king helps them",
                      verdict: "wrong",
                      why: "Ace-jack of spades has ace-high. It only helps if there's a king in it.",
                    },
                  ],
                  explain:
                    "Six ways to have K-Q and three king-high spade draws: nine hands out of 38 or so, about one in four. The call on the turn cut the list first, because the straights mostly raised. Then the card promoted some of what was left, and it wasn't the group you'd been watching.",
                },
                shift:
                  "You never had to ask “what could he have here?” from scratch. You asked what the last list turned into.",
              },
            ],
            lesson:
              "Every new card gets the same question: **which of the hands I already have him on just changed?** Sometimes it's a lot, sometimes it's none, and you can't tell without the list.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Actions take hands away. Cards shuffle what's left. Do the card first, then the action.",
    "If they got stronger, a card did it. Ask which hands it helped.",
    "Worried about a hand on the river? Walk it backwards, one street at a time.",
  ],
  drills: [
    {
      id: "action-or-card",
      tags: tags(1, "turn", "in", [], { depth: undefined }),
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["range"],
          kind: "sort",
          prompt: "Something changed on the way to the river. Did an action do it, or a card?",
          buckets: [
            { id: "action", label: "An action" },
            { id: "card", label: "A card" },
          ],
          items: [
            { id: "no-air", label: "The hands with nothing are gone", in: "action" },
            { id: "trips", label: "His sevens turned into trips", in: "card" },
            { id: "flushes", label: "He can have a flush now", in: "card" },
            {
              id: "shorter",
              label: "The list is half as long",
              in: "action",
              why: "Only folding, calling and raising make a list much shorter. A card takes out one or two combos here and there.",
            },
            { id: "tens-second", label: "His pocket tens are now second pair", in: "card" },
            {
              id: "no-sets",
              label: "He can't have sets any more",
              in: "action",
              why: "He'd have raised them, and he called.",
            },
          ],
          explain:
            "Shorter means an action. Better or worse means a card. When both happened, do them one at a time.",
        },
      ],
    },
    {
      id: "seven-pairs",
      table: { spot: sevensUp },
      tags: tags(1, "turn", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "flop-list",
          think: "read",
          at: { street: "flop", acts: 3 },
          concepts: ["range"],
          kind: "choice",
          prompt:
            "Start on the flop, [Jd 7d 4c]. She called $14. Which of these belongs in the list?",
          options: [
            {
              id: "seven",
              label: "8-7 suited",
              verdict: "best",
              why: "Second pair, decent price, easy call.",
            },
            {
              id: "set",
              label: "7-7",
              verdict: "wrong",
              why: "Two diamonds out there. Most recs raise it.",
            },
            {
              id: "king-queen",
              label: "K-Q offsuit with no diamond",
              verdict: "wrong",
              why: "Nothing there to call with.",
            },
          ],
          explain: "Jacks, sevens, small pairs and diamonds.",
        },
        {
          id: "turn-seven",
          think: "read",
          concepts: ["trips"],
          kind: "pick",
          prompt: "Turn: [7s]. Which of these just went past your A-J?",
          options: [
            {
              id: "kj",
              label: "[Kd Js]",
              right: false,
              why: "Two pair, and so have you, with the better kicker.",
            },
            { id: "tens", label: "[Tc Ts]", right: false, why: "Still under your jacks." },
            {
              id: "t7",
              label: "[Th 7h]",
              right: true,
              why: "The kicker doesn't matter. Three sevens does.",
            },
            {
              id: "dd",
              label: "[Qd 9d]",
              right: false,
              why: "Still a draw. And now some of its flushes lose.",
            },
            {
              id: "a7",
              label: "[As 7c]",
              right: true,
              why: "Behind on the flop, miles ahead now.",
            },
          ],
          explain:
            "Her sevens called because the price was fine for second pair. They're the group a pairing turn helps, and you knew they were in there.",
        },
      ],
    },
    {
      id: "ten-of-diamonds",
      table: { spot: jacksUp },
      tags: tags(2, "turn", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "how-different",
          think: "read",
          concepts: ["range", "flush-draw"],
          kind: "sort",
          prompt:
            "Same hand, but the turn is the [Td]. She called the flop. Where does each group stand now?",
          buckets: [
            { id: "ahead", label: "Ahead of you now" },
            { id: "behind", label: "Still behind" },
          ],
          items: [
            {
              id: "nines",
              label: "9-9 and 8-8",
              hands: "99, 88",
              in: "behind",
              why: "Now with a straight draw to go with the pair.",
            },
            { id: "sevens", label: "A-7, 8-7, 7-6", hands: "A7s, 87s, 76s", in: "behind" },
            {
              id: "jt",
              label: "J-T",
              hands: "JT",
              in: "ahead",
              why: "Worse top pair a moment ago, two pair now.",
            },
            {
              id: "flushes",
              label: "Two diamonds, like [Ad 5d]",
              hands:
                "AdKd, AdQd, Ad9d, Ad8d, Ad6d, Ad5d, Ad3d, Ad2d, KdQd, Kd9d, Kd8d, Qd9d, Qd8d, 9d8d, 8d6d, 6d5d",
              in: "ahead",
            },
            { id: "other-jacks", label: "K-J, Q-J, J-9", hands: "KJ, QJ, J9s", in: "behind" },
          ],
          explain:
            "Two groups jumped you (three, if she stayed on the flop with 9-8, which just made a straight). And one of them, the diamonds, was the group you were charging on the flop. When you bet into draws, you're betting that this card doesn't come. When it does, move them.",
        },
      ],
    },
    {
      id: "carry-it",
      table: { spot: threeStreets },
      tags: tags(3, "river", "in", ["rec"]),
      questions: [
        {
          id: "flop",
          think: "read",
          at: { street: "flop", acts: 3 },
          concepts: ["range"],
          kind: "sort",
          prompt:
            "One list, three streets. Flop [Kh 8h 3c]: you bet $15 into $21 and she called. Who's in?",
          buckets: [
            { id: "in", label: "Called the flop" },
            { id: "out", label: "Raised or folded" },
          ],
          items: [
            {
              id: "sets",
              label: "8-8 and 3-3",
              hands: "88, 33",
              in: "out",
              why: "She raised a set on a board with a flush draw before. This is that board.",
            },
            {
              id: "nothing",
              label: "Q-J, J-T with no hearts",
              hands:
                "QsJs, QsJd, QsJc, QdJd, QdJs, QdJc, QcJc, QcJs, QcJd, JsTs, JsTd, JsTc, JdTd, JdTs, JdTc, JcTc, JcTs, JcTd",
              in: "out",
            },
            { id: "kings", label: "K-Q, K-J, K-T", hands: "KQ, KJ, KT", in: "in" },
            { id: "eights", label: "A-8, 9-8, 8-7", hands: "A8, 98, 87s", in: "in" },
            {
              id: "hearts",
              label: "Heart draws",
              hands:
                "AhQh, AhJh, AhTh, Ah9h, Ah7h, Ah6h, Ah4h, Ah3h, Ah2h, QhJh, QhTh, Qh9h, JhTh, Jh9h, Th9h, 9h7h, 7h6h, 6h4h",
              in: "in",
            },
          ],
          explain: "Kings, eights and hearts. Say that to yourself and you're ready for the turn.",
        },
        {
          id: "turn",
          think: "read",
          at: { street: "turn", acts: 0 },
          concepts: ["trips"],
          kind: "choice",
          prompt: "Turn: [8d]. Re-sort first. Who's in front of your ace-king now?",
          options: [
            {
              id: "eights",
              label: "Every eight that called you",
              verdict: "best",
              why: "They were second pair. Now they're three of a kind.",
            },
            {
              id: "kings",
              label: "The kings: they've got two pair",
              verdict: "wrong",
              why: "So have you, with an ace next to it.",
            },
            {
              id: "nobody",
              label: "Nobody. Eights would have raised the flop",
              verdict: "wrong",
              why: "Second pair doesn't raise. Sets do. Different hands.",
            },
          ],
          explain:
            "Then she calls $35. Trips might raise and might not, so keep some. The kings and the hearts are all still here.",
        },
        {
          id: "river",
          think: "read",
          concepts: ["range", "combo"],
          kind: "sort",
          prompt: "River: [5h], and she checks. Final list. What does each group have now?",
          buckets: [
            { id: "beats", label: "Beats your A-K" },
            { id: "loses", label: "Loses to it" },
          ],
          items: [
            { id: "kings", label: "K-Q, K-J, K-T", hands: "KQ, KJ, KT", in: "loses" },
            {
              id: "hearts",
              label: "Hearts that called twice",
              hands:
                "AhQh, AhJh, AhTh, Ah9h, Ah7h, Ah6h, Ah4h, Ah3h, Ah2h, QhJh, QhTh, Qh9h, JhTh, Jh9h, Th9h, 9h7h, 7h6h, 6h4h",
              in: "beats",
            },
            {
              id: "eights",
              label: "Eights that didn't raise the turn",
              hands: "A8, 98, 87s",
              in: "beats",
            },
            {
              id: "pairs",
              label: "J-J, T-T, 9-9",
              hands: "JJ, TT, 99",
              in: "loses",
              why: "If they got this far. Some gave up on the turn.",
            },
          ],
          explain:
            "On the flop you were ahead of the whole list. By the river the same people hold hands that beat you nearly half the time, and she's done nothing but call and check. Two cards did that. Checking behind here is no disgrace.",
        },
      ],
    },
    {
      id: "nit-bombs-it",
      table: { spot: nitThreeBets },
      tags: tags(1, "flop", "out", ["nit"], { pot: "3bet" }),
      questions: [
        {
          id: "which-thread",
          think: "read",
          concepts: ["3-bet", "nit"],
          kind: "choice",
          prompt:
            "The nit re-raised before the flop and now bets $65 into $73 on [Kd 7s 2h]. Your friend whispers four ideas. Which one still remembers what happened before the flop?",
          options: [
            {
              id: "bluff",
              label: "“That's so big, he's got nothing”",
              verdict: "wrong",
              why: "Which nothing? He'd have had to re-raise with it.",
            },
            {
              id: "set",
              label: "“Sevens. He flopped a set”",
              verdict: "wrong",
              why: "Sevens just call before the flop. It's a story about a different hand.",
            },
            {
              id: "anything",
              label: "“Could be anything”",
              verdict: "wrong",
              why: "It was never anything. It was about 34 combos before the flop came.",
            },
            {
              id: "overs",
              label: "“Aces, ace-king, maybe queens”",
              verdict: "best",
              why: "The same short list he re-raised with, minus the kings the board and your hand have used up.",
            },
          ],
          explain:
            "Aces and ace-king beat you, queens don't and wouldn't bet this much. The flop didn't deal him new cards.",
        },
        {
          id: "your-king",
          think: "choose",
          concepts: ["domination", "nit"],
          kind: "act",
          prompt: "$65 to you, with K-Q.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need queens to be a big part of this bet, and queens hate that king.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's top pair, and that's the trouble: it's a hand made to come second to this list.",
            },
            {
              id: "allin",
              act: "allin",
              verdict: "wrong",
              why: "The hands that fold are the ones you beat.",
            },
          ],
          explain:
            "Against anyone else in the room you'd call and think about it on the turn. Here the thread does the folding for you.",
        },
      ],
    },
    {
      id: "one-liner",
      table: { spot: oneLiner },
      tags: tags(2, "river", "out", ["nit"], { depth: "normal" }),
      questions: [
        {
          id: "turn-check",
          think: "read",
          at: { street: "turn", acts: 2 },
          concepts: ["overpair", "nit"],
          kind: "choice",
          prompt:
            "The nit raised under the gun and bet the flop, [Ts 9c 4h]. The turn was the [8d] and he checked behind. What does that sound like?",
          options: [
            {
              id: "straight",
              label: "A straight he's hiding",
              verdict: "wrong",
              why: "Q-J suited might be in his opening list, just. J-7 and 7-6 aren't.",
            },
            {
              id: "big-pair",
              label: "One pair, or A-K, that didn't like the eight",
              verdict: "best",
              why: "It's what under-the-gun raisers have, and that card is what stops them.",
            },
            {
              id: "air",
              label: "Nothing: he's given up with 6-5 or so",
              verdict: "wrong",
              why: "From under the gun? He folded 6-5 when it was dealt.",
            },
          ],
          explain: "His opening list was pairs and big cards, so that's still all he can have.",
        },
        {
          id: "jack-on-board",
          think: "read",
          concepts: ["range", "combo"],
          kind: "choice",
          prompt:
            "River [7c]. The board reads ten, nine, eight, seven. You check and he bets $30. Which part of his list just got there?",
          options: [
            {
              id: "sixes",
              label: "Any six: 6-6, 6-5, A-6",
              verdict: "wrong",
              why: "6-6 might be in there, at the edges. The rest never opened under the gun.",
            },
            {
              id: "jacks",
              label: "J-J, and A-J or K-J suited if he opens them",
              verdict: "best",
              why: "Any jack makes the straight, and jacks were in his list from the first minute.",
            },
            {
              id: "none",
              label: "None. He's betting aces for value",
              verdict: "wrong",
              why: "With four to a straight out there? Aces are praying for a check.",
            },
          ],
          explain:
            "The card helped one group, and he bet as soon as it came. J-J checked the turn as a worried pair and is delighted now. You have one pair. You can let this one go for $30.",
        },
      ],
    },
    {
      id: "aces-and-hearts",
      table: { spot: flushRiver },
      tags: tags(2, "river", "in", ["nit"], { pot: "3bet" }),
      questions: [
        {
          id: "flushes",
          think: "read",
          concepts: ["range", "combo"],
          kind: "choice",
          prompt:
            "A nit opened under the gun, called your re-raise, then called $30 and $65. The [2h] puts a third heart on the board and he checks. How many flushes are in his list?",
          options: [
            {
              id: "lots",
              label: "Plenty: any two hearts get there",
              verdict: "wrong",
              why: "Any two hearts didn't raise under the gun.",
            },
            {
              id: "none",
              label: "None. He'd have bet a flush",
              verdict: "wrong",
              why: "Maybe. But he's a quiet man facing someone who's bet twice. Leave a couple in.",
            },
            {
              id: "few",
              label: "Two or three: A-K, A-Q, maybe K-Q of hearts",
              verdict: "best",
              why: "Count the hearts that open first seat *and* call a re-raise. Then stop.",
            },
          ],
          explain:
            "Two or three flushes. Now the other pile, and be as strict with it. Nines, tens and A-K called the $30, but a nit lets most of those go for $65. What he keeps is six ways to have queens and a few stubborn tens: eight or ten hands. So it's three or four to one your way. The card looks terrible and it took a sliver.",
        },
        {
          id: "what-pays",
          think: "read",
          concepts: ["overpair", "combo"],
          kind: "choice",
          prompt: "So what is he holding most often?",
          options: [
            {
              id: "sets",
              label: "A set of jacks or sixes",
              verdict: "wrong",
              why: "Up to six combos, and two hearts on the flop usually gets a raise out of them.",
            },
            {
              id: "flush",
              label: "A flush: why else call twice?",
              verdict: "wrong",
              why: "Because he had a pair he liked. That's nearly always why.",
            },
            {
              id: "pairs",
              label: "Queens, or a stubborn pair of tens",
              verdict: "best",
              why: "Good enough to call $65 with, not good enough to raise. His nines and most of his tens gave up on the turn.",
            },
          ],
          explain:
            "A scary card does its scaring to your eyes. The list decides if it did anything to him. And keep both sides of the list honest: if you make a nit fold everything that beats you and call with everything that doesn't, you'll always look ahead.",
        },
      ],
    },
    {
      id: "same-card-two-pots",
      whatIf: {
        id: "nine-again",
        title: "The nine pairs, twice",
        start: {
          table: { spot: nineTurn, at: onTurn },
          question: {
            id: "reraised",
            think: "read",
            concepts: ["3-bet-pot", "trips"],
            kind: "choice",
            prompt:
              "A re-raised pot. He called on [Qs 9s 3c] and the turn is the [9h]. How worried are you about a nine?",
            options: [
              {
                id: "very",
                label: "Very. He called the flop, so he has a nine or a queen",
                verdict: "wrong",
                why: "It's 18 queens to 3 nines. Those aren't the same size.",
              },
              {
                id: "none",
                label: "Not at all",
                verdict: "wrong",
                why: "Three combos isn't zero. If he starts raising, you know which three.",
              },
              {
                id: "little",
                label: "A little. Only a few suited ones ever got here",
                verdict: "best",
                why: "A-9 and T-9 suited, three combos in all.",
              },
            ],
            explain:
              "The list was cut hard before the flop, so there aren't many nines to promote.",
          },
        },
        twists: [
          {
            id: "single",
            changes: "action",
            from: "start",
            say: "Same cards and the same people, but you only called his $20 before the flop. He bet the flop, you called, and here's the nine.",
            table: {
              spot: vary(queenNine, {
                id: "ranging.queen-nine-single",
                line: {
                  pre: "CO raise 20, BTN call",
                  flop: { cards: "Qs 9s 3c", acts: "CO bet 25, BTN call" },
                  turn: { card: "9h", acts: "" },
                  river: null,
                },
              }),
              at: onTurn,
            },
            question: {
              id: "single",
              think: "read",
              concepts: ["single-raised-pot", "trips"],
              kind: "choice",
              prompt: "How many more nines can he have now?",
              options: [
                {
                  id: "more",
                  label: "Quite a few more: A-9 offsuit, K-9 and J-9 suited",
                  verdict: "best",
                  why: "Nobody made him pay $50 to keep them.",
                },
                {
                  id: "same",
                  label: "The same. It's the same card on the same board",
                  verdict: "wrong",
                  why: "And a different list. Fewer of his weak hands had to leave.",
                },
                {
                  id: "fewer",
                  label: "Fewer. He bet, so he has a queen",
                  verdict: "wrong",
                  why: "He'll bet some nines too. Second pair on this flop is a hand to a rec.",
                },
              ],
              explain:
                "A rec opens a lot of nines from the cutoff and folds most of them to a re-raise. No re-raise, no cut, so they're all still here when the nine lands.",
            },
            shift:
              "The card is identical. How much it did depended on what was in the list when it landed, and that was settled before the flop.",
          },
        ],
        lesson: "“Is that a bad card for me?” can't be answered by looking at the card.",
      },
      questions: [],
      tags: tags(3, "turn", "in", ["rec"], { pot: "3bet" }),
    },
    {
      id: "say-three-streets",
      table: { spot: queenNine },
      tags: tags(2, "river", "in", ["rec"], { pot: "3bet" }),
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["range", "line"],
          kind: "say",
          prompt:
            "Tell his whole hand from the deal to this river, one sentence a street, as if explaining it to someone who just sat down.",
          model:
            "He raised and called a re-raise, so pairs, big cards and good suited ones. He called the flop, so a queen, a nine, a middle pair or spades, and no sets. The eight made a few straights, but he only called again, so most of those are gone. The deuce brought in his spades, five or six of them. So it's mostly one pair, with a few flushes.",
          points: [
            "You started before the flop",
            "Nothing appeared late that wasn't there early",
            "You said what each card changed",
            "You said what each action removed",
          ],
          explain:
            "It takes longer to read than to think. After a few sessions it runs by itself, and it's the single most useful habit in this course.",
        },
      ],
    },
  ],
};
