import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * Ranges behind the kings hand, on Ts 9c 8c.
 * The cutoff's $35 (94 combos): TT, 99, 88, T9s, 98s, T8s, QJ, J7s, 76s, JJ, AT, KT, QT, JT and the big
 * club draws (AcKc, AcQc, AcJc, Ac7c, KcQc, KcJc). Kings are 40% against it alone.
 * The button's call (77 combos) is the sort in "build-the-caller"; both together, 18%.
 * If the caller would have raised half his sets, two pairs and straights: 21%. If neither of them
 * plays queen-jack offsuit: 23%. The fold holds in all of them; the price is 24%.
 * A station caller (any pair, flush draw or open-ender, about 375 combos): both together, 25%.
 */
export const kingsBetAndCall: Spot = {
  id: "multiway.kk-bet-and-call",
  stack: 300,
  hero: "HJ",
  cards: "Kd Ks",
  villains: {
    CO: { type: "rec" },
    BTN: { type: "rec" },
    BB: { type: "rec" },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, BB call",
    flop: { cards: "Ts 9c 8c", acts: "BB check, HJ check, CO bet 35, BTN call, BB fold" },
  },
};

const buttonFolded = vary(kingsBetAndCall, {
  id: "multiway.kk-button-folded",
  line: { flop: { cards: "Ts 9c 8c", acts: "BB check, HJ check, CO bet 35, BTN fold, BB fold" } },
});
const stationCalled = vary(kingsBetAndCall, {
  id: "multiway.kk-station-called",
  villains: { BTN: { type: "station", notes: "Has called three flops tonight with bottom pair." } },
});
const topSetDry = vary(kingsBetAndCall, {
  id: "multiway.kk-top-set-dry",
  line: {
    flop: { cards: "Kc 8d 2s", acts: "BB check, HJ check, CO bet 35, BTN call, BB fold" },
  },
});

/** Queen-ten against the raiser's bet alone: 35%. With one of the recs coming along: 22%. */
const queenTenLast: Spot = {
  id: "multiway.qt-last",
  stack: 300,
  hero: "BTN",
  cards: "Qc Tc",
  villains: { HJ: { type: "reg" }, CO: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "HJ raise 10, CO call, BTN call, BB call",
    flop: { cards: "Th 8h 5c", acts: "BB check, HJ bet 25, CO fold" },
  },
};
const queenTenMiddle = vary(queenTenLast, {
  id: "multiway.qt-in-the-middle",
  hero: "CO",
  villains: { BTN: { type: "rec" } },
  line: { flop: { cards: "Th 8h 5c", acts: "BB check, HJ bet 25" } },
});

const nitCalls: Spot = {
  id: "multiway.nit-calls-behind",
  stack: 300,
  hero: "BB",
  cards: "Ad Jc",
  villains: {
    UTG: { type: "whale", notes: "In his sixth pot in a row. Bets when he feels lucky." },
    HJ: { type: "nit" },
    BTN: { type: "rec" },
  },
  line: {
    pre: "UTG raise 12, HJ call, BTN call, BB call",
    flop: { cards: "As 9d 4h", acts: "BB check, UTG bet 30, HJ call, BTN fold" },
  },
};

const maniacAndStation: Spot = {
  id: "multiway.aq-maniac-station",
  stack: 300,
  hero: "BTN",
  cards: "Ah Qs",
  villains: {
    UTG: {
      type: "maniac",
      notes: "Bet the last five flops. Two of the hands he showed had no pair.",
    },
    CO: { type: "station" },
    BB: { type: "rec" },
  },
  line: {
    pre: "UTG raise 12, CO call, BTN call, BB call",
    flop: { cards: "Qc 9c 6d", acts: "BB check, UTG bet 30, CO call" },
  },
};
const maniacAndNit = vary(maniacAndStation, {
  id: "multiway.aq-maniac-nit",
  villains: { CO: { type: "nit" } },
});

const jackTenMiddle: Spot = {
  id: "multiway.jt-in-the-middle",
  stack: 300,
  hero: "CO",
  cards: "Jd Td",
  villains: { HJ: { type: "reg" }, BTN: { type: "rec" }, BB: { type: "station" } },
  line: {
    pre: "HJ raise 10, CO call, BTN call, BB call",
    flop: { cards: "Qs Ts 4h", acts: "BB check, HJ bet 25" },
  },
};

const nutDrawMiddle: Spot = {
  id: "multiway.nut-draw-in-the-middle",
  stack: 300,
  hero: "CO",
  cards: "Ah 5h",
  villains: { HJ: { type: "reg" }, BTN: { type: "rec" }, BB: { type: "station" } },
  line: {
    pre: "HJ raise 10, CO call, BTN call, BB call",
    flop: { cards: "Th 8h 3c", acts: "BB check, HJ bet 25" },
  },
};

