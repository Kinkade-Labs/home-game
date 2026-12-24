import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  ask,
  atTheTable,
  best,
  drill,
  FLOP,
  key,
  move,
  no,
  TURN,
  tags,
  text,
  trap,
  wrong,
  yes,
} from "./kit";
import { aqDryAce, homeDryAce } from "./spots";

const jackTen = vary(aqDryAce, {
  id: "boards.jt-dry-ace",
  cards: "Js Ts",
  line: {
    flop: { cards: "Ad 7s 2h", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "9c", acts: "BB check" },
  },
});
const movingAce = vary(aqDryAce, {
  id: "boards.aq-moving-ace",
  line: { flop: { cards: "Ad 9d 8s", acts: "BB check" }, turn: null },
});
const dryAceStation = vary(aqDryAce, {
  id: "boards.aq-dry-ace-station",
  villains: {
    BB: { type: "station", notes: "Called $45 on a king-high flop with fours. Showed them, too." },
  },
});
const jackTenRiver = vary(homeDryAce, {
  id: "boards.jt-dry-ace-river",
  line: {
    turn: { card: "9c", acts: "BB check, BTN bet 25, BB call" },
    river: { card: "3c", acts: "BB check" },
  },
});
const aceQueenHome = vary(homeDryAce, {
  id: "boards.aq-dry-ace-home",
  cards: "Ac Qh",
  line: {
    flop: { cards: "Ad 7s 2h", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "8c", acts: "BB check" },
  },
});

/** Three bets into ace-ten, from the big blind. */
const threeBets: Spot = {
  id: "boards.at-three-bets",
  stack: 300,
  hero: "BB",
  cards: "Ah Th",
  villains: {
    CO: {
      type: "rec",
      notes:
        "Bets any ace on the flop, and usually the turn. Has bet one river tonight, and had it.",
    },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "As 8d 3c", acts: "BB check, CO bet 15, BB call" },
    turn: { card: "6h", acts: "BB check, CO bet 38, BB call" },
    river: { card: "Kd", acts: "BB check, CO bet 90" },
  },
};
const checkedBack: Spot = {
  id: "boards.99-checked-ace",
  stack: 300,
  hero: "BTN",
  cards: "9c 9d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ac 6s 2h", acts: "BB check, BTN check" },
    turn: { card: "4d", acts: "BB check" },
  },
};
const setOfTwos: Spot = {
  id: "boards.22-ace-high",
  stack: 300,
  hero: "BTN",
  cards: "2c 2d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "As 9h 2s", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "Jd", acts: "BB check, BTN bet 50, BB call" },
    river: { card: "5c", acts: "BB check" },
  },
};
const reraised: Spot = {
  id: "boards.jt-ace-reraised",
  stack: 300,
  hero: "BTN",
  cards: "Jh Th",
  villains: { CO: { type: "rec" } },
  line: {
    pre: "CO raise 10, BTN raise 35, CO call",
    flop: { cards: "Ac 8d 3s", acts: "CO check" },
  },
};

