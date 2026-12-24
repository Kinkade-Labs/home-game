import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * One hand, six people. The win rates are king-queen against what each bot raises this turn with:
 * nit 1%, station 8%, rec 21%, reg 36%, whale 45%, maniac 82%. The price is 28%. The river sizes
 * were checked the same way: what each of them calls, and how often the call is worse.
 */
const NOTES = {
  nit: "Five hands in two hours. The last raise you saw after a flop was a set.",
  rec: "Limps, calls, has a story about aces. Raised one turn tonight and showed two pair.",
  station: "Has called you down with fives. Hasn't raised a hand since you sat down.",
  reg: "Raises most hands they play. Has raised one turn, and showed a straight draw.",
  whale: "In three hands out of four. Raises a flop now and then because it's fun.",
  maniac:
    "Has raised six turns tonight. Two got called: jack-ten and six-five, no pair either time.",
};

export const turnRaise: Spot = {
  id: "players.six-ways",
  stack: 300,
  hero: "BTN",
  cards: "Ks Qs",
  villains: { BB: { type: "nit", notes: NOTES.nit } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qd 8s 4h", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2c", acts: "BB check, BTN bet 35, BB raise 110" },
  },
};
const raise = (type: "rec" | "station" | "reg" | "whale" | "maniac") =>
  vary(turnRaise, {
    id: `players.six-ways-${type}`,
    villains: { BB: { type, notes: NOTES[type] } },
  });
const raiseRec = raise("rec");
const raiseStation = raise("station");
const raiseReg = raise("reg");
const raiseWhale = raise("whale");
const raiseManiac = raise("maniac");

