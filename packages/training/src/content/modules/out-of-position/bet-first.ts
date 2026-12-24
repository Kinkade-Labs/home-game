import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { flushRiver, jackNine, tripsTurn } from "./spots";

const flushReg = vary(flushRiver, {
  id: "out-of-position.flush-river-reg",
  villains: {
    BTN: {
      type: "reg",
      notes:
        "Four rivers tonight. Bet top pair on three of them, once with a flush card just out, and fired a missed draw on the other.",
    },
  },
});
const flushMissed = vary(flushRiver, {
  id: "out-of-position.flush-missed",
  line: { river: { card: "4h", acts: "" } },
});
const flushChecked = vary(flushRiver, {
  id: "out-of-position.flush-checked-turn",
  line: {
    turn: { card: "3d", acts: "CO check, BTN check" },
    river: { card: "4s", acts: "" },
  },
});

/** They could have bet this flop, and didn't. */
const aceJackPassed: Spot = {
  ...jackNine("aj-passed", "Ad Jh", "CO check, BTN check", { turn: { card: "3d", acts: "" } }),
  villains: {
    BTN: {
      type: "rec",
      notes: "Checks behind with little pairs, then calls one bet to see if they're good.",
    },
  },
};

const eightSevenBluff = jackNine("87-bluff", "8h 7h", "CO check, BTN bet 10, CO call", {
  turn: { card: "3d", acts: "CO check, BTN check" },
  river: { card: "4c", acts: "" },
});

const foursLead: Spot = {
  id: "out-of-position.44-lead",
  stack: 300,
  hero: "BB",
  cards: "4s 4h",
  villains: {
    UTG: { type: "station", notes: "Limps, calls, calls." },
    HJ: { type: "rec" },
    CO: { type: "reg", notes: "Bets one person often. Slows right down into three." },
  },
  line: {
    pre: "UTG call, HJ call, CO raise 15, BB call, UTG call, HJ call",
    flop: { cards: "Kc Tc 4d", acts: "" },
  },
};

const aceNineRiver: Spot = {
  id: "out-of-position.a9-flush",
  stack: 400,
  hero: "HJ",
  cards: "Ah 9h",
  villains: { BTN: { type: "rec", notes: "Three rivers with one pair. Checked all three." } },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Kh 8h 3c", acts: "HJ check, BTN bet 18, HJ call" },
    turn: { card: "6s", acts: "HJ check, BTN bet 45, HJ call" },
    river: { card: "2h", acts: "" },
  },
};
const aceNineManiac = vary(aceNineRiver, {
  id: "out-of-position.a9-flush-maniac",
  villains: { BTN: { type: "maniac", notes: "Hasn't checked a river since they sat down." } },
});

const jackTenTurn: Spot = {
  id: "out-of-position.jt-two-pair",
  stack: 200,
  hero: "CO",
  cards: "Jd Td",
  villains: {
    BTN: { type: "rec", notes: "Small bet on the flop, then goes quiet. Calls, though." },
  },
  line: {
    pre: "CO raise 12, BTN call",
    flop: { cards: "Jh 7c 4s", acts: "CO check, BTN bet 9, CO call" },
    turn: { card: "Tc", acts: "" },
  },
};

const tensPassed: Spot = {
  id: "out-of-position.tt-passed",
  stack: 300,
  hero: "HJ",
  cards: "Tc Ts",
  villains: { BTN: { type: "rec", notes: "Bets a king when they have one." } },
  line: {
    pre: "HJ raise 10, BTN call",
    flop: { cards: "Kd 6c 2s", acts: "HJ check, BTN check" },
    turn: { card: "5h", acts: "" },
  },
};

const nineEightRiver = jackNine("98-river", "9h 8h", "CO check, BTN bet 10, CO call", {
  turn: { card: "3d", acts: "CO check, BTN bet 30, CO call" },
  river: { card: "6c", acts: "" },
});

