import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { aceTen } from "./spots";

/*
 * Jobs were set against what each kind of player holds here (src/bots, rangeAfter): equity against
 * all of it, then against the third of it that does best. How many bets a hand is worth was played
 * out against the practice players: with ace-eight a second bet makes $6 or $7 more than checking
 * against the rec and the station alike, and a third gives some of it back against both.
 */

const onFlop = { street: "flop", acts: 1 } as const;

const aceTenShort = vary(aceTen, { id: "your-hand.ten-high-short", stack: 80 });

const aceEight = vary(aceTen, { id: "your-hand.ten-high-a8", cards: "As 8s" });
const aceEightStation = vary(aceEight, {
  id: "your-hand.ten-high-a8-station",
  villains: {
    BB: { type: "station", notes: "Called three bets with third pair and said “I had to see it”." },
  },
});
const aceEightNit = vary(aceEight, {
  id: "your-hand.ten-high-a8-nit",
  villains: { BB: { type: "nit", notes: "Folded a ten face up to a second bet an hour ago." } },
});
const aceEightDeep = vary(aceEight, { id: "your-hand.ten-high-a8-deep", stack: 1000 });

const secondPairStation: Spot = {
  id: "your-hand.second-pair-station",
  stack: 300,
  hero: "BTN",
  cards: "Qs Js",
  villains: { BB: { type: "station", notes: "Has called every river bet since dinner." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kh Jc 4s", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "7d", acts: "BB check" },
  },
};
const secondPairNit = vary(secondPairStation, {
  id: "your-hand.second-pair-nit",
  villains: { BB: { type: "nit" } },
});

const drunkKing: Spot = {
  id: "your-hand.king-nine-whale",
  stack: 300,
  hero: "BTN",
  cards: "Kd 9c",
  villains: {
    CO: {
      type: "whale",
      stack: 80,
      notes: "On his third buy-in. Shoved the last one with ace-high.",
    },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "Ks 8h 4d", acts: "CO bet 70" },
  },
};

const foursDeep: Spot = {
  id: "your-hand.fours-deep-nit",
  players: 9,
  stack: 800,
  hero: "BTN",
  cards: "4s 4c",
  villains: {
    UTG: {
      type: "nit",
      notes:
        "From up front he's shown pairs down to nines, and ace-king. Hasn't put in a second raise after the flop all day.",
    },
  },
  line: {
    pre: "UTG raise 10, BTN call",
    flop: { cards: "Ks Jh 4d", acts: "UTG bet 15, BTN raise 50, UTG raise 150" },
  },
};

const kingHighDry: Spot = {
  id: "your-hand.king-high-dry",
  stack: 300,
  hero: "CO",
  cards: "Ah Kd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Ks 7h 2c", acts: "BB check" },
  },
};

