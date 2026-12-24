import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

const board = "Jh 8h 5c";

/** Everyone's in for $5, the whale bets $20 and the rec calls. */
export const topPair: Spot = {
  id: "our-game.bomb-aj",
  bombPot: 5,
  hero: "BTN",
  cards: "As Jd",
  villains: {
    SB: { type: "rec" },
    BB: { type: "rec" },
    UTG: { type: "station" },
    HJ: { type: "whale", notes: "Asks for a bomb pot about twice an hour." },
    CO: { type: "rec", notes: "Raises two pair as soon as it turns up." },
  },
  line: {
    pre: "",
    flop: { cards: board, acts: "SB check, BB check, UTG check, HJ bet 20, CO call" },
  },
};
const topPairChecked = vary(topPair, {
  id: "our-game.bomb-aj-checked",
  line: { flop: { cards: board, acts: "SB check, BB check, UTG check, HJ check, CO check" } },
});
const topPairRaised = vary(topPair, {
  id: "our-game.bomb-aj-raised",
  line: { flop: { cards: board, acts: "SB check, BB check, UTG check, HJ bet 20, CO raise 70" } },
});
const nutDraw = vary(topPair, { id: "our-game.bomb-a4-hearts", cards: "Ah 4h" });
const fives = vary(topPair, { id: "our-game.bomb-fives", cards: "5s 5d" });
const eightFour = vary(topPair, { id: "our-game.bomb-84", cards: "8c 4d" });
const eightFourChecked = vary(topPairChecked, { id: "our-game.bomb-84-checked", cards: "8c 4d" });
const nineSeven = vary(topPair, { id: "our-game.bomb-97", cards: "9s 7s" });

/** You bet $25 when it was checked round; two came along. */
const onTheTurn: Spot = {
  ...topPair,
  id: "our-game.bomb-aj-blank-turn",
  line: {
    pre: "",
    flop: {
      cards: board,
      acts: "SB check, BB check, UTG check, HJ check, CO check, BTN bet 25, SB fold, BB fold, UTG call, HJ call, CO fold",
    },
    turn: { card: "2c", acts: "UTG check, HJ check" },
  },
};
const heartTurn = vary(onTheTurn, {
  id: "our-game.bomb-aj-heart-turn",
  line: { turn: { card: "2h", acts: "UTG bet 60, HJ fold" } },
});
const smallFlush = vary(onTheTurn, {
  id: "our-game.bomb-64-hearts-raised",
  cards: "6h 4h",
  line: { turn: { card: "2h", acts: "UTG bet 60, HJ raise 170" } },
});
const nutFlush = vary(smallFlush, { id: "our-game.bomb-a4-hearts-made", cards: "Ah 4h" });

const threeHanded: Spot = {
  id: "our-game.bomb-84-three-handed",
  players: 3,
  bombPot: 5,
  hero: "BTN",
  cards: "8c 4d",
  villains: { SB: { type: "rec" }, BB: { type: "rec" } },
  line: { pre: "", flop: { cards: board, acts: "SB check, BB check" } },
};
const acesBomb: Spot = {
  id: "our-game.bomb-aces",
  bombPot: 5,
  hero: "BTN",
  cards: "As Ac",
  villains: {
    SB: { type: "rec" },
    BB: { type: "rec" },
    UTG: { type: "station" },
    HJ: { type: "whale" },
    CO: { type: "rec" },
  },
  line: {
    pre: "",
    flop: { cards: "9d 8c 6d", acts: "SB check, BB bet 25, UTG call, HJ raise 95, CO fold" },
  },
};
const oneSuit: Spot = {
  ...acesBomb,
  id: "our-game.bomb-kq-one-suit",
  cards: "Kd Qs",
  line: {
    pre: "",
    flop: { cards: "Kc 9c 4c", acts: "SB check, BB bet 25, UTG call, HJ fold, CO fold" },
  },
};

