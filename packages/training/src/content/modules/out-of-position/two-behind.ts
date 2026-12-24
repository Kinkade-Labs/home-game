/** Playing first with two people behind you: the whole approach, on several boards. */
import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { ninesThreeWay, queensThreeWay, threeWay } from "./spots";

const threeFirst = { street: "flop", acts: 0 } as const;

/** The hand everybody bets one-handed, with one person too many. */
const aceKingMissed: Spot = {
  id: "out-of-position.ak-3way-missed",
  stack: 300,
  hero: "HJ",
  cards: "Ad Kc",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: { pre: "HJ raise 12, CO call, BTN call", flop: { cards: "9s 8s 6d", acts: "" } },
};

const aceKingStations: Spot = {
  id: "out-of-position.ak-3way-stations",
  stack: 300,
  hero: "HJ",
  cards: "Ah Kd",
  villains: {
    CO: { type: "station", notes: "Has bet once tonight. It was a flush." },
    BTN: { type: "rec", notes: "Likes to call. Waits for a monster before betting one." },
  },
  line: { pre: "HJ raise 12, CO call, BTN call", flop: { cards: "Kh 7c 2d", acts: "" } },
};

/** Queens on ten-eight-four, three-way, before anybody's done anything. */
const queensStations = vary(queensThreeWay, {
  id: "out-of-position.qq-3way-stations",
  villains: {
    CO: { type: "station", notes: "Hasn't bet a flop tonight. Hasn't folded one either." },
    BTN: { type: "station", notes: "Calls for as long as there are cards." },
  },
});
const queensLast: Spot = vary(queensThreeWay, {
  id: "out-of-position.qq-3way-last",
  hero: "BTN",
  villains: {
    BTN: undefined,
    HJ: {
      type: "rec",
      notes: "Bets top pair as soon as it's checked to them. Hates folding one.",
    },
    CO: { type: "rec", notes: "Comes along with most things." },
  },
  line: { flop: { cards: "Ts 8s 4d", acts: "HJ check, CO check" } },
});
const fivesThreeWay = threeWay("55-3way", "5h 5c", "");

/** Checked round, and the turn's a blank. */
const queensThrough: Spot = {
  ...threeWay("qq-3way-through", "Qh Qc", "HJ check, CO check, BTN check"),
  line: {
    pre: "HJ raise 12, CO call, BTN call",
    flop: { cards: "Ts 8s 4d", acts: "HJ check, CO check, BTN check" },
    turn: { card: "2h", acts: "" },
  },
};

const kingJackBlind: Spot = {
  id: "out-of-position.kj-3way-small-blind",
  hero: "SB",
  cards: "Kd Jc",
  villains: { HJ: { type: "rec" }, CO: { type: "rec" }, BB: { type: "station" } },
  line: { pre: "HJ raise 12, CO call, BTN fold" },
};

/** The one on the end bets, and the one in the middle hasn't spoken since. */
const kingQueenLight: Spot = {
  id: "out-of-position.kq-3way-button-bets",
  stack: 300,
  hero: "HJ",
  cards: "Ks Qs",
  villains: { CO: { type: "rec" }, BTN: { type: "rec" } },
  line: {
    pre: "HJ raise 12, CO call, BTN call",
    flop: { cards: "Kd 9c 5s", acts: "HJ check, CO check, BTN bet 20" },
  },
};

const kingSixBlind: Spot = {
  id: "out-of-position.k6-four-way",
  stack: 300,
  hero: "BB",
  cards: "Kh 6h",
  villains: { HJ: { type: "rec" }, CO: { type: "rec" }, BTN: { type: "station" } },
  line: {
    pre: "HJ raise 10, CO call, BTN call, BB call",
    flop: { cards: "Ks Ts 4c", acts: "BB check, HJ bet 25, CO call, BTN fold" },
  },
};

const aceFiveDraw: Spot = {
  id: "out-of-position.a5-3way-nut-draw",
  stack: 300,
  hero: "HJ",
  cards: "Ac 5c",
  villains: { CO: { type: "rec" }, BTN: { type: "station" } },
  line: {
    pre: "HJ raise 12, CO call, BTN call",
    flop: { cards: "Qc 8c 3d", acts: "HJ check, CO bet 20, BTN call" },
  },
};

