import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/**
 * One hand, six people. Every raise is a list written on screen (the “say” of each twist), and the
 * win rates are king-queen against exactly that list: nit 0%, station 5%, rec 12%, reg 33% (27%
 * without the two ace-high hearts), whale 38%, maniac 56%. The price is 28%.
 */
const NOTES = {
  nit: "Five hands in two hours. The last raise you saw after a flop was a set.",
  rec: "Limps, calls, has a story about aces. Raised one turn tonight and showed two pair. Paid $80 on a river with second pair.",
  station:
    "Called you down with fives: $20, $45, then $90. Hasn't bet or raised a hand since you sat down.",
  reg: "Raises most hands they play. Raised one turn tonight and showed a missed flush draw.",
  whale:
    "In three hands out of four. Raised two turns tonight and showed both: queen-four, and jack-nine with nothing.",
  maniac:
    "Has raised six turns tonight. Two got called: jack-ten and nine-six, no pair either time.",
};

export const turnRaise: Spot = {
  id: "players.six-ways",
  stack: 300,
  hero: "BTN",
  cards: "Ks Qs",
  villains: { BB: { type: "nit", notes: NOTES.nit } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 8h 4s", acts: "BB check, BTN bet 15, BB call" },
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
  villains: {
    BB: {
      type: "rec",
      notes:
        "Limps, calls, has a story about aces. Bet two rivers tonight, both about half the pot: a queen with a bad kicker, and jacks.",
    },
  },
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
  villains: {
    BB: {
      type: "reg",
      notes:
        "Raises most hands they play. Earlier they bet a small river into someone with top pair, bad kicker, and said they were setting the price.",
    },
  },
});