export const bombPots: Lesson = {
  id: "our-game.bomb-pots",
  title: "Nobody chose these cards",
  asks: "Everyone's in for $5 and nobody raised. What's top pair worth?",
  summary: "Six random hands and a flop: what's good, for how long, and what two boards change.",
  teaches: ["bomb-pot"],
  steps: [
    {
      id: "five-each",
      title: "Five each, no talking",
      table: { spot: topPair, at: { street: "flop", acts: 0 } },
      blocks: [
        {
          kind: "text",
          text: "Somebody said “{bomb-pot}”. Six people put $5 in, everybody gets two cards, and the flop's out before anyone has made a single good decision.\n\nEvery other pot in this course started with a story: they raised, they limped, they called from the big blind. This one doesn't have one. So what can they have?",
        },
        {
          kind: "question",
          question: {
            id: "what-have-they",
            think: "read",
            concepts: ["range", "bomb-pot", "multiway"],
            kind: "pick",
            prompt: "The flop's [Jh 8h 5c]. Which of these can be sitting across from you?",
            options: [
              { id: "aces", label: "Pocket aces", right: true },
              { id: "jack-five", label: "Jack-five offsuit", right: true },
              { id: "seven-deuce", label: "Seven-deuce", right: true },
              { id: "nine-six", label: "Nine-six offsuit", right: true },
              {
                id: "none",
                label: "None of them. You can rule something out already",
                right: false,
                why: "With what? Nobody's done anything.",
              },
            ],
            explain:
              "All of it, in whatever proportion the deck feels like. Aces aren't capped out and jack-five didn't get folded. The reading starts now, with the first person who does something.",
          },
        },
      ],
    },
    {
      id: "how-good",
      title: "Good now",
      table: { spot: topPairChecked },
      blocks: [
        {
          kind: "text",
          text: "You've got [As Jd] on the button, so: top pair, top kicker, and the best seat. Everybody's checked. Here's how often that hand is winning, against people holding any two cards.",
        },
        {
          kind: "compare",
          head: ["Against", "Best right now", "Best at the river"],
          rows: [
            ["One", "96%", "79%"],
            ["Two", "92%", "64%"],
            ["Three", "88%", "52%"],
            ["Five", "81%", "36%"],
          ],
          note: "If nobody folded and all the cards came. Ties split.",
        },
        {
          kind: "question",
          question: {
            id: "read-the-table",
            think: "goal",
            concepts: ["value-bet", "equity-denial", "bomb-pot", "multiway"],
            kind: "choice",
            prompt: "Look at the bottom row. What does it tell you to do with ace-jack here?",
            options: [
              {
                id: "slow",
                label: "Slow down: it only wins about a third of the time",
                verdict: "wrong",
                why: "A third is double your share six ways. And that number assumes you let all five see the river for free.",
              },
              {
                id: "bet",
                label: "Bet now, while it's 81% and they'll pay for the rest",
                verdict: "best",
                why: "Charge them while you're ahead. Each one who folds takes a few chances to beat you with them.",
              },
              {
                id: "shove",
                label: "Shove, before it goes bad",
                verdict: "wrong",
                why: "$195 to win $30. The people who fold were the ones paying, and the ones who call aren't scared of a jack.",
              },
            ],
            explain:
              "It goes off like milk. So bet a real amount, $25 into the $30. Eights, fives, hearts and anything with a straight in it will come along behind, and each of them has a way to beat you later. Checking gives all of them the next card for nothing.",
          },
        },
      ],
    },
    {
      id: "first-bet",
      title: "The first person to speak",
      table: { spot: topPair },
      blocks: [
        {
          kind: "text",
          text: "Back up. Suppose the whale doesn't check to you, but bets $20 into five people. The rec, right behind them, just calls.\n\nTwo hands nobody chose, and now two of them have said something. The whale has a piece of this: a jack, an eight, sometimes nothing, because it's them. And you know this rec raises two pair the moment it turns up.",
        },
        {
          kind: "question",
          question: {
            id: "aj-move",
            think: "choose",
            concepts: ["bomb-pot", "multiway", "value-bet", "equity-denial"],
            kind: "act",
            prompt: "$70 in the middle, $20 to call, $195 behind.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "You win about 45% against the two of them. A fair share is a third.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "You're ahead and in position. It just leaves the door open for the three who haven't gone yet.",
              },
              {
                id: "raise",
                act: "raise",
                to: 90,
                verdict: "best",
                why: "When somebody calls this, you still win about six times in ten.",
              },
            ],
            explain:
              "In an ordinary pot people bet top pair here and you'd wonder about your kicker. In a bomb pot jack-four is in there, and so is eight-deuce. Your kicker is a much bigger deal than usual, because theirs is so much worse.",
          },
        },
        {
          kind: "thinking",
          lines: [
            {
              think: "read",
              text: "The bet is a jack or less, most of the time. The call isn't two pair, so it's mostly draws and a weak pair.",
            },
            {
              think: "goal",
              text: "Get paid by the worse jacks and the draws, and lose some of the crowd behind.",
            },
            {
              think: "predict",
              text: "Call, and three more people get a price. Make it $90 and those three mostly leave, the whale probably doesn't, and the draws pay too much.",
            },
            { think: "choose", text: "So raise, to $90." },
          ],
        },
      ],
    },
    {
      id: "until-they-raise",
      title: "And then it isn't",
      table: { spot: topPairRaised },
      blocks: [
        {
          kind: "text",
          text: "One word changes. The whale bets $20 and the rec, instead of calling, makes it $70.",
        },
        {
          kind: "question",
          question: {
            id: "aj-raised",
            think: "choose",
            concepts: ["bomb-pot", "multiway", "pot-odds", "rec"],
            kind: "act",
            prompt: "$120 in the middle, $70 to you, the same ace-jack.",
            hint: "Which hands are easier to have when nobody folded before the flop?",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You need 37% and you've got about 18% against the pair of them.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "$70 to be behind two pair, with a whale still to act who's having a lovely time.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "Jack-eight isn't folding. In this pot, for once, somebody actually has jack-eight.",
              },
            ],
            explain:
              "Jack-eight, jack-five, eight-five. On a normal night those hands went in the muck and you'd laugh at the idea. Here they're about half of what raises. Five random hands have two pair or better among them one time in eight, and when it's out there, it's the one doing the raising.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Playing it like the pot you paid for",
          text: "You didn't pick ace-jack, you got lucky with the flop. Top pair is a bet and a raise against bets. Against a raise into the whole table it's one pair, and folding it costs you $5.",
        },
      ],
    },
    {
      id: "best-of-its-kind",
      title: "Make the best one",
      blocks: [
        {
          kind: "text",
          text: "Where do the stacks go in these? With one pair or two pair winning less than half of six-way pots by the river, it's bigger hands colliding. And with nobody folding before the flop, the small ones run into the big ones.\n\nTake a heart on the turn. With [6h 4h] you've made a flush, and one time in eight somebody already has a better one, before you've seen a single bet. With [Ah 4h] nobody has a better flush. If the heart is the [9h], somebody could have a *straight* flush, the [Qh Th] or the [Th 7h], and that's two exact cards. Rare enough to forget about, until an ordinary person re-raises you for everything.",
        },
        {
          kind: "question",
          question: {
            id: "nut-sort",
            think: "read",
            concepts: ["nuts", "reverse-implied-odds"],
            kind: "sort",
            prompt:
              "Everyone's in, $195 behind. After the flop you'd play a big pot with some of these and a small one with others.",
            buckets: [
              { id: "big", label: "Happy in a big pot" },
              { id: "small", label: "Keep it small" },
            ],
            items: [
              { id: "nut-draw", label: "[Ah 4h] on [Jh 8h 5c]", in: "big" },
              {
                id: "low-draw",
                label: "[6h 4h] on [Jh 8h 5c]",
                in: "small",
                why: "It's a draw to a hand you'd have to worry with.",
              },
              {
                id: "set",
                label: "[5s 5d] on [Jh 8h 5c]",
                in: "big",
                why: "Beats all that two pair.",
              },
              { id: "nut-straight", label: "[Tc 9c] on [Qd Jh 8s]", in: "big" },
              {
                id: "low-straight",
                label: "[5d 4c] on [8h 7s 6d]",
                in: "small",
                why: "The bottom end. Anybody with a ten-nine has you, and so does any nine-five.",
              },
              {
                id: "top-pair",
                label: "[Kc 6d] on [Ks 9d 8d]",
                in: "small",
                why: "Fine for a bet. Not for a stack, against five hands that could have anything.",
              },
            ],
            explain:
              "Ask what it's drawing to, then whether that's the best one. Ace-high flushes, the top straight, sets. Second-best hands cost more in bomb pots than anywhere else, because second-best is so easy to be dealt.",
          },
        },
      ],
    },
    {
      id: "bets-behind",
      title: "It's shallower than it looks",
      blocks: [
        {
          kind: "math",
          title: "Six people, $5 each, $200 stacks",
          lines: [
            { say: "In the middle", sum: "6 * 5", is: 30, unit: "$" },
            { say: "Behind, counted in pots", sum: "(200 - 5) / 30", is: 6.5, unit: ":1" },
            { say: "You bet $25 and get two calls", sum: "30 + 25 * 3", is: 105, unit: "$" },
            { say: "$85 on the turn and one call", sum: "105 + 85 * 2", is: 275, unit: "$" },
            { say: "And you've got left", sum: "195 - 25 - 85", is: 85, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "So a $5 hand becomes a stack in two bets, because there's a crowd doing the paying. Nobody decides to play for $200 in a bomb pot. They call twice and find out.\n\nChoose on the flop. If yours is a hand for the lot, start betting. If it isn't, one bet is plenty, and the $5 was the fun part.",
        },
      ],
    },
    {
      id: "two-boards",
      title: "Two boards",
      blocks: [
        {
          kind: "text",
          text: "The host can also put out two boards. You've got one hand, each board pays half the pot, and to take it all you need both. With six random Hold'em hands somebody manages that about one time in six. The rest get cut up.\n\nSay it's the river, and down to you and one other person. There's $30 in the middle and they bet $60. You're very likely to win the top board. The bottom one, you've got nothing.",
        },
        {
          kind: "math",
          title: "Calling $60 to win half",
          lines: [
            { say: "The pot, with your call", sum: "30 + 60 + 60", is: 150, unit: "$" },
            { say: "Your half of it", sum: "150 / 2", is: 75, unit: "$" },
            { say: "So, for a $60 call, the most you can make", sum: "75 - 60", is: 15, unit: "$" },
            {
              say: "And how often you have to win that board to break even",
              sum: "60 / 75",
              is: 80,
              unit: "%",
            },
          ],
        },
        {
          kind: "question",
          question: {
            id: "half-a-pot",
            think: "goal",
            concepts: ["pot-odds", "ev"],
            kind: "choice",
            prompt:
              "Top pair on the top board, no pair on the bottom one, and a $60 bet into $30. What are you really playing for?",
            options: [
              {
                id: "ninety",
                label: "$90, at two to one or so, like any call",
                verdict: "wrong",
                why: "That's the sum for one board. You only collect half of it.",
              },
              {
                id: "fifteen",
                label: "Half the antes, $15, with your $60 at risk",
                verdict: "best",
                why: "The rest of what you'd win is your own money coming back.",
              },
              {
                id: "freeroll",
                label: "Nothing to lose: you've got one board locked",
                verdict: "wrong",
                why: "If it really were locked you'd call, and take the $15. Top pair isn't a lock on anything here. If it's beaten, you've paid $60 for no boards at all.",
              },
            ],
            explain:
              "A one-board hand folds to big bets far more often than people think. What you want is something on *both*: a good pair up there and a flush draw down here. Then the other person's the one paying to win half.",
          },
        },
        {
          kind: "compare",
          head: ["They bet", "Whole pot", "Only one board"],
          rows: [
            ["Half the pot", "25%", "50%"],
            ["The pot", "33%", "67%"],
            ["Twice the pot", "40%", "80%"],
          ],
          note: "How often you need to win, two of you left and no more betting. Half the prize, twice the price.",
        },
      ],
    },
    {
      id: "plo",
      title: "And the four-card kind",
      blocks: [
        {
          kind: "text",
          text: "Then there's double-board PLO, which a few of us would play all night. Four cards each, and you use **exactly two** of them with three from the board. We're not going to pretend one screen teaches you Omaha. Here's what keeps you out of the worst of it.",
        },
        {
          kind: "compare",
          head: ["Six hands to the river", "Hold'em", "PLO"],
          rows: [
            ["One pair or two pair wins", "47%", "10%"],
            ["Trips or a set wins", "14%", "11%"],
            ["Straight or better wins", "39%", "79%"],
          ],
          note: "One board, everybody random, nobody folding.",
        },
        {
          kind: "text",
          text: "- **Two pair isn't a hand.** Neither, mostly, is one pair of aces.\n- **Draw to the best one.** With 24 cards dealt out, if there's a better flush possible, picture somebody holding it.\n- **Play for a board and a piece of the other.** One player takes both about 15% of the time. The money's made by the person who has one board locked and is still drawing at the second.\n- **With only half to win, you need to win it twice as often,** exactly as above. Against a big bet that means nearly always.\n\nAnd if you're not sure what you've got, that's normal, and check.",
        },
      ],
    },
    {
      id: "what-if",
      title: "The same flop, changed",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "bomb-run",
            title: "$20 and a call, in front of your button",
            start: {
              table: { spot: topPair },
              question: {
                id: "start",
                think: "choose",
                concepts: ["bomb-pot", "multiway", "value-bet"],
                kind: "act",
                prompt: "Ace-jack on jack-eight-five.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "wrong",
                    why: "You're ahead of both of them, most of the time.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "All right. The three behind you like it too.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    to: 90,
                    verdict: "best",
                    why: "Worse jacks and draws pay. The spectators leave.",
                  },
                ],
                explain:
                  "A good hand today, a doubtful one in two cards' time. Make them pay today.",
              },
            },
            twists: [
              {
                id: "nut-draw",
                changes: "cards",
                from: "start",
                say: "Now you've got [Ah 4h].",
                table: { spot: nutDraw },
                question: {
                  id: "nut-draw",
                  think: "choose",
                  concepts: ["semi-bluff", "nuts", "flush-draw"],
                  kind: "act",
                  prompt: "No pair, and the best flush draw there is.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "22% needed, about 42% in hand.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Cheap, and this time you *want* the others in. When a heart comes, their smaller flushes pay you.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 90,
                      verdict: "fine",
                      why: "Fine as well. You're rarely in bad shape and somebody might fold a better hand.",
                    },
                  ],
                  explain:
                    "Same price, opposite wish. With ace-jack, company costs you. With the best draw, company is who pays when it gets there.",
                },
                shift:
                  "The bet, the call and the people stayed. What moved is whether you want the other three to come: a made hand wants them gone, a draw to the nuts sends out invitations.",
              },
              {
                id: "eight-four",
                changes: "cards",
                from: "start",
                say: "You've got [8c 4d]. Second pair, if you're being polite.",
                table: { spot: eightFour },
                question: {
                  id: "eight-four",
                  think: "choose",
                  concepts: ["pot-odds", "bomb-pot", "multiway"],
                  kind: "act",
                  prompt: "$20 to call, 22% needed.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "About 20% on paper, with a kicker that's no help and three people still to speak.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "It looks like the right price. Then the next bet's $80, and you still have an eight.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 90,
                      verdict: "wrong",
                      why: "“They could have anything.” They do. Tonight it's a jack and a big draw.",
                    },
                  ],
                  explain:
                    "“Any pair in a bomb pot” is how most of the $30 pots turn into somebody else's $150. Two people have said they like this flop, and all you've got to say back is “eight”.",
                },
                shift:
                  "The price is good and the pair is real. What's missing is any card you'd be glad to see.",
              },
              {
                id: "all-check",
                changes: "action",
                from: "last",
                say: "Same eight-four, same six of you. This time nobody bets. Five checks, and it's your turn.",
                table: { spot: eightFourChecked },
                question: {
                  id: "all-check",
                  think: "choose",
                  concepts: ["showdown-value", "bomb-pot", "multiway"],
                  kind: "act",
                  prompt: "$30 in the middle, and nobody's claimed it.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "Against five random hands an eight is best about three times in ten. Their checks help, but shy jacks check too. Take the card.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.66,
                      verdict: "fine",
                      why: "$20 as a stab, and it'll work now and then. Five people is a lot to get through, and you won't enjoy a call.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 2,
                      verdict: "wrong",
                      why: "$60 to win $30, called by jacks and better.",
                    },
                  ],
                  explain:
                    "Nobody betting is good news, and it isn't enough. With that many hands out there, somebody usually has you beaten and just doesn't love it.",
                },
                shift:
                  "The bet and the call went away, so you don't have to fold. There are still five of them, so you still can't charge anybody.",
              },
              {
                id: "three-of-you",
                changes: "players",
                from: "last",
                say: "Late at night. Everyone's gone home but three of you, so $15 in the middle, and the other two have checked.",
                table: { spot: threeHanded },
                question: {
                  id: "three-of-you",
                  think: "choose",
                  concepts: ["heads-up", "value-bet"],
                  kind: "act",
                  prompt: "Two random hands that didn't want to bet.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "You're ahead of both most of the time, and any nine, ten or queen could undo it for free.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.66,
                      verdict: "best",
                      why: "$10. Sometimes they both fold, and when they don't it's fives and draws that pay.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 2,
                      verdict: "wrong",
                      why: "$30 into $15 gets called by jacks and nobody else.",
                    },
                  ],
                  explain:
                    "Against two random hands your eight is best about six times in ten. Against five it was three.",
                },
                shift:
                  "The same rotten eight, and the same checks in front of you. It turned from a check into a bet because there were three fewer people to be beaten by.",
              },
            ],
            lesson:
              "Nobody chose their cards, so count people first, then listen for who's speaking. One pair is for charging. The best draw is for company.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Everyone has any two cards, so ordinary two pairs are real and so is your kicker.",
    "Top pair: bet it now, raise a bet with it, fold it to a raise.",
    "Draw to the best flush or straight, not to a flush or straight.",
    "Two boards: a hand that can only win one of them needs to win it twice as often as the usual price says.",
  ],
  drills: [
    {
      id: "how-many-pots",
      tags: { level: 1, street: "flop" },
      questions: [
        {
          id: "seven",
          think: "goal",
          concepts: ["spr"],
          kind: "number",
          prompt:
            "Eight people, $5 bomb pot, and you started the hand with $165. How many times the pot is behind you on the flop?",
          answer: 4,
          within: 0.3,
          unit: ":1",
          explain:
            "$160 over $40. Fewer than two pot-sized bets. The more of you there are, the shallower the same stack gets.",
        },
      ],
    },
    {
      id: "nine-seven",
      table: { spot: nineSeven },
      tags: { level: 2, players: ["whale", "rec"], street: "flop", pot: "bomb", multiway: true },
      questions: [
        {
          id: "outs",
          think: "predict",
          concepts: ["out", "clean-out"],
          kind: "choice",
          prompt:
            "[9s 7s] on [Jh 8h 5c]. Any ten or any six makes you a straight. Is that eight good cards?",
          options: [
            {
              id: "eight",
              label: "Yes, eight. A straight's a straight",
              verdict: "wrong",
              why: "Two of them are hearts, and there are six people here.",
            },
            {
              id: "six",
              label: "Six you're happy with: not the two hearts",
              verdict: "best",
              why: "The [Th] and the [6h] make your straight and somebody's flush.",
            },
            {
              id: "three",
              label: "Three or so. The ten's no good because of queen-nine",
              verdict: "fine",
              why: "Right to look. On a ten, queen-nine does beat you. It's one hand; don't throw all four tens out for it.",
            },
          ],
          explain:
            "Counting outs against a crowd means asking what else that card does, and here it does more than usual.",
        },
        {
          id: "nine-seven-move",
          think: "choose",
          concepts: ["pot-odds", "implied-odds"],
          kind: "act",
          prompt: "$20 to you, $70 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You've got 26% against these two and need 22%, with money to win later.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "A fair price from the best seat, hoping for a ten or a six that isn't a heart.",
            },
            {
              id: "raise",
              act: "raise",
              to: 90,
              verdict: "wrong",
              why: "The whale's got a pair and is having fun. Nobody's folding for you.",
            },
          ],
          explain:
            "Call, and if a heart brings your straight, keep the pot small. If it's any other suit, the whale's jack is going to be very expensive for them.",
        },
      ],
    },
    {
      id: "set-of-fives",
      table: { spot: fives },
      tags: { level: 1, players: ["whale", "rec"], street: "flop", pot: "bomb", multiway: true },
      questions: [
        {
          id: "fives-move",
          think: "choose",
          concepts: ["set", "slowplay"],
          kind: "act",
          prompt: "Bottom set. The whale bet, the rec called.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Quietly giving two draws and three strangers a card. You've got the hand people pay off tonight.",
            },
            {
              id: "raise",
              act: "raise",
              to: 90,
              verdict: "best",
              why: "Two pair, jacks and draws all call. 73% against the pair of them.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Not awful into this crowd. $90 keeps the worse jacks in, though.",
            },
          ],
          explain:
            "On this board most of the next cards help somebody. It's no place to be clever with a set.",
        },
      ],
    },
    {
      id: "blank-turn",
      table: { spot: onTheTurn },
      tags: {
        level: 2,
        players: ["station", "whale"],
        street: "turn",
        position: "in",
        pot: "bomb",
        multiway: true,
      },
      questions: [
        {
          id: "aj-flop",
          at: { street: "flop", acts: 5 },
          think: "choose",
          concepts: ["value-bet"],
          kind: "act",
          prompt: "It's checked round to your top pair.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "81% now, 36% if they all get there for free.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.83,
              verdict: "best",
              why: "$25. Eights and draws come along, and pay to do it.",
            },
            { id: "shove", act: "allin", verdict: "wrong", why: "$195 into $30 with one pair." },
          ],
          explain: "Now see who stays.",
        },
        {
          id: "aj-turn",
          think: "choose",
          concepts: ["value-bet", "bomb-pot", "multiway"],
          kind: "act",
          prompt: "Two calls, then the deuce of clubs. $105 in the middle, both check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "The deuce changed nothing. You still win about 63% against the two of them.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.2,
              verdict: "wrong",
              why: "$20 is a card sale. They've already shown they'll pay full price.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "best",
              why: "Each of them calls about half the time, and you're over 70% when they do.",
            },
          ],
          explain:
            "A blank is the best card in the deck for you. Each one that isn't a heart or a middling number is another bet.",
        },
      ],
    },
    {
      id: "heart-turn",
      table: { spot: heartTurn },
      tags: { level: 2, players: ["station"], street: "turn", position: "in", pot: "bomb" },
      questions: [
        {
          id: "aj-heart",
          think: "choose",
          concepts: ["station", "scare-card"],
          kind: "act",
          prompt:
            "Same hand, and the deuce is a heart. The station, who only called on the flop, bets $60.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "27% needed, about 10% in hand. This is what they were calling for.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Top pair was for the last street. This one belongs to somebody else.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "To fold out a flush, against a station.",
            },
          ],
          explain:
            "A passive player who suddenly bets when the draw comes in has the draw. In a bomb pot more people had one.",
        },
      ],
    },
    {
      id: "small-flush",
      tags: {
        level: 3,
        players: ["station", "whale"],
        street: "turn",
        position: "in",
        pot: "bomb",
        multiway: true,
      },
      questions: [],
      whatIf: {
        id: "which-flush",
        title: "A flush, a bet and a raise",
        start: {
          table: { spot: smallFlush },
          question: {
            id: "six-four",
            think: "choose",
            concepts: ["nuts", "reverse-implied-odds"],
            kind: "act",
            prompt:
              "You've got [6h 4h] and the turn was a heart. The station bets $60, the whale raises to $170, which is all of it.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "One of them having a better heart is likely. Between a bet and a raise, it's nearly certain: about 6% against both.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "It's a flush, and it's the fourth-best thing going on.",
              },
            ],
            explain:
              "Against the $60 alone you'd call: 36% for a 27% price. The raise is what makes it a fold, and it hurts, and it's right.",
          },
        },
        twists: [
          {
            id: "ace-four",
            changes: "cards",
            from: "start",
            say: "Change one card. You've got [Ah 4h].",
            table: { spot: nutFlush },
            question: {
              id: "ace-four",
              think: "choose",
              concepts: ["nuts"],
              kind: "act",
              prompt: "The same $170.",
              options: [
                { id: "fold", act: "fold", verdict: "wrong", why: "Who are you waiting for?" },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "It's all your money anyway, and you'd like the station to come too.",
                },
              ],
              explain: "The best flush, with two people arguing over second place.",
            },
            shift:
              "Both hands are “a flush”. One of them was worth $170 and the other was worth folding, and you chose which on the flop when you decided what to draw to.",
          },
        ],
        lesson: "When everyone gets to see a flop, being second is common and expensive.",
      },
    },
    {
      id: "aces-too",
      table: { spot: acesBomb },
      tags: {
        level: 2,
        players: ["rec", "station", "whale"],
        street: "flop",
        position: "in",
        pot: "bomb",
        multiway: true,
      },
      questions: [
        {
          id: "aces-move",
          think: "choose",
          concepts: ["overpair", "bomb-pot", "multiway"],
          kind: "act",
          prompt:
            "You were dealt aces, in a bomb pot, naturally. Nine-eight-six, a bet, a call, and a raise to $95.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "35% needed, under 10% against all three. They cost you $5.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "“They're aces.” They're one pair, and seven-five has never felt so good.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "The point of aces is raising before the flop. That bit was cancelled.",
            },
          ],
          explain:
            "Aces are worth the most when they chase hands like seven-five away. Nobody was chased. It isn't even the best pair to have here: pocket sevens would at least have a draw.",
        },
      ],
    },
    {
      id: "one-suit",
      table: { spot: oneSuit },
      tags: {
        level: 2,
        players: ["rec", "station"],
        street: "flop",
        position: "in",
        pot: "bomb",
        multiway: true,
      },
      questions: [
        {
          id: "kq-clubs",
          think: "choose",
          concepts: ["monotone", "bomb-pot", "multiway"],
          kind: "act",
          prompt:
            "Top pair, queen kicker, on three clubs, and you haven't got one. The big blind bets $25, the station calls.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "24% needed and about 11% in hand. Somebody has clubs, and the other one has better clubs.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "What card are you hoping for? A fourth club comes about a fifth of the time and finishes you.",
            },
            {
              id: "raise",
              act: "raise",
              to: 90,
              verdict: "wrong",
              why: "You'd fold out the kings you beat and fund the flushes you don't.",
            },
          ],
          explain:
            "Same rule as ever: a bet and a call into a crowd on a one-suit board. Bomb pots only make it more true, since any two clubs got in for free.",
        },
      ],
    },
    {
      id: "half-the-pot",
      tags: { level: 2 },
      questions: [
        {
          id: "how-often",
          think: "predict",
          concepts: ["pot-odds", "break-even"],
          kind: "number",
          prompt:
            "Two boards, two of you left, river. $60 in the middle and they bet $40. You can only win the top board. How often do you have to win it?",
          hint: "Your half of the final pot, against your $40.",
          answer: 57,
          within: 3,
          unit: "%",
          explain:
            "The pot ends up at $140 and your half's $70. 40 ÷ 70 is 57%. For a whole pot it'd have been 29%. Playing for half exactly doubles the price.",
        },
        {
          id: "what-to-hold",
          think: "goal",
          concepts: ["equity"],
          kind: "choice",
          prompt: "Two-board bomb pot, first flop you look at. Which hand would you most like?",
          options: [
            {
              id: "set-air",
              label: "A set on one board, nothing on the other",
              verdict: "fine",
              why: "Very good for half. You're drawing thin to the rest.",
            },
            {
              id: "both",
              label: "Top pair on one, the nut flush draw on the other",
              verdict: "best",
              why: "Something on both. It can take the lot, and it's rarely shut out.",
            },
            {
              id: "pairs",
              label: "Third pair on each",
              verdict: "wrong",
              why: "Two ways to win half, neither of them likely.",
            },
          ],
          explain:
            "Half pots are how you stay level. The profit's in the hands that win both, about one pot in six.",
        },
      ],
    },
  ],
};
