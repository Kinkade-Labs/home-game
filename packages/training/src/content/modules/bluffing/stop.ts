import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { kingJack, LAST_TO_ACT } from "./spots";

/** What he check-raised with, going by what he's shown: QT, TT and 44. After the ten: 6, 1 and 3. */
export const kingJackDiamond = vary(kingJack, {
  id: "bluffing.kj-diamond-turn",
  line: { turn: { card: "2d", acts: "BB check" } },
});
export const kingJackBlank = vary(kingJack, {
  id: "bluffing.kj-blank-turn",
  line: { turn: { card: "2c", acts: "BB check" } },
});
export const kingJackManiac = vary(kingJack, {
  id: "bluffing.kj-ten-pairs-maniac",
  villains: {
    BB: {
      type: "maniac",
      notes: "Check-raises flops because it's fun. Some of them are even real.",
    },
  },
});

export const nineEightDeuce: Spot = {
  id: "bluffing.98-deuce-pairs",
  stack: 300,
  hero: "BTN",
  cards: "9s 8s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Td 7c 2s", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "4c", acts: "BB check" },
  },
};
export const nineEightTen = vary(nineEightDeuce, {
  id: "bluffing.98-ten-pairs",
  line: {
    turn: { card: "Th", acts: "BB check, BTN check" },
    river: { card: "Jc", acts: "BB bet 20" },
  },
});

export const queenTenEights: Spot = {
  id: "bluffing.qt-eight-pairs",
  stack: 300,
  hero: "BTN",
  cards: "Qc Tc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 8s 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "8h", acts: "BB check" },
  },
};

export const aceFiveSpades: Spot = {
  id: "bluffing.a5-four-pairs",
  stack: 300,
  hero: "CO",
  cards: "As 5s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qh 9s 4s", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "4d", acts: "BB check" },
  },
};

export const sixFiveHearts: Spot = {
  id: "bluffing.65-two-barrels",
  blinds: [2, 5],
  stack: 1000,
  hero: "BTN",
  cards: "6h 5h",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 20, BB call",
    flop: { cards: "Jh 8h 3c", acts: "BB check, BTN bet 25, BB call" },
    turn: { card: "2s", acts: "BB check, BTN bet 70, BB call" },
    river: { card: "8c", acts: "BB check" },
  },
};
export const sixFiveHeartsKing = vary(sixFiveHearts, {
  id: "bluffing.65-two-barrels-king",
  line: { river: { card: "Kc", acts: "BB check" } },
});