export const aceHigh: Lesson = {
  id: "boards.ace-high",
  title: "Ace-high and dry",
  asks: "The ace comes and nothing else does. What's going on?",
  summary:
    "Nobody hurries and nobody folds an ace. So your aces bet big, and your nothing bets small, once.",
  teaches: ["c-bet"],
  steps: [
    {
      id: "sleepy",
      title: "The sleepiest flop in poker",
      table: { spot: aqDryAce, at: FLOP },
      blocks: [
        text(
          "[Ad 7s 2h]. You raised, one caller, and you've got the ace with a queen. They check.\n\nYou know this board already: dry, and it hardly moves. Now see what that does to the person across from you, because it changes what a bet is worth.",
        ),
        ask({
          id: "fourteen-dollars",
          think: "predict",
          concepts: ["static", "range"],
          kind: "sort",
          prompt: "Say you bet $14, a third of the pot. What does each group do?",
          buckets: [
            { id: "raises", label: "Raises" },
            { id: "calls", label: "Calls" },
            { id: "folds", label: "Folds, mostly" },
          ],
          items: [
            {
              id: "sets",
              label: "7-7, 2-2, A-7, A-2",
              hands: "77, 22, A7, A2",
              in: ["calls", "raises"],
              why: "Some recs raise any big hand. Here they don't have to: nothing's coming to catch it.",
            },
            {
              id: "aces",
              label: "A-J down to A-8, A-6 to A-3",
              hands: "AJ-A8, A6-A3",
              in: "calls",
            },
            {
              id: "pairs",
              label: "Pocket pairs, J-J down to 3-3",
              hands: "JJ-88, 66-33",
              in: "calls",
              why: "They put you on ace-king and call anyway. It's $14.",
            },
            {
              id: "sevens",
              label: "Suited sevens, like 8-7",
              hands: "K7s, Q7s, J7s, T7s, 97s, 87s, 76s, 75s, 74s",
              in: "calls",
            },
            { id: "broadways", label: "K-Q, K-J, Q-J, J-T", hands: "KQ, KJ, QJ, JT", in: "folds" },
            {
              id: "rags",
              label: "T-9, 9-8, 6-5, 5-4 suited",
              hands: "T9s, 98s, 65s, 54s",
              in: "folds",
            },
          ],
          explain:
            "Any pair calls and nothing much raises. The last pile is the one people forget to count. Go through everything a loose {rec} calls with before the flop and well over half of it has no pair and no draw here. There was nothing for it to have.",
        }),
      ],
    },
    {
      id: "what-the-size-buys",
      title: "What does the extra $26 buy?",
      table: { spot: aqDryAce, at: FLOP },
      blocks: [
        {
          kind: "compare",
          head: ["Of 100 of their hands", "Fold to $14", "Fold to $40"],
          rows: [
            ["62 have nothing", "Most of them", "Most, and a few more"],
            ["17 have a seven or a pocket pair", "Hardly any", "Hardly any"],
            ["21 have an ace or better", "None", "None"],
          ],
          note: "A loose rec who called from the big blind, when you hold [Ac Qh]. A more careful player folds more of the small pairs.",
        },
        text(
          "Nearly triple the price, and almost the same people leave. They aren't looking at your number. They're looking down to see if they have a pair.\n\nNow you know what you'd do with each kind of hand. If you want calls, charge the callers properly, since they're staying. If you want folds, pay as little as you can, since the folders were leaving anyway.",
        ),
        ask({
          id: "bet-aq",
          think: "choose",
          concepts: ["value-bet", "static"],
          kind: "act",
          prompt: "Your ace-queen, $42 in the middle.",
          options: [
            move(
              "check",
              "check",
              "fine",
              "Safe here, which isn't true on most flops. But a rec with ace-six won't bet it for you.",
            ),
            move(
              "small",
              "bet",
              "fine",
              "Called by the same aces that would have put in $40.",
              0.33,
            ),
            move(
              "big",
              "bet",
              "best",
              "Worse aces, sevens and pocket pairs, and they've been waiting for a flop they can call on.",
              0.95,
            ),
          ],
          explain:
            "You're ahead of about 84 in every 100 hands that call $40, and hardly any more of them leave for $40 than for $14. If there were no more betting after this street, checking would be worth about $37 to you, $14 about $41, and $40 about $45. The bigger bet wins because the same people pay it.",
        }),
      ],
    },
    {
      id: "now-with-nothing",
      title: "Same flop, and you've got nothing",
      table: { spot: jackTen, at: FLOP },
      blocks: [
        text(
          "Swap your ace-queen for [Js Ts]. Same person, same check. No pair, no draw, jack-high.\n\nYou can't win by being called. So the only question is how often they fold, and how much you have to pay to find out.",
        ),
        ask({
          id: "jt-first-shot",
          think: "choose",
          concepts: ["bluff", "break-even", "static"],
          kind: "act",
          prompt: "$42 in the middle. What does jack-ten do?",
          options: [
            move(
              "check",
              "check",
              "fine",
              "It gets there about a third of the time if every card is free. Nobody's promised you that.",
            ),
            move(
              "small",
              "bet",
              "best",
              "$14 to win $42. They only have to fold 1 time in 4, and they fold more like 4 in 10.",
              0.33,
            ),
            move("big", "bet", "wrong", "It folds the same hands $14 folds, for $40.", 0.95),
          ],
          explain:
            "Look at who's folding: king-queen, king-jack, queen-nine, king-high of every sort. Most of them were beating jack-high. That's a bluff doing its job, against somebody who isn't even bluffable once they've got a pair.",
        }),
        {
          kind: "math",
          title: "Is $14 worth it?",
          lines: [
            { say: "How often it has to work", sum: "14 / (42 + 14)", is: 25, unit: "%" },
            {
              say: "56 in 100 have nothing. If seven in ten of those go, they fold",
              sum: "0.56 * 0.7",
              is: 39,
              unit: "%",
            },
            { say: "How often $40 would have to work", sum: "40 / (42 + 40)", is: 49, unit: "%" },
            { say: "If eight in ten go for that, they fold", sum: "0.56 * 0.8", is: 45, unit: "%" },
          ],
        },
        text(
          "It's 56 now and not 62 because you're holding a jack and a ten, and those were two of the cards they miss with.\n\nThis works on a dry ace better than nearly anywhere. On jack-nine-deuce with two hearts, plenty of what missed has a draw and stays. Here, if they missed, they mostly missed altogether: five-four, five-trey and four-trey are the only draws, four cards each.\n\nIt does need someone who gives up when they miss. A person who calls once with any two big cards, or likes to {check-raise} a small bet, spoils it.",
        ),
      ],
    },
    {
      id: "then-stop",
      title: "Then stop",
      table: { spot: jackTen },
      blocks: [
        text(
          "They called your $14. The turn's the [9c], they check again, and there's $70 out there. It's tempting. You've started a story about having the ace.",
        ),
        ask({
          id: "what-is-left",
          think: "read",
          concepts: ["static", "capped", "uncapped"],
          kind: "choice",
          prompt: "What did that one call do to the hands they can have?",
          options: [
            wrong(
              "top",
              "Took off the top: sets and two pair would have raised",
              "On a board that moves, mostly. Here some of them are sitting still and letting you carry on.",
            ),
            best(
              "bottom",
              "Took off the bottom: most of the hands that missed",
              "Close to half have an ace or better now, and another quarter have a smaller pair they've already called with once.",
            ),
            wrong(
              "nothing",
              "Not much: it was only $14",
              "Before it, well over half of them had nothing. Now it's about a quarter.",
            ),
          ],
          explain:
            "The hands that fold went straight away, for the first bet. That was the good news. What's left is made of people who've decided.",
        }),
        ask({
          id: "second-shot",
          think: "choose",
          concepts: ["bluff", "barrel"],
          kind: "act",
          prompt: "$70 in the middle.",
          options: [
            move("check", "check", "best", "An eight makes you a straight. Look at one for free."),
            move(
              "again",
              "bet",
              "wrong",
              "$50 has to work 42% of the time, and most of what's left has a pair.",
              0.7,
            ),
          ],
          explain:
            "The first bet and the second are different bets. One was aimed at people with nothing, the other at people with a pair.\n\nIt would change with a turn that frightens a pair, or a person you've seen call flops and give up on turns. A nine isn't that card.",
        }),
        trap(
          "“They have to believe I've got the ace”",
          "They might well believe it. Some of them have one too, and the rest have a pair and a bit of curiosity. A bluff needs a better hand that folds, and the ones that do had already gone for $14.",
        ),
      ],
    },
    {
      id: "two-sizes",
      title: "Won't they notice?",
      blocks: [
        text(
          "Big with your aces, small with your nothing. Written down like that it looks like a sign on your forehead.\n\nAgainst most of our table it doesn't matter. They're deciding whether they have a pair. You could bet your aces with a flag on top.\n\nThen there's the one who does notice: the {reg}, or the friend who's played you every week for five years. For them, pick one small size and use it with both. You give up a bit on the aces, and in return they can't read you.",
        ),
        text(
          "That's close to what a solver does here, by the way: a small bet with nearly everything. It assumes someone on the other side who's comparing.",
        ),
        atTheTable(
          "At the table",
          "Before you make it two sizes, ask who's watching. If they've ever said “you bet less that time”, it's one size for them.",
        ),
      ],
    },
    {
      id: "three-bets",
      title: "Now you're the one calling",
      table: { spot: threeBets },
      blocks: [
        text(
          "Turn the table round. You're in the big blind with ace-ten. A quiet rec has bet the flop, bet the turn, and now bets $90 into $127 on the river.",
        ),
        ask({
          id: "who-fires-three",
          think: "read",
          concepts: ["underbluff", "static"],
          kind: "choice",
          prompt: "You've called twice on ace-high. What does this person fire a third time with?",
          options: [
            best(
              "beats-you",
              "Ace-king, ace-queen, two pair, sets",
              "They know you've got an ace, because what else calls twice? They bet anyway.",
            ),
            wrong(
              "missed",
              "Missed draws",
              "There are a few: five-four, seven-five, nine-seven. This person has bet one river all night, and it wasn't with one of those.",
            ),
            wrong(
              "weak",
              "Ace-nine, ace-seven, for value",
              "A brave {reg} might. A quiet rec checks those and hopes.",
            ),
          ],
          explain:
            "A board with few draws has few busted ones. That's the other thing “dry” tells you: when the river comes there's hardly a natural bluff in anybody's hand. And a missed five-four still has to be fired three times to count.",
        }),
        ask({
          id: "at-river",
          think: "choose",
          concepts: ["bluff-catcher", "pot-odds"],
          kind: "act",
          prompt: "$90 to win $217.",
          options: [
            move(
              "fold",
              "fold",
              "best",
              "You need 29%, and you'd struggle to name three hands they'd do this with that you beat.",
            ),
            move(
              "call",
              "call",
              "wrong",
              "“I have an ace” was a good reason twice. They've heard it.",
            ),
            move("shove", "allin", "wrong", "Ace-king might fold, once a year. The sets won't."),
          ],
          explain:
            "Top pair on the least scary board there is, and it's still a fold. Against a {maniac}, or somebody who's shown you a river bluff, call and don't agonise.",
        }),
      ],
    },
    {
      id: "different-aces",
      title: "Which aces are different",
      blocks: [
        text(
          "All of that is about one kind of flop: an ace, two cards that don't talk to each other, and a pot with one raise in it. Change the setup and the advice changes with it.",
        ),
        {
          kind: "compare",
          head: ["Flop", "What's different", "So"],
          rows: [
            ["[Ad 9d 8s]", "Draws, and hands in a hurry", "Back to normal. Sets raise, draws pay"],
            ["[As Kd 6c]", "King-x calls too", "A bit more room for value"],
            ["[Ac Td 9h]", "Straight draws everywhere", "It moves. Bet good hands now"],
            [
              "[Ac 8d 3s], re-raised pot",
              "Fewer ragged hands, big pot already",
              "A small bet with nearly everything is fine. So is checking",
            ],
          ],
        },
        text(
          "The last row is worth a second. When there's $70 out there before the flop's even landed, a quarter of the pot is a cheap way to ask a big question. But the junk that folds so nicely in a normal pot never called your re-raise, so you'll get fewer folds than you're used to. Ask once, small, and accept the answer.",
        ),
        key(
          "Ask it like this",
          "On a dry ace: “Do I want a call or a fold?” Call: bet a proper amount, because the pairs are staying. Fold: bet a little, once, because the rest are leaving.",
        ),
      ],
    },
    {
      id: "what-if",
      title: "Same flop, other hands",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "dry-ace",
            title: "Ace-seven-deuce",
            start: {
              table: { spot: aqDryAce, at: FLOP },
              question: {
                id: "aq",
                think: "goal",
                concepts: ["value-target", "static"],
                kind: "choice",
                prompt: "Ace-queen, and you put in $40. Which hands is that bet for?",
                options: [
                  best(
                    "pairs",
                    "Worse aces first, then sevens and pocket pairs",
                    "64 {combo|combos} of worse aces, before you count the rest.",
                  ),
                  wrong(
                    "sets",
                    "Sets and ace-seven, so I find out where I am",
                    "They'll call and tell you nothing. That's 18 combos you'd rather not hear from.",
                  ),
                  wrong(
                    "fold",
                    "Making everyone fold",
                    "You've got a great hand. Who are you getting rid of?",
                  ),
                ],
                explain: "You want a pair to call, and pairs do.",
              },
            },
            twists: [
              {
                id: "jack-ten",
                changes: "cards",
                from: "start",
                say: "Now you've got [Js Ts].",
                table: { spot: jackTen, at: FLOP },
                question: {
                  id: "jt",
                  think: "goal",
                  concepts: ["bluff", "static"],
                  kind: "choice",
                  prompt: "You're thinking of betting. Who's it for now?",
                  options: [
                    wrong(
                      "aces",
                      "Aces: they might believe me",
                      "Name one that's folding. They've been waiting for this flop.",
                    ),
                    best(
                      "missed",
                      "King-high and queen-high, for a few dollars",
                      "Most of those beat you, and they leave for $14.",
                    ),
                    wrong(
                      "pairs",
                      "Nines and sevens, so it has to be big",
                      "You'd need $40 to fold about one more hand in 20.",
                    ),
                  ],
                  explain: "Same bet, opposite customers. So the amount goes the other way too.",
                },
                shift:
                  "What they do is exactly the same. You wanted the pairs to stay a minute ago, and now you want the others to go.",
              },
              {
                id: "called",
                changes: "action",
                next: true,
                from: "last",
                say: "You bet $14 and get called. The turn is the [9c]. They check.",
                table: { spot: jackTen },
                question: {
                  id: "called",
                  think: "predict",
                  concepts: ["barrel", "static"],
                  kind: "choice",
                  prompt: "Bet again and who folds this time?",
                  options: [
                    wrong(
                      "same",
                      "The same hands as before",
                      "Those are in the muck. You can't fold somebody twice.",
                    ),
                    best(
                      "few",
                      "A few small pairs and a bit of leftover king-high",
                      "Not enough of them. $50 needs 42%.",
                    ),
                    wrong(
                      "aces",
                      "Weak aces, now that I've bet twice",
                      "Ace-four has top pair on ace-nine-seven-deuce. It thinks it's having a good night.",
                    ),
                  ],
                  explain: "So check, and see if an eight turns up.",
                },
                shift:
                  "The board didn't change and neither did your hand. The people you were bluffing went home.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Ace-queen again, and it's a {station}. You've seen them call $45 on king-high with pocket fours.",
                table: { spot: dryAceStation, at: FLOP },
                question: {
                  id: "station",
                  think: "choose",
                  concepts: ["station", "value-bet"],
                  kind: "act",
                  prompt: "They check.",
                  options: [
                    move(
                      "check",
                      "check",
                      "wrong",
                      "This is the one person who'd have paid you with fours.",
                    ),
                    move(
                      "small",
                      "bet",
                      "fine",
                      "They'd call this. They'd call three of these.",
                      0.33,
                    ),
                    move("big", "bet", "best", "Aces, sevens, pocket pairs, the lot.", 0.95),
                  ],
                  explain:
                    "The same bet as against the rec. Even a station folds when there's no pair and no draw, so don't expect everyone. The ones with a pair will be there on the river too.",
                },
                shift:
                  "The play didn't change. More people pay for it, that's all: worse sevens, worse pairs, the odd king-high that's enjoying itself.",
              },
              {
                id: "moving",
                changes: "board",
                from: "start",
                say: "Back to the rec. The flop's [Ad 9d 8s].",
                table: { spot: movingAce },
                question: {
                  id: "moving",
                  think: "predict",
                  concepts: ["dynamic", "wet"],
                  kind: "choice",
                  prompt: "You bet half the pot. What's new compared with ace-seven-deuce?",
                  options: [
                    best(
                      "both",
                      "Big hands raise now, and draws call",
                      "Diamonds, jack-ten and seven-six. Your bet has jobs to do again.",
                    ),
                    wrong(
                      "nothing",
                      "Nothing: an ace-high board is an ace-high board",
                      "The ace is the only thing they've got in common.",
                    ),
                    wrong(
                      "scarier",
                      "I should check, it's too dangerous",
                      "Dangerous is the reason to bet. They pay to chase you.",
                    ),
                  ],
                  explain:
                    "Now a call means something too. When they just call here, nine-eight and the sets are mostly gone.",
                },
                shift:
                  "The top card is still an ace, so overcards don't matter. The nine and eight did the work: somebody has a reason to stay, and somebody has a reason to hurry.",
              },
            ],
            lesson:
              "On a dry ace they've got a pair or they haven't, and your size won't change it. So size it for you: big when you want company, small and once when you don't. When the board moves, you're back to normal poker.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Dry ace: pairs stay, everything else leaves, and the price hardly matters.",
    "Good ace? Bet properly. Nothing? A small one, once, then stop.",
    "Three big bets from an ordinary player on a dry ace means they beat your ace.",
  ],
  drills: [
    drill(
      "different-or-not",
      undefined,
      { level: 1, street: "flop" },
      {
        id: "sort-aces",
        think: "read",
        concepts: ["static", "dynamic"],
        kind: "sort",
        prompt:
          "One raise, one caller. Is this the sleepy kind of ace, or a flop where people hurry?",
        buckets: [
          { id: "sleepy", label: "Sleepy" },
          { id: "awake", label: "Awake" },
        ],
        items: [
          { id: "a83", label: "[Ah 8c 3d]", in: "sleepy" },
          { id: "at9", label: "[As Ts 9d]", in: "awake" },
          { id: "a72", label: "[Ad 7c 2s]", in: "sleepy" },
          {
            id: "a65",
            label: "[Ac 6h 5h]",
            in: "awake",
            why: "Hearts, and every seven, eight and four wants to know what's next.",
          },
          { id: "a94", label: "[Ac 9h 4s]", in: "sleepy" },
          { id: "aj8", label: "[Ad Jd 8c]", in: "awake" },
        ],
        explain:
          "Ignore the ace and look at the other two cards. If they're strangers in different suits, everyone goes to sleep.",
      },
    ),
    drill(
      "nines-turn",
      { spot: checkedBack },
      tags(2, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "checked-twice",
        think: "read",
        concepts: ["static", "capped"],
        kind: "choice",
        prompt:
          "You checked nines behind on the flop. Now they've checked again. What do they usually have?",
        options: [
          best(
            "no-ace",
            "A six, a small pair, or two big cards",
            "A rec with an ace checks it once to the raiser. After you check too, most of them bet it.",
          ),
          wrong(
            "trap",
            "An ace, still trapping",
            "Some. But slow-playing twice against somebody who already said “no thanks” wins them nothing.",
          ),
          wrong(
            "nothing",
            "Nothing at all, every time",
            "They called $10 with something, and sixes and small pairs are a big part of what checks twice.",
          ),
        ],
        explain:
          "One check on a dry ace tells you little. Two, after you've shown no interest, tells you quite a bit.",
      },
      {
        id: "bet-nines",
        think: "choose",
        concepts: ["value-bet", "thin-value"],
        kind: "act",
        prompt: "$21 in the middle.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "You'll win most showdowns, and nobody pays you anything.",
          ),
          move(
            "half",
            "bet",
            "best",
            "Sixes, fours and small pairs call $11 because you checked the flop, so you can't have an ace. King-queen folds its six outs.",
            0.5,
          ),
          move(
            "big",
            "bet",
            "wrong",
            "Now you're representing the ace you just told them you don't have, and only aces call.",
            1.5,
          ),
        ],
        explain:
          "Checking the flop cost you very little on this board, and it made this bet believable. That's the upside of a still one.",
      },
    ),
    drill(
      "who-folds-the-ace",
      { spot: jackTenRiver },
      tags(3, "river", "in", "rec", { depth: "deep" }),
      {
        id: "third-barrel",
        think: "read",
        concepts: ["bluff", "static"],
        kind: "choice",
        prompt:
          "You didn't stop. You bet jack-ten twice and got called twice. The river's a [3c] and they check. Which better hand are you hoping folds?",
        options: [
          wrong(
            "aces",
            "Weak aces: ace-six, ace-four",
            "They called $7 and $25 with it. What did the three change?",
          ),
          best(
            "none",
            "A few small pairs, and not enough of them",
            "Then you have the answer to the next question as well.",
          ),
          wrong(
            "missed",
            "All the king-highs",
            "They'd be a fine target. Most of them left on the flop.",
          ),
        ],
        explain:
          "Most of the hands that fold to a bluff have already folded. You've been paying to find that out.",
      },
      {
        id: "third-barrel-act",
        think: "choose",
        concepts: ["bluff", "static"],
        kind: "act",
        prompt: "$85 in the middle.",
        options: [
          move(
            "check",
            "check",
            "best",
            "It cost $32 to find out. It doesn't have to cost another $45.",
          ),
          move("half", "bet", "wrong", "Aces call $45 with a sigh of relief.", 0.5),
          move(
            "pot",
            "bet",
            "wrong",
            "Some sevens and small pairs fold. You need half of everything they've got left.",
            1,
          ),
        ],
        explain:
          "A pot-size bluff has to work half the time. Against somebody who's called two bets on a board where nothing got there, it doesn't.",
      },
    ),
    drill(
      "set-of-deuces",
      { spot: setOfTwos },
      tags(2, "river", "in", "rec", { depth: "deep" }),
      {
        id: "still-aces",
        think: "read",
        concepts: ["value-target"],
        kind: "pick",
        prompt:
          "You bet twice with your set and they called twice. Which of these will pay you a third time, and lose?",
        options: [
          yes("aq", "[Ah Qc]"),
          yes("aj", "[Ac Jc]", "Two pair, and it thinks it's winning."),
          no(
            "missed",
            "[Ks Qs]",
            "It's still in there and you beat it. But it missed, so it won't pay you a cent.",
          ),
          no("99", "[9c 9d]", "In there, and it beats you. Not much you can do about that one."),
          yes("a8", "[Ad 8d]"),
        ],
        explain:
          "Aces, mostly. They've been calling the whole time and nothing's happened to change their mind.",
      },
      {
        id: "size-it",
        think: "choose",
        concepts: ["value-bet", "inelastic"],
        kind: "act",
        prompt: "$161 in the middle, $220 behind.",
        options: [
          move("check", "check", "wrong", "Third time's when they pay the most."),
          move("third", "bet", "fine", "Called. Then you'll wonder about the other $75.", 0.33),
          move(
            "big",
            "bet",
            "best",
            "Ace-jack and good aces call this. They've got top pair or better on a dry board, and they've been told a story twice.",
            0.8,
          ),
        ],
        explain:
          "The board that made a bluff so poor makes this so good. Nobody wants to fold an ace here.",
      },
    ),
    drill(
      "small-in-a-big-pot",
      { spot: reraised },
      tags(3, "flop", "in", "rec", { pot: "3bet", depth: "deep" }),
      {
        id: "jt-reraised",
        think: "choose",
        concepts: ["range-bet", "bluff"],
        kind: "act",
        prompt:
          "You re-raised with jack-ten suited and a rec called. Ace-eight-three, three suits. They check, with $73 in the middle.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "It's close. You see a card, and you save the $18 for when they've got the ace.",
          ),
          move(
            "small",
            "bet",
            "best",
            "$18 needs a fold 1 time in 5. King-queen, queen-jack and the like give you a bit more than that.",
            0.25,
          ),
          move(
            "big",
            "bet",
            "wrong",
            "$60 needs 45% folds. The aces and eights aren't going, and neither are most of the pocket pairs.",
            0.8,
          ),
        ],
        explain:
          "In the pot with one raise in it, a rec folded about 4 times in 10. Here it's closer to 1 in 4, because the junk never called your re-raise. The cheap shot still just about pays, since the pot's so big next to it. If you're called, you're done.",
      },
    ),
    drill(
      "five-hands",
      { spot: homeDryAce, at: FLOP },
      tags(2, "flop", "in", "rec", { depth: "deep" }),
      {
        id: "which-plan",
        think: "goal",
        concepts: ["static", "value-target", "bluff"],
        kind: "sort",
        prompt:
          "Same flop, $1/$2, $21 in the middle, a rec who isn't watching your sizes. Forget the jack-ten for a second. What's the plan with each of these?",
        buckets: [
          { id: "big", label: "Bet a proper amount" },
          { id: "small", label: "Small, once" },
          { id: "check", label: "Check" },
        ],
        items: [
          { id: "ak", label: "[Ac Kh]", in: "big" },
          {
            id: "sevens",
            label: "[7c 7h]",
            in: "big",
            why: "They won't raise you off it, so do the work yourself.",
          },
          {
            id: "a9",
            label: "[Ah 9h]",
            in: "big",
            why: "Still ahead of most aces and every other pair.",
          },
          { id: "65", label: "[6s 5s]", in: "small" },
          { id: "q9", label: "[Qc 9c]", in: "small" },
          {
            id: "99",
            label: "[9s 9h]",
            in: ["check", "small"],
            why: "You beat the hands that fold and you're about even with the ones that call. A cheap one is fine, nothing more.",
          },
        ],
        explain:
          "Ask which way you'd like them to go. Pairs are staying and misses are leaving, whatever you bet, so the only thing left to choose is the price. Nines sit in between: the good news folds and the bad news calls.",
      },
    ),
    drill(
      "check-hides",
      { spot: aceQueenHome, at: TURN },
      tags(1, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "eight-turn",
        think: "read",
        concepts: ["brick", "static"],
        kind: "choice",
        prompt:
          "You bet $20, they called, and the turn's the [8c]. How much worse is your ace-queen than it was?",
        options: [
          best(
            "bit",
            "Barely: ace-eight got there, and that's about all",
            "Six combos. Everything else is where it was.",
          ),
          wrong(
            "lot",
            "A lot: any card could have helped",
            "Any card helps a few hands. This one helped ace-eight.",
          ),
          wrong(
            "better",
            "Better: now they can't have a set",
            "They can have the same sets as before, plus eights.",
          ),
        ],
        explain:
          "It's what a still board feels like from the inside. Cards come and nothing much happens.",
      },
      {
        id: "eight-turn-act",
        think: "choose",
        concepts: ["value-bet"],
        kind: "act",
        prompt: "They check. $61 in the middle.",
        options: [
          move(
            "check",
            "check",
            "fine",
            "Not a disaster, but it's a street of ace-six money you don't get back.",
          ),
          move(
            "half",
            "bet",
            "best",
            "Worse aces call again. If you're raised, you can believe it and leave.",
            0.55,
          ),
          move(
            "over",
            "bet",
            "fine",
            "Good against someone who can't fold an ace, and you haven't seen that yet. The sevens and small pairs go, and they were paying too.",
            1.6,
          ),
        ],
        explain: "Same hands, same reason, second bet.",
      },
    ),
    drill(
      "why-is-it-dry",
      undefined,
      { level: 2, street: "river" },
      {
        id: "no-draws-no-bluffs",
        think: "read",
        concepts: ["dry", "underbluff"],
        kind: "choice",
        prompt:
          "Two rivers. On [Ac 8d 3s 6h Kd] and on [Jh Th 4c 2s 3d], the same rec has bet all three streets. Which one is likelier to be a missed draw?",
        options: [
          best(
            "jack",
            "The jack-ten board",
            "Hearts, king-queen, nine-eight, queen-nine. All of it missed.",
          ),
          wrong(
            "ace",
            "The ace-high board",
            "It's possible: five-four, seven-five, nine-seven. That's a short list, and it takes nerve to bet it three times.",
          ),
          wrong(
            "both",
            "Either: people bluff any board",
            "Some people do. Most need a hand to do it with, and one of these boards hands them far more.",
          ),
        ],
        explain:
          "Dry or wet on the *flop* tells you about bluffs on the *river*. Few draws at the start means few people arrive with an excuse to fire. Even with one in hand, plenty of them give up, so count who bets their misses as well as who has them.",
      },
    ),
    drill(
      "talk-a-friend-down",
      { spot: homeDryAce, at: TURN },
      tags(2, "turn", "in", "rec", { depth: "deep" }),
      {
        id: "say-why-stop",
        think: "choose",
        concepts: ["static", "bluff"],
        kind: "say",
        prompt:
          "You bet $7 with this, got called, and the turn's a nine. The friend behind you whispers: “Keep going, the ace is your card.” Answer them.",
        model:
          "The first one was for king-high and queen-high, and it works about four times in ten. This person didn't fold, so now they've got a pair or an ace, and a nine doesn't scare either. A second bet needs about four folds in ten, and people with a pair don't give me that. I'll check and hope for an eight.",
        points: [
          "You said who the first bet was aimed at",
          "You said who's left, and that they're different people",
          "You had a number, or at least “not often enough”",
          "You mentioned the free card",
        ],
        explain: "“It's my card” is a sentence about you. What matters is what they called with.",
      },
    ),
    {
      id: "defend-the-ace",
      tags: {
        level: 2,
        street: "flop",
        position: "out",
        players: ["rec"],
        pot: "single",
        depth: "deep",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "ace-ten-defence",
        title: "Ace-ten in the big blind",
        start: {
          table: { spot: threeBets, at: { street: "flop", acts: 2 } },
          question: {
            id: "flop",
            think: "choose",
            concepts: ["static"],
            kind: "act",
            prompt: "Ace-eight-three. The rec who raised bets $15 into $21.",
            options: [
              move(
                "fold",
                "fold",
                "wrong",
                "Top pair, first bet, from someone who bets most aces and some kings.",
              ),
              move(
                "call",
                "call",
                "best",
                "You're ahead of their worse aces and bluffs, and there's no card you need to protect against.",
              ),
              move(
                "raise",
                "raise",
                "wrong",
                "Worse aces fold or sigh, better ones don't. What did it get you?",
                1,
              ),
            ],
            explain:
              "On a still board a decent ace is a calling hand. It's what everyone does here, and this time everyone's right.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "start",
            say: "You call. The turn's the [6h], you check, and they bet $38.",
            table: { spot: threeBets, at: { street: "turn", acts: 2 } },
            question: {
              id: "turn",
              think: "choose",
              concepts: ["static"],
              kind: "act",
              prompt: "$38 into $51.",
              options: [
                move(
                  "fold",
                  "fold",
                  "fine",
                  "Right against someone who needs a good ace to bet twice: you'd win about 14% of the time. This one bets the little ones too.",
                ),
                move(
                  "call",
                  "call",
                  "best",
                  "They usually keep betting an ace, so ace-nine, ace-seven and ace-five are in there. One more, and decide now what you'll do on the river.",
                ),
                move("raise", "allin", "wrong", "Only hands that beat you will be interested."),
              ],
              explain:
                "It's close, even against somebody who bets every ace twice. You need 30%, and against ace-king down to ace-nine, the small suited aces, and the sets and two pairs, you've got about 32. The bets on a still board don't tell you much, so what you know about the person has to.\n\nPlanning to fold the river doesn't make a bad turn call good. If you don't think their small aces bet twice, fold now.",
            },
            shift:
              "The card did nothing. Their second bet did, and it cut out most of the bluffs and the small aces.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "You call. The river's the [Kd], and they bet $90.",
            table: { spot: threeBets },
            question: {
              id: "river",
              think: "choose",
              concepts: ["underbluff", "bluff-catcher"],
              kind: "act",
              prompt: "$90 into $127.",
              options: [
                move(
                  "fold",
                  "fold",
                  "best",
                  "Three bets, hardly a draw, and one river bet all night. You knew this on the turn.",
                ),
                move(
                  "call",
                  "call",
                  "wrong",
                  "What missed? A five-four, perhaps. The little aces have stopped betting.",
                ),
                move(
                  "raise",
                  "allin",
                  "wrong",
                  "You'd be folding out nothing and getting called by all of it.",
                ),
              ],
              explain: "Your hand is exactly as good as it was on the flop. Their range isn't.",
            },
            shift:
              "Nothing on the board changed anybody's mind for three streets. All the news came from the betting.",
          },
        ],
        lesson:
          "Call one, maybe two, and let the third go. A still board means the bets are the only information you get, so listen to them.",
      },
    },
  ],
};