const setNit = vary(turnRaise, { id: "players.six-ways-set", cards: "8c 8d" });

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
          text: "You're on the button with [Ks Qs]. The flop's [Qh 8h 4s]: top pair, good kicker, and two hearts that aren't yours. They check.\n\nWe're going to play this hand six times. Same cards, same board, same money. The only thing that changes is who's sitting there.",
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
          text: "You bet $15 against all six. Nobody's a problem yet: every one of them calls with worse. The turn's the [2c], and they check.\n\nSix identical calls, with different hands behind them. Here are the two ends of the row.",
        },
        {
          kind: "spectrum",
          title: "What called $15",
          rows: [
            {
              label: "Nit",
              parts: [
                { label: "Beats or ties you", share: 40, tone: "value" },
                { label: "Jacks to nines, Q-J", share: 50, tone: "medium" },
                { label: "Big hearts", share: 10, tone: "draw" },
              ],
            },
            {
              label: "Station",
              parts: [
                { label: "Beats or ties you", share: 10, tone: "value" },
                { label: "A worse pair", share: 67, tone: "medium" },
                { label: "Draws", share: 23, tone: "draw" },
              ],
            },
          ],
          note: "We gave the nit about 40 hands: A-Q, 8-8, 4-4, suited K-Q and Q-J, jacks to nines, and hearts like [Ah Jh]. The station gets nearly 280: any queen, any eight, any small pair, two hearts, {gutshot|gutshots}. The other four sit in between.",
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
                why: "Still a bet, just. Two hands in five already beat or tie you, and jacks and nines won't stay for many more.",
              },
              {
                id: "reg",
                label: "The reg",
                verdict: "wrong",
                why: "Worse queens, eights and hearts all came along, and a lot of their ace-queen would have re-raised before the flop.",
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
              "On average you're ahead of all six, by a mile against five and by less against the nit. So bet $35, six times. One play, and already for slightly different reasons.",
          },
        },
      ],
    },
    {
      id: "price-the-raise",
      title: "$110",
      table: { spot: turnRaise },
      blocks: [
        {
          kind: "text",
          text: "You bet $35 on the [2c] and they make it $110. It's $75 to call, you need 28%, and there's $165 more behind.\n\nBefore we look at who's doing it, look at what a raise can be made of.",
        },
        {
          kind: "compare",
          head: ["They raise with", "Combos", "You win"],
          rows: [
            ["8-8, 4-4", "6", "0%"],
            ["Q-8, any suits", "6", "7%"],
            ["Q-4, any suits", "6", "14%"],
            ["A heart draw, like [7h 6h]", "1 each", "about 70%"],
            ["Q-J, Q-10, Q-9", "24", "93%"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "how-many-draws",
            think: "read",
            concepts: ["combo", "pot-odds"],
            kind: "number",
            prompt:
              "Say somebody raises with 8-8, 4-4 and suited Q-8. That's 8 hands, and you basically never win. How many heart draws do they have to raise as well before you've got your 28%?",
            answer: 5,
            within: 1,
            unit: "combos",
            hint: "You don't win every time against a draw. You win about 7 times in 10.",
            explain:
              "Five heart draws and 8 big hands is 13, and you win 5 × 70% of those: 27%. Right on the price.\n\nThat's if the river's free, and it isn't. Some of the time they bet $165 more and you have to guess again. So call five a coin flip, and look for more than that before you're happy.",
          },
        },
      ],
    },
    {
      id: "run-one",
      title: "Six people make it $110",
      blocks: [
        {
          kind: "text",
          text: "Six chairs. For each one there's a list: what we think *this* person raises here with. The lists are ours, written from what's in the notes. If you've got a better one, use it, and see if the answer moves.",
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
                prompt: "Chair one: the {nit}. Five hands in two hours.\n\nThe list: 8-8 and 4-4.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "Six hands, and you're drawing dead against all of them.",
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
                  "The sentence: “this one raises sets.” Put [Ah Kh] in there if you like, for the one time they get frisky. You still win about one in ten.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "last",
                say: "Chair two: the {station}. Calls everything. First raise since you sat down.\n\nThe list: every set, any Q-8, and suited Q-4 and Q-2.",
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
                      why: "It's 18 hands now instead of 6, and you win about one time in twenty.",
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
                    "The sentence: “this one calls with everything, so a raise is the hands that were too good to call with.” Two hearts would have called.",
                },
                shift:
                  "Loosest player so far, and the answer didn't move. They have more two pair than the nit because they bring more hands. The rest just isn't in the raise.",
              },
              {
                id: "rec",
                changes: "player",
                from: "last",
                say: "Chair three: the {rec}. Raised one turn tonight and it was two pair.\n\nThe list: every set, suited Q-8, Q-4 and Q-2, and two big draws, [Jh Th] and [Ah 5h].",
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
                      why: "Fourteen hands that have you and two that don't. About 12%, and you need 28%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You're hoping it's one of the two draws. There'd have to be eight.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "They raised because they like it.",
                    },
                  ],
                  explain:
                    "The sentence: “this one plays two pair fast because they've been hurt before.” It's still a fold, but look at which line of the list would have to grow.",
                },
                shift: "A couple of draws have crept in. Enough to notice, not enough to pay for.",
              },
              {
                id: "reg",
                changes: "player",
                from: "last",
                say: "Chair four: the {reg}. Raised one turn tonight and showed a missed flush draw.\n\nThe list: 8-8, 4-4, suited Q-8, and seven heart draws: [Ah Jh], [Ah Th], [Ah 5h], [Ah 3h], [Jh Th], [7h 6h], [6h 5h].",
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
                      why: "Close. You've seen one draw, not seven. Take the two big ace-high hearts off the list and you're at 27%, with a river bet still to come.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "About a third, for a price of 28%, and you act last on the river. If a heart comes and they bet, you're done.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "Sets call. Some of the draws you wanted to keep in will fold.",
                    },
                  ],
                  explain:
                    "The sentence: “this one raises good hands *and* good draws.” Without that one shown hand you'd be guessing at the draws, and a fold would be just as good.",
                },
                shift:
                  "The big hands are fewer than the rec's. What's new is what gets mixed in with them, and you saw them do it once.",
              },
              {
                id: "whale",
                changes: "player",
                from: "last",
                say: "Chair five: the {whale}. Two turn raises tonight: queen-four, and jack-nine with nothing.\n\nThe list: every set, every Q-8, Q-4 and Q-2, half of their Q-J and Q-10, and ten assorted heart draws.",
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
                      verdict: "fine",
                      why: "Two pair or better is 27 of the 45. If the only raise you'd seen was the queen-four, this would be right.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "About 38%. You're behind more often than not, and the price doesn't ask you to be ahead.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "You'd need 40% when it's called, and this person calls. Let them make the last bet or not make it.",
                    },
                  ],
                  explain:
                    "The sentence: “this one raises two pair, and also things that looked nice.” A huge river bet still leans strong, so calling now isn't a promise to call then.",
                },
                shift:
                  "Their good hands got *more* common: queen-deuce, queen-four, every bad two pair. Their silly ones grew faster.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "last",
                say: "Chair six: the {maniac}. Six turn raises tonight. The two that got called were jack-ten and nine-six.\n\nThe list: every set, any Q-8, suited Q-4 and Q-2, every pair of hearts they'd play, and about two dozen straight draws and nothings.",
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
                      why: "You're ahead of two hands in three on that list, for a price of 28%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "The nothings bet again on the river. Let them, and decide now that a blank river's a call too.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "Gets it in ahead, and charges the hearts. You lose the last $165 from everything that would have bet it for you.",
                    },
                  ],
                  explain:
                    "The sentence: “this one raises because it's their turn.” You win about 56% of the time.",
                },
                shift:
                  "Same $110. In chair one it was a set. Here it's something like jack-ten, two times in three.",
              },
            ],
            lesson:
              "Fold, fold, fold, close, call, call. From nothing to better than even, and you never looked at your cards again. All you did was write one list six times.",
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
            ["Nit", "0%", "sets", "Fold"],
            ["Station", "5%", "what's too good to call", "Fold"],
            ["Rec", "12%", "two pair, fast", "Fold"],
            ["Reg", "33%", "good hands and draws", "Close: call"],
            ["Whale", "38%", "two pair, and fun", "Call"],
            ["Maniac", "56%", "when it's their turn", "Call"],
          ],
          note: "You need 28%. Each number is only as good as its list. Take the hearts away from the reg and 33% becomes 2%.",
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
                why: "Same street, same action, a hand you beat. Put four combos of queen-ten on their list and you're at your price.",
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
              "It has to be about *raising*, on a street like this one, with a hand you beat. One hand like that makes it close. Two and you're calling.",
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
                prompt: "The {nit} called twice and checks [Qh 8h 4s 2c 7d].",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "best",
                    why: "Two bets was the plan. What's left that calls is ace-queen, queens as good as yours, and a set.",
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
                      why: "Every eight joins in, and against plenty of recs that's the better bet. This one paid $80 with second pair.",
                    },
                    {
                      id: "most",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "Worse queens pay, and so do a good share of the eights. You saw one of those go in earlier.",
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
                    "“This one paid $80 with second pair.” Without that hand it's between $60 and $90, and what decides it is how many eights you think stay for the extra $30.",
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
                      why: "Some of their ace-queen and all their big pairs would have re-raised before the flop. You've got the best of it.",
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
                      why: "Paid by queens and eights. From what you've seen, they'd have paid more.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      size: 1.25,
                      verdict: "best",
                      why: "They paid $20, $45 and $90 with fives. Bet as if the number doesn't matter to them, because it hasn't yet.",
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
                      verdict: "fine",
                      why: "They have a lot of nothing here, and nothing folds. You'd be relying on an eight to feel brave for $150.",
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
            ["Rec", "$15", "Fold", "$60 to $90"],
            ["Station", "$15", "Fold", "$150"],
            ["Reg", "$15", "Close", "$60"],
            ["Whale", "$15", "Call, just", "$150"],
            ["Maniac", "$15", "Call", "$60 to $90"],
          ],
        },
        {
          kind: "text",
          text: "Go down the columns. On the flop, six people and one answer. When they raise the turn there are two answers, and two chairs where you have to think. By the river there are four.\n\nThese are leans, for the ordinary version of each person. Yours will be off in some direction, and the hands you've watched tell you which.\n\nThe later it gets, the more the person matters. Early on everybody's range is wide and everybody calls. Later they've each kept different hands for different reasons, and the bets are bigger. So if you've only got the energy to think hard about people on one street, make it the last one.",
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
                verdict: "wrong",
                why: "Some of the time it's six-five or queen-eight. You'd need it to be, three times in four.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "You need 25%. Both rivers they've bet like this were one pair, and you beat both.",
              },
              { id: "raise", act: "allin", verdict: "wrong", why: "Nothing worse calls that." },
            ],
            explain:
              "“This one bets half the pot with one pair.” Queen-jack, queen-ten and jacks are more hands than six-five, two pair and ace-queen put together, and you only need one in four.",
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
            say: "And the {reg}, who's been setting prices tonight.",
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
                "“This one bets top pair small to stop you betting it big.” Without that earlier hand, you'd call anyway for this price and feel less clever about it.",
            },
            shift:
              "Two calls and a fold. The better player's bet means less here, because they've told you they have more than one reason to make it.",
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
            "Same board, [Qh 8h 4s 2c], but you've got [Jc Tc]: a gutshot and nothing else. You bet the flop and got called. Who do you bet $50 at now?",
          buckets: [
            { id: "bet", label: "Bet again" },
            { id: "check", label: "Check" },
          ],
          items: [
            {
              id: "nit",
              label: "The nit",
              in: "bet",
              why: "Tens and nines called once to see. This is their folding street.",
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
              why: "They have a lot of nothing to fold. They also raise, and then your gutshot's gone.",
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
          prompt: "Chair one again, the nit's $110. This time you've got [8c 8d].",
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
              why: "The money usually goes in on the river. Unless a heart scares somebody.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "Fours can't fold, and there's only $165 to go. No sense letting a scary river talk them out of it.",
            },
          ],
          explain:
            "Only pocket queens beat you, and they'd usually have re-raised those before the flop. Now go round the other five chairs. Nobody folds this. But in chair six, just call: the maniac bets the river with nothing, and a shove lets the nothing go.",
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
              in: ["fold", "close"],
              why: "Ten-eight and eight-seven are draws a reg can raise with. Have you seen this one do it?",
            },
            {
              id: "whale",
              label: "Whale",
              in: ["close", "stay"],
              why: "Every bad two pair is in there, along with some fun. The price decides.",
            },
            { id: "maniac", label: "Maniac", in: "stay" },
          ],
          explain:
            "Roughly the same line-up as with king-queen. Before you stay in against anybody, name the hands they'd raise that you beat, and count them.",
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
            "This one raises every bad two pair, and also hearts and nothing when it's fun. They've shown me one of each. King-queen wins a bit over a third, I need 28%, so I call and I'm not thrilled. In the nit's chair I'd fold: that one raises sets.",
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