export const stop: Lesson = {
  id: "bluffing.stop",
  title: "When to stop",
  asks: "I've started. Do I have to finish?",
  summary: "One question a street: are the hands you wanted to fold still in there?",
  teaches: ["scare-card", "commitment"],
  steps: [
    {
      id: "the-ten",
      title: "The ten pairs",
      table: { spot: kingJack },
      blocks: [
        {
          kind: "text",
          text: "You bet $20 with [Ks Js] on queen-ten-four, an {open-ender}. He check-raised to $85 and you called with your eight outs. The turn is the [Tc], and he checks.\n\nHe's a rec. Mostly they call, so when one of them {check-raise|check-raises} a flop it's two pair or a set far more often than anything else. There's $212 out there and you've got king-high.",
        },
        {
          kind: "question",
          question: {
            id: "what-happened-to-them",
            think: "read",
            concepts: ["range", "paired-board"],
            kind: "sort",
            prompt: "Take what a rec check-raises with. What did the ten do to each?",
            buckets: [
              { id: "same", label: "Same as it was" },
              { id: "promoted", label: "Full house or better" },
            ],
            items: [
              {
                id: "queen-ten",
                label: "Q-T",
                hands: "QT",
                in: "promoted",
                why: "Two pair on the flop. Tens full now.",
              },
              { id: "fours", label: "4-4", hands: "44", in: "promoted", why: "Fours full." },
              {
                id: "tens",
                label: "T-T",
                hands: "TT",
                in: "promoted",
                why: "One way to have it, and it's quads.",
              },
              {
                id: "ace-queen",
                label: "A-Q, if you think he raises it",
                hands: "AQ",
                in: "same",
                why: "Still a pair of queens. Most recs just call with it, though.",
              },
            ],
            explain:
              "Leave ace-queen in the calling pile, where most recs keep it, and he's got ten combos. All ten just filled up. That can happen when a raise has told you what sort of hand it is.",
          },
        },
      ],
    },
    {
      id: "how-much",
      title: "So how much do you bet?",
      table: { spot: kingJack },
      blocks: [
        {
          kind: "question",
          question: {
            id: "turn-act",
            think: "choose",
            concepts: ["bluff", "fold-equity"],
            kind: "act",
            prompt: "$212, he's checked, $895 behind.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "There's nobody to fold and nothing to hit. An ace or a nine gives you a straight that loses to all of it.",
              },
              {
                id: "small",
                act: "bet",
                to: 50,
                verdict: "wrong",
                why: "The compromise. It loses to a full house just as surely as $150 does, for a third of the price.",
              },
              {
                id: "big",
                act: "bet",
                to: 150,
                verdict: "wrong",
                why: "You're asking tens full to be reasonable.",
              },
            ],
            explain:
              "It's tempting to bet small so as “not to give up”. But a small bet needs a customer as well: somebody who folds, or somebody worse who pays. Go through his ten hands and find one. Even if this rec does raise ace-queen now and then, he isn't folding it for $50 or for $150.",
          },
        },
        {
          kind: "text",
          text: "People get this far and make the bet smaller, and smaller again, looking for the size that feels all right. When a bluff has nobody left to fold, the right size is a check. {free-card|Free cards} don't even help you here. You're not checking to get there; you're checking because the hand's over and only you know it.",
        },
      ],
    },
    {
      id: "one-question",
      title: "One question, every street",
      blocks: [
        {
          kind: "callout",
          tone: "key",
          title: "Are they still in there?",
          text: "You started this bluff with a list of hands that would fold. Before each bet, look for them. If they're still in his range and still foldable, carry on. If they aren't, stop, whatever you've put in.",
        },
        {
          kind: "text",
          text: "Two things take them off the list.\n\n**A card promotes them.** The board pairs and second pair becomes trips. The straight arrives. The hand you were leaning on doesn't want to leave any more.\n\n**Your last bet already folded them.** This is the one people miss, because the card looks so harmless. You bet the whole pot on the turn, the sevens and the ace-highs went home, a blank comes, and you're about to bluff a man who only has kings. Nothing went wrong on the river. It went wrong one street ago, when you sent your audience away.",
        },
        {
          kind: "question",
          question: {
            id: "who-removed-them",
            think: "predict",
            concepts: ["barrel", "fold-equity"],
            kind: "sort",
            prompt: "In each of these the bluff's over. What finished it?",
            buckets: [
              { id: "card", label: "The card" },
              { id: "size", label: "Your last bet" },
            ],
            items: [
              { id: "nines", label: "Planned to fold nines. The river's a nine", in: "card" },
              {
                id: "overbet",
                label: "Bet $90 into $60 on the turn with K-9-4-2 out there. Blank river",
                in: "size",
                why: "What called that has a king. Nines left.",
              },
              {
                id: "straight",
                label: "Planned to fold a pair of tens on T-8-5-3. The river's a seven",
                in: "card",
                why: "His jack-nine and nine-six got there, and you can't tell them from ten-nine.",
              },
              {
                id: "raise",
                label: "Raised the turn, got called, the river changes nothing",
                in: "size",
              },
            ],
            explain: "The river card gets the blame in all four. In two of them it's innocent.",
          },
        },
      ],
    },
    {
      id: "bad-for-you",
      title: "Bad for you isn't good for them",
      table: { spot: nineEightDeuce, at: { street: "turn", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "Now the opposite mistake, which costs about as much. [9s 8s] on ten-seven-deuce. You bet your open-ender, he called, and the turn's another deuce. It didn't help you. Most people sigh and check.",
        },
        {
          kind: "question",
          question: {
            id: "did-it-help-him",
            think: "read",
            concepts: ["paired-board", "range"],
            kind: "choice",
            prompt: "What did the [2h] do for the hands that called your flop bet?",
            options: [
              {
                id: "nothing",
                label: "Next to nothing: he calls with tens, sevens and ace-high",
                verdict: "best",
                why: "Who calls $12 with a deuce? The hands you wanted to fold are exactly as unhappy as they were.",
              },
              {
                id: "trips",
                label: "It pairs the board, so he could have trips",
                verdict: "wrong",
                why: "He could. Ace-deuce, a couple of combos. When the ten paired on the other hand it was **his** ten.",
              },
              {
                id: "better",
                label: "It gave all his pairs two pair, so they're stronger",
                verdict: "wrong",
                why: "Everyone's got the deuces, you included. A seven with deuces is still a seven.",
              },
            ],
            explain:
              "The board paired in both hands. In one it paired the card he'd raised with. In this one it paired a card nobody's got.",
          },
        },
        {
          kind: "question",
          question: {
            id: "deuce-act",
            think: "choose",
            concepts: ["semi-bluff", "barrel"],
            kind: "act",
            prompt: "$45. Your eight outs are still eight outs.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "A free look at a jack or a six. Fine, and you've let the ace-highs off.",
              },
              {
                id: "two-thirds",
                act: "bet",
                size: 0.66,
                verdict: "best",
                why: "Nothing changed, so do what you were going to do. Four in ten hands go now, and you get there one time in six when they don't.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$278 into $45. Nothing changed **that** much.",
              },
            ],
            explain: "“That's a bad card” should be followed by “for whom?”",
          },
        },
      ],
    },
    {
      id: "sort-the-turns",
      title: "Same flop, seven turns",
      table: { spot: nineEightDeuce, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "question",
          question: {
            id: "stop-or-go",
            think: "predict",
            concepts: ["scare-card", "barrel"],
            kind: "sort",
            prompt:
              "Nine-eight on ten-seven-deuce. You bet, and he called with tens, sevens, ace-highs and a few draws. For each turn card: keep going, or stop?",
            buckets: [
              { id: "go", label: "Keep going" },
              { id: "stop", label: "Stop" },
              { id: "made", label: "You made it" },
            ],
            items: [
              { id: "deuce", label: "[2h]", in: "go" },
              {
                id: "king",
                label: "[Kh]",
                in: "go",
                why: "Tens and sevens both slip a place, and it's the kind of card you're supposed to have.",
              },
              { id: "three", label: "[3c]", in: "go" },
              {
                id: "ace",
                label: "[Ah]",
                in: "stop",
                why: "Looks scary. But this man peels with ace-high, so it hit him. Take your free card.",
              },
              {
                id: "ten",
                label: "[Th]",
                in: "stop",
                why: "His biggest group has three of a kind.",
              },
              {
                id: "seven",
                label: "[7h]",
                in: "stop",
                why: "The sevens were your easiest folds.",
              },
              {
                id: "jack",
                label: "[Jh]",
                in: "made",
                why: "Seven to jack. Now you want him to stay.",
              },
            ],
            explain:
              "The king and the ace are the lesson. Both are scare cards, and one of them landed in his hand. It depends on what he called with, and for that you have to know him.",
          },
        },
        {
          kind: "text",
          text: "“Stop” here means stop **betting**. You've still got eight outs, and he may check again and give you the river for nothing.",
        },
      ],
    },
    {
      id: "the-bet-not-the-pot",
      title: "Give up the bet, not the pot",
      table: { spot: nineEightTen },
      blocks: [
        {
          kind: "text",
          text: "Say the turn was the ten. You checked, as you should. The river's the [Jc]: a straight. And he bets $20 into $45.",
        },
        {
          kind: "question",
          question: {
            id: "river-raise",
            think: "choose",
            concepts: ["value-bet"],
            kind: "act",
            prompt: "Your move.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You have a straight. Have another look.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "Safe. You're ahead of nearly all his tens and there's money left in them.",
              },
              {
                id: "raise",
                act: "raise",
                to: 75,
                verdict: "best",
                why: "Trips can't fold to this, and trips is what he has. Fold if he shoves: that's a full house.",
              },
            ],
            explain:
              "Two seconds ago this was a bluff you'd “given up on”. Checking cost you nothing, kept you in the hand and got you here for free.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I've put in too much to stop”",
          text: "It's the other way round. The chips in the middle are gone whether you bet or not, so they're not a reason for anything. What you still own is in front of you. Nobody ever got their $105 back by adding $150 to it.",
        },
      ],
    },
    {
      id: "what-if",
      title: "The same raise, other turns",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "kj-turn",
            title: "King-jack, check-raised",
            start: {
              table: { spot: kingJack },
              question: {
                id: "start",
                think: "predict",
                concepts: ["fold-equity"],
                kind: "choice",
                prompt: "The ten of clubs. Who's left to fold?",
                options: [
                  {
                    id: "nobody",
                    label: "Nobody. What he check-raises with just filled up",
                    verdict: "best",
                    why: "Every one of them. Check and be done.",
                  },
                  {
                    id: "queens",
                    label: "A hand like ace-queen",
                    verdict: "wrong",
                    why: "Most recs call the flop with that. The ones who raise it aren't folding it a card later.",
                  },
                  {
                    id: "fours",
                    label: "Pocket fours, if you bet enough",
                    verdict: "wrong",
                    why: "Fours full of tens. He's hoping you try it.",
                  },
                ],
                explain: "The names on the list all got better at the same moment.",
              },
            },
            twists: [
              {
                id: "diamond",
                changes: "board",
                from: "start",
                say: "Instead of the ten, the turn's the [2d]. Third diamond on the board.",
                table: { spot: kingJackDiamond },
                question: {
                  id: "diamond",
                  think: "read",
                  concepts: ["scare-card", "check-raise"],
                  kind: "choice",
                  prompt: "He check-raised the flop and now he checks. Is the flush his?",
                  options: [
                    {
                      id: "no",
                      label: "Mostly not: he raises made hands and calls with draws",
                      verdict: "best",
                      why: "So he's got queen-ten or a set, he's looking at three diamonds, and he's stopped betting.",
                    },
                    {
                      id: "yes",
                      label: "Yes, that's why he's gone quiet",
                      verdict: "wrong",
                      why: "His flush draws would have called your $20. The hands that raised are the ones that hate this card.",
                    },
                    {
                      id: "same",
                      label: "Can't tell, so treat it like the ten",
                      verdict: "wrong",
                      why: "The ten made every hand he has better. This made every one of them worse.",
                    },
                  ],
                  explain:
                    "At last there's somebody nervous in there. Whether he **folds** two pair is a separate question, and most recs who've just check-raised won't, not for one bet. Check, and see if an ace or a nine comes free. If you knew this one lays down two pair when a flush card comes, this would be the turn to go big.",
                },
                shift:
                  "The names came back on the list, since the card scared them where the ten had promoted them. Now it's about him. You've found hands that might fold; you still need a person who does it.",
              },
              {
                id: "blank",
                changes: "board",
                from: "start",
                say: "Or the turn's the [2c], and nothing's happened at all.",
                table: { spot: kingJackBlank },
                question: {
                  id: "blank",
                  think: "choose",
                  concepts: ["free-card", "bluff"],
                  kind: "act",
                  prompt: "He check-raised, you called, he checks. $212.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Two pair on a board that didn't change isn't going anywhere. You've got eight outs and he's letting you look for free.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      to: 70,
                      verdict: "wrong",
                      why: "It folds nothing, and it gives him the chance to raise you off your straight draw.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      to: 180,
                      verdict: "wrong",
                      why: "He raised the flop to build this pot. You'd be helping.",
                    },
                  ],
                  explain:
                    "The same check as with the ten, for a better reason. There you were drawing dead. Here you've got something to look for, and it's free.",
                },
                shift: "Same play as on the ten. The reason moved from “it's over” to “it's free”.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Back to the ten of clubs, but the {maniac} made the raise.",
                table: { spot: kingJackManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "fold-equity"],
                  kind: "act",
                  prompt:
                    "This one {check-raise|check-raises} for the fun of it, and some of it's rubbish. He checks.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "King-jack is *ahead* of the rubbish. Eight-six and jack-seven need to catch up, and they might bluff at you first.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      to: 55,
                      verdict: "wrong",
                      why: "Eight-six and jack-seven would leave, and you're winning about nine times in ten against those. The full houses stay.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      to: 180,
                      verdict: "wrong",
                      why: "The rubbish you beat goes. The rest are the times he had it.",
                    },
                  ],
                  explain:
                    "His raises have air in them, and air didn't fill up when the ten came. So there are hands that would fold at last. The trouble is that they're worse than yours. A bluff needs *better* hands to go, and the only ones here are a few ace-highs.",
                },
                shift:
                  "Same check, third reason. Against the rec you had nobody to beat and nobody to fold. Here you've got somebody to beat, so king-high is worth showing down.",
              },
            ],
            lesson:
              "Don't ask how the card looks. Ask what it did to the hands that got here, and that depends on what this person does to get here.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before each bet: are the hands I'm trying to fold still in there?",
    "Two things remove them, a card or your own last bet.",
    "Bad for you isn't good for them. If nothing changed in their hand, carry on.",
    "When nobody's left to fold, betting smaller isn't the fix. Checking is.",
  ],
  drills: [
    {
      id: "eight-pairs",
      table: { spot: queenTenEights },
      questions: [
        {
          id: "who-changed",
          think: "read",
          concepts: ["paired-board"],
          kind: "choice",
          prompt:
            "Jack-eight-trey, he called $12. The turn's another eight. Which hands were you hoping to fold on this street?",
          options: [
            {
              id: "eights",
              label: "His eights, mostly, and they've just made trips",
              verdict: "best",
              why: "The group you were leaning on. Eights are a big slice of what calls here.",
            },
            {
              id: "jacks",
              label: "His jacks, and they're unchanged",
              verdict: "wrong",
              why: "Top pair wasn't leaving for a second bet.",
            },
            {
              id: "threes",
              label: "His treys, and there are plenty of them",
              verdict: "wrong",
              why: "A few. You need more than that for $30.",
            },
          ],
          explain:
            "Second pair is the usual target of a turn bet. When second pair's card falls, the target's gone.",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["barrel", "free-card"],
          kind: "act",
          prompt: "$45. You've got a gutshot (nines).",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Nobody to fold, four outs for free.",
            },
            {
              id: "two-thirds",
              act: "bet",
              size: 0.66,
              verdict: "wrong",
              why: "It needs 40% and gets about a third. The people who stay now include trips.",
            },
            {
              id: "tiny",
              act: "bet",
              size: 0.2,
              verdict: "wrong",
              why: "Nine dollars. It only folds queen-high and it lets an eight raise you.",
            },
          ],
          explain: "On a trey or a king you'd have kept going with the same two cards.",
        },
      ],
      tags: { level: 1, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "four-pairs",
      table: { spot: aceFiveSpades },
      questions: [
        {
          id: "act",
          think: "choose",
          concepts: ["semi-bluff", "paired-board"],
          kind: "act",
          prompt:
            "Queen-nine-four, two spades. You bet the nut flush draw and he called. The four pairs and he checks. $45.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "Free card with nine spades to come. You're skipping a bet that works because the board looks funny.",
            },
            {
              id: "two-thirds",
              act: "bet",
              size: 0.66,
              verdict: "best",
              why: "He called with queens, nines and draws. A four helped nobody, and you've got outs when he stays.",
            },
            {
              id: "pot-and-half",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "$70 folds the nines and then you're playing for a flush against queens in a big pot. The smaller one does nearly as well.",
            },
          ],
          explain:
            "Paired, yes. Paired **his** card, no. Compare it with an eight on jack-eight-trey, where the same thing happens to a card he does have.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "two-rivers",
      whatIf: {
        id: "65-rivers",
        title: "Two bets in, two rivers",
        start: {
          table: { spot: sixFiveHearts },
          question: {
            id: "eight",
            think: "choose",
            concepts: ["bluff", "paired-board"],
            kind: "act",
            prompt:
              "Jack-eight-trey with two hearts. You bet your flush draw, bet the blank turn, and he called both. The river is the [8c]. $232 in the middle, six-high.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Eights were what you were going to fold, and they've got three of them. His jacks have two pair and are feeling brave.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.45,
                verdict: "fine",
                why: "A cheap one at the straight draws and hearts that missed. It just about pays. Holding two hearts yourself doesn't help.",
              },
              {
                id: "big",
                act: "bet",
                size: 0.85,
                verdict: "wrong",
                why: "To fold whom? $195 is a price for eights and jacks, and they aren't for sale any more.",
              },
            ],
            explain:
              "Stopping here is right for a reason you can say: second pair turned into trips. The $95 you've put in isn't part of it.",
          },
        },
        twists: [
          {
            id: "king",
            changes: "board",
            from: "start",
            say: "The river's the [Kc] instead.",
            table: { spot: sixFiveHeartsKing },
            question: {
              id: "king",
              think: "choose",
              concepts: ["scare-card", "bluff"],
              kind: "act",
              prompt: "Same $232, same six-high, and he checks.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "This is the river you were waiting for.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.45,
                  verdict: "fine",
                  why: "Folds the misses and half the eights.",
                },
                {
                  id: "big",
                  act: "bet",
                  size: 0.85,
                  verdict: "best",
                  why: "Eights are third pair now, and with the missed draws they're about 55% of what called twice. It needs 46%, so you don't even need a jack to fold.",
                },
              ],
              explain:
                "Your missed flush looks the same on both rivers. His eights couldn't look more different.",
            },
            shift:
              "Your cards, the money and the man are all the same. One card promoted the folders and the other demoted them.",
          },
        ],
        lesson:
          "The river is judged by what it does to second pair. Your busted draw isn't part of the question.",
      },
      questions: [],
      tags: { level: 2, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "bad-for-whom",
      questions: [
        {
          id: "sort-cards",
          think: "read",
          concepts: ["scare-card"],
          kind: "sort",
          prompt:
            "You have [Ah Kh] on [Qh 9h 4c]. She called your flop bet with queens, nines and some straight draws. For each turn card, who's it bad for?",
          buckets: [
            { id: "you", label: "Only looks bad to you" },
            { id: "them", label: "Bad news for your bluff" },
            { id: "good", label: "Good for you" },
          ],
          items: [
            {
              id: "3s",
              label: "[3s]",
              in: "you",
              why: "A blank. You missed again and so did she.",
            },
            { id: "9c", label: "[9c]", in: "them", why: "Nines are trips." },
            { id: "4d", label: "[4d]", in: "you", why: "Nobody called with a four." },
            {
              id: "8d",
              label: "[8d]",
              in: "them",
              why: "Jack-ten made a straight, and nine-eight has two pair.",
            },
            { id: "as", label: "[As]", in: "good", why: "Top pair. You're value-betting." },
          ],
          explain:
            "The three and the four feel the same as the nine, because your hand did the same thing on all of them: nothing. Look at hers.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "card-or-size",
      questions: [
        {
          id: "whose-fault",
          think: "predict",
          concepts: ["barrel", "elastic"],
          kind: "choice",
          prompt:
            "King-eight-five, then a deuce. With $50 in the middle you bet $100 on the turn as a bluff and got called. The river's a trey. You check, lose to king-ten, and say “I should have fired”. Should you?",
          options: [
            {
              id: "no",
              label: "No, the turn bet had folded everything that folds",
              verdict: "best",
              why: "Eights and nines left for $100. What called has a king. The only thing to change is the turn size.",
            },
            {
              id: "yes",
              label: "Yes, a trey changes nothing so carry on",
              verdict: "wrong",
              why: "It changes nothing about a range that's all kings.",
            },
            {
              id: "card",
              label: "No, the trey was a bad card",
              verdict: "wrong",
              why: "Right answer, wrong culprit. The trey did nothing to anybody.",
            },
          ],
          explain:
            "Checking that river was good and the hand went wrong earlier. If you want a river bluff at an eight, the eight has to still be there.",
        },
      ],
      tags: { level: 2 },
    },
    {
      id: "too-much-to-stop",
      questions: [
        {
          id: "sunk",
          think: "goal",
          concepts: ["commitment", "break-even"],
          kind: "choice",
          prompt:
            "“I'd put in $220, the pot was $450. I had $300 left. I couldn't just give up.” The river had paired the other player's card. What do you say?",
          options: [
            {
              id: "three-hundred",
              label: "The choice was about the $300, and who folds to it",
              verdict: "best",
              why: "If *more* than two in five fold, shove it with nothing. If nobody does, you've saved $300. The $220 is the same either way.",
            },
            {
              id: "price",
              label: "You were getting a good price, so it's close",
              verdict: "wrong",
              why: "$300 into $450 needs 40% folds just to come out even, and more if you'd sometimes win by checking. It's a fair price for a bluff, if there's someone to sell it to.",
            },
            {
              id: "committed",
              label: "You're committed at that point, it happens",
              verdict: "wrong",
              why: "You're committed when your **hand** can win too often to fold. He had nothing. Nothing is easy to fold.",
            },
          ],
          explain:
            "“Can't give up” is a feeling about money that's already gone. Ask about the money that isn't.",
        },
      ],
      tags: { level: 1 },
    },
    {
      id: "raised-made-hands",
      table: { spot: kingJackBlank },
      questions: [
        {
          id: "say",
          think: "choose",
          concepts: ["check-raise", "free-card"],
          kind: "say",
          prompt:
            "He check-raised the flop, you called, the deuce came and he's checked. Somebody says “he's scared, bet!” What do you tell them?",
          model:
            "He's a rec who check-raised, so it's two pair and sets, and a deuce of clubs doesn't scare them. Nobody folds. I've got eight outs and he's giving me the river for free, so I'll have it.",
          points: [
            "You said what he raises with and how you know",
            "You said whether the card changed that",
            "You said what checking gets you",
          ],
          explain:
            "A check from someone who's shown strength is sometimes a trap and sometimes a nap. Either way it's free.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "after-the-stop",
      table: { spot: nineEightTen, at: { street: "turn", acts: 1 } },
      questions: [
        {
          id: "turn",
          think: "choose",
          concepts: ["barrel", "free-card"],
          kind: "act",
          prompt:
            "Ten-seven-deuce, and now the [Th]. He called $12 on the flop and checks. You have nine-eight. $45.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "Tens are his biggest group and they aren't folding. You've still got jacks and sixes to come.",
            },
            {
              id: "two-thirds",
              act: "bet",
              size: 0.66,
              verdict: "fine",
              why: "Not awful, with eight outs behind it. But you're putting money in against trips and folding out ace-high.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.3,
              verdict: "wrong",
              why: "More money at the one group that's delighted.",
            },
          ],
          explain:
            "A stop with outs is a comfortable thing. If the river's a jack you've got a straight, and if it isn't you've lost $22.",
        },
      ],
      tags: { level: 2, players: ["rec"], street: "turn", depth: "deep", ...LAST_TO_ACT },
    },
    {
      id: "carry-on-river",
      table: { spot: nineEightDeuce },
      questions: [
        {
          id: "still-there",
          think: "predict",
          concepts: ["fold-equity"],
          kind: "pick",
          prompt:
            "Ten-seven-deuce-deuce-four. He called $12 and $30. Which of the hands you wanted to fold are still in there, and still unhappy?",
          options: [
            { id: "sevens", label: "Sevens like A-7 and 8-7", right: true },
            {
              id: "nines",
              label: "9-9 and 8-8",
              right: true,
              why: "Between the ten and the seven, wishing you'd stop.",
            },
            { id: "draws", label: "Missed draws like J-9 and 9-8", right: true },
            {
              id: "tens",
              label: "K-T and J-T",
              right: false,
              why: "They were never on the list. Top pair pays.",
            },
            { id: "deuces", label: "A-2", right: false, why: "Trips." },
          ],
          explain:
            "Nobody's been promoted and your sizes didn't chase them out. The list's intact, so the question goes back to being “does he fold a seven?”",
        },
        {
          id: "act",
          think: "choose",
          concepts: ["bluff"],
          kind: "act",
          prompt: "$105 in the middle, nine-high.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "If this one pays rivers with sevens, that's the right answer.",
            },
            {
              id: "two-thirds",
              act: "bet",
              size: 0.66,
              verdict: "best",
              why: "It needs 40%. The missed draws, the sevens and the small pairs come to a little more than that, if he lets them go.",
            },
            {
              id: "all-in",
              act: "allin",
              verdict: "wrong",
              why: "$248 into $105 needs 70%, so half his tens would have to go too. Some will, for that much. You'd be betting your stack on how many.",
            },
          ],
          explain:
            "It isn't a slam dunk. It's a normal river bluff: a list, a price, a little better than break-even.",
        },
      ],
      tags: { level: 3, players: ["rec"], street: "river", depth: "deep", ...LAST_TO_ACT },
    },
  ],
};