const ninesNitBets: Spot = {
  id: "multiway.99-nit-bets",
  stack: 300,
  hero: "BTN",
  cards: "9c 9d",
  villains: {
    HJ: { type: "nit" },
    CO: { type: "whale" },
    BB: { type: "rec" },
  },
  line: {
    pre: "HJ raise 10, CO call, BTN call, BB call",
    flop: { cards: "Ts 6s 2h", acts: "BB check, HJ bet 35, CO call" },
  },
};

const fivesFull: Spot = {
  id: "multiway.55-raise-both",
  stack: 300,
  hero: "BTN",
  cards: "5c 5d",
  villains: { UTG: { type: "rec" }, HJ: { type: "rec" }, BB: { type: "rec" } },
  line: {
    pre: "UTG raise 12, HJ call, BTN call, BB call",
    flop: {
      cards: "Qs 8s 5h",
      acts: "BB check, UTG bet 30, HJ call, BTN raise 130, BB fold, UTG fold, HJ call",
    },
    turn: { card: "2c", acts: "HJ check" },
  },
};
const kingQueenSame = vary(fivesFull, { id: "multiway.kq-bet-and-call", cards: "Kc Qh" });

const acesSqueezed: Spot = {
  id: "multiway.aa-raise-and-call",
  stack: 300,
  hero: "UTG",
  cards: "Ac Ah",
  villains: {
    HJ: { type: "rec" },
    CO: { type: "rec" },
    BTN: { type: "station" },
    BB: { type: "rec" },
  },
  line: {
    pre: "UTG raise 15, HJ call, CO call, BTN call, BB call",
    flop: {
      cards: "9s 8s 7d",
      acts: "BB check, UTG bet 40, HJ fold, CO raise 140, BTN call, BB fold",
    },
  },
};