export const sixJobs: Lesson = {
  id: "your-hand.six-jobs",
  title: "The six jobs",
  asks: "What is this hand for?",
  summary: "Stacks, thick value, thin value, showdown, draw, air. Them first, then your cards.",
  teaches: ["hand-category", "stacks-hand", "thick-value", "thin-value", "showdown-value", "air"],
  needs: ["your-hand.compared-to-what"],
  steps: [
    {
      id: "what-for",
      title: "You flopped top pair. For what?",
      table: { spot: aceTen, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "$1/$2, $300 each. You raised [Ah Ts], the big blind called, and he checks to you. He's a {rec}: he likes a flop, he likes calling, and he raises when he's got something to raise with.",
        },
        {
          kind: "question",
          question: {
            id: "good-ending",
            think: "goal",
            concepts: ["hand-category", "value-bet"],
            kind: "choice",
            prompt: "Never mind the size yet. What's a good ending for ace-ten here?",
            options: [
              {
                id: "all-in-now",
                label: "All $290 goes in on this flop",
                verdict: "wrong",
                why: "Who's doing that with you? Sets, ten-eight, and a big diamond draw or two. You'd be sick.",
              },
              {
                id: "three-calls",
                label: "He calls three bets with something worse",
                verdict: "best",
                why: "Weaker tens, eights, diamonds, straight draws. There's a crowd of them.",
              },
              {
                id: "take-it",
                label: "He folds and you win the $21",
                verdict: "wrong",
                why: "The hands that fold were never beating you. This one's for more than $21.",
              },
              {
                id: "cheap",
                label: "It checks down and your ten holds up",
                verdict: "wrong",
                why: "You'd win most of the time, and win $21. He'd have paid a lot more to lose.",
              },
            ],
            explain:
              "You want three bets called by worse. That sentence says what the hand is **for**, and it has him in it. Everything after it (which street, how much, what if he raises) hangs off that.",
          },
        },
      ],
    },
    {
      id: "want-money",
      title: "Three jobs that want money",
      table: { spot: aceTen, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Your {hand-category|hand's job} is what it's good for against the hands in front of it. There are six, and three of them want chips in.\n\n**{stacks-hand|Stacks}.** Glad to get everything in. Pocket eights here: three of them, and he's got tens and draws to pay with.\n\n**{thick-value|Thick value}.** Wants three bets from worse hands and hates being raised. That's your ace-ten.\n\n**{thin-value|Thin value}.** Can win a bet or two from worse. Not three. Ace-eight, say: he'll pay it with a smaller eight or a draw, and by the third bet he's got a ten.",
        },
        {
          kind: "question",
          question: {
            id: "thick-or-stacks",
            think: "goal",
            concepts: ["hand-category"],
            kind: "choice",
            prompt: "Which question tells a thick hand from a stacks hand?",
            options: [
              {
                id: "pair",
                label: "Do I have better than one pair?",
                verdict: "wrong",
                why: "Often lines up, not reliably. Aces are one pair and with $60 behind they're a stacks hand all day.",
              },
              {
                id: "raise",
                label: "If he raises, am I pleased or worried?",
                verdict: "best",
                why: "Pleased is stacks. A small sinking feeling is thick.",
              },
              {
                id: "favorite",
                label: "Am I the favorite right now?",
                verdict: "wrong",
                why: "You are with both. You're the favorite with plenty of hands that shouldn't play for $290.",
              },
            ],
            explain:
              "Picture him making it $60. With pocket eights you're trying not to smile. With ace-ten you're counting how many sets there are. Both hands bet. Only one of them wants a fight.",
          },
        },
      ],
    },
    {
      id: "want-quiet",
      title: "Three that don't",
      table: { spot: aceTen, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "**{showdown-value|Showdown}.** Wins sometimes if nobody bets much. Pocket fives here, or ace-king. You'd love to see the cards turned over. You'd hate to pay for it.\n\n**Draw.** Behind, and on its way somewhere. Two diamonds, or jack-nine. It isn't good yet and it doesn't need to be.\n\n**{air|Air}.** No pair, no draw worth the name, and it loses a showdown. Six-five of spades. It wins when he folds, and that's the only way it wins.",
        },
        {
          kind: "question",
          question: {
            id: "fives-or-sixes",
            think: "goal",
            concepts: ["showdown-value", "air"],
            kind: "choice",
            prompt:
              "[5h 5c] and [6s 5s] both hope he checks to the river. Only one of them should. Why?",
            options: [
              {
                id: "fives-win",
                label: "Fives win some of those showdowns, six-high wins almost none",
                verdict: "best",
                why: "Fives beat every hand of his that missed. Six-high beats approximately nobody.",
              },
              {
                id: "fives-improve",
                label: "Fives can turn into a set, six-high can't turn into much",
                verdict: "wrong",
                why: "Two cards in the deck, about one turn in twenty-three. Fives are worth having without that.",
              },
              {
                id: "spades",
                label: "Six-five is suited, so it wants to play a bigger pot",
                verdict: "wrong",
                why: "There's one spade out there. It would need two more in a row.",
              },
            ],
            explain:
              "If the cards got turned over with nobody betting, fives win a bit under half the time against everything he has. Six-high wins about one in five, and nearly all of that is by catching something. One hand owns a slice of this pot. The other has to steal it or let it go.",
          },
        },
      ],
    },
    {
      id: "deal-them-out",
      title: "Same flop, ten different hands",
      table: { spot: aceTen, at: onFlop },
      blocks: [
        {
          kind: "question",
          question: {
            id: "six-buckets",
            think: "goal",
            concepts: ["hand-category", "thin-value", "showdown-value", "air", "combo-draw"],
            kind: "sort",
            prompt:
              "Same rec, same $290 behind. Put your ace-ten down and pick these up one at a time. What's each one for?",
            hint: "Ask it as a sentence with him in it: would worse hands call three times? Would I be glad if he raised? Does it win if nobody bets?",
            buckets: [
              { id: "stacks", label: "Stacks" },
              { id: "thick", label: "Thick value" },
              { id: "thin", label: "Thin value" },
              { id: "showdown", label: "Showdown" },
              { id: "draw", label: "Draw" },
              { id: "air", label: "Air" },
            ],
            items: [
              { id: "eights", label: "[8h 8c]", in: "stacks" },
              {
                id: "treys",
                label: "[3h 3c]",
                in: "stacks",
                why: "The smallest set is still a set. He has far more tens and eights than bigger sets.",
              },
              {
                id: "king-ten",
                label: "[Kc Tc]",
                in: "thick",
                why: "One step below ace-ten. Worse tens and every eight still pay it.",
              },
              { id: "ace-eight", label: "[As 8s]", in: "thin" },
              {
                id: "nines",
                label: "[9c 9h]",
                in: "thin",
                why: "Plays like a very good eight. Same customers, same limit.",
              },
              { id: "fives", label: "[5h 5c]", in: "showdown" },
              {
                id: "ace-king",
                label: "[Ac Kc]",
                in: "showdown",
                why: "Ahead of his draws, behind any pair. Lovely before the flop.",
              },
              { id: "diamonds", label: "[Ad 5d]", in: "draw" },
              {
                id: "jack-nine",
                label: "[Jd 9d]",
                in: ["draw", "stacks"],
                why: "A straight draw and a flush draw together. It wins about 65% against everything he has, and it's still ahead of the good half. Getting it all in is no tragedy.",
              },
              { id: "six-five", label: "[6s 5s]", in: "air" },
            ],
            explain:
              "Ten hands, one flop, one opponent, six different good endings. Notice how little “how good is it?” would have told you: ace-king and pocket fives are miles apart before the flop and they've ended up in the same line of work.",
          },
        },
      ],
    },
    {
      id: "two-numbers",
      title: "Everything he has, and what's left after two bets",
      table: { spot: aceTen, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Here's a way to feel the difference. First column: how often the hand wins against everything he has now. Second: against only the best third of it, which is roughly who's still there after two real bets.",
        },
        {
          kind: "compare",
          head: ["You have", "Wins against all of it", "…against the best third"],
          rows: [
            ["[8h 8c]", "91%", "90%"],
            ["[Ah Ts]", "77%", "70%"],
            ["[As 8s]", "70%", "53%"],
            ["[Ad 5d]", "63%", "45%"],
            ["[5h 5c]", "48%", "13%"],
            ["[6s 5s]", "21%", "10%"],
          ],
          note: "Against the hands a wide-calling big blind holds on this flop. Rough edges, clear shape.",
        },
        {
          kind: "text",
          text: "Ace-eight and ace-ten look like neighbors in the first column. Then two bets go in and his weak hands leave. Ace-ten is still well in front of what stayed. Ace-eight has slid to a coin flip, so a third bet makes nothing. **That's** thick against thin: who's still paying at the end.\n\nThe diamonds win plenty against everything, and it's all in the future. Right now they beat king-high.",
        },
      ],
    },
    {
      id: "other-seats",
      title: "Now swap the person",
      table: { spot: aceEight, at: onFlop },
      blocks: [
        {
          kind: "question",
          question: {
            id: "who-moves",
            think: "predict",
            concepts: ["hand-category", "station", "nit"],
            kind: "choice",
            prompt:
              "Same flop. The big blind can be a {nit}, a rec or a {station}. Which of your hands changes jobs the most as he changes?",
            options: [
              {
                id: "set",
                label: "[8h 8c], the set",
                verdict: "wrong",
                why: "It wants $290 from the nit and $290 from the station. One of them is likelier to oblige.",
              },
              {
                id: "second-pair",
                label: "[As 8s], second pair",
                verdict: "best",
                why: "It's all about who calls the second bet, and how big. That's exactly where these three differ.",
              },
              {
                id: "six-high",
                label: "[6s 5s], six-high",
                verdict: "wrong",
                why: "It's air three times. Against the nit it's air with a chance.",
              },
              {
                id: "flush-draw",
                label: "[Ad 5d], the flush draw",
                verdict: "wrong",
                why: "Still a draw against all of them. How you play it moves, which is a later lesson.",
              },
            ],
            explain:
              "The top and the bottom of the list hardly notice who's there. The middle is made of nothing else.",
          },
        },
        {
          kind: "compare",
          head: ["", "Nit", "Rec", "Station"],
          rows: [
            ["[8h 8c]", "Stacks", "Stacks", "Stacks"],
            ["[Ah Ts]", "Thin", "Thick", "Thick, and bigger"],
            ["[As 8s]", "Showdown", "Thin", "Thin, and bigger"],
            ["[5h 5c]", "Showdown", "Showdown", "Showdown"],
            ["[6s 5s]", "Air", "Air", "Air, and don't bother"],
          ],
          note: "At $300 deep. Read ace-eight across: nobody touched the cards.",
        },
      ],
    },
    {
      id: "short-and-deep",
      title: "And the size of the stack",
      table: { spot: aceTenShort, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "Ace-ten again, same rec, only now you both sat down with $80. There's $21 in the middle and $70 behind.",
        },
        {
          kind: "math",
          title: "How much poker is left?",
          lines: [
            {
              say: "With $300 to start: $290 behind for $21",
              sum: "290 / 21",
              is: 13.8,
              unit: ":1",
            },
            { say: "With $80 to start: $70 behind for $21", sum: "70 / 21", is: 3.3, unit: ":1" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "short-job",
            think: "goal",
            concepts: ["hand-category", "spr"],
            kind: "choice",
            prompt: "What's ace-ten for now?",
            options: [
              {
                id: "stacks",
                label: "Stacks: get the $70 in",
                verdict: "best",
                why: "Any ten, any big draw and some eights will call their way to $70. That's what you're planning for.",
              },
              {
                id: "thick",
                label: "Thick value: three bets, and slow down if he raises",
                verdict: "fine",
                why: "Nearly the same plan at this depth: $14, then $20, then $36 is three bets and all of it. The word that's changed is “all”.",
              },
              {
                id: "showdown",
                label: "Showdown: short stacks shove light, so be careful",
                verdict: "wrong",
                why: "He shoves light. That's an invitation.",
              },
            ],
            explain:
              "For $290 he needs a very good hand to go all the way. For $70 he needs a ten and a shrug. That's mostly you betting and him calling, $14 now and the rest over the next street or two.\n\nIf he shoves over your $14 it's a separate question, because now it matters what he **raises**. You need 35%. Sets, two pair and the biggest draws leave you with 15%. Add every king-ten and it's 43%. So has he ever raised with just a ten? If you've seen it, call. If he only raises sets, fold, even for $56.",
          },
        },
        {
          kind: "text",
          text: "It runs the other way too. Bottom set is a stacks hand at $200. Late on a good night, with $800 in front of both of you and a nit who has just raised your raise, ask how many worse hands put in $800. You might not find one.",
        },
      ],
    },
    {
      id: "job-not-move",
      title: "What a job is, and isn't",
      blocks: [
        {
          kind: "callout",
          tone: "trap",
          title: "“Top pair, so it's a value hand”",
          text: "If you can name the job without mentioning him, you've named it wrong. “Second pair, so check.” “Set, so all in.” Those are descriptions of your cards. Try again with a person in it: “second pair, and he calls two bets with third pair, so it's for two bets.”",
        },
        {
          kind: "text",
          text: "And the job doesn't tell you the move. It tells you what a good result looks like. A stacks hand can check, if somebody's going to bet for you. Air can bet, if somebody's going to fold. A draw can do either.\n\nJob first: *what am I hoping for?* Then the board, the stacks and the person tell you how to get it. The rest of this module goes through the jobs one at a time.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "In your head, in five seconds",
          text: "“Would worse call three times? Am I glad if he raises? Does it win if nobody bets?” One of those three nearly always settles it.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Ace-eight goes round the room",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-eight",
            title: "Second pair on T-8-3",
            start: {
              table: { spot: aceEight, at: onFlop },
              question: {
                id: "start",
                think: "goal",
                concepts: ["hand-category", "thin-value", "rec"],
                kind: "choice",
                prompt: "[As 8s] on [Td 8d 3s] against the rec, $290 behind. What's it for?",
                options: [
                  {
                    id: "thick",
                    label: "Three bets from worse hands",
                    verdict: "wrong",
                    why: "Try to name what calls the third one. Ten-nine, king-ten, queen-ten. You don't beat those.",
                  },
                  {
                    id: "thin",
                    label: "A bet or two from worse hands",
                    verdict: "best",
                    why: "Smaller eights, sevens, treys and draws pay once or twice, then the bill gets too big.",
                  },
                  {
                    id: "showdown",
                    label: "A cheap showdown and nothing else",
                    verdict: "wrong",
                    why: "He pays with a whole drawer of worse hands. Leaving that behind is an expensive way to be careful.",
                  },
                ],
                explain:
                  "Thin value. It's in front of most of his hands now, and after two bets it's a coin flip against what's left.",
              },
            },
            twists: [
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Same ace-eight. The big blind is a {station} who called three bets with third pair tonight.",
                table: { spot: aceEightStation, at: onFlop },
                question: {
                  id: "station",
                  think: "goal",
                  concepts: ["hand-category", "station"],
                  kind: "choice",
                  prompt: "What's it for now?",
                  options: [
                    {
                      id: "bigger",
                      label: "Two bets, and make them bigger",
                      verdict: "best",
                      why: "Queen-eight, pocket sevens and ace-trey will all call the pot as happily as they'd call half of it.",
                    },
                    {
                      id: "third",
                      label: "Three bets: he never folds third pair",
                      verdict: "wrong",
                      why: "He never folds a ten either, and he plays more of them than anybody. By the third call it's no better than even.",
                    },
                    {
                      id: "bluff",
                      label: "Big bets, so that he folds his tens",
                      verdict: "wrong",
                      why: "You'll be the first person ever to get him off a ten. Good luck.",
                    },
                  ],
                  explain:
                    "People hear “he calls everything” and fire three times with second pair. But everything includes his tens. What he really gives you is certainty and size: the second bet always gets looked at, and it can be the whole pot. Save the third bet for the hands that beat a ten, or for top pair with a poor kicker, which he does pay three times.",
                },
                shift:
                  "The job stayed thin. What moved was the price: two bets, both bigger. Nobody folding cuts both ways, and that's why the third one didn't appear.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "Same ace-eight again. This time it's a {nit} who folded a ten to a second bet earlier.",
                table: { spot: aceEightNit, at: onFlop },
                question: {
                  id: "nit",
                  think: "goal",
                  concepts: ["hand-category", "nit"],
                  kind: "choice",
                  prompt: "And now?",
                  options: [
                    {
                      id: "two",
                      label: "Two bets: he still has draws and smaller pairs",
                      verdict: "wrong",
                      why: "He has them, and he folds them. What calls twice is a ten that's sure of itself, or better.",
                    },
                    {
                      id: "small-pot",
                      label: "One small bet at most, then see the cards",
                      verdict: "best",
                      why: "Sevens and a draw might call once. After that he's telling you something.",
                    },
                    {
                      id: "raise-hope",
                      label: "Check and hope he bets it for you",
                      verdict: "fine",
                      why: "Checking is all right with this hand. The hoping isn't: when he bets a ten-high flop he can beat an eight.",
                    },
                  ],
                  explain:
                    "He called your raise with tight hands and he pays with the best of them, so nothing worse calls twice. You might still make money by betting the turn, since this man folds tens. Fine, do it. But notice that you'd be bluffing with a pair, and pleased if he left. That's a different job from getting paid.",
                },
                shift:
                  "From collecting two bets to collecting one at most. The cards in your hand are the same two, and the list of worse hands that pay has nearly emptied.",
              },
              {
                id: "deep",
                changes: "depth",
                from: "start",
                say: "Back to the rec. You both have $1,000 in front of you instead of $300.",
                table: { spot: aceEightDeep, at: onFlop },
                question: {
                  id: "deep",
                  think: "goal",
                  concepts: ["hand-category", "deep", "spr"],
                  kind: "choice",
                  prompt: "Does second pair get a new job at $1,000?",
                  options: [
                    {
                      id: "demoted",
                      label: "Yes: check it down, deep stacks are dangerous",
                      verdict: "wrong",
                      why: "Dangerous for a hand that wants to play a big pot. This one never did.",
                    },
                    {
                      id: "promoted",
                      label: "Yes: there's more to win, so bet it harder",
                      verdict: "wrong",
                      why: "There's more behind, and worse hands aren't going to put it in. His nine-eight pays $14, whether he has $290 or $990.",
                    },
                    {
                      id: "same",
                      label: "No: a bet or two, from the same hands",
                      verdict: "best",
                      why: "The pot was only ever going to be sixty or eighty dollars. The other $900 isn't in play.",
                    },
                  ],
                  explain:
                    "Extra depth matters to hands that wanted the last chip. Stacks hands have more to win, thick hands have to think harder about a raise. A hand that was good for two bets is good for two bets.",
                },
                shift:
                  "It feels as if everything changed: seven hundred more dollars each. The job didn't move, because the job was never about the last dollar.",
              },
            ],
            lesson:
              "The station made the bets bigger, the nit took the job away, and the stack didn't touch it. With the middle of your range, spend your time on **who**.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Say what a good ending looks like. That's the job.",
    "If you can name the job without mentioning them, start again.",
    "Glad to be raised is stacks. Sorry to be raised is thick.",
    "The middle hands change jobs with the person. The top and bottom mostly don't.",
  ],
  drills: [
    {
      id: "dry-king",
      table: { spot: kingHighDry },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "sort",
          think: "goal",
          concepts: ["hand-category", "thin-value", "showdown-value", "air"],
          kind: "sort",
          prompt:
            "New flop, [Ks 7h 2c], same sort of rec. Which job for each hand? (Nobody has much of a draw on this one, so there are five.)",
          buckets: [
            { id: "stacks", label: "Stacks" },
            { id: "thick", label: "Thick value" },
            { id: "thin", label: "Thin value" },
            { id: "showdown", label: "Showdown" },
            { id: "air", label: "Air" },
          ],
          items: [
            { id: "sevens", label: "[7s 7d]", in: "stacks" },
            { id: "king-seven", label: "[Kd 7d]", in: "stacks" },
            { id: "ace-king", label: "[Ah Kd]", in: "thick" },
            { id: "king-jack", label: "[Kh Jh]", in: "thick" },
            {
              id: "ace-seven",
              label: "[As 7s]",
              in: "thin",
              why: "Beats his smaller sevens and pocket pairs. Loses to every king.",
            },
            {
              id: "nines",
              label: "[9s 9c]",
              in: "thin",
              why: "The same hand as ace-seven, near enough.",
            },
            { id: "fours", label: "[4h 4d]", in: "showdown" },
            {
              id: "ace-queen",
              label: "[As Qs]",
              in: "showdown",
              why: "The best hand that missed. It beats all the other ones that missed.",
            },
            { id: "jack-ten", label: "[Js Ts]", in: "air" },
            { id: "five-four", label: "[5s 4s]", in: "air" },
          ],
          explain:
            "Two pair with a king is stacks and ace-king is thick for the usual reason: imagine the raise. Dry board, so the draw drawer is empty. Jack-ten looks like it's going somewhere. It isn't.",
        },
      ],
    },
    {
      id: "eights-six-flops",
      tags: { level: 1, street: "flop", players: undefined },
      questions: [
        {
          id: "sort-boards",
          think: "goal",
          concepts: ["hand-category"],
          kind: "sort",
          prompt:
            "Your hand is [8s 8c] every time. You raised the button, a rec called in the big blind and checks. What are your eights for on each flop?",
          buckets: [
            { id: "stacks", label: "Stacks" },
            { id: "value", label: "Bets for value" },
            { id: "showdown", label: "Showdown" },
            { id: "draw", label: "Draw" },
          ],
          items: [
            { id: "set", label: "[9d 8h 3h]", in: "stacks" },
            {
              id: "over",
              label: "[7h 5c 2s]",
              in: "value",
              why: "Bigger than anything out there, and he has sevens, fives and ace-highs that call.",
            },
            {
              id: "low-paired",
              label: "[6d 4c 2h]",
              in: "value",
              why: "Another overpair. Every card from nine to ace is a nuisance, so get paid now.",
            },
            { id: "under", label: "[Kh 9c 4d]", in: "showdown" },
            {
              id: "ace-high",
              label: "[Ah Qc 5d]",
              in: "showdown",
              why: "Beats what missed. That's a real part of his hands, and none of it pays you.",
            },
            {
              id: "straighty",
              label: "[Jh Td 9c]",
              in: "draw",
              why: "Any queen or seven makes a straight. The pair of eights itself is nearly decoration.",
            },
          ],
          explain:
            "Pocket eights, six flops, four lines of work. Ask somebody how to play pocket eights and there are only two honest answers: “before the flop, fine” and “after the flop, on what?”",
        },
      ],
    },
    {
      id: "second-pair-two-seats",
      table: { spot: secondPairStation },
      tags: {
        level: 2,
        players: ["station"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop-callers",
          think: "read",
          concepts: ["range", "station"],
          kind: "pick",
          prompt:
            "You bet $14 on [Kh Jc 4s] with second pair and he called. Which of these does a station call there with?",
          options: [
            { id: "king-five", label: "[Kd 5d]", right: true },
            { id: "jack-eight", label: "[Jd 8d]", right: true },
            { id: "ace-four", label: "[Ac 4h]", right: true, why: "A pair's a pair." },
            {
              id: "ten-nine",
              label: "[Tc 9d]",
              right: true,
              why: "Needs a queen, or an eight and some help. He's staying.",
            },
            {
              id: "seven-five",
              label: "[7c 5c]",
              right: false,
              why: "Even he's got to have something. That's nothing.",
            },
          ],
          explain:
            "Kings beat you. The jacks, fours, nines, draws and stray ace-highs don't, and there are about twice as many of those.",
        },
        {
          id: "job",
          think: "goal",
          concepts: ["hand-category", "thin-value"],
          kind: "choice",
          prompt: "The turn is the [7d] and he checks. What's queen-jack for against this man?",
          options: [
            {
              id: "another",
              label: "Another bet from worse hands",
              verdict: "best",
              why: "You beat about two-thirds of what he called with, and most of that will call again.",
            },
            {
              id: "showdown",
              label: "A cheap showdown",
              verdict: "fine",
              why: "Safe, and not far behind. He won't bluff you, so you'd get there for free. You'd also get there without his money.",
            },
            {
              id: "fold-kings",
              label: "A big bet that folds out his kings",
              verdict: "wrong",
              why: "He's called every river since dinner. A king is what he's been waiting for.",
            },
          ],
          explain:
            "Second pair against someone who can't fold is a two-bet hand, and this is the second. It's thin: something like 53% when he calls, so you make a couple of dollars, not twenty. Then check the river. By then the kings have called twice too.",
        },
      ],
    },
    {
      id: "second-pair-other-seat",
      table: { spot: secondPairNit },
      tags: {
        level: 2,
        players: ["nit"],
        street: "turn",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "job",
          think: "goal",
          concepts: ["hand-category", "showdown-value", "nit"],
          kind: "choice",
          prompt:
            "Same queen-jack, same board, same bets. A nit called the $14 and checks the turn. What's it for?",
          options: [
            {
              id: "another",
              label: "Another bet from worse hands",
              verdict: "wrong",
              why: "He called once with ace-jack, king-ten, pocket tens and a draw. Bet again and the ones you beat are gone.",
            },
            {
              id: "showdown",
              label: "A cheap showdown",
              verdict: "best",
              why: "About even against what he has, and well behind what would call you.",
            },
            {
              id: "done",
              label: "Nothing: give up, he's always got a king",
              verdict: "wrong",
              why: "He has a king about one time in four. You're not beaten, you're just not betting.",
            },
          ],
          explain:
            "Nobody dealt you a new hand between this and the last one. Against the station you beat two-thirds of what was left and he pays. Against the nit it's nearer half and he doesn't.",
        },
      ],
    },
    {
      id: "whale-eighty",
      table: { spot: drunkKing },
      tags: {
        level: 1,
        players: ["whale"],
        street: "flop",
        depth: "short",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "job",
          think: "goal",
          concepts: ["hand-category", "whale"],
          kind: "choice",
          prompt:
            "He started this hand with $80 and he's just put in the last $70. Top pair, nine kicker. What's your hand for, tonight, here?",
          options: [
            {
              id: "stacks",
              label: "Stacks",
              verdict: "best",
              why: "His whole stack, which isn't much, against a range that's mostly not a king.",
            },
            {
              id: "thin",
              label: "Thin value: weak kicker, weak hand",
              verdict: "wrong",
              why: "That's what it'd be with $300 behind against somebody sober.",
            },
            {
              id: "showdown",
              label: "Showdown: fold unless it's cheap",
              verdict: "wrong",
              why: "It isn't cheap, it's just good.",
            },
          ],
          explain:
            "He shoves ace-high, pocket pairs, any king and assorted enthusiasm. You're ahead of about two-thirds of it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "whale"],
          kind: "act",
          prompt: "$70 to call, $93 in the middle.",
          options: [
            { id: "fold", act: "fold", verdict: "wrong", why: "You need 43% and have around 65%." },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Sometimes he shows you king-queen. You'll live.",
            },
          ],
          explain:
            "A nine kicker with $300 behind would make you nervous. The kicker didn't improve. The price of being wrong went down and the list of worse hands went up.",
        },
      ],
    },
    {
      id: "bottom-set-deep",
      table: { spot: foursDeep },
      tags: {
        level: 3,
        players: ["nit"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "who-does-this",
          think: "read",
          concepts: ["range", "nit", "set"],
          kind: "sort",
          prompt:
            "$1/$2, late, and you've both run it up to $800. He bet $15, you raised your three fours to $50, and he made it $150. Which of these does a nit do that with?",
          buckets: [
            { id: "yes", label: "Raises again" },
            { id: "maybe", label: "Mostly just calls" },
            { id: "no", label: "Folds" },
          ],
          items: [
            { id: "sets", label: "K-K and J-J", hands: "KK, JJ", in: "yes" },
            {
              id: "aces",
              label: "A-A",
              hands: "AA",
              in: "maybe",
              why: "He loves them, and he's also met sets before.",
            },
            { id: "ace-king", label: "A-K", hands: "AK", in: "maybe" },
            { id: "pairs", label: "T-T and 9-9", hands: "TT, 99", in: "no" },
          ],
          explain: "Six bigger sets for sure. The hands you beat mostly call or go away.",
        },
        {
          id: "job",
          think: "goal",
          concepts: ["hand-category", "deep"],
          kind: "choice",
          prompt: "It's $100 to call and he has $640 behind. What are your fours for now?",
          options: [
            {
              id: "stacks",
              label: "Stacks: it's a set, get the $800 in",
              verdict: "wrong",
              why: "If it's only his bigger sets, you win about 4%. Put every one of his aces in as well and you're still an underdog.",
            },
            {
              id: "careful",
              label: "Only good if he often does this with aces and ace-king",
              verdict: "best",
              why: "You need 31% just for this $100. Six bigger sets leave you with 4%. Add half his aces and you're at 33, and that's before the $640 behind.",
            },
            {
              id: "thick",
              label: "Another raise, to charge his aces",
              verdict: "wrong",
              why: "Raise again and the aces finally fold. The kings and jacks don't.",
            },
          ],
          explain:
            "The $100 isn't the end of it, either. Call, and there's $323 in the middle with $640 behind. When he shoves the next card you need 40%, and half his aces isn't enough any more. You'd want all of them, or some ace-king as well.\n\nHe hasn't put in a second raise after the flop all day, so nothing you've seen says aces. Folding bottom set to him is fine, and so is feeling ill about it. With $150 to start you'd have been all in a raise ago without a worry. Three fours didn't shrink. The stack grew, and only his very best hands came along for it.",
        },
      ],
    },
    {
      id: "draw-or-showdown",
      tags: { level: 1 },
      questions: [
        {
          id: "pick-draws",
          think: "goal",
          concepts: ["showdown-value", "hand-category"],
          kind: "sort",
          prompt:
            "The flop is [Qh 8h 4c] and it's checked to you. For each of these: is it hoping for a cheap showdown, or hoping for a card?",
          buckets: [
            { id: "showdown", label: "Hoping nobody bets" },
            { id: "draw", label: "Hoping for a card" },
          ],
          items: [
            { id: "sevens", label: "[7s 7c]", in: "showdown" },
            {
              id: "ace-king",
              label: "[Ac Kd]",
              in: "showdown",
              why: "Six outs to a pair, but ahead of plenty as it is.",
            },
            { id: "jack-ten-hearts", label: "[Jh Th]", in: "draw" },
            { id: "ace-four", label: "[As 4s]", in: "showdown" },
            { id: "seven-six-hearts", label: "[7h 6h]", in: "draw" },
            {
              id: "jack-nine",
              label: "[Js 9d]",
              in: "draw",
              why: "Any ten. Four outs is a draw, just not a proud one.",
            },
          ],
          explain:
            "Turn both hands over right now, no more cards. If yours might win, it's a showdown hand. If it can't, and a specific card fixes that, it's a draw.",
        },
      ],
    },
    {
      id: "ace-ten-plays-on",
      table: { spot: aceTen },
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
          id: "still-there",
          think: "read",
          concepts: ["value-target", "range"],
          kind: "pick",
          prompt:
            "You bet $14 on the flop with ace-ten and he called. The turn is the [2h]. Which worse hands are still here and still paying?",
          options: [
            { id: "queen-ten", label: "[Qc Tc]", right: true },
            { id: "king-eight", label: "[Ks 8c]", right: true },
            { id: "diamonds", label: "[Kd 6d]", right: true },
            {
              id: "ten-eight",
              label: "[Th 8h]",
              right: false,
              why: "Still here, and he'd be delighted to put money in. It isn't worse.",
            },
            {
              id: "king-queen",
              label: "[Kh Qs]",
              right: false,
              why: "Most of these left on the flop, and it won't call twice.",
            },
          ],
          explain:
            "The deuce changed nothing. The payers are the ones who paid: tens, eights and draws.",
        },
        {
          id: "turn-move",
          think: "choose",
          concepts: ["hand-category", "value-bet"],
          kind: "act",
          prompt: "He checks. $49 in the middle, $276 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You planned on three bets and you've made one. Nothing's happened to change your mind.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "They all call $16. They'd nearly all have called $35 as well.",
            },
            {
              id: "real",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "Thick hand, blank card, same customers.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "$276 into $49 is a stacks-hand move with a thick-value hand. Only the ones that beat you call.",
            },
          ],
          explain:
            "It was a three-bet hand on the flop. The turn gave you no reason to think it isn't one, so carry on.",
        },
        {
          id: "if-raised",
          think: "goal",
          concepts: ["hand-category", "rec"],
          kind: "choice",
          prompt: "You bet $35 and this rec makes it $120. What is ace-ten for now?",
          options: [
            {
              id: "still-thick",
              label: "The same: worse hands are putting money in",
              verdict: "wrong",
              why: "Which ones? He called with queen-ten a minute ago. He didn't become proud of it on a deuce.",
            },
            {
              id: "demoted",
              label: "At best a cheap showdown, and this isn't cheap",
              verdict: "best",
              why: "Sets, ten-eight, now and then a big draw. You're beating the draws.",
            },
            {
              id: "stacks",
              label: "Stacks: he's trying to push you around",
              verdict: "wrong",
              why: "Recs don't push people around on the turn. They finally got a hand.",
            },
          ],
          explain:
            "One raise took it from thick to close to nothing. That's what “hates being raised” meant. Folding here isn't giving up on a good hand, it's noticing that it stopped being one.",
        },
      ],
    },
    {
      id: "name-and-reason",
      table: { spot: aceTen, at: onFlop },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "say-it",
          think: "goal",
          concepts: ["hand-category"],
          kind: "say",
          prompt:
            "Pretend you've got [9c 9h] here instead. Say its job and the reason, in one breath, with him in the sentence.",
          model:
            "Thin value: he'll pay a bet or two with eights, sevens and draws, but by the third bet he's got a ten and I'm the one paying.",
          points: [
            "You named one of the six",
            "You named at least one worse hand of his that pays",
            "You said where it stops: which bet, and what he has by then",
          ],
          explain:
            "If your sentence was “it's an underpair to the ten, so thin value”, you got there by looking at your cards. It'll be right today and wrong against the next person.",
        },
      ],
    },
    {
      id: "good-result",
      tags: { level: 2 },
      questions: [
        {
          id: "combo",
          think: "goal",
          concepts: ["hand-category", "combo-draw"],
          kind: "choice",
          prompt:
            "You have [Jd 9d] on [Td 8d 3s] and bet. Which of these is a **bad** result for your hand?",
          options: [
            {
              id: "folds",
              label: "He folds",
              verdict: "wrong",
              why: "You had jack-high. Winning now is a very good result.",
            },
            {
              id: "calls",
              label: "He calls with a ten",
              verdict: "wrong",
              why: "Fine by you: fifteen cards make a straight or a flush, and you see at least one more.",
            },
            {
              id: "small-win",
              label: "It checks to the river and nothing comes",
              verdict: "best",
              why: "Jack-high at showdown wins nothing, and you never gave him a chance to fold.",
            },
          ],
          explain:
            "A draw has two good endings: they go away, or the card comes. The bad one is drifting to the river with neither. A pair of fives would have loved that same quiet river.",
        },
      ],
    },
  ],
};