export const riverCheck: Spot = vary(turnRaise, {
  id: "players.six-ways-river",
  line: {
    turn: { card: "2c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "7d", acts: "BB check" },
  },
});
const river = (type: "rec" | "station" | "reg" | "maniac") =>
  vary(riverCheck, {
    id: `players.six-ways-river-${type}`,
    villains: { BB: { type, notes: NOTES[type] } },
  });
const riverRec = river("rec");
const riverStation = river("station");
const riverReg = river("reg");
const riverManiac = river("maniac");

const riverLead = vary(raiseRec, {
  id: "players.six-ways-lead-rec",
  line: {
    turn: { card: "2c", acts: "BB check, BTN bet 35, BB call" },
    river: { card: "7d", acts: "BB bet 60" },
  },
});
const leadStation = vary(riverLead, {
  id: "players.six-ways-lead-station",
  villains: { BB: { type: "station", notes: NOTES.station } },
});
const leadReg = vary(riverLead, {
  id: "players.six-ways-lead-reg",
  villains: { BB: { type: "reg", notes: NOTES.reg } },
});

const setNit = vary(turnRaise, { id: "players.six-ways-set", cards: "8h 8d" });

export const SIX_WAYS: Lesson = {
  id: "players.six-ways",
  title: "One hand, six people",
  asks: "What moves when only the person does?",
  summary: "King-queen, six times. Say the one sentence that changed, then see if the play did.",
  teaches: ["exploit", "value-target"],
  needs: [
    "players.the-rec",
    "players.the-station",
    "players.the-nit",
    "players.the-reg",
    "players.the-whale",
    "players.the-maniac",
  ],
  steps: [
    {
      id: "deal",
      title: "Same cards, all night",
      table: { spot: riverCheck, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "You're on the button with [Ks Qs]. The flop's [Qd 8s 4h]: top pair, good kicker, no flush draw. They check.\n\nWe're going to play this hand six times. Same cards, same board, same money. The only thing that changes is who's sitting there.",
        },
        {
          kind: "question",
          question: {
            id: "what-changes",
            think: "predict",
            concepts: ["exploit", "read"],
            kind: "choice",
            prompt:
              "Before we start. When a different person sits down, which of your four questions gets a different answer?",
            options: [
              {
                id: "goal",
                label: "What am I trying to do?",
                verdict: "wrong",
                why: "Top pair wants worse hands to pay, whoever they're attached to.",
              },
              {
                id: "predict",
                label: "What happens if I do each thing?",
                verdict: "best",
                why: "Who calls, who folds, who raises, and with what. That's the person.",
              },
              {
                id: "all",
                label: "All four of them",
                verdict: "wrong",
                why: "It'd feel that way. Then you'd be learning six games instead of one.",
              },
              {
                id: "choose",
                label: "So what's my play?",
                verdict: "fine",
                why: "Sometimes. It only moves if the prediction did, and quite often it doesn't.",
              },
            ],
            explain:
              "What they can have shifts a bit too, because a whale brings more hands than a nit. But the heart of it is one sentence about what *they* do: “this one raises two pair here”, “that one calls twice with an eight”. If you can say the sentence, you've adjusted. If you can't, a word like “whale” is playing your hand for you.",
          },
        },
      ],
    },
    {
      id: "after-the-flop",
      title: "Six calls",
      table: { spot: riverCheck, at: { street: "turn", acts: 1 } },
      blocks: [
        {
          kind: "text",
          text: "You bet $15 against all six. Nobody's a problem yet: every one of them calls with worse. The turn's the [2c], and they check.\n\nSix identical calls. Here's what's behind them.",
        },
        {
          kind: "spectrum",
          title: "What called $15",
          rows: [
            {
              label: "Nit",
              parts: [
                { label: "Beats or ties you", share: 30, tone: "value" },
                { label: "Worse queens, eights, tens", share: 48, tone: "medium" },
                { label: "Little or nothing", share: 22, tone: "air" },
              ],
            },
            {
              label: "Reg",
              parts: [
                { label: "Beats or ties you", share: 5, tone: "value" },
                { label: "Worse queens, eights, tens", share: 57, tone: "medium" },
                { label: "Little or nothing", share: 38, tone: "air" },
              ],
            },
            {
              label: "Rec",
              parts: [
                { label: "Beats or ties you", share: 5, tone: "value" },
                { label: "Worse queens, eights, tens", share: 38, tone: "medium" },
                { label: "Little or nothing", share: 57, tone: "air" },
              ],
            },
            {
              label: "Station",
              parts: [
                { label: "Beats or ties you", share: 6, tone: "value" },
                { label: "Worse queens, eights, tens", share: 38, tone: "medium" },
                { label: "Little or nothing", share: 56, tone: "air" },
              ],
            },
            {
              label: "Whale",
              parts: [
                { label: "Beats or ties you", share: 5, tone: "value" },
                { label: "Worse queens, eights, tens", share: 28, tone: "medium" },
                { label: "Little or nothing", share: 67, tone: "air" },
              ],
            },
            {
              label: "Maniac",
              parts: [
                { label: "Beats you", share: 1, tone: "value" },
                { label: "Worse queens, eights, tens", share: 24, tone: "medium" },
                { label: "Little or nothing", share: 75, tone: "air" },
              ],
            },
          ],
          note: "Rough shares. The last group includes small pairs, ace-high and {gutshot|gutshots}. The maniac's top is short because they'd have raised it.",
        },
        {
          kind: "question",
          question: {
            id: "who-is-strong",
            think: "read",
            concepts: ["range", "nit"],
            kind: "choice",
            prompt:
              "You're going to bet $35 now. Against which of the six is that bet closest to being a mistake?",
            options: [
              {
                id: "nit",
                label: "The nit",
                verdict: "best",
                why: "Still a bet, just. Nearly a third of what's there already has you, and the rest folds easily.",
              },
              {
                id: "reg",
                label: "The reg",
                verdict: "wrong",
                why: "Lots of worse queens and eights, and the good hands mostly re-raised before the flop.",
              },
              {
                id: "station",
                label: "The station",
                verdict: "wrong",
                why: "This is the person the bet was invented for.",
              },
              {
                id: "maniac",
                label: "The maniac",
                verdict: "fine",
                why: "You could check and let them bet. It isn't a mistake to bet, there's just a good second option.",
              },
            ],
            explain:
              "You're ahead of all of them on average, by a mile against five and by less against the nit. So bet $35, six times. One play, and already for slightly different reasons.",
          },
        },
      ],
    },
    {
      id: "run-one",
      title: "$110",
      blocks: [
        {
          kind: "text",
          text: "This is the moment. You bet $35 on the [2c] and they make it $110. It's $75 to call, you need 28%, and there's $165 more behind.\n\nSix chairs. For each one, say the sentence out loud before you press anything: “*this* person raises here with…”",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "raise",
            title: "Six people make it $110",
            start: {
              table: { spot: turnRaise },
              question: {
                id: "nit",
                think: "choose",
                concepts: ["nit", "check-raise"],
                kind: "act",
                prompt: "Chair one: the {nit}. Five hands in two hours.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "Eights, fours, deuces. You win about one in a hundred.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "Ace-queen would've just called. Work out what's left.",
                  },
                  {
                    id: "shove",
                    act: "allin",
                    verdict: "wrong",
                    why: "They'd call before you'd finished the sentence.",
                  },
                ],
                explain:
                  "The sentence: “this one raises sets.” After the flop, one pair isn't a hand to them any more.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "last",
                say: "Chair two: the {station}. Calls everything. First raise since you sat down.",
                table: { spot: raiseStation },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "node"],
                  kind: "act",
                  prompt: "$75 more.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Queen-eight's in there now, along with the sets. You win about one time in twelve.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "“They play anything” is about calling. This is a raise.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "The one person you can count on to call, at the one time you don't want it.",
                    },
                  ],
                  explain:
                    "The sentence: “this one calls with everything, so a raise is the hands that were too good to call with.”",
                },
                shift:
                  "Loosest player so far, and the answer didn't move. They have more two pair than the nit because they bring more hands. The rest just isn't in the raise.",
              },
              {
                id: "rec",
                changes: "player",
                from: "last",
                say: "Chair three: the {rec}. Raised one turn tonight and it was two pair.",
                table: { spot: raiseRec },
                question: {
                  id: "rec",
                  think: "choose",
                  concepts: ["rec", "population-read"],
                  kind: "act",
                  prompt: "$75 more.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Two pair and sets, with the odd draw that got excited. About 21%, and you need 28%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "It's the nearest of the three. If you'd seen them raise a queen, or a straight draw, it would be a call.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "They raised because they like it.",
                    },
                  ],
                  explain:
                    "The sentence: “this one plays two pair fast because they've been hurt before.” A fold, and the first one you might think about.",
                },
                shift:
                  "A few draws and one or two queens have crept in. Enough to notice, not enough to pay for.",
              },
              {
                id: "reg",
                changes: "player",
                from: "last",
                say: "Chair four: the {reg}. Has raised one turn tonight and showed a straight draw.",
                table: { spot: raiseReg },
                question: {
                  id: "reg",
                  think: "choose",
                  concepts: ["reg", "semi-bluff"],
                  kind: "act",
                  prompt: "$75 more.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "fine",
                      why: "Honestly close. A river bet's coming, and you won't enjoy it. Nobody good will laugh at a fold.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Jack-ten, ten-nine and six-five are in here now. You're good a bit over a third of the time and you act last on the river.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "Draws fold, sets call. Both halves of that are bad.",
                    },
                  ],
                  explain:
                    "The sentence: “this one raises good hands *and* good draws.” It's the first person for whom one pair beats something.",
                },
                shift:
                  "The strong hands are about the same as the rec's. What's new is what they mix in with them, and you saw them do it.",
              },
              {
                id: "whale",
                changes: "player",
                from: "last",
                say: "Chair five: the {whale}. In three hands out of four, raises when it's fun.",
                table: { spot: raiseWhale },
                question: {
                  id: "whale",
                  think: "choose",
                  concepts: ["whale", "bluff-catcher"],
                  kind: "act",
                  prompt: "$75 more.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "Two pair or better is just over half of this. You need them to have it nearly three times in four.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "About 45%. Call and see what they do; a huge river still leans strong.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "Their draws call that too, and so do some eights. It's a wild ride, but not a crazy one.",
                    },
                  ],
                  explain:
                    "The sentence: “this one raises two pair, and also things that looked nice.”",
                },
                shift:
                  "Their good hands got *more* common: queen-deuce, queen-four, every bad two pair. Their silly ones grew faster.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "last",
                say: "Chair six: the {maniac}. Six turn raises tonight. The two that got called were jack-ten and six-five.",
                table: { spot: raiseManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "giving-rope"],
                  kind: "act",
                  prompt: "$75 more.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You beat about four out of five of these.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Six-five and jack-ten bet again on the river, with nothing. Let them.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "Gets it in ahead, and charges the straight draws. You lose the last $165 from everything that would have bet it for you.",
                    },
                  ],
                  explain:
                    "The sentence: “this one raises because it's their turn, and with a queen they'd have done it on the flop.” Around 82%.",
                },
                shift: "Same $110. In chair one it was a set. Here it's mostly six-high.",
              },
            ],
            lesson:
              "Fold, fold, fold, close, call, call. From 1% to 82%, and you never looked at your cards again. All you did was finish one sentence six times.",
          },
        },
      ],
    },
    {
      id: "scoreboard",
      title: "What moved, and what didn't",
      table: { spot: turnRaise },
      blocks: [
        {
          kind: "compare",
          head: ["Who", "You win", "“This one raises…”", "So"],
          rows: [
            ["Nit", "1%", "sets", "Fold"],
            ["Station", "8%", "what's too good to call", "Fold"],
            ["Rec", "21%", "two pair, fast", "Fold"],
            ["Reg", "36%", "good hands and draws", "Close: call"],
            ["Whale", "45%", "two pair, and fun", "Call"],
            ["Maniac", "82%", "when it's their turn", "Call"],
          ],
          note: "You need 28%. Worked out against how each of these usually plays, so they're guides.",
        },
        {
          kind: "text",
          text: "Read the first three rows again. Three different people, three sentences, **one play**. That's fine. A new person doesn't owe you a new answer.\n\nAnd look at the order. If you'd lined them up by how many hands they play, the station would sit near the whale. For this decision they're miles apart, because this decision is about *raising*.",
        },
        {
          kind: "question",
          question: {
            id: "one-showdown-moves",
            think: "read",
            concepts: ["read", "node"],
            kind: "choice",
            prompt:
              "You're in chair three, folding to the rec. Which one thing, seen earlier tonight, would turn it into a call?",
            options: [
              {
                id: "limps",
                label: "They limped jack-four offsuit",
                verdict: "wrong",
                why: "That's how they come in. It tells you there's more two pair about, if anything.",
              },
              {
                id: "raised-queen",
                label: "They raised a turn with top pair and a bad kicker",
                verdict: "best",
                why: "Same street, same action, a hand you beat. That's worth more than the word “rec”.",
              },
              {
                id: "lost",
                label: "They've lost two buy-ins",
                verdict: "wrong",
                why: "It might mean something. You'd want to see it in their hands first.",
              },
              {
                id: "bluffed-river",
                label: "They bluffed a river after everyone checked twice",
                verdict: "wrong",
                why: "A different street and a quiet pot. Here you've bet twice and they raised.",
              },
            ],
            explain:
              "One hand you watched moves this rec two rows down the table. The bucket's where you start.",
          },
        },
      ],
    },
    {
      id: "run-two",
      title: "Now they just call",
      blocks: [
        {
          kind: "text",
          text: "Rewind. No raise. They call your $35, the river's the [7d], and they check. $121 in the middle, $240 behind.\n\nNow it's you putting the money in, so the sentence is a different one: “*this* person calls here with…”",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "river",
            title: "The river, checked to you",
            start: {
              table: { spot: riverCheck },
              question: {
                id: "river-nit",
                think: "choose",
                concepts: ["thin-value", "nit"],
                kind: "act",
                prompt: "The {nit} called twice and checks [Qd 8s 4h 2c 7d].",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "best",
                    why: "Two bets was the plan. What's left is queens as good as yours, better ones, and a set.",
                  },
                  {
                    id: "half",
                    act: "bet",
                    size: 0.5,
                    verdict: "wrong",
                    why: "Queen-jack is about the only worse hand, and it's about to fold.",
                  },
                  {
                    id: "most",
                    act: "bet",
                    size: 0.75,
                    verdict: "wrong",
                    why: "Who's calling $90 that you beat?",
                  },
                  {
                    id: "over",
                    act: "bet",
                    size: 1.25,
                    verdict: "wrong",
                    why: "It might even fold ace-queen now and then. You'd be putting in $150 with top pair to find out.",
                  },
                ],
                explain:
                  "“This one calls a third time with ace-queen or better.” So a third bet has nobody to talk to.",
              },
            },
            twists: [
              {
                id: "rec",
                changes: "player",
                from: "last",
                say: "The {rec}.",
                table: { spot: riverRec },
                question: {
                  id: "river-rec",
                  think: "choose",
                  concepts: ["thin-value", "rec"],
                  kind: "act",
                  prompt: "Two calls and a check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Queen-ten was going to pay you and it feels a bit let down.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "fine",
                      why: "Eights and nines join in. A queen would pay more.",
                    },
                    {
                      id: "most",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "Worse queens pay, some eights pay. When they call you're ahead four times in five.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      size: 1.25,
                      verdict: "fine",
                      why: "Queens may still call. The eights have gone, so you're relying on fewer people for more money.",
                    },
                  ],
                  explain:
                    "“This one pays with top pair more than they should, and lets the small stuff go.”",
                },
                shift:
                  "Same line, same board, and the calls went from better queens to worse ones.",
              },
              {
                id: "reg",
                changes: "player",
                from: "last",
                say: "The {reg}.",
                table: { spot: riverReg },
                question: {
                  id: "river-reg",
                  think: "choose",
                  concepts: ["elastic", "reg"],
                  kind: "act",
                  prompt: "Two calls and a check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They'd have re-raised ace-queen and most of the big pairs. You've got the best of it.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "best",
                      why: "Worse queens can call this one. They've got plenty of those.",
                    },
                    {
                      id: "most",
                      act: "bet",
                      size: 0.75,
                      verdict: "fine",
                      why: "Some of the queens start folding. They know what a third big bet means from most people.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      size: 1.25,
                      verdict: "wrong",
                      why: "This person can fold a queen. You'd hear from sets and queen-eight.",
                    },
                  ],
                  explain:
                    "“This one's listening to the price.” The hands you're after are the same as the rec's. What they'll pay isn't.",
                },
                shift: "The worse queens are still the target. Only the number moved.",
              },
              {
                id: "station",
                changes: "player",
                from: "last",
                say: "The {station}.",
                table: { spot: riverStation },
                question: {
                  id: "river-station",
                  think: "choose",
                  concepts: ["inelastic", "station"],
                  kind: "act",
                  prompt: "Two calls and a check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "Every eight and every worse queen was ready to pay to see this.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "wrong",
                      why: "You found the person who doesn't mind, and gave them half off.",
                    },
                    {
                      id: "most",
                      act: "bet",
                      size: 0.75,
                      verdict: "fine",
                      why: "Paid by every queen and every eight. They'd have paid more.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      size: 1.25,
                      verdict: "best",
                      why: "Same callers at $150 as at $60, near enough.",
                    },
                  ],
                  explain:
                    "“This one doesn't hear numbers.” They've got a few more straights and two pair than the others, and it still isn't close.",
                },
                shift:
                  "Against the reg the price was everything, and here it's nothing. So the size is the only thing you change.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "last",
                say: "The {maniac}. Two calls and a check, from somebody who never does either.",
                table: { spot: riverManiac },
                question: {
                  id: "river-maniac",
                  think: "choose",
                  concepts: ["maniac", "thin-value"],
                  kind: "act",
                  prompt: "It's suspiciously quiet.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "“Let them bet” only works if there's another street for them to bet on.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.5,
                      verdict: "best",
                      why: "Eights and sevens call it, and now and then they can't stand it and raise you with nothing.",
                    },
                    {
                      id: "most",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "Fewer calls, more each time. About the same money.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      size: 1.25,
                      verdict: "wrong",
                      why: "They have a lot of nothing here, and nothing folds. The pairs aren't strong enough for $150.",
                    },
                  ],
                  explain:
                    "“This one had two chances to raise a queen and didn't, so it's an eight or a small pair or air.” The check-and-let-them plan ran out when they checked the river.",
                },
                shift:
                  "Against a maniac you usually let them do the betting. You're last to act on the last street and they've passed. If you want money, you have to ask for it.",
              },
            ],
            lesson:
              "Check, most of the pot, half, more than the pot, half or so. The whale? Same as the station: pick the big number.",
          },
        },
      ],
    },
    {
      id: "which-street",
      title: "Where the person matters",
      table: { spot: riverCheck, at: { street: "flop", acts: 1 } },
      blocks: [
        {
          kind: "compare",
          head: ["", "Flop", "They raise the turn", "River, checked"],
          rows: [
            ["Nit", "$15", "Fold", "Check"],
            ["Rec", "$15", "Fold", "$90"],
            ["Station", "$15", "Fold", "$150"],
            ["Reg", "$15", "Close", "$60"],
            ["Whale", "$15", "Call", "$150"],
            ["Maniac", "$15", "Call", "$60 to $90"],
          ],
        },
        {
          kind: "text",
          text: "Go down the columns. On the flop, six people and one answer. When they raise the turn there are two answers, and one chair where you have to think. By the river there are four.\n\nThese are leans, worked out for the ordinary version of each person. Yours will be a bit off in some direction, and one hand you've watched tells you which.\n\nThe later it gets, the more the person matters. Early on everybody's range is wide and everybody calls. Later they've each kept different hands for different reasons, and the bets are bigger. So if you've only got the energy to think hard about people on one street, make it the last one.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The label's playing your hand",
          text: "“Station, so bet big.” “Nit, so fold.” Right twice, and still not thinking. Ask why. If you can't finish the sentence, you'll bet big into the station on the river where they've got you beat.",
        },
      ],
    },
  ],
  takeaways: [
    "Your cards and the pot didn't move. What moved is one sentence: what this person does here, and with what.",
    "A new person doesn't owe you a new answer. The same fold for three reasons is three reads.",
    "The person matters more every street. Save your thinking for the river.",
  ],
  drills: [
    {
      id: "same-lead",
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "same-lead",
        title: "They call twice, then bet the river",
        start: {
          table: { spot: riverLead },
          question: {
            id: "lead-rec",
            think: "choose",
            concepts: ["rec", "donk-bet"],
            kind: "act",
            prompt:
              "King-queen again. The rec called $15 and $35, and on the [7d] they bet $60 into $121.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Some of the time it's six-five and queen-eight. You'd be folding a hand that's good often enough, though.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 25%. Half pot from a rec has worse queens, eights and some missed jack-ten in it.",
              },
              { id: "raise", act: "allin", verdict: "wrong", why: "Nothing worse calls that." },
            ],
            explain: "“This one bets a hand they like, and a middling bet is a middling liking.”",
          },
        },
        twists: [
          {
            id: "station",
            changes: "player",
            from: "start",
            say: "Now the {station} makes the same bet.",
            table: { spot: leadStation },
            question: {
              id: "lead-station",
              think: "choose",
              concepts: ["station", "node"],
              kind: "act",
              prompt: "$60 to call. They haven't bet all night.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Six-five made a straight, and queen-eight and eight-seven are two pair. A caller who bets has stopped calling for a reason.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "It's a small bet and it isn't far off. You'd need them to be proud of queen-jack.",
                },
                { id: "raise", act: "allin", verdict: "wrong", why: "No." },
              ],
              explain: "“This one checks and calls with queens.” So it isn't a queen.",
            },
            shift:
              "The bet's the same size. The rec sometimes bets a hand like yours but worse. The station checks those.",
          },
          {
            id: "reg",
            changes: "player",
            from: "start",
            say: "And the {reg}.",
            table: { spot: leadReg },
            question: {
              id: "lead-reg",
              think: "choose",
              concepts: ["reg", "thin-value"],
              kind: "act",
              prompt: "$60 to call.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "wrong",
                  why: "They'd bet queen-jack here so that you can't check it back. You beat queen-jack.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "Mostly worse queens, setting their own price.",
                },
                {
                  id: "raise",
                  act: "allin",
                  verdict: "wrong",
                  why: "They can fold queen-jack. They won't fold queen-eight.",
                },
              ],
              explain:
                "“This one bets top pair small to stop you betting it big.” It's the weakest of the three bets, from the best of the three players.",
            },
            shift:
              "Two calls and a fold, and this call's the easiest. The better player's bet means less here, because they've got more reasons to make it.",
          },
        ],
        lesson:
          "Betting into you is a third kind of action, so it needs a third sentence. The order isn't the same as it was for raises.",
      },
    },
    {
      id: "same-play",
      tags: { level: 1 },
      questions: [
        {
          id: "same-play",
          think: "predict",
          concepts: ["exploit"],
          kind: "pick",
          prompt: "Which of these pairs are the same play for two different reasons?",
          options: [
            {
              id: "ks",
              label: "Folding top pair to the nit's raise, and to the station's",
              right: true,
              why: "One raises only sets. The other calls with everything else.",
            },
            {
              id: "check-aa",
              label: "Checking a set to the maniac, and checking a set to a stabbing reg",
              right: true,
            },
            {
              id: "bet-big",
              label: "Betting $150 into the station, and $60 into the reg",
              right: false,
              why: "Same hand, different plays.",
            },
            {
              id: "check-river",
              label:
                "Checking the river with missed cards against the station, and against a nit who called twice",
              right: true,
              why: "One doesn't fold. The other already has.",
            },
            {
              id: "bluff",
              label: "Bluffing the nit's flop, and value betting the whale's",
              right: false,
              why: "They're both bets. One wants a fold and the other wants a call.",
            },
          ],
          explain:
            "Being able to give both reasons is the skill. Next time the two people do something different, you'll be ready.",
        },
      ],
    },
    {
      id: "barrel-who",
      tags: { level: 2 },
      questions: [
        {
          id: "barrel-who",
          think: "predict",
          concepts: ["barrel", "fold-equity"],
          kind: "sort",
          prompt:
            "Same board, [Qd 8s 4h 2c], but you've got [Jh Th]: a gutshot and nothing else. You bet the flop and got called. Who do you bet $50 at now?",
          buckets: [
            { id: "bet", label: "Bet again" },
            { id: "check", label: "Check" },
          ],
          items: [
            {
              id: "nit",
              label: "The nit",
              in: "bet",
              why: "Eights and nines go now. This is their folding street.",
            },
            {
              id: "reg",
              label: "The reg",
              in: "bet",
              why: "They can fold an eight to a second real bet.",
            },
            {
              id: "rec",
              label: "The rec",
              in: ["bet", "check"],
              why: "About a coin flip. A big bet starts to work on weak pairs, and four outs aren't much of a parachute.",
            },
            { id: "station", label: "The station", in: "check" },
            { id: "whale", label: "The whale", in: "check" },
            {
              id: "maniac",
              label: "The maniac",
              in: ["bet", "check"],
              why: "They fold more than you'd think, having so much air. They also raise, and then your gutshot's gone.",
            },
          ],
          explain:
            "With king-queen you liked the callers. With jack-ten you need the folders. Turn your cards over and the friendliest chairs become the worst ones.",
        },
      ],
    },
    {
      id: "set-of-eights",
      table: { spot: setNit },
      tags: {
        level: 1,
        players: ["nit"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "set-of-eights",
          think: "choose",
          concepts: ["set", "nit"],
          kind: "act",
          prompt: "Chair one again, the nit's $110. This time you've got [8h 8d].",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You've got the hand you were afraid of.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "The money goes in on the river. Unless a nine scares somebody.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "Fours and deuces can't fold, and there's only $165 to go.",
            },
          ],
          explain:
            "Only pocket queens beat you, and they'd usually have re-raised those before the flop. Now go round the other five chairs: it's the same answer in all of them. With a hand this good the person hardly matters.",
        },
      ],
    },
    {
      id: "which-street",
      tags: { level: 1 },
      questions: [
        {
          id: "which-street",
          think: "predict",
          concepts: ["exploit"],
          kind: "choice",
          prompt:
            "You've had a long day and you can only be bothered to think about *who* on one street. Which one?",
          options: [
            {
              id: "pre",
              label: "Before the flop",
              verdict: "fine",
              why: "It's a good habit and it's cheap. But everyone calls a raise with something, and the pots are small.",
            },
            { id: "flop", label: "The flop", verdict: "wrong", why: "Six people, one $15 bet." },
            {
              id: "river",
              label: "The river",
              verdict: "best",
              why: "The bets are biggest and the answers are furthest apart: check, $60, $90, $150.",
            },
          ],
          explain:
            "And while you're resting on the flop, watch. That's where next hour's sentences come from.",
        },
      ],
    },
    {
      id: "build-six",
      tags: { level: 3 },
      questions: [
        {
          id: "build-six",
          think: "choose",
          concepts: ["exploit", "overpair"],
          kind: "sort",
          prompt:
            "Do it yourself. You have aces on [9d 6s 3c Jh]. You bet the flop and the turn, and they raise the turn big. Six people. Who do you fold to?",
          buckets: [
            { id: "fold", label: "Fold" },
            { id: "close", label: "Close" },
            { id: "stay", label: "Stay in" },
          ],
          items: [
            { id: "nit", label: "Nit", in: "fold" },
            { id: "station", label: "Station", in: "fold" },
            {
              id: "rec",
              label: "Rec",
              in: ["fold", "close"],
              why: "Two pair plays itself fast here. If you've seen them raise a jack, stay.",
            },
            {
              id: "reg",
              label: "Reg",
              in: "close",
              why: "Ten-eight and eight-seven are draws a reg can raise with.",
            },
            { id: "whale", label: "Whale", in: "stay" },
            { id: "maniac", label: "Maniac", in: "stay" },
          ],
          explain:
            "New cards, new board, and it's the same line-up as with king-queen. You didn't memorise six answers to a hand. You learned six sentences about raising.",
        },
      ],
    },
    {
      id: "say-the-sentence",
      table: { spot: raiseWhale },
      tags: {
        level: 2,
        players: ["whale"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "say-the-sentence",
          think: "read",
          concepts: ["whale", "read"],
          kind: "say",
          prompt:
            "The whale raises to $110. Say the sentence, say your play, and say which other chair would've made you do something else and why.",
          model:
            "This one raises two pair, and also draws and small pairs when it's fun, so king-queen wins nearly half the time and I call. In the nit's chair I'd fold: that one raises sets and nothing else.",
          points: [
            "A sentence about raising, not about being loose",
            "It names hands, good ones and bad ones",
            "A second person, with their own sentence",
          ],
          explain: "If you said “because they're a whale”, try once more without the word.",
        },
      ],
    },
    {
      id: "kept-the-plan",
      tags: { level: 2 },
      questions: [
        {
          id: "kept-the-plan",
          think: "choose",
          concepts: ["exploit", "read"],
          kind: "choice",
          prompt:
            "You bet top pair three times into the station. An hour later you bet top pair three times into a rec. A friend says you're on autopilot. When are they right?",
          options: [
            {
              id: "same",
              label: "Whenever you play two people the same way",
              verdict: "wrong",
              why: "Two people can both be worth three bets. It'd be odd if nobody ever overlapped.",
            },
            {
              id: "cant-say",
              label: "If you can't say what the rec was going to call you with",
              verdict: "best",
              why: "It's not about the play matching. It's whether you asked.",
            },
            {
              id: "lost",
              label: "If you lost the second one",
              verdict: "wrong",
              why: "That's the cards.",
            },
            {
              id: "size",
              label: "If the sizes were the same",
              verdict: "fine",
              why: "Worth a look: the station usually pays more. But same size for a good reason is still fine.",
            },
          ],
          explain:
            "Judgement and laziness look the same from across the table. Only you know whether there was a sentence.",
        },
      ],
    },
  ],
};