const sevensManiac: Spot = {
  id: "out-of-position.77-3way-maniac",
  stack: 300,
  hero: "HJ",
  cards: "7d 7c",
  villains: {
    CO: { type: "station" },
    BTN: { type: "maniac", notes: "Bets when it's checked to them. Yes, that one too." },
  },
  line: {
    pre: "HJ raise 12, CO call, BTN call",
    flop: { cards: "As 7h 2c", acts: "HJ check, CO check, BTN bet 30" },
  },
};

const aceQueenStrangers: Spot = {
  id: "out-of-position.aq-3way-strangers",
  stack: 300,
  hero: "HJ",
  cards: "As Qd",
  villains: { CO: { type: "unknown" }, BTN: { type: "unknown" } },
  line: { pre: "HJ raise 12, CO call, BTN call", flop: { cards: "Qh 9h 5c", acts: "" } },
};

const jacksSay: Spot = {
  id: "out-of-position.jj-3way-say",
  stack: 300,
  hero: "HJ",
  cards: "Js Jc",
  villains: {
    CO: { type: "rec", notes: "Bets top pair when it's checked to them." },
    BTN: { type: "station" },
  },
  line: { pre: "HJ raise 12, CO call, BTN call", flop: { cards: "9d 6d 2s", acts: "" } },
};