const straightRiver: Spot = {
  id: "out-of-position.qt-straight",
  blinds: [2, 5],
  stack: 900,
  hero: "UTG",
  cards: "Qd Td",
  villains: {
    BTN: {
      type: "rec",
      notes: "Pays off a half-pot river bet with one pair. Folded to a pot-sized one.",
    },
  },
  line: {
    pre: "UTG raise 20, BTN call",
    flop: { cards: "Kc Jh 5d", acts: "UTG check, BTN bet 30, UTG call" },
    turn: { card: "3s", acts: "UTG check, BTN bet 70, UTG call" },
    river: { card: "9s", acts: "" },
  },
};

const queenFlushCrowd: Spot = {
  id: "out-of-position.aq-crowd-river",
  stack: 300,
  hero: "HJ",
  cards: "As Qs",
  villains: {
    CO: { type: "rec", notes: "Checks the river with one pair." },
    BTN: { type: "station" },
  },
  line: {
    pre: "HJ raise 12, CO call, BTN call",
    flop: { cards: "Ks 9s 4d", acts: "HJ check, CO bet 20, BTN call, HJ call" },
    turn: { card: "7c", acts: "HJ check, CO check, BTN check" },
    river: { card: "2s", acts: "" },
  },
};

export const betFirst: Lesson = {
  id: "out-of-position.bet-first",
  title: "When to lead",
  asks: "Is there a time to just bet it myself?",
  summary:
    "Three times when checking earns you nothing, and one kind of player you never do this to.",
  teaches: ["donk-bet"],
  needs: ["out-of-position.check-call"],
  steps: [
    {
      id: "it-came",
      title: "It came. Now what?",
      table: { spot: flushRiver },
      blocks: [
        {
          kind: "text",
          text: "You've been hanging on with [As Ts]. Called $20, called $45, and there it is, the [4s]. Best possible hand.\n\nSix lessons of letting them go first say check. They bet, you raise, everybody's happy. So before you do it, put yourself in the other chair.",
        },
        {
          kind: "question",
          question: {
            id: "what-does-aj-do",
            think: "predict",
            concepts: ["thin-value", "scare-card"],
            kind: "choice",
            prompt:
              "You check. The button has [Ad Jd], they've bet twice, and the third spade just landed. What do they do?",
            options: [
              {
                id: "checks",
                label: "Check it back and hope",
                verdict: "best",
                why: "One pair, scary card, a chance to see it for nothing. Of course they do.",
              },
              {
                id: "bets",
                label: "Bet again. They've got top pair and they've been betting",
                verdict: "wrong",
                why: "They were betting to get paid and to charge spades. That spade is what they were charging for.",
              },
              {
                id: "folds",
                label: "Bet small to find out where they are",
                verdict: "wrong",
                why: "Some will. Most have already decided they don't want to hear it.",
              },
            ],
            explain:
              "Nearly every jack checks this river. And if you **bet**? A-J has put $77 in this pot and would like to see. That's the whole lesson: they won't bet it, but they'll call it.",
          },
        },
      ],
    },
    {
      id: "count-the-check",
      title: "What does a check collect?",
      table: { spot: flushRiver },
      blocks: [
        {
          kind: "question",
          question: {
            id: "who-bets-the-river",
            think: "predict",
            concepts: ["thin-value", "underbluff"],
            kind: "sort",
            prompt:
              "Go through what's left on the button. If you check this river, which of these bet for you?",
            buckets: [
              { id: "bets", label: "Bets it" },
              { id: "calls", label: "Checks, but calls a bet" },
              { id: "neither", label: "Checks, folds to a bet" },
            ],
            items: [
              { id: "jacks", label: "A-J, K-J, Q-J", hands: "AJ, KJ, QJ", in: "calls" },
              {
                id: "flushes",
                label: "Smaller flushes, like [Ks 8s] and [7s 6s]",
                hands: "KsQs, Ks8s, Ks7s, Ks6s, Ks5s, Qs8s, 8s7s, 7s6s, 6s5s",
                in: ["bets", "calls"],
                why: "These do bet, and they'd call a raise. They also call your bet, and some of them raise it for you.",
              },
              {
                id: "two-pair",
                label: "J-9",
                hands: "J9",
                in: ["calls", "bets"],
                why: "Some people, some of the time. The spade slows them down.",
              },
              {
                id: "sets",
                label: "9-9 and 2-2",
                hands: "99, 22",
                in: ["bets", "calls"],
                why: "Another group a check might get a bet out of. There are six of them.",
              },
              {
                id: "missed",
                label: "Q-T and K-T, no spade",
                hands:
                  "QhTh, QdTd, QcTc, QhTd, QhTc, QdTh, QdTc, QcTh, QcTd, KhTh, KdTd, KcTc, KhTd, KhTc, KdTh, KdTc, KcTh, KcTd",
                in: "neither",
                why: "Missed, and now looking at three spades. A third bluff is more than most people have in them.",
              },
              {
                id: "nines",
                label: "A-9 and K-9",
                hands: "A9, K9",
                in: "neither",
                why: "Not betting, and not that curious.",
              },
            ],
            explain:
              "33 combos of jacks, and a check gets nothing from any of them. The nine smaller flushes and the six sets might bet for you, and then you'd raise. But they'll put money in when you lead as well. The misses give up. So a check only wins extra from the hands that were paying you either way, and loses all the jacks.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Ask both halves",
          text: "Will they **bet worse hands** if I check? Will they **bluff** if I check? If it's no and no, checking has nothing to sell you. Bet it yourself.",
        },
        {
          kind: "text",
          text: "Betting into the player who's been doing the betting is a {donk-bet}, or a lead if you're the one doing it. It has a silly reputation, mostly earned by small nervous bets on the flop. This one's different. You've worked out that the check wins nothing.",
        },
      ],
    },
    {
      id: "how-big",
      title: "Priced for one pair",
      table: { spot: flushRiver },
      blocks: [
        {
          kind: "text",
          text: "Now, how much? You have the best hand possible, which has nothing to do with it. The customer's a jack. A jack just watched the flush arrive, and it's trying to remember how you play.",
        },
        {
          kind: "question",
          question: {
            id: "lead-size",
            think: "choose",
            concepts: ["value-target", "elastic"],
            kind: "size",
            prompt: "$157 in the middle, $223 behind. Set the bet.",
            from: 0.15,
            to: 1.4,
            bands: [
              {
                upTo: 0.4,
                verdict: "fine",
                why: "They call. They'd have called more, and there are no more streets to make it up on.",
              },
              {
                upTo: 1.05,
                verdict: "best",
                why: "Somewhere from $65 to $165. Jacks still talk themselves into it, and two pair doesn't need talking to.",
              },
              {
                upTo: 1.4,
                verdict: "fine",
                why: "Nearly all of it. The sets and two pairs pay you more, and most of the jacks have gone.",
              },
            ],
            explain:
              "Do it in dollars. $80 that gets called two times in three makes you $53. $155 only has to be called a bit over one time in three to match that. So a big one has room to scare people off and still come out ahead. If you've seen this person fold one pair to a big river bet, come down. If you haven't, go towards the top.",
          },
        },
      ],
    },
    {
      id: "good-hand-turn",
      title: "On the turn: the good hand leads",
      table: { spot: tripsTurn },
      blocks: [
        {
          kind: "text",
          text: "It works a street earlier, too. You have [Kh 9h], they bet the **small** one on the flop, you called, and the turn is the [9d]. Three nines.\n\nWhat's left of a $10 bet? Draws, sixes, ace-high, a few jacks. What do those do when you check? Mostly nothing. The small bet was all the courage they had.",
        },
        {
          kind: "question",
          question: {
            id: "trips-lead",
            think: "choose",
            concepts: ["donk-bet", "value-target"],
            kind: "act",
            prompt: "$47 in the middle, $278 behind. You're first.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Good against someone who can't stop. This one often can, and spades go by for free.",
              },
              {
                id: "lead",
                act: "bet",
                size: 0.7,
                verdict: "best",
                why: "Jacks, draws and stubborn pairs call $35, and none of them were going to bet it.",
              },
              {
                id: "tiny",
                act: "bet",
                size: 0.2,
                verdict: "wrong",
                why: "$9 to see a river with a flush draw. You're giving a discount on the one thing you don't want them to buy.",
              },
            ],
            explain:
              "You got better, they were weak to begin with, and people don't bet twice with weak hands. So you start it.",
          },
        },
        {
          kind: "text",
          text: "Your **big draws** go the other way. Suppose the turn had given you a flush draw and a straight draw. That hand wants folds, and leading is a poor way to get them: people call a lead to see what it's about. Check, and if they bet, raise. **Good hands lead because they want a call. Big draws check-raise because they'd be glad of a fold.**",
        },
      ],
    },
    {
      id: "they-passed",
      title: "They checked behind you",
      table: { spot: aceJackPassed },
      blocks: [
        {
          kind: "text",
          text: "Second time to bet first. You checked A-J on this wet flop and the button **checked too**. That was their invitation and they turned it down. On J-9-2 with spades, two pair and sets don't do that, and good jacks rarely do. What's left is small pairs, nines, ace-high and air.\n\nThis person checks those down, or calls one bet with them. You've read about the other type, who bets every time you look away.",
        },
        {
          kind: "question",
          question: {
            id: "aj-turn-lead",
            think: "choose",
            concepts: ["probe", "value-target"],
            kind: "act",
            prompt: "Blank turn, $27 in the middle. You're first again.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "The patient version, and right against someone who'll now bet for you. This button's shown you they'd rather call.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "fine",
                why: "They call $14. The same hands call twice that.",
              },
              {
                id: "bet",
                act: "bet",
                size: 1,
                verdict: "best",
                why: "Nines, sixes and the draws all look you up for $25. It's a small pot, so it's a small number.",
              },
            ],
            explain:
              "They told you the top of their hands is missing. So A-J is now near enough the best hand out there, and the customers are small pairs. Two bets, turn and river, is about what they've got to spend.",
          },
        },
      ],
    },
    {
      id: "bluff-leads",
      title: "Leading with nothing",
      table: { spot: eightSevenBluff },
      blocks: [
        {
          kind: "text",
          text: "Third use, and the rarest. You called $10 with [8h 7h], the turn checked through, and nearly everything missed. Eight-high. You can't win this by checking.\n\nThe usual advice is that a bluff from the front has to be loud, because people don't believe little leads. That's true if they've got a pair. So before you pick a number, ask what they've got.",
        },
        {
          kind: "question",
          question: {
            id: "what-is-left",
            think: "read",
            concepts: ["range", "capped"],
            kind: "choice",
            prompt:
              "They bet $10 on the flop, checked the turn, and the river's a [4c]. What's most of their range now?",
            options: [
              {
                id: "pairs",
                label: "Small pairs and nines, hoping to show down",
                verdict: "wrong",
                why: "Some of it. About one hand in four.",
              },
              {
                id: "air",
                label: "No pair: missed draws and ace-high",
                verdict: "best",
                why: "Nearly two hands in three. They poked at it once and stopped.",
              },
              {
                id: "traps",
                label: "Good hands that slowed down",
                verdict: "wrong",
                why: "A good hand bet $20 on that flop and bet again on the turn.",
              },
            ],
            explain:
              "$10 was mostly draws and hope, and none of it got there, bar the odd ace-five or six-five. Then they passed on the turn. That's a lot of hands that can't call anything.",
          },
        },
        {
          kind: "question",
          question: {
            id: "bluff-size",
            think: "choose",
            concepts: ["bluff", "fold-equity"],
            kind: "size",
            prompt: "$47 in the middle. How much?",
            from: 0.2,
            to: 2,
            bands: [
              {
                upTo: 0.8,
                verdict: "best",
                why: "The misses go for any price, and the misses are most of it. The nines mostly weren't going.",
              },
              {
                upTo: 1.3,
                verdict: "fine",
                why: "It adds a few small pairs to the folds. You're risking twice as much to get them.",
              },
              {
                upTo: 2,
                verdict: "wrong",
                why: "$80 to win $47, and it folds the same missed draws that $25 did.",
              },
            ],
            explain:
              "Loud is for pairs. If they'd bet twice and checked, there'd be jacks and nines over there, and a small bet would just get looked up. Here most of what's left has nothing, so pay the small price. If they do call, you've learned they had a pair, and it's over.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The nervous lead",
          text: "Second pair, first to act, and out goes a small bet “so I don't have to face a big one”. Better hands call or raise, worse ones fold, and against someone who'd have bluffed you've just saved them the trouble. If you'd like it cheap, check and decide.",
        },
      ],
    },
    {
      id: "money-in-the-middle",
      title: "When the callers sit between you and the raiser",
      table: { spot: foursLead },
      blocks: [
        {
          kind: "text",
          text: "Now the multiway version. You called in the big blind with [4s 4h] and flopped a set. Two loose players limped and called. The good player on the cutoff raised.\n\nLook at the order: **you, then the two who pay people off, then the raiser.** Check, and those two check to the raiser as well. A sensible raiser bets less into three people. If they do bet and you raise, you've put two bets in front of exactly the players you wanted.",
        },
        {
          kind: "question",
          question: {
            id: "fours",
            think: "choose",
            concepts: ["donk-bet", "multiway"],
            kind: "act",
            prompt: "$61 in the middle, $285 behind. First to act of four.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "The normal thing with a raiser behind, and good if they bet. Too often it goes check, check, check, club.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "Everybody comes, for less than they'd have paid. There are clubs and straight draws out there.",
              },
              {
                id: "lead",
                act: "bet",
                size: 0.75,
                verdict: "best",
                why: "The two in the middle call with kings, tens, clubs and {gutshot|gutshots} before the raiser says a word.",
              },
            ],
            explain:
              "Heads-up you asked “will they bet if I check?” In a crowd you also ask **who sits where**. Payers in between: lead, and get them in. Payers behind the raiser: check, let the bet go round, then raise with their money already in. There's a whole lesson on it in the next module.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Same flush, different river",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "river-lead",
            title: "Ace-ten of spades on the end",
            start: {
              table: { spot: flushRiver },
              question: {
                id: "start",
                think: "choose",
                concepts: ["donk-bet"],
                kind: "act",
                prompt: "You called twice. The flush is in. $157 in the middle.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "wrong",
                    why: "The jacks check back and you show them the nuts. They'll say nice hand.",
                  },
                  {
                    id: "lead",
                    act: "bet",
                    size: 0.5,
                    verdict: "best",
                    why: "A jack doesn't bet this river. It calls on it.",
                  },
                ],
                explain: "They won't bet worse and they won't bluff. So it's on you.",
              },
            },
            twists: [
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "Same river. The button's a {reg} who bets top pair on the end, and has been known to fire a miss.",
                table: { spot: flushReg },
                question: {
                  id: "reg",
                  think: "choose",
                  concepts: ["reg", "check-raise"],
                  kind: "act",
                  prompt: "$157 in the middle. You're first.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "They'll bet the jacks and some of the misses. Then you raise.",
                    },
                    {
                      id: "lead",
                      act: "bet",
                      size: 0.5,
                      verdict: "fine",
                      why: "You get your $80 from a jack. You let the missed draws off, and you never see a raise.",
                    },
                  ],
                  explain:
                    "Both halves are a yes with this one: they bet worse hands, and they bluff. A lead saves them from their own river bet.",
                },
                shift:
                  "Your hand's the same and so is the board. The question is the same too. It got the other answer.",
              },
              {
                id: "missed",
                changes: "board",
                from: "start",
                say: "The {rec} again. The river's the [4h]. No flush.",
                table: { spot: flushMissed },
                question: {
                  id: "missed",
                  think: "choose",
                  concepts: ["bluff", "showdown-value"],
                  kind: "act",
                  prompt: "Ace-high. $157 in the middle.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "You beat the other misses, and the jacks aren't folding to a bet they don't believe.",
                    },
                    {
                      id: "small",
                      act: "bet",
                      size: 0.4,
                      verdict: "wrong",
                      why: "Calls from jacks, folds from the draws you were beating.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "$223 to win $157. It has to work six times in ten against someone who's bet twice.",
                    },
                  ],
                  explain:
                    "They bet the flop and the turn, so what's here is mostly a jack or better. That's a {range} you wanted to be called by a minute ago. It hasn't learned to fold since.",
                },
                shift:
                  "The person and their hands are the same, and so is the fact they call. That was the good news with a flush. With ace-high it's the reason to stop.",
              },
              {
                id: "checked-turn",
                changes: "action",
                from: "start",
                say: "Flush again. This time the turn went check, check.",
                table: { spot: flushChecked },
                question: {
                  id: "checked-turn",
                  think: "choose",
                  concepts: ["value-target", "elastic"],
                  kind: "act",
                  prompt:
                    "$67 in the middle. They bet the flop big, then gave up. You have the nuts.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They stopped betting a street ago.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "$50 is a price a nervous jack can say yes to.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 1.7,
                      verdict: "fine",
                      why: "$115 loses three out of four of them. The fourth pays well, so it isn't mad. It's a lot of silence, though.",
                    },
                  ],
                  explain:
                    "They checked the turn, so there's less two pair and more medium stuff. The smaller pot suits you: ask for a smaller number from weaker hands.",
                },
                shift:
                  "Still a lead, still for the same reason. The customers got poorer, so the price came down.",
              },
            ],
            lesson:
              "Three times you had the best hand possible, and twice you bet it and once you checked it. The difference was what they'd do if you left it to them.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Will they bet worse if I check? Will they bluff? Two noes, and it's your bet.",
    "Good hands lead. Big draws check and raise.",
    "Price a good hand for the pair that's going to call it. Before you bluff, ask whether they've even got a pair.",
    "Loose callers between you and the raiser? Bet into all of them.",
  ],
  drills: [
    {
      id: "a9-flush",
      table: { spot: aceNineRiver },
      tags: {
        level: 1,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "river",
          think: "choose",
          concepts: ["donk-bet", "value-target"],
          kind: "act",
          prompt:
            "You called twice with the nut flush draw, and the [2h] gets there. $153 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Three rivers with one pair, three checks. Why would tonight's fourth be different?",
            },
            {
              id: "lead",
              act: "bet",
              size: 0.67,
              verdict: "best",
              why: "A king pays about $100 and grumbles.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "$325 into $153. Sets and two pairs may still pay it. The kings can hear the hearts.",
            },
          ],
          explain:
            "You've seen what this person does with one pair on the end. They check it, and they've been paying to see showdowns. Sell them one.",
        },
      ],
    },
    {
      id: "a9-flush-maniac",
      table: { spot: aceNineManiac },
      tags: {
        level: 1,
        players: ["maniac"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "river",
          think: "choose",
          concepts: ["giving-rope", "maniac"],
          kind: "act",
          prompt: "$153 in the middle, $325 behind. The nut flush, and you're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They haven't checked a river all night. Let them have this one as well.",
            },
            {
              id: "lead",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "A king still calls. The seven-highs, which were about to give you $100, fold.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "You'd be ending a performance you had front-row seats for.",
            },
          ],
          explain:
            "They'll bet worse hands and they'll bluff. That's two yeses, so check. When it comes, all in.",
        },
      ],
    },
    {
      id: "who-to-lead-into",
      tags: { level: 1 },
      questions: [
        {
          id: "lead-or-check",
          think: "predict",
          concepts: ["donk-bet", "thin-value"],
          kind: "sort",
          prompt: "River. You called twice and just made a very big hand. Lead, or check to them?",
          buckets: [
            { id: "lead", label: "Lead" },
            { id: "check", label: "Check" },
          ],
          items: [
            {
              id: "station",
              label: "A station who bet twice because they had a pair both times",
              in: "lead",
              why: "They'll call. Don't ask them to be inventive.",
            },
            { id: "maniac", label: "A maniac", in: "check", why: "They'd bet your hand for you." },
            {
              id: "rec",
              label: "A rec who goes quiet on scary rivers",
              in: "lead",
              why: "Quiet is worth nothing. A call is worth half the pot.",
            },
            {
              id: "reg",
              label: "A reg who bets top pair on the end for a third of the pot",
              in: "check",
              why: "That's a bet you can raise.",
            },
            {
              id: "nit",
              label: "A nit with, you think, aces",
              in: "lead",
              why: "They'll check it back and thank the dealer.",
            },
            {
              id: "chaser",
              label: "Somebody who can't bear to miss without firing one more",
              in: "check",
              why: "And they may well have missed.",
            },
          ],
          explain: "People who bet rivers get a check. People who only call them get a bet.",
        },
      ],
    },
    {
      id: "jt-turn",
      table: { spot: jackTenTurn },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "if-check",
          think: "predict",
          concepts: ["stab"],
          kind: "choice",
          prompt:
            "They bet $9 on the flop, you called with [Jd Td], and the turn is the [Tc]. If you check, what's likeliest?",
          options: [
            {
              id: "bet",
              label: "They bet bigger, to protect a jack",
              verdict: "wrong",
              why: "A good jack would have bet more than $9 the first time.",
            },
            {
              id: "quiet",
              label: "They check. One small bet is their usual",
              verdict: "best",
              why: "That's what you've seen them do.",
            },
            {
              id: "raise",
              label: "They're waiting to trap you",
              verdict: "wrong",
              why: "With $9? It'd be the cheapest trap in town.",
            },
          ],
          explain: "“Goes quiet, but calls” is the exact description of someone you bet into.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["donk-bet", "value-target"],
          kind: "act",
          prompt: "$45 in the middle, $179 behind. Two pair.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They go quiet and get a free look at a board full of straights and clubs.",
            },
            {
              id: "lead",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "Jacks, tens, sevens with a draw, and K-Q all pay about $30.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "fine",
              why: "Called by everyone, for too little. This board charges interest.",
            },
          ],
          explain:
            "You've improved, their first bet was small, and they stop after one. All three of those say bet it yourself.",
        },
      ],
    },
    {
      id: "hand-or-draw",
      tags: { level: 2 },
      questions: [
        {
          id: "which-leads",
          think: "goal",
          concepts: ["donk-bet", "check-raise", "combo-draw"],
          kind: "choice",
          prompt:
            "You called a small flop bet. The turn gives you one of these. Which would you rather **check**, hoping to raise?",
          options: [
            {
              id: "trips",
              label: "Three of a kind",
              verdict: "wrong",
              why: "It wants a call, and calls are what leads get.",
            },
            {
              id: "two-pair",
              label: "Two pair on a board with draws on it",
              verdict: "wrong",
              why: "It wants money now, from people who aren't going to volunteer it.",
            },
            {
              id: "draw",
              label: "A flush draw plus an open-ended straight draw",
              verdict: "best",
              why: "It'd be delighted with a fold. A check-raise gets far more of those than a lead does.",
            },
          ],
          explain:
            "Same card, same person, two different wishes. Leads get called, so give them to hands that like it. Raises get folds, so save them for hands that need some.",
        },
      ],
    },
    {
      id: "tens-passed",
      table: { spot: tensPassed },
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
          id: "king",
          think: "read",
          concepts: ["capped"],
          kind: "choice",
          prompt:
            "You checked tens on [Kd 6c 2s] and so did they. How worried are you about a king?",
          options: [
            {
              id: "lots",
              label: "Very. Half of the hands that call a raise have one",
              verdict: "wrong",
              why: "Nothing like half did, and those would have bet.",
            },
            {
              id: "little",
              label: "Not very. This person bets a king",
              verdict: "best",
              why: "You've seen it, and they had the chance.",
            },
            {
              id: "slow",
              label: "They're slowplaying it",
              verdict: "wrong",
              why: "With a pair of kings and a weak kicker? People bet that before they've finished looking.",
            },
          ],
          explain:
            "A check from someone who bets their good hands takes the good hands away. Tens just moved up a place.",
        },
        {
          id: "turn",
          think: "choose",
          concepts: ["thin-value", "probe"],
          kind: "act",
          prompt: "The [5h]. $23 in the middle, and you're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "You'll usually win anyway. You'll usually win $23.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "best",
              why: "Sixes, sevens, eights and ace-high call $12. None of them were going to bet it.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "wrong",
              why: "$35 asks a pair of sixes to be sure of something. It isn't.",
            },
          ],
          explain:
            "One pair, thin value, small price. The seat's the same as on the flop. You know more now, and that's what you were waiting for.",
        },
      ],
    },
    {
      id: "size-for-a-king",
      table: { spot: straightRiver },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "size",
          think: "choose",
          concepts: ["value-target", "elastic"],
          kind: "size",
          prompt:
            "Your straight came in on the [9s] and you're going to lead. $247 in the middle. How much?",
          from: 0.15,
          to: 1.6,
          bands: [
            { upTo: 0.35, verdict: "fine", why: "A king calls and wonders why it was so cheap." },
            {
              upTo: 0.7,
              verdict: "best",
              why: "You've seen them pay half the pot with one pair. This is half the pot.",
            },
            {
              upTo: 1.6,
              verdict: "wrong",
              why: "They folded one pair to a pot-sized bet. You were there.",
            },
          ],
          explain:
            "It's the best hand possible and it still gets a one-pair price. The size comes from what you've watched them call.",
        },
      ],
    },
    {
      id: "nine-eight-river",
      table: { spot: nineEightRiver },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "river",
          think: "choose",
          concepts: ["showdown-value", "donk-bet"],
          kind: "act",
          prompt:
            "You've called $10 and $30 with [9h 8h]. The river's the [6c], and it's on you. $107 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "You beat the misses, and they'll often check too. Fold if they bet big.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.3,
              verdict: "wrong",
              why: "Which worse hand calls? Jacks do. The missed draws you're ahead of don't.",
            },
            {
              id: "big",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "A bluff with a hand that can win, at someone who's bet twice. Two mistakes for the price of one.",
            },
          ],
          explain:
            "The dull answer. A lead needs worse hands that call or better hands that fold, and second pair has neither. Checking first was the default for a reason.",
        },
      ],
    },
    {
      id: "fours-and-a-limper",
      table: { spot: foursLead },
      tags: {
        level: 3,
        players: ["station", "rec", "reg"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "move-the-raiser",
          think: "predict",
          concepts: ["multiway"],
          kind: "choice",
          prompt:
            "Same set of fours. Suppose the good player had raised under the gun and the two loose ones had called **behind** them. What changes?",
          options: [
            {
              id: "check",
              label: "You check, and raise if one of them bets",
              verdict: "best",
              why: "Now their money's in the middle before you show any interest.",
            },
            {
              id: "lead",
              label: "Nothing. Lead into everybody, as before",
              verdict: "wrong",
              why: "The first person to hear your bet is now the one who can fold a good hand.",
            },
            {
              id: "bigger",
              label: "You lead bigger, to shut the raiser out",
              verdict: "wrong",
              why: "You'd be shutting out everyone else as well.",
            },
          ],
          explain:
            "The set didn't change and neither did the people. Where they're sitting decides whether your bet reaches the payers first or last.",
        },
      ],
    },
    {
      id: "crowd-river",
      table: { spot: queenFlushCrowd },
      tags: {
        level: 3,
        players: ["rec", "station"],
        street: "river",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: true,
      },
      questions: [
        {
          id: "if-check",
          think: "predict",
          concepts: ["multiway", "donk-bet"],
          kind: "choice",
          prompt:
            "Nut flush on the end, two people behind you, and the turn went check, check, check. You check: who bets?",
          options: [
            {
              id: "station",
              label: "The station, with two people showing weakness",
              verdict: "wrong",
              why: "That'd be a first.",
            },
            {
              id: "rec",
              label: "The rec. They bet the flop",
              verdict: "wrong",
              why: "And then stopped, before the third spade came.",
            },
            {
              id: "nobody",
              label: "Most likely nobody",
              verdict: "best",
              why: "One checks one-pair rivers and the other doesn't bet. Neither wanted the turn.",
            },
          ],
          explain: "Two chances for a bet and neither one is live.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["donk-bet", "value-target"],
          kind: "act",
          prompt: "$99 in the middle, $268 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Three checks and you win $99 with the best hand there is.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "A king calls, a nine might, and the station's in. If they both pay you've made $100, and that's the good version.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1.2,
              verdict: "best",
              why: "One call from the station is $120. That's more than both of them paying the small one.",
            },
          ],
          explain:
            "It feels right to pick a price both of them can manage. Add it up: two calls at $50 is $100, and the rec won't always have a hand that calls. One call at $120 beats it, and you've got a station to make it. The small bet is better when neither of them pays off a big one.",
        },
      ],
    },
  ],
};