export const READ_THE_CALLER: Lesson = {
  id: "multiway.read-the-caller",
  title: "The one in the middle",
  asks: "A bet and a call. Who am I worried about?",
  summary: "Everyone watches the bettor. Build the caller's hands first.",
  teaches: ["cold-call", "uncapped"],
  steps: [
    {
      id: "kings-in-trouble",
      title: "A bet, a call, and your kings",
      table: { spot: kingsBetAndCall },
      blocks: [
        {
          kind: "text",
          text: "$300 each. You raise [Kd Ks] and three people come. The flop's a horror: [Ts 9c 8c]. It's checked to you and you check too, which is fine.\n\nThe cutoff, a {rec}, bets $35 into $41. The button, another rec, calls. The big blind gets out of the way. Back to you.",
        },
        {
          kind: "question",
          question: {
            id: "who-worries-you",
            think: "read",
            concepts: ["multiway", "range"],
            kind: "choice",
            prompt: "Two people have $35 in. Whose hand do you want to work out first?",
            options: [
              {
                id: "bettor",
                label: "The cutoff. He's the one who bet nearly the pot",
                verdict: "wrong",
                why: "He's where your eyes go, and he does have a lot of good hands. He also has ace-ten and king-ten, which you beat, and he only had to like his hand better than checking.",
              },
              {
                id: "neither",
                label: "Neither yet. I have a big pair, so I look at mine",
                verdict: "wrong",
                why: "Your hand's a pair of kings on ten-nine-eight. How good that is depends entirely on these two.",
              },
              {
                id: "caller",
                label: "The button. He called a big bet with people still to act",
                verdict: "best",
                why: "He saw a big bet, saw you and the big blind still holding cards, and put in $35 anyway. That takes a better hand than betting did.",
              },
            ],
            explain:
              "The caller, because he's the one nobody looks at. Fear points at the person who pushed the chips forward. The person who quietly matched them had a harder decision, and he passed it.",
          },
        },
      ],
    },
    {
      id: "why-the-caller",
      title: "What his call had to get past",
      table: { spot: kingsBetAndCall },
      blocks: [
        {
          kind: "text",
          text: "Think about it from the button's chair. $35 to call on a board where half the deck changes things. The cutoff has something. And two people haven't answered yet: the raiser from before the flop, and the big blind.\n\nSo his hand has to beat a bet **and** survive whatever you do next. A lazy pair of fives calls that bet when he's last to act. In the middle of a crowd, it goes away.",
        },
        {
          kind: "compare",
          head: ["", "The bettor", "The caller"],
          rows: [
            ["Had to like it more than", "Checking", "Folding, for $35"],
            ["Saw before acting", "Two checks", "A big bet"],
            ["Still to act behind", "Three people", "Two people"],
            ["What's missing", "Small pairs, some draws", "Small pairs, weak draws, loose tens"],
          ],
        },
        {
          kind: "text",
          text: "Now the second half, and it's what stings. Heads-up, this same rec raises a set on a board like this, because he's been hurt before. In a crowd people get cute. They've got the straight, there's money in, and two more players might come along, so they just call and look innocent.\n\nThe usual “he only called, so he hasn't got a monster” is much weaker here. A call in the middle leaves him {uncapped}.",
        },
      ],
    },
    {
      id: "build-the-caller",
      title: "Put his hands in piles",
      table: { spot: kingsBetAndCall },
      blocks: [
        {
          kind: "question",
          question: {
            id: "caller-piles",
            think: "read",
            concepts: ["range", "combo", "uncapped"],
            kind: "sort",
            prompt:
              "The button called $35. Here's what he can have. Which of these beat your kings right now?",
            hint: "Look for two pair or better.",
            buckets: [
              { id: "beats", label: "Beats kings already" },
              { id: "behind", label: "Behind, for the moment" },
            ],
            items: [
              {
                id: "middle-pairs",
                label: "J-J and 7-7",
                hands: "JJ, 77",
                in: "behind",
                why: "Both have a straight draw to go with the pair.",
              },
              {
                id: "pair-draws",
                label: "Jack-ten and queen-ten suited",
                hands: "JTs, QTs",
                in: "behind",
                why: "A pair and a straight draw. Behind, and not by much.",
              },
              {
                id: "clubs",
                label: "Ace-high and king-high club draws",
                hands: "AcKc, AcQc, AcJc, Ac7c, Ac6c, Ac5c, Ac4c, Ac3c, Ac2c, KcQc, KcJc",
                in: "behind",
              },
              {
                id: "straights",
                label: "Queen-jack, and seven-six suited",
                hands: "QJ, 76s",
                in: "beats",
                why: "Twenty {combo|combos}, and sixteen are queen-jack. That's a hand everybody at the table calls $10 with.",
              },
              { id: "sets", label: "T-T, 9-9 and 8-8", hands: "TT, 99, 88", in: "beats" },
              { id: "tens", label: "Ace-ten, king-ten suited", hands: "AT, KTs", in: "behind" },
              {
                id: "two-pair",
                label: "Ten-nine and nine-eight suited",
                hands: "T9s, 98s",
                in: "beats",
              },
            ],
            explain:
              "34 of his 77 combos beat you now. Of the 43 that don't, only ace-ten and king-ten are drawing thin. The other 29 have nine cards or more that hurt. And that's one of them. The cutoff's $35 has you beat a bit under half the time as well.",
          },
        },
      ],
    },
    {
      id: "beat-both",
      title: "Now beat both of them",
      table: { spot: kingsBetAndCall },
      blocks: [
        {
          kind: "text",
          text: "People do this next bit wrong in a very human way. They weigh up the cutoff: “I beat his tens, I beat his draws, it's close, call.” Then they do the button: “close as well, call.” Two close calls, so call.\n\nBut you don't get to beat one of them. You have to beat **both**.",
        },
        {
          kind: "math",
          title: "$35 to call",
          lines: [
            { say: "What you're playing for", sum: "111 + 35", is: 146, unit: "$" },
            { say: "So kings need to win", sum: "35 / 146", is: 24, unit: "%" },
            { say: "Against the cutoff alone they'd win", is: 40, unit: "%" },
            { say: "Against the button alone", is: 38, unit: "%" },
            { say: "Against the two of them", is: 18, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "kings-act",
            think: "choose",
            concepts: ["multiway", "pot-odds"],
            kind: "act",
            prompt: "Your move with the kings.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Two strong hands to beat, first to act on the turn, and most turn cards are bad ones.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Say the button would have raised half his monsters. You're up to 21%. Say neither of them plays queen-jack unless it's suited: 23%. Still under the price, and there's a turn bet coming that you'll hate.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$290 to fold out ace-ten and get called by everything in the pile that beats you.",
              },
            ],
            explain:
              "It's a fold, and it isn't a scared one, because you can name what you're folding to: queen-jack, three sets, two pairs, and a stack of draws, held by *two* people. If you fold here and can't name the hands, that's a flinch.\n\nWhat would talk you out of it? A lot of rubbish in one of those seats. A few extra hands don't do it. Give the button every ace-nine and pocket sixes too and kings only just get to the price. So you'd want to have *seen* him call bets this big with that sort of thing.",
          },
        },
      ],
    },
    {
      id: "which-caller",
      title: "Some callers will call anything",
      table: { spot: maniacAndStation },
      blocks: [
        {
          kind: "text",
          text: "Careful, this isn't “bet and a call, run away”. The call only means something if that person's calls mean something.\n\nYou're on the button with [Ah Qs] on [Qc 9c 6d]. The {maniac} under the gun bets $30. The {station} in the cutoff calls, instantly, with two people to act behind her.",
        },
        {
          kind: "question",
          question: {
            id: "station-in-the-middle",
            think: "choose",
            concepts: ["station", "value-bet", "multiway"],
            kind: "act",
            prompt: "$30 to you, $109 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "To a man who bets every flop and a woman who calls every flop? You have top pair, top kicker. This is the good bit.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Safe, and it lets the maniac carry on. It also lets in the big blind and gives two draws a cheap turn.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.65,
                verdict: "best",
                why: "Worse queens, nines and draws all call. She'll pay $120 with most of what she just paid $30 with.",
              },
            ],
            explain:
              "Against those two you're about 57% to win the whole thing, in a three-way pot. Her call had to beat a bet and survive two people behind her, same as the button's did. She just doesn't check for any of that before she calls.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Ask who, then how hard it was",
          text: "The seat makes a call *harder*. The person decides whether they noticed. A {nit}'s call with two behind is a siren. A station's is Friday.",
        },
      ],
    },
    {
      id: "your-turn-in-the-middle",
      title: "Now you're the one in the middle",
      table: { spot: queenTenMiddle },
      blocks: [
        {
          kind: "text",
          text: "Turn it round. You've got [Qc Tc] on [Th 8h 5c]. A {reg} raised, three of you called, and he bets $25 into $41. You're next, with a rec on the button and one in the big blind still to go.\n\nAgainst his bet, top pair here is worth about 35%, and the price is 27%. If you were last, you'd call and get on with it.",
        },
        {
          kind: "question",
          question: {
            id: "middle-problem",
            think: "predict",
            concepts: ["position", "multiway"],
            kind: "pick",
            prompt:
              "What can go wrong with calling from *this* seat that couldn't from the last one?",
            options: [
              {
                id: "last-later",
                label: "On the turn there's somebody acting after me",
                right: true,
                why: "In the middle you're stuck between a bettor and a button for the rest of the hand.",
              },
              {
                id: "company",
                label: "Someone behind calls, and now I have to beat two hands",
                right: true,
                why: "With one more in, your 35% drops to about 22%.",
              },
              {
                id: "kicker",
                label: "My queen kicker is worse from here",
                right: false,
                why: "It's an average kicker from any chair. That's part of why the seat matters.",
              },
              {
                id: "raised",
                label: "Someone behind raises, and my $25 is gone",
                right: true,
                why: "You pay to see a turn you don't get to see.",
              },
            ],
            explain:
              "Same cards, same bet, same bettor. The seat adds three ways to lose. So in the middle, call with hands that would *like* another caller (the ace-high flush draw, a set) or that can shrug off a raise. Hands that are just about good enough go in the bin.",
          },
        },
      ],
    },
    {
      id: "who-hasnt-spoken",
      title: "The quiet one still has everything",
      table: { spot: queenTenMiddle },
      blocks: [
        {
          kind: "text",
          text: "One more habit. Before you act in a crowd, point (in your head, please) at each person still in and say what they've told you.\n\n**The reg** raised before the flop and bet into three people. Good hands and good draws.\n\n**The big blind** checked, which everyone does to the raiser. Next to nothing.\n\n**The button** hasn't done anything on this flop. So he still has all the hands he called with before it: the sets, the ten-eights, the flush draws, and all his rubbish.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Forgetting the person who hasn't moved",
          text: "It's easy to think the pot is about the two of you who've put chips in. Someone who hasn't acted hasn't ruled anything out. They're the only player at the table whose {range} is still full size.",
        },
        {
          kind: "question",
          question: {
            id: "most-unknown",
            think: "read",
            concepts: ["uncapped", "capped"],
            kind: "choice",
            prompt:
              "A different hand. The big blind bets, you're next, and there are two people behind you: one limped in, one raised before the flop. Who can still have aces?",
            options: [
              {
                id: "limper",
                label: "The one who limped",
                verdict: "wrong",
                why: "Most people raise aces. A few trappers limp them, so don't rule it out against someone you've seen do it.",
              },
              {
                id: "raiser",
                label: "The one who raised",
                verdict: "best",
                why: "He's told you he had a good hand and nothing since. Aces, kings, all of it is still there.",
              },
              {
                id: "bettor",
                label: "The big blind, since he's betting",
                verdict: "wrong",
                why: "He'd have raised aces before the flop. He's got something that likes this board.",
              },
            ],
            explain:
              "The raiser had the strongest hands before the flop and hasn't given any of them up. A bet from the front doesn't move the danger there. It's still sitting behind you.",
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
            id: "kings-what-if",
            title: "Kings, a bet and a call",
            start: {
              table: { spot: kingsBetAndCall },
              question: {
                id: "start",
                think: "choose",
                concepts: ["multiway"],
                kind: "act",
                prompt: "The rec bets $35, the other rec calls. $111 in the middle.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "18% against the pair of them. You need 24.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "You'd be right against either one. You have to be right against both.",
                  },
                ],
                explain: "Fold, naming the hands on the way out.",
              },
            },
            twists: [
              {
                id: "button-folds",
                changes: "action",
                from: "start",
                say: "Rewind ten seconds. The cutoff bets $35 and this time the button throws it away.",
                table: { spot: buttonFolded },
                question: {
                  id: "button-folds",
                  think: "choose",
                  concepts: ["overpair", "pot-odds"],
                  kind: "act",
                  prompt: "Just you and the cutoff. $35 to call into $76.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "He has tens and draws in there, and you've got about 40% where you need 32.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "You're ahead of a bit over half of it at a fair price. See a turn, and be ready to let go on the ugly ones.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "$290 to win $76. His tens fold and his straights don't.",
                    },
                  ],
                  explain:
                    "Look at what happened to the price: it got *worse*. You needed 24% before and you need 32% now, and the call went from bad to good. That's how much one extra hand to beat is worth.",
                },
                shift:
                  "The cutoff's hands didn't change at all, and neither did yours. The person who made this a fold was the one who hadn't bet.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "The button calls again. Only now it's a station over there, and she's called three flops tonight with bottom pair.",
                table: { spot: stationCalled },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "multiway"],
                  kind: "act",
                  prompt: "$35 to call into $111.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "The cutoff still has what he has, and you're first to act from here on. A price you only just meet isn't a price you've met, with two streets to go.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Her call is any pair and any decent draw, about 375 combos. You're at 25% and need 24, so the sum says yes by a whisker. The sum also thinks nobody bets again.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "It'd get her pairs in, which is lovely, and it'd get the cutoff's straights in too.",
                    },
                  ],
                  explain:
                    "She took a clear fold and made it close. A rec who thinks before calling had 77 combos. She has nearly five times that, and most of the extra is stuff like ten-four and ace-eight. What keeps it a fold is the *cutoff*, who bet big into three people and hasn't changed.\n\nPut you on the button instead, last to act on the turn, and I'd call.",
                },
                shift:
                  "You still fold, with much less conviction. The money, the board and the action are the same to the dollar. What changed is how much a call from that seat is telling you.",
              },
              {
                id: "dry-king",
                changes: "board",
                from: "start",
                say: "Back to the two recs. The flop's [Kc 8d 2s] instead.",
                table: { spot: topSetDry },
                question: {
                  id: "dry-king",
                  think: "choose",
                  concepts: ["value-bet", "set"],
                  kind: "act",
                  prompt: "He bets $35, he calls, and it's on you.",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Nothing can catch you, so waiting is safe. The danger is that they both check the turn and you've saved them money.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.65,
                      verdict: "best",
                      why: "Two people have shown they like their hands and neither can beat yours. King-queen and king-jack don't fold here.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "$290 is the number that finally gets king-jack to fold.",
                    },
                  ],
                  explain:
                    "A bet and a call from two strong ranges is terrible news for one pair and wonderful news for the nuts. There's one king left between them, so somebody has it or they've both got eights and hope.",
                },
                shift:
                  "The read stayed the same: two people who each have something. You stopped being the one they beat.",
              },
            ],
            lesson:
              "Read the caller first, then ask whose call it was, then ask whether you beat *both*. “A bet and a call” isn't a reason until you've done that.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Look at the caller before the bettor. He had the harder decision.",
    "Being good against each of them isn't being good against both.",
    "In the middle, call with hands that would welcome another caller. Fold the ones that would dread it.",
    "Whoever hasn't acted still has all their hands.",
  ],
  drills: [
    {
      id: "whale-and-nit",
      table: { spot: nitCalls },
      tags: {
        level: 1,
        players: ["whale", "nit"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "who-first",
          think: "read",
          concepts: ["nit", "whale"],
          kind: "choice",
          prompt:
            "The whale bets $30 and the nit calls, with the button still to act when he did it. The button's gone now. Who decides this hand for you?",
          options: [
            {
              id: "nit",
              label: "The nit",
              verdict: "best",
              why: "He plays one hand in eight, and he's just called a bet in the middle of four people on an ace-high board.",
            },
            {
              id: "whale",
              label: "The whale",
              verdict: "wrong",
              why: "Against him alone you're about 72%. He isn't the problem.",
            },
            {
              id: "me",
              label: "Me. I have top pair, good kicker",
              verdict: "wrong",
              why: "Good compared with what? The nit's aces are ace-queen and ace-king.",
            },
          ],
          explain:
            "A nit calls here with nines, fours, ace-queen, ace-king and maybe your own ace-jack. That's about 25 combos, and you're ahead of almost none of them.",
        },
        {
          id: "aj-act",
          think: "choose",
          concepts: ["domination", "multiway"],
          kind: "act",
          prompt: "$30 to call into $109.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "72% against the whale, 23% against the nit, and about 18 against both. You need 22.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It's nearly the price on this street. What's the plan for the turn, though, when the nit's still there?",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.65,
              verdict: "wrong",
              why: "To get the whale alone? He might even fold. The nit won't.",
            },
          ],
          explain:
            "If the nit had folded, you'd be raising the whale and enjoying your evening. One strong range is enough to fold to.",
        },
      ],
    },
    {
      id: "build-another",
      tags: { level: 2, multiway: true },
      questions: [
        {
          id: "build-another",
          think: "read",
          concepts: ["range", "combo", "cold-call"],
          kind: "sort",
          prompt:
            "You raised, three recs called, and the flop is [Qs Jh 5s]. One bets $35 into $41. The button, with the big blind and you still to act, just calls. Sort what that button can have.",
          buckets: [
            { id: "strong", label: "Calls: two pair or better" },
            { id: "calls", label: "Calls: a pair or a draw" },
            { id: "gone", label: "Mostly gone" },
          ],
          items: [
            {
              id: "queens-pocket",
              label: "Q-Q",
              hands: "QQ",
              in: "gone",
              why: "Re-raised before the flop, nearly all the time.",
            },
            {
              id: "queens",
              label: "A-Q, K-Q and Q-T",
              hands: "AQ, KQ, QT",
              in: "calls",
            },
            {
              id: "spades",
              label: "Ace-high spades",
              hands: "AsTs, As9s, As8s, As7s, As6s, As4s, As3s, As2s",
              in: "calls",
            },
            { id: "two-pair", label: "Queen-jack", hands: "QJ", in: "strong" },
            {
              id: "nothing",
              label: "Nine-eight and eight-seven, no spades",
              hands: "9c8c, 9d8d, 9h8h, 8c7c, 8d7d, 8h7h",
              in: "gone",
              why: "Nine-eight has a gutshot. That's not $35's worth with two people to go.",
            },
            {
              id: "sets",
              label: "J-J and 5-5",
              hands: "JJ, 55",
              in: "strong",
              why: "Heads-up plenty of these raise. With people behind, a lot of them wait.",
            },
            {
              id: "small-pairs",
              label: "8-8 to 6-6",
              hands: "88-66",
              in: "gone",
              why: "Two bigger cards, a bet, and two people to come. These fold.",
            },
          ],
          explain:
            "Half the hands he called with before the flop have gone, and they went from the bottom. What's left is queens, draws and more big hands than he'd have if he'd been last to act.",
        },
      ],
    },
    {
      id: "same-bet-new-caller",
      tags: {
        level: 2,
        players: ["maniac", "station"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "caller-swap",
        title: "Same bet, different caller",
        start: {
          table: { spot: maniacAndStation },
          question: {
            id: "with-station",
            think: "read",
            concepts: ["station"],
            kind: "choice",
            prompt: "The maniac bets, the station calls. What's *her* biggest group of hands?",
            options: [
              {
                id: "strong",
                label: "Two pair and sets, taking it slow",
                verdict: "wrong",
                why: "They're in there. They're a small slice of a very big pie.",
              },
              {
                id: "pairs",
                label: "One pair, lots of it not a queen",
                verdict: "best",
                why: "Any queen, any nine, sixes, tens and eights in the pocket. All of it calls $30.",
              },
              {
                id: "draws",
                label: "Club draws and straight draws",
                verdict: "wrong",
                why: "Plenty of those. There are more ways to have a pair than a draw, though, and she keeps all the pairs.",
              },
            ],
            explain: "When somebody calls with every pair, mostly what they have is some pair.",
          },
        },
        twists: [
          {
            id: "with-nit",
            changes: "player",
            from: "start",
            say: "Everything's the same, except the call came from a {nit}.",
            table: { spot: maniacAndNit },
            question: {
              id: "with-nit",
              think: "choose",
              concepts: ["nit", "pot-odds"],
              kind: "act",
              prompt: "$30 to you, $109 in the middle.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "Too far. He can have ace-queen or king-queen, the maniac can have anything, and you need 22%.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "About 40% against the two of them at a 22% price, and you're last. See what the nit does next.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.65,
                  verdict: "wrong",
                  why: "The hands you were raising for are gone. The nit folds what you beat and keeps the nines and sixes.",
                },
              ],
              explain:
                "The caller changed, so the *raise* went away. The hand didn't. A strong caller moves you down a gear, and from the top gear that's a call.",
            },
            shift:
              "The maniac's range didn't move. The caller's went from 'any pair' to 'a good queen, a set or a big draw', so your raise lost its customers.",
          },
        ],
        lesson:
          "You don't raise the bet. You raise the people who'll call it, so know who they are.",
      },
    },
    {
      id: "jt-between-them",
      table: { spot: jackTenMiddle },
      tags: {
        level: 1,
        players: ["reg", "rec", "station"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "whats-wrong",
          think: "predict",
          concepts: ["position", "multiway"],
          kind: "choice",
          prompt:
            "The raiser bets $25 into $41. You have second pair. What's most likely if you call?",
          options: [
            {
              id: "headsup",
              label: "I get a cheap look at the turn, just me and him",
              verdict: "wrong",
              why: "That's the call from the last seat. There are two people behind you, and one doesn't fold.",
            },
            {
              id: "fold-turn",
              label: "He gives up on the turn and I win it",
              verdict: "wrong",
              why: "Might happen against him alone. You need all of them to give up.",
            },
            {
              id: "more",
              label: "I'm up against at least two hands, one of them a queen or better",
              verdict: "best",
              why: "He bet into three people, and the button and the station both still get a turn.",
            },
          ],
          explain: "Predict the whole table, not just the person who bet.",
        },
        {
          id: "jt-act",
          think: "choose",
          concepts: ["showdown-value"],
          kind: "act",
          prompt: "So?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "About 20% against his bet by itself, less with company, and the price is 27.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Against a wide bettor, last to act, sure. This is the middle seat with a pair of tens.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1,
              verdict: "wrong",
              why: "It needs three people to fold, and one of them is a station.",
            },
          ],
          explain:
            "Boring and right. Save the calls for when you're last, or when your hand's happy to be three-handed on the turn.",
        },
      ],
    },
    {
      id: "nut-draw-between-them",
      table: { spot: nutDrawMiddle },
      tags: {
        level: 2,
        players: ["reg", "rec", "station"],
        street: "flop",
        depth: "deep",
        position: "middle",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "nut-draw",
          think: "choose",
          concepts: ["flush-draw", "multiway"],
          kind: "act",
          prompt:
            "Same seat, same $25 bet from the raiser. This time you've got the ace-high flush draw.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Nine cards to the best hand and people behind who'll pay you when it comes.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You'd love the button and the station to come along. When the heart lands, you've got the best one.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.9,
              verdict: "fine",
              why: "You're never in terrible shape, so it isn't bad. It chases off the worse flush draws you wanted in.",
            },
          ],
          explain:
            "The middle seat is only bad for hands that hate company. This one's worth about 43% against the bettor alone and still 37% with a caller, which is well over an even third.",
        },
      ],
    },
    {
      id: "nit-bets-whale-calls",
      table: { spot: ninesNitBets },
      tags: {
        level: 1,
        players: ["nit", "whale"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "which-one",
          think: "read",
          concepts: ["nit", "whale"],
          kind: "choice",
          prompt:
            "The nit bets $35 into three people. The whale calls. Which one are you thinking about?",
          options: [
            {
              id: "whale",
              label: "The whale who called",
              verdict: "wrong",
              why: "He called because he had cards. His call has almost nothing in it to read.",
            },
            {
              id: "nit",
              label: "The nit who bet",
              verdict: "best",
              why: "$35 into $41, into three people, from him. That's a big pair or tens.",
            },
          ],
          explain:
            "The caller usually has the tighter hand *because he had the harder decision*. A whale doesn't find anything hard. So this time it's the bettor.",
        },
        {
          id: "nines-act",
          think: "choose",
          concepts: ["multiway"],
          kind: "act",
          prompt: "$35 to call into $111.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You beat the whale plenty. You beat the nit when he has ace-king, which is hardly ever.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Two outs against most of what he has. The price is 24% and you're nearer 13 against him alone.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "He'd need to fold kings. He's been waiting two hours for kings.",
            },
          ],
          explain: "Two seconds, then back to your drink.",
        },
      ],
    },
    {
      id: "callers-price",
      tags: { level: 1, multiway: true },
      questions: [
        {
          id: "callers-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "$60 in the middle. Someone bets $40, two people call, and you're last. What share of the pot do you need to win to call?",
          hint: "Three lots of $40 are in there already. Yours makes four.",
          answer: 18,
          within: 2,
          unit: "%",
          explain:
            "$40 to play for 60 + 40 + 40 + 40 + 40 = $220, so 18%. With no callers it would have been 29%. That drop is real, and so are the two extra hands you'd have to beat.",
        },
      ],
    },
    {
      id: "fives-whole-hand",
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "fives",
        title: "Two people who like their hands",
        start: {
          table: { spot: fivesFull, at: { street: "flop", acts: 3 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["value-bet", "set"],
            kind: "act",
            prompt: "A set of fives on the button. A rec bets $30 into $49 and another rec calls.",
            options: [
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Two people have said they'll pay and a lot of the deck is a spade, a nine, a six or something else you don't want to see. Charge them now.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.72,
                verdict: "best",
                why: "Queens call. Spades call. The one who only called was the one you'd worried about, and you beat him too.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "It's a lot on a $109 pot. Good queens and big draws might well call it anyway.",
              },
            ],
            explain:
              "You're about 75% against the two of them together. The only hands you don't want to see are eights and queens, and he'd have re-raised queens before the flop.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "You make it $130. The bettor folds, and the *caller* calls again. The turn is the [2c] and he checks.",
            table: { spot: fivesFull },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["spr", "value-bet"],
              kind: "act",
              prompt: "$339 in the middle, $158 behind.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "A free card for a flush draw, with half a pot left to bet. There's nothing to be clever about.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "best",
                  why: "It's under half the pot. Queens and spades have both come too far to fold.",
                },
              ],
              explain:
                "He called a bet and then a raise from the middle, so he's strong: a big queen, a big draw, maybe eight-five. You beat nearly all of it and the deuce changed nothing.",
            },
            shift:
              "One of the two is gone, so there's only one hand left to beat. He's also the one with the stronger range, and that's fine when you've got a set.",
          },
          {
            id: "king-queen",
            changes: "cards",
            from: "start",
            say: "Back to the flop: $30 bet, one call. Now you've got [Kc Qh].",
            table: { spot: kingQueenSame, at: { street: "flop", acts: 3 } },
            question: {
              id: "king-queen",
              think: "choose",
              concepts: ["multiway", "pot-odds"],
              kind: "act",
              prompt: "$30 to call into $109. Top pair, king kicker, last to act.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "fine",
                  why: "Tight, and not silly. You're only a couple of points over the price.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Around 25% against both at a 22% price, with the last word on the next two streets. One call, then see.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.72,
                  verdict: "wrong",
                  why: "Queen-jack might fold, ace-queen won't, and a set raises you again.",
                },
              ],
              explain:
                "The set wanted to raise because both of them have something. Top pair wants a quiet turn for exactly the same reason.",
            },
            shift:
              "The two ranges are what they were. With fives, two strong-ish hands were two customers. With king-queen they're two problems.",
          },
        ],
        lesson:
          "Do the reading before you look down. Then the only question is which side of it your hand's on.",
      },
    },
    {
      id: "aces-let-go",
      table: { spot: acesSqueezed },
      tags: {
        level: 2,
        players: ["rec", "station"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "aces-let-go",
          think: "choose",
          concepts: ["overpair", "multiway"],
          kind: "act",
          prompt:
            "Five of you saw [9s 8s 7d]. You bet your aces, a rec raised to $140, and the station called the raise. $100 more to you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "A raise into four people, and then a call of a raise. You have one pair on nine-eight-seven.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You'd leave $145 behind in a $496 pot with a hand that's under 10% against two real ones.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "They were aces before the flop. Jack-ten doesn't mind.",
            },
          ],
          explain:
            "Even the station needs a proper hand to call $140. If it were just the rec, you'd be about 18%, still a fold. The aces did their job when you raised them. That job's finished.",
        },
      ],
    },
    {
      id: "say-the-piles",
      table: { spot: kingsBetAndCall },
      tags: {
        level: 3,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "say-the-piles",
          think: "read",
          concepts: ["range", "multiway"],
          kind: "say",
          prompt:
            "Kings again. Talk through *both* of their hands, caller first, then say what you do.",
          model:
            "The button called $35 with two of us to come. Queen-jack, sets, a couple of two pairs, good tens, big clubs. Close to half of that beats me and most of the rest can. The cutoff bet big into three people, so he's got the same sort of thing with a few more tens in it. I beat either of them some of the time. I beat both about one time in five and I need one in four, so I fold.",
          points: [
            "You did the caller first",
            "You named groups, not one scary hand",
            "You said what each of them would have folded or raised",
            "You asked whether you beat both, not each",
          ],
          explain:
            "It takes about fifteen seconds at the table once you've done it a few times. Nobody will rush you.",
        },
      ],
    },
  ],
};