export const twoBehind: Lesson = {
  id: "out-of-position.two-behind",
  title: "First, with two people behind you",
  asks: "I raised, two of them called, and it's on me. Now what?",
  summary: "How to play the pot we're always in: out of position, in company.",
  teaches: ["multiway", "check-raise"],
  needs: ["out-of-position.what-it-costs"],
  steps: [
    {
      id: "ace-king-company",
      title: "Ace-king, and nothing else",
      table: { spot: aceKingMissed },
      blocks: [
        {
          kind: "text",
          text: "This is the pot you actually play. You raise [Ad Kc], **two** people come along, and it's [9s 8s 6d]. You're first of three.",
        },
        {
          kind: "question",
          question: {
            id: "ak-first",
            think: "choose",
            concepts: ["multiway", "c-bet", "out-of-position"],
            kind: "act",
            prompt: "$39 in the middle, $288 behind. Two ordinary recs still to speak.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "And if one of them bets, you're done. You've lost $12, which is what ace-king costs when it misses.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "$13 needs one time in four. You need **both** of them to have missed, and that's about one in six.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.75,
                verdict: "wrong",
                why: "$30 to fold two people out of a flop that looks like their side of the deck.",
              },
            ],
            explain:
              "On this flop somebody who called $12 has a pair or a proper draw about six times in ten. So one of them's missed about four times in ten, and a small bet at one person is all right. Two of them have missed together about one time in six. It's the same bet, and it stopped working because of a person.",
          },
        },
      ],
    },
    {
      id: "what-they-take",
      title: "What the second person takes away",
      table: { spot: queensThreeWay, at: threeFirst },
      blocks: [
        {
          kind: "text",
          text: "Give yourself something better. Queens, on [Ts 8s 4d]. The seat charges for the same thing as before, only now you're missing two answers. And the person on the button gets to hear you *and* the cutoff before saying a word.",
        },
        {
          kind: "compare",
          head: ["", "One behind you", "Two behind you"],
          rows: [
            ["Queens win if it's all checked down", "77%", "60%"],
            ["Somebody bets if you check", "1 in 3", "4 in 10"],
            ["A bluff they'd each fold to half the time", "Works 1 in 2", "Works 1 in 4"],
            ["What a small bet means", "Nervous, often", "It had to get past two people"],
            ["What a call means", "Something", "Something good enough for two"],
          ],
          note: "Percentages against the hands two ordinary recs call $12 with. How often they bet is a rough guess.",
        },
        {
          kind: "text",
          text: "Read down the right-hand side and most of it follows. Your one-pair hands lose value, because there are two people to be beaten by. Your bluffs nearly disappear. And everything they do with chips means **more** than it would heads-up, because each of them did it with somebody else watching.\n\nOne line hardly moves, and people get it wrong. A second person behind you doesn't make a bet much likelier. They get shy in company. What matters is still *who* they are.",
        },
      ],
    },
    {
      id: "check-is-the-default",
      title: "So you check. Then what's the check for?",
      table: { spot: queensThreeWay, at: threeFirst },
      blocks: [
        {
          kind: "text",
          text: "Start from checking, with nearly everything, and make a bet earn its way in. That isn't timid. You're two answers short, and checking is how you hear them. If they bet, you've seen a size, there's more in the middle, and you still have your turn. If they don't, two people have told you they're not proud of anything.\n\nIt's right for ace-king and it's right for queens. What's different is what you do next: ace-king checks to let go, and queens check to **raise**.",
        },
        {
          kind: "question",
          question: {
            id: "qq-first",
            think: "choose",
            concepts: ["multiway", "check-raise"],
            kind: "act",
            prompt: "$39 in the middle, $288 behind. Two ordinary recs still to act.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "As long as you're going to raise. The cutoff bets a ten for you, and hates folding it to the raise.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "fine",
                why: "A perfectly good bet: tens, eights and spades call. It's the better play if you haven't seen either of them bet for themselves, because more than half the time nobody does.",
              },
              {
                id: "pot",
                act: "bet",
                size: 1.5,
                verdict: "wrong",
                why: "“Get rid of the draws.” The draws are staying. The eights and nines are who you got rid of.",
              },
            ],
            explain:
              "This is closer than either side will admit at the table, and what tips it is the cutoff's note. If you check and nobody bets, two people get a free card, and that costs you. So you need tens that bet **and** pay the raise. Without that, bet your $25 and be happy. Check and then just **call** is the worst of the three. With two stations behind you it isn't close: bet.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Two questions before you bet into two people",
          text: "**Will one of them bet if I don't?** Then check and raise. **Will worse hands call me in more than one seat?** Then bet it yourself. If neither's a yes, you've got a check and a cheap pot.",
        },
      ],
    },
    {
      id: "nobody-bets",
      title: "When the check stops being right",
      table: { spot: aceKingStations },
      blocks: [
        {
          kind: "question",
          question: {
            id: "ak-top-pair",
            think: "choose",
            concepts: ["value-target", "station", "multiway"],
            kind: "act",
            prompt:
              "Ace-king again, and this time there's a king: [Kh 7c 2d]. Same seat, same $39. Read the two notes before you decide.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "wrong",
                why: "Check, check, check. Neither of these two bets a hand like K-J, and you'd have shown them a free card each.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "best",
                why: "K-J calls, sevens call, and there are two people who might have one.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.25,
                verdict: "fine",
                why: "Everybody pays it. They'd have paid $25 with the same hands.",
              },
            ],
            explain:
              "Both answers changed. Nobody's going to bet it for you, and worse hands call in both seats. So the default loses and you bet, first seat or not.\n\nThe flop helps too. On king-seven-deuce there's nothing for a pair to be nervous about, so even people who bet now and then sit still. On a wet flop somebody with a ten feels they have to do something.",
          },
        },
      ],
    },
    {
      id: "listen",
      title: "Listen in order",
      table: { spot: queensThreeWay },
      blocks: [
        {
          kind: "text",
          text: "You check. The cutoff bets $20, and the button **calls** it. Now it's you.\n\nDon't look at your cards yet. Go round in the order they spoke. The cutoff bet with two people still in, so that's mostly a ten or better. The button heard a bet, knew you were still behind them, and paid anyway. That's a pair, a draw, or something bigger being quiet. Two hands with something in them, and yours has to beat **both**.",
        },
        {
          kind: "compare",
          head: ["What comes back", "What it says", "You go on with"],
          rows: [
            [
              "Check, check",
              "Nobody loves it",
              "Bet the turn yourself with top pair or better. Don't bluff two people",
            ],
            [
              "Bet, fold",
              "One real hand. It's heads-up now",
              "Raise big hands and big draws. Call with top pair, other good draws",
            ],
            [
              "Bet, call",
              "Two real hands",
              "Raise sets, big overpairs, monster draws. Call with a good draw. Drop the rest",
            ],
            [
              "Check, bet",
              "The bettor saw two checks, so it can be light",
              "As heads-up, but look right: the cutoff can still raise you",
            ],
          ],
        },
      ],
    },
    {
      id: "three-way-sort",
      title: "Everything you could be holding",
      table: { spot: queensThreeWay },
      blocks: [
        {
          kind: "question",
          question: {
            id: "after-bet-call",
            think: "choose",
            concepts: ["multiway", "out-of-position", "check-raise"],
            kind: "sort",
            prompt:
              "Bet $20, call $20, and it's $20 to you with $79 in the middle. What do you do with each of these?",
            buckets: [
              { id: "raise", label: "Raise to $100 or so" },
              { id: "call", label: "Call" },
              { id: "fold", label: "Fold" },
            ],
            items: [
              {
                id: "set",
                label: "[8h 8c]",
                in: "raise",
                why: "Two people have already paid. This is what the check was for.",
              },
              {
                id: "queens",
                label: "[Qh Qc]",
                in: ["raise", "call"],
                why: "Wins against the pair of them a bit more than half the time. Raise because this cutoff calls raises with a ten. If only better hands would pay, call and look at the turn. If somebody comes back over the top, let it go.",
              },
              {
                id: "ace-ten",
                label: "[Ah Td]",
                in: ["call", "raise"],
                why: "Good enough to go on. Raise if you've seen them pay with K-T, call if you haven't.",
              },
              {
                id: "nut-draw",
                label: "[As 5s]",
                in: ["call", "raise"],
                why: "Needs 20%, has about 40%, and there are two people to pay you when the spade comes.",
              },
              {
                id: "nines",
                label: "[9h 9c]",
                in: "fold",
                why: "About one win in five, if you got to see every card for nothing. You won't.",
              },
              {
                id: "ace-king",
                label: "[Ac Kd]",
                in: "fold",
                why: "Six cards, and some of them give somebody two pair or a straight.",
              },
              {
                id: "fives",
                label: "[5h 5c]",
                in: "fold",
                why: "Needs a five. That's one flop in many and this wasn't it.",
              },
            ],
            explain:
              "The price is lovely and most of these fold anyway. You need 20%, and nines have about 21% against these two. On paper that's a coin's width in front. But 21% assumes you reach the river for this $20, and you'll be first to act on two more streets with two people who like their hands. From this seat, a price that's **just** good enough isn't.\n\nHeads-up against a small bet you'd have called with nines and never thought about it.",
          },
        },
      ],
    },
    {
      id: "the-approach",
      title: "The approach, start to finish",
      blocks: [
        {
          kind: "text",
          text: "Here it is in the order you'd use it, on a real hand. Two people called your raise and the flop's just landed.",
        },
        {
          kind: "compare",
          head: ["Ask", "And then"],
          rows: [
            ["1. Should I be in this?", "Ask it before the flop, when the answer's cheapest"],
            [
              "2. Who's behind me, and what do they do when I check?",
              "Bettors: check and raise. Callers: bet the good hands, check the rest",
            ],
            [
              "3. What's my answer to a bet, to a bet and a call, and to nothing?",
              "Have all three before you tap the table",
            ],
            [
              "4. It's back to me. Who said what?",
              "Bettor first, then caller, then my cards. I have to beat all of them",
            ],
            [
              "5. How many more times do I go first?",
              "A lot: keep the pot small. Or get the money in while I'm ahead",
            ],
          ],
        },
        {
          kind: "callout",
          tone: "table",
          title: "What it sounds like in your head",
          text: "“Two recs. One of them bets often enough, so I check. If it's bet and called, I make it $100 with these and I'd drop nines. If it's checked round, nobody's got much and I bet the turn.” That took five seconds, and it was all done before the cutoff looked at the flop.",
        },
        {
          kind: "text",
          text: "Notice when the thinking happens. Lines two and three are done before you touch your chips, so when it comes back to you there are only three hands to sort: the ones that raise, the ones that call, the ones that go. The rest of this module takes the lines one at a time. The next module does the same for the crowd.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Move one thing",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "queens-three-way",
            title: "Queens on ten-eight-four, three people",
            start: {
              table: { spot: queensThreeWay, at: threeFirst },
              question: {
                id: "start",
                think: "predict",
                concepts: ["multiway", "check-raise"],
                kind: "choice",
                prompt:
                  "Two ordinary recs behind you, $39 in the middle, and you're checking your queens. What are you counting on?",
                options: [
                  {
                    id: "bets-and-pays",
                    label: "One of them bets, and then pays a raise",
                    verdict: "best",
                    why: "It takes both. A bet that folds to your raise wins you $20.",
                  },
                  {
                    id: "trap",
                    label: "They'll think I'm weak and bluff off a stack",
                    verdict: "wrong",
                    why: "Not with somebody else in the pot. People get shy in company.",
                  },
                  {
                    id: "safe",
                    label: "A cheap showdown, since it's only one pair",
                    verdict: "wrong",
                    why: "Two people with a free card each is how queens lose. This check wants money in.",
                  },
                ],
                explain:
                  "That's what the cutoff's note is worth: bets a ten, hates folding it. If you hadn't seen that, betting $25 yourself would be the play.",
              },
            },
            twists: [
              {
                id: "stations",
                changes: "player",
                from: "start",
                say: "Swap both of them for people who call everything and never bet.",
                table: { spot: queensStations, at: threeFirst },
                question: {
                  id: "stations",
                  think: "choose",
                  concepts: ["station", "value-target"],
                  kind: "act",
                  prompt: "Same queens, same flop, two {station|stations}.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Neither of them has bet a flop tonight. You'd be waiting for a bus on a Sunday.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.65,
                      verdict: "best",
                      why: "Two people who'll call with a pair of fours. Charge them, and again on the turn.",
                    },
                  ],
                  explain:
                    "The check was there to get a bet out of somebody. These two don't have one in them.",
                },
                shift:
                  "Your hand and your seat are the same. The money now goes in by calling, and they can't call until you bet.",
              },
              {
                id: "last",
                changes: "position",
                from: "start",
                say: "The two recs again, but you've got the button. The hijack raised this time, the cutoff called, and you came along with your queens. They've both checked to you.",
                table: { spot: queensLast },
                question: {
                  id: "last",
                  think: "choose",
                  concepts: ["position", "value-target"],
                  kind: "act",
                  prompt: "$39 in the middle. Nobody's left to act but you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "There's nobody behind you to bet. That's a free card for two people.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.65,
                      verdict: "best",
                      why: "They've both said they don't love it. Tens and draws still pay.",
                    },
                  ],
                  explain:
                    "From here it isn't even a question. You've heard both answers, and you hold the best hand.",
                },
                shift:
                  "In front it was a close choice between two plans. Behind them there's only one, and you got to it without guessing. That's what the seat was charging you for.",
              },
              {
                id: "fives",
                changes: "cards",
                from: "start",
                say: "First again, same two recs. You raised with [5h 5c].",
                table: { spot: fivesThreeWay },
                question: {
                  id: "fives",
                  think: "choose",
                  concepts: ["showdown-value", "multiway"],
                  kind: "act",
                  prompt: "Small pair, no draw, two people behind you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "And this time, if either of them bets, you're finished with it.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.65,
                      verdict: "wrong",
                      why: "They both have to miss. Any ten, eight, spade or nine-something calls, and you've only got two good cards.",
                    },
                  ],
                  explain:
                    "The play is the same as with queens and the plan behind it is the opposite. Queens check to raise. Fives check to give up.",
                },
                shift:
                  "Same tap of the table. From across it nobody can tell which one you've got, which is one more thing to like about checking.",
              },
            ],
            lesson:
              "Check, bet, bet, check. Your cards settled only one of the four. The rest came from who was behind you, and whether anybody was.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Two people behind you: check nearly everything, and know what each hand's check is for.",
    "Bet it yourself when nobody behind you will and worse hands call in more than one seat.",
    "Listen to the bettor, then the caller, then look at your hand. You have to beat both.",
    "One bluff at two people needs both to have missed. Mostly they haven't.",
  ],
  drills: [
    {
      id: "king-jack-small-blind",
      table: { spot: kingJackBlind },
      tags: {
        level: 1,
        players: ["rec", "station"],
        street: "pre",
        depth: "normal",
        multiway: true,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "out-of-position", "multiway"],
          kind: "act",
          prompt:
            "A raise to $12, a call, and it's on you in the small blind. The big blind's a station who'll be along too.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "$1 gone. That's the cheapest this seat ever gets.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "First of four on every street, with a hand whose good flop is one pair and a question.",
            },
            {
              id: "raise",
              act: "raise",
              to: 60,
              verdict: "wrong",
              why: "Sometimes they both go. When one stays, they've got ace-king or a pair and you've got $60 in from the worst seat.",
            },
          ],
          explain:
            "Question one on the list: should I be in this? Pocket fives could say yes here, because their good flop beats two people. King-jack's good flop beats one, sometimes.",
        },
      ],
    },
    {
      id: "nines-price",
      table: { spot: ninesThreeWay },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "Nines, first of three. The cutoff bet $20 and the button called. There's $79 in the middle. What share of the time do you need to win for a call to break even?",
          hint: "$20 over what the pot will be once your $20 is in it.",
          answer: 20,
          within: 2,
          unit: "%",
          explain: "$20 ÷ $99 is 20%. One in five. It sounds like nothing.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["multiway", "out-of-position"],
          kind: "act",
          prompt: "So: $20 to call.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "One of them has a ten far too often, and there are two more streets to be first on.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Nines win about 21% against these two if there's never another bet. There will be another bet.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "You'd need two people to fold, and both have just said they like it.",
            },
          ],
          explain:
            "The price got good because two people put money in, and that's the same reason nines got bad. Against the cutoff alone, with the button gone, it's a much nearer thing.",
        },
      ],
    },
    {
      id: "nut-draw-company",
      table: { spot: aceFiveDraw },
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
          id: "move",
          think: "choose",
          concepts: ["nut-draw", "pot-odds", "implied-odds"],
          kind: "act",
          prompt:
            "[Ac 5c] on [Qc 8c 3d]. You checked, the cutoff bet $20, the station called. $79 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 20% and you've got about 40 against the pair of them.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Cheap, and when the club comes there are two people to pay for it.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "fine",
              why: "Nothing wrong with the pot being bigger. But one of these two doesn't fold, so it isn't a bluff, and it chases off the other customer.",
            },
          ],
          explain:
            "Company is bad for one pair and good for the best draw. Nines hated the second caller. This hand would like a third.",
        },
      ],
    },
    {
      id: "king-queen-button-bets",
      table: { spot: kingQueenLight },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "how-strong",
          think: "read",
          concepts: ["stab", "multiway"],
          kind: "choice",
          prompt:
            "You check, the cutoff checks, and the button bets $20. How does that compare with the *cutoff* betting $20?",
          options: [
            {
              id: "weaker",
              label: "It can be lighter: two people had already passed",
              verdict: "best",
              why: "A nine bets here. So does jack-ten, having a go.",
            },
            {
              id: "same",
              label: "The same. A bet's a bet",
              verdict: "wrong",
              why: "The cutoff would have been betting with the button still to speak.",
            },
            {
              id: "stronger",
              label: "It's stronger, since it's into two people",
              verdict: "wrong",
              why: "Into two people who've both just said “not me”.",
            },
          ],
          explain: "Who had spoken before the bet matters as much as how big it is.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["multiway", "value-target"],
          kind: "act",
          prompt:
            "King-queen. $20 to you, $59 in the middle, and the cutoff still hasn't answered.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You're ahead of most of what bets here.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You beat the nines and the hopefuls, and they'll often bet again. If the cutoff wakes up behind you, you've only put in $20.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "fine",
              why: "Good against a button who calls raises with king-ten. On a flop this dry, most of the light stuff just goes.",
            },
          ],
          explain:
            "On ten-eight-four you raised for the draws and the nervous tens. Here there aren't any draws, so what you're beating has nothing to call a raise with. Let it keep betting. And look right before you act: that seat can still raise.",
        },
      ],
    },
    {
      id: "king-six-four-way",
      table: { spot: kingSixBlind },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "bettor-then-caller",
          think: "read",
          concepts: ["range", "multiway"],
          kind: "choice",
          prompt:
            "Four of you saw [Ks Ts 4c]. You checked, the raiser bet $25 into three people, and the cutoff called. What does king-six beat?",
          options: [
            {
              id: "draws",
              label: "Draws, and the odd ten that called",
              verdict: "best",
              why: "So it needs the bettor to be messing about **and** the caller to be drawing.",
            },
            {
              id: "worse-kings",
              label: "Plenty of worse kings",
              verdict: "wrong",
              why: "Name one that calls a raise before the flop. King-five suited, and there are two of them.",
            },
            {
              id: "most",
              label: "Most of it: it's top pair",
              verdict: "wrong",
              why: "It was top pair before anybody spoke. Two people have spoken.",
            },
          ],
          explain:
            "The raiser bet into three. That's a king or better most of the time, and nearly every king has you out-kicked.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "pot-odds"],
          kind: "act",
          prompt: "$25 to call, $91 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "You need 22%, you've got about that if nobody ever bets again, and they'll both bet again.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "It looks like a price. It's a subscription.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.7,
              verdict: "wrong",
              why: "Everything you beat leaves, except the draws, who've got you nearly even.",
            },
          ],
          explain:
            "Folding top pair for one bet feels wrong, and heads-up it would be. If the cutoff had folded you'd call this and see. It's the call in the middle that does it.",
        },
      ],
    },
    {
      id: "sevens-and-a-maniac",
      table: { spot: sevensManiac },
      tags: {
        level: 2,
        players: ["maniac", "station"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "first",
          at: { street: "flop", acts: 0 },
          think: "choose",
          concepts: ["giving-rope", "maniac", "multiway"],
          kind: "choice",
          prompt:
            "A set of sevens on [As 7h 2c]. A station's next, then a maniac on the button. How do you start?",
          options: [
            {
              id: "bet",
              label: "Bet $25: the station calls with anything",
              verdict: "fine",
              why: "They do, and that's real money. You lose whatever the maniac was about to invent.",
            },
            {
              id: "check",
              label: "Check, and let it get round to the button",
              verdict: "best",
              why: "Somebody will bet if you don't. You'd be interrupting.",
            },
            {
              id: "check-twice",
              label: "Check, and check the turn as well",
              verdict: "wrong",
              why: "One street of rope is plenty with $288 to get in.",
            },
          ],
          explain:
            "Question two on the list. The station won't bet and the maniac will, and it only takes one.",
        },
        {
          id: "now",
          think: "choose",
          concepts: ["check-raise", "slowplay"],
          kind: "act",
          prompt: "Check, check, and the maniac bets $30. $69 in the middle.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Lets the station in cheaply, and the maniac will fire again. You're first on the turn, though, and hoping.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.75,
              verdict: "best",
              why: "To $105. Any ace pays it, the station might, and there's $183 left behind a big pot.",
            },
            {
              id: "jam",
              act: "allin",
              verdict: "wrong",
              why: "$288 folds everything that would have paid you in two goes.",
            },
          ],
          explain:
            "That's what the check was for. Flat-calling with a set can be right against this person alone. With a station holding an ace in the middle, get the money going while two people want to put it in.",
        },
      ],
    },
    {
      id: "ace-queen-strangers",
      table: { spot: aceQueenStrangers },
      tags: {
        level: 3,
        players: ["unknown"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["multiway", "value-target", "equity-denial"],
          kind: "act",
          prompt:
            "Top pair, best kicker, [Qh 9h 5c]. Two people you've never played with are behind you.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Works if one of them bets and then pays a raise. You're guessing at both.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.65,
              verdict: "best",
              why: "Queens, nines and hearts call $25, and that's true of nearly everybody.",
            },
            {
              id: "tiny",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "Two hearts out there and two people to have them. Don't sell the card for $10.",
            },
          ],
          explain:
            "Checking needs somebody to bet and you don't know that they will. Betting needs worse hands to call, and on this flop they do. When you know nothing about the people, go with the plan that doesn't need them to do you a favour.",
        },
      ],
    },
    {
      id: "qq-checked-round",
      table: { spot: queensThrough },
      tags: {
        level: 1,
        players: ["rec"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "what-it-said",
          think: "read",
          concepts: ["capped", "multiway"],
          kind: "choice",
          prompt:
            "You checked queens to two people and it went check, check. The turn's the [2h]. What did you learn?",
          options: [
            {
              id: "nothing",
              label: "Nothing. Nobody did anything",
              verdict: "wrong",
              why: "Two people had a chance to bet a good ten on a flop full of draws, and both of them let it go.",
            },
            {
              id: "no-ten",
              label: "Good tens are mostly gone. Small pairs and draws aren't",
              verdict: "best",
              why: "People bet those here. What checks is a pair that isn't sure, a draw being cheap, or nothing.",
            },
            {
              id: "trap",
              label: "One of them is probably trapping, with two people left to catch",
              verdict: "wrong",
              why: "It happens. Two spades and two people in is the board they least often do it on.",
            },
          ],
          explain:
            "Two checks don't mean two people with nothing. They mean two people without a hand they were proud of, and queens beat all of those.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["value-target", "multiway"],
          kind: "act",
          prompt: "$39 in the middle, and you're first again.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They've each passed once. A second free card for two people is how queens lose to a nine.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.65,
              verdict: "best",
              why: "Eights, weak tens and spades look you up for $25. It's your turn to do the betting.",
            },
            {
              id: "huge",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "They've just told you they don't have much. Don't ask them for $80 with it.",
            },
          ],
          explain:
            "The check had a job, which was to get a bet out of them. It didn't, and that's fine. You still found out you're ahead.",
        },
      ],
    },
    {
      id: "what-it-says",
      tags: { level: 1 },
      questions: [
        {
          id: "sort",
          think: "read",
          concepts: ["multiway", "bet-sizing-tell"],
          kind: "sort",
          prompt: "You checked first of three. What comes back? Say how seriously to take it.",
          buckets: [
            { id: "serious", label: "Somebody has something real" },
            { id: "maybe", label: "Might be having a go" },
            { id: "weak", label: "Nobody's proud" },
          ],
          items: [
            { id: "bet-call", label: "Bet, call", in: "serious" },
            {
              id: "bet-raise",
              label: "Bet, raise",
              in: "serious",
              why: "The most serious thing on this list.",
            },
            { id: "check-check", label: "Check, check, on a wet flop", in: "weak" },
            { id: "check-bet", label: "Check, then a small bet from the last seat", in: "maybe" },
            {
              id: "bet-fold",
              label: "Two-thirds of the pot from the middle seat, and a fold",
              in: "serious",
              why: "They bet it with somebody still to come.",
            },
          ],
          explain:
            "Count how many people could still answer when the chips went in. The more there were, the more you should believe it.",
        },
      ],
    },
    {
      id: "say-the-plan",
      table: { spot: jacksSay },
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
          id: "plan",
          think: "choose",
          concepts: ["out-of-position", "multiway", "check-raise"],
          kind: "say",
          prompt:
            "Jacks on [9d 6d 2s], first of three. The cutoff bets top pair when it's checked. The button's a station. Say what you do, and what you'll do about each thing that can come back.",
          model:
            "I check, because the cutoff bets their nines for me. If they bet and the station calls, I raise to about $100: they've both paid once and I'm ahead of nines and diamonds. If they bet and the station folds, I raise as well, a bit smaller. If it goes check, check, nobody has much and I bet the turn myself, unless it's a diamond or a big card. If somebody re-raises me, I let the jacks go.",
          points: [
            "You said who bets if you check",
            "You had an answer to a bet, to a bet and a call, and to nothing at all",
            "You knew what you'd do about a re-raise",
            "You named a turn card you don't want",
          ],
          explain:
            "If you said “bet, because the station calls”, that's a good answer too, and simpler. What matters is that you had the next move ready for whatever came back.",
        },
      ],
    },
  ],
};
