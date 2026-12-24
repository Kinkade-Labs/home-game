import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import {
  jackNine,
  kingQueen,
  kingQueenAce,
  kingQueenLast,
  kingQueenManiac,
  kingQueenShort,
  kingTenSmallBlind,
  ninesThreeWay,
  queensThreeWay,
  threeWay,
} from "./spots";

const kingsFirst = jackNine("kings-first", "Kc Kd", "");
const threeFirst = { street: "flop", acts: 0 } as const;

const eightSevenButton: Spot = {
  id: "out-of-position.87-button",
  stack: 300,
  hero: "BTN",
  cards: "8s 7s",
  villains: { CO: { type: "rec" } },
  line: { pre: "CO raise 10" },
};
const eightSevenSmallBlind = vary(eightSevenButton, {
  id: "out-of-position.87-small-blind",
  hero: "SB",
  line: { pre: "CO raise 10, BTN fold" },
});
const eightSevenShort = vary(eightSevenButton, {
  id: "out-of-position.87-button-short",
  stack: 70,
});

const aceNineEarly: Spot = {
  id: "out-of-position.a9-early",
  hero: "UTG",
  cards: "Ac 9d",
  villains: { BTN: { type: "rec" }, CO: { type: "station" } },
  line: { pre: "" },
};

const queensStation: Spot = {
  id: "out-of-position.qq-station",
  hero: "HJ",
  cards: "Qh Qc",
  villains: {
    BTN: { type: "station", notes: "Calls twice with any pair. Hasn't bet at anybody tonight." },
  },
  line: { pre: "HJ raise 10, BTN call", flop: { cards: "Ts 6c 2d", acts: "" } },
};

const jacksPlan: Spot = {
  id: "out-of-position.jj-plan",
  stack: 300,
  hero: "HJ",
  cards: "Js Jd",
  villains: {
    BTN: {
      type: "rec",
      notes: "Bets when it's checked to them, more often than not. Rarely bets twice.",
    },
  },
  line: { pre: "HJ raise 12, BTN call", flop: { cards: "8h 6h 3c", acts: "HJ check, BTN bet 17" } },
};

const flushDrawFirst: Spot = {
  id: "out-of-position.flush-draw-first",
  stack: 250,
  hero: "BB",
  cards: "Ah 6h",
  villains: { CO: { type: "rec", notes: "Bets again on most turns when they bet the flop." } },
  line: { pre: "CO raise 10, BB call", flop: { cards: "Kh 9h 4s", acts: "BB check, CO bet 15" } },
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
      notes:
        "Bets top pair as soon as it's checked to them. Got raised twice doing it tonight, and called both times.",
    },
    CO: { type: "rec", notes: "Came along with everything so far, and paid off twice." },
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

const acesShort: Spot = {
  id: "out-of-position.aa-short",
  stack: 110,
  hero: "UTG",
  cards: "Ad Ac",
  villains: { CO: { type: "rec", notes: "Bought in short and has been calling since." } },
  line: { pre: "UTG raise 12, CO call", flop: { cards: "Ts 8s 4h", acts: "" } },
};

export const whatItCosts: Lesson = {
  id: "out-of-position.what-it-costs",
  title: "What the seat costs",
  asks: "What actually gets harder when I'm first?",
  summary: "What the bad seat charges you, and how to play it against one person or two.",
  teaches: ["out-of-position", "position", "realize-equity"],
  steps: [
    {
      id: "same-hand",
      title: "Good hand, bad chair",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "You raise [Kd Qs], only the button calls, and the flop is [Kh 8c 3d]. That's a very nice flop. You'd still swap chairs with the button if they'd let you.\n\nPeople say “position matters” the way they say “eat vegetables”. So let's be exact about what the seat costs, because half of what people blame on it has nothing to do with it.",
        },
        {
          kind: "question",
          question: {
            id: "harder-or-same",
            think: "read",
            concepts: ["out-of-position", "position"],
            kind: "sort",
            prompt: "You're first on every street from now on. Harder, or no different?",
            buckets: [
              { id: "harder", label: "Harder from here" },
              { id: "same", label: "No different" },
            ],
            items: [
              {
                id: "their-hands",
                label: "Working out which hands call $12 on the button",
                in: "same",
                why: "They called before any of this. Same list from either chair.",
              },
              {
                id: "price",
                label: "The price when somebody bets $20",
                in: "same",
                why: "Arithmetic doesn't know where you're sitting.",
              },
              {
                id: "turn-bet",
                label: "Whether to bet the turn after they call",
                in: "harder",
                why: "On the button you'd see them check first. Here you say it, then they answer.",
              },
              {
                id: "free-card",
                label: "Getting a draw to the river for nothing",
                in: "harder",
                why: "You can check. They get to decide whether that was free.",
              },
              {
                id: "thin-river",
                label: "A small river bet with one pair",
                in: "harder",
                why: "Bet and you can be raised. Check and they may just turn it over.",
              },
              {
                id: "ahead",
                label: "How many of their hands K-Q beats right now",
                in: "same",
                why: "Nearly all of them, whoever goes first.",
              },
            ],
            explain:
              "The reading and the sums are the same. What gets worse is **deciding**, because every choice you make comes before theirs, and every choice they make comes after yours.",
          },
        },
      ],
    },
    {
      id: "one-answer-short",
      title: "One answer short, all night",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "Follow K-Q down to the river from both chairs. Nobody does anything strange. The hand just keeps asking the person in front to speak first.",
        },
        {
          kind: "compare",
          head: ["Street", "You're last", "You're first"],
          rows: [
            ["Flop", "They've checked. Bet.", "Bet, and find out later what they think"],
            [
              "Turn",
              "They check. Bet again, or take a free card",
              "Bet into someone who just called, or check and maybe face $40",
            ],
            [
              "River",
              "They check. Bet $50, or turn it over",
              "Bet and risk a raise, or check and hope they do it for you",
            ],
          ],
        },
        {
          kind: "text",
          text: "None of those right-hand boxes is a disaster. Each one costs a little. You bet into a hand that was going to raise, or check when they'd have paid, or fold a hand that would have won if you'd got to see it. That's what people mean by failing to {realize-equity|realize your equity}: the cards were worth 40% of the pot, and you left with less because of all the places you had to guess.\n\nRaising before the flop doesn't fix it. You're the raiser, and you still speak first until the next deal. A solver wins less with the same cards from here too, and it copes the way you will: fewer hands, and a lot of checking.",
        },
      ],
    },
    {
      id: "per-decision",
      title: "The bill comes per decision",
      table: { spot: kingQueenShort },
      blocks: [
        {
          kind: "text",
          text: "Same cards, same flop. This time you're both down to your last $60, so there's $27 in the middle and $48 behind instead of $288.",
        },
        {
          kind: "question",
          question: {
            id: "short-seat",
            think: "predict",
            concepts: ["position", "spr"],
            kind: "choice",
            prompt: "How much is the button's chair worth to them now?",
            options: [
              {
                id: "same",
                label: "The same. Last is last, whatever's behind",
                verdict: "wrong",
                why: "Last is still last. There just isn't much left to be last about.",
              },
              {
                id: "less",
                label: "Much less. There's one real decision left, maybe two",
                verdict: "best",
                why: "Bet $20 and there's $28 left for a $67 pot. You were never folding, so what is there for them to outwait?",
              },
              {
                id: "more",
                label: "More. A short stack can't afford a wrong guess",
                verdict: "wrong",
                why: "The guesses got smaller and fewer. The painful one is the $120 river, and that's gone.",
              },
            ],
            explain:
              "You pay for the seat each time you have to act without their answer. With $288 behind there could be four or five of those, and the last might be for most of it. With $48 there's one bet, maybe two, then the cards settle it.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Fewer guesses, smaller bill",
          text: "You can't buy the seat back. You can arrange to need it less: **play fewer hands** from it, **decide earlier**, and with a big hand and a short stack, **shorten the hand**.",
        },
      ],
    },
    {
      id: "fewer-hands",
      title: "The cheapest fix happens before the flop",
      table: { spot: kingTenSmallBlind },
      blocks: [
        {
          kind: "question",
          question: {
            id: "kt-small-blind",
            think: "choose",
            concepts: ["out-of-position", "domination"],
            kind: "act",
            prompt:
              "The button makes it $10. You have $1 in, and a {station} in the big blind still to act.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You save $9 now and three streets of guessing with a ten for a kicker.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Say you flop a king. Now you're first with a so-so kicker, for the whole hand. That's the *good* flop.",
              },
              {
                id: "raise",
                act: "raise",
                to: 40,
                verdict: "wrong",
                why: "Against someone who folds to a re-raise, fine now and then. This button came to see flops, and so did the big blind.",
              },
            ],
            explain:
              "On the button K-T is a normal hand. In the small blind it's first on every street, against everyone. When it misses it's nothing, and when it hits it makes one pair with a kicker you'll be apologising for. One dollar gone, and the hand can't cost you anything else.",
          },
        },
        {
          kind: "text",
          text: "“Play tighter out of position” is true and not much help. Here's the useful version: fold the hands whose good result is a **medium pair with a question attached**. K-T, Q-J offsuit, A-9 offsuit. Keep the ones that either flop big or flop nothing, and the ones that were strong before you saw a card.",
        },
      ],
    },
    {
      id: "let-them-go",
      title: "Then let them go first",
      table: { spot: kingsFirst },
      blocks: [
        {
          kind: "text",
          text: "New hand. [Kc Kd], and the flop is [Js 9s 2c]. You raised, so everybody's waiting for you to bet. There's one way to make the button speak before you do, and it's to **check**.\n\nThat isn't giving up on kings. If the button bets, you've seen a size, there's more money in the middle, and it's your turn again. Then you raise.",
        },
        {
          kind: "text",
          text: "It works or it doesn't depending on who's over there. We ran these kings through our bots a couple of thousand times: bet $18, or check and raise whenever they bet.",
        },
        {
          kind: "compare",
          head: ["Behind you", "Bets if you check", "You bet $18", "You check, then raise"],
          rows: [
            ["A station", "1 in 8", "$43", "$40"],
            ["A rec you don't know", "1 in 3", "$35", "$41"],
            ["This button", "6 in 10", "$35", "$51"],
            ["A maniac", "3 in 4", "$33", "$50"],
          ],
          note: "What kings make on average from here, in our bots' hands. Good to a few dollars, so read the direction and not the cents.",
        },
        {
          kind: "text",
          text: "So checking is a good habit from the front, and a station is where the habit stops: they'd love to call you and it won't occur to them to bet. Notice what the last column says, too. Check, **then raise**. If you check and only ever call, you've let them set the price with the hand you wanted to charge for. (That's a rule for the small bets. A big one from a careful person is a different conversation, and it gets its own lesson.)",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "“I raised, so I bet”",
          text: "A small, automatic bet from first position, into somebody who calls with everything and wakes up later. You arrive at the turn with a bigger pot, no idea, and the first word. If you can't say what the bet is for, check.",
        },
      ],
    },
    {
      id: "when-to-bet",
      title: "So do you check the king-queen?",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "question",
          question: {
            id: "kq-flop",
            think: "choose",
            concepts: ["value-target", "out-of-position"],
            kind: "act",
            prompt:
              "Back to K-Q on [Kh 8c 3d]. The button is a {rec} who called $40 on a turn last week with third pair.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "It isn't terrible, and it's right against somebody who can't resist betting. You haven't seen that from this one. You've seen them call.",
              },
              {
                id: "small",
                act: "bet",
                size: 0.33,
                verdict: "fine",
                why: "The right idea at half price. An eight that calls $9 was calling $18.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.67,
                verdict: "best",
                why: "Worse kings, eights and pocket pairs call this, and plenty of them call another.",
              },
            ],
            explain:
              "On jack-nine-deuce a nervous jack bets to be rid of you. Nothing here makes anybody nervous: no flush draw, no straight draw worth the name. K-J and eights will happily check it down. But they'll **call**, and more than once, and what you know about this person is that they call. So do the betting yourself.",
          },
        },
        {
          kind: "compare",
          head: ["", "They bet when you check", "They call when you bet"],
          rows: [
            ["Your good hands", "Check, then raise", "Bet, and bet again"],
            ["Medium pairs", "Check, call a small one", "Check"],
            ["Nothing", "Check", "Check"],
            ["The board pushes you", "Wet: more people bet", "Dry: more people wait"],
          ],
          note: "The person decides it first. The board nudges.",
        },
      ],
    },
    {
      id: "plan-early",
      title: "Plan it while nobody's looking at you",
      table: { spot: kingQueen },
      blocks: [
        {
          kind: "text",
          text: "The turn card lands and it's on you at once. That's a bad moment to start thinking. The good moment is now, before the $18 goes in, while there's nothing to decide.\n\nThree questions are enough: what do I do on a card that changes nothing, on a card I don't like, and if they raise?",
        },
        {
          kind: "compare",
          head: ["If…", "Then"],
          rows: [
            [
              "The turn's a blank, like the [4s]",
              "Bet again, about $40. Same customers, still paying",
            ],
            ["An ace", "Check. Call one normal bet, and don't fall in love"],
            [
              "They raise, flop or turn",
              "Fold unless it's tiny. On this board that's two pair, a set, or a better king",
            ],
            [
              "They call twice",
              "On a quiet river, one more modest bet or a check. Never a big one",
            ],
          ],
        },
        {
          kind: "text",
          text: "Now the turn is a look-up. You'll be wrong sometimes, and you can change your mind for a reason, but you won't be inventing a plan with the button staring at your hands.",
        },
      ],
    },
    {
      id: "the-ace",
      title: "Look it up",
      table: { spot: kingQueenAce },
      blocks: [
        {
          kind: "question",
          question: {
            id: "ace-turn",
            at: { street: "turn", acts: 0 },
            think: "choose",
            concepts: ["showdown-value", "out-of-position"],
            kind: "act",
            prompt: "You bet $18, they called, and here's the [As]. $63 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "Second pair, first to act. You're winning more often than not, and you'd like to keep this pot the size it is.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.6,
                verdict: "fine",
                why: "Eights and K-J do still pay some of the time. So do the aces, and you'll be first again on the river without knowing which.",
              },
              {
                id: "big",
                act: "bet",
                size: 1.2,
                verdict: "wrong",
                why: "The hands you beat leave and the aces stay. You'd be bluffing with a hand that was winning.",
              },
            ],
            explain:
              "People call a small flop bet with ace-high all the time, and those just got there. Most of what called was eights, small pairs and worse kings, though, so K-Q isn't dead: it's ahead about six times in ten. Check, and one normal bet is worth a call.",
          },
        },
        {
          kind: "question",
          question: {
            id: "ace-turn-bet",
            think: "choose",
            concepts: ["pot-odds", "showdown-value"],
            kind: "choice",
            prompt: "They bet $30. You need to win about one time in four. What does the plan say?",
            options: [
              {
                id: "call",
                label: "Call, and expect to be done if a real bet comes on the river",
                verdict: "best",
                why: "K-Q still beats eights and K-J, and you've seen this person bet those. That covers $30. It doesn't cover $30 and then $90.",
              },
              {
                id: "fold",
                label: "Fold. The ace beat me and they've bet it",
                verdict: "fine",
                why: "Right against most people you haven't watched, because it takes an ace to bet this card. This one has bet second pair here twice.",
              },
              {
                id: "raise",
                label: "Raise to $90 and find out if they've got it",
                verdict: "wrong",
                why: "Eights fold, aces don't. You'd pay $90 for something a $30 call tells you by the river.",
              },
            ],
            explain:
              "The plan was “one normal bet”, made when you were calm. $30 into $63 is a normal bet. If they only bet aces and two pair, you win about one time in twenty. Put in a quarter of their K-J and their eights and you're right on the price. Half of them and you win one time in three. That's what the two turns you saw are worth. If it had been $60, you'd need one in three with a river still to come, and the same plan says fold.",
          },
        },
      ],
    },
    {
      id: "two-behind",
      title: "Now put two people behind you",
      table: { spot: queensThreeWay, at: threeFirst },
      blocks: [
        {
          kind: "text",
          text: "This is the pot you actually play. You raised queens to $12, **two** people came along, and it's [Ts 8s 4d]. You're first of three.\n\nThe seat charges for the same thing as before, only now you're missing two answers. And the person on the button gets to hear you *and* the cutoff before saying a word. Here's what that does, one thing at a time.",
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
          note: "Percentages against the hands two ordinary recs call $12 with. The bets are how often our bots do it.",
        },
        {
          kind: "text",
          text: "Read down the right-hand column and you've got most of out-of-position {multiway} poker. Your one-pair hands lose value. Your bluffs nearly disappear. Everything they do with chips means **more** than it would heads-up, because each of them did it with another person watching.\n\nOne line hardly moves, and people get it wrong: a second person behind you doesn't make a bet that much likelier. They get shy in company. What matters is still *who* they are.",
        },
      ],
    },
    {
      id: "check-to-two",
      title: "Queens, first of three",
      table: { spot: queensThreeWay, at: threeFirst },
      blocks: [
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
                why: "As long as you're going to raise. The cutoff bets a ten for you, and you've seen a ten call the raise.",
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
                why: "Ahead of both of them together about half the time. Raise because this cutoff calls raises with a ten. If only better hands would pay, call and look at the turn. If somebody comes back over the top, let it go.",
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
      table: { spot: queensThreeWay, at: threeFirst },
      blocks: [
        {
          kind: "text",
          text: "Put together, in the order you'd use it. It's the same list for one person behind you or three.",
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
          text: "Every other lesson here takes one of those lines and slows it down. The next module does the same for the crowd.",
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
            id: "kq-seat",
            title: "K-Q on K-8-3",
            start: {
              table: { spot: kingQueen },
              question: {
                id: "start",
                think: "choose",
                concepts: ["value-target"],
                kind: "act",
                prompt: "You're first, the rec's on the button. $27 in the middle.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "Safe. Two times in three it gets checked back, though, and that's a bet you don't get.",
                  },
                  {
                    id: "bet",
                    act: "bet",
                    size: 0.67,
                    verdict: "best",
                    why: "Worse kings and eights pay it, and pay again.",
                  },
                ],
                explain: "A quiet board and a caller who won't bet it for you. So you bet.",
              },
            },
            twists: [
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "The button is now a {maniac} who has bet every flop anybody checked.",
                table: { spot: kingQueenManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "giving-rope"],
                  kind: "act",
                  prompt: "Same cards, same flop. You're first.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "They'll bet nothing-hands that would have folded to you.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.67,
                      verdict: "fine",
                      why: "Kings and eights still call. You lose the bluffs, and there are a lot of bluffs.",
                    },
                  ],
                  explain:
                    "A bet gets money from hands that call. A check gets it from hands that bet. With this one the second list is much longer.",
                },
                shift:
                  "Your hand and the board are exactly the same. The person who puts the money in has changed, so now you let them.",
              },
              {
                id: "last",
                changes: "position",
                from: "start",
                say: "Back to the rec, and you've swapped chairs. They raised, you called on the button, and they've just checked.",
                table: { spot: kingQueenLast },
                question: {
                  id: "last",
                  think: "predict",
                  concepts: ["position"],
                  kind: "choice",
                  prompt: "You're betting about $18 from either chair. So what did moving buy you?",
                  options: [
                    {
                      id: "none",
                      label: "Not much: it's top pair and a bet both times",
                      verdict: "wrong",
                      why: "This street, true. There are two more, and they're where the seat earns its keep.",
                    },
                    {
                      id: "now",
                      label: "This flop bet: it should be a lot bigger now",
                      verdict: "wrong",
                      why: "The same eights and K-J have to call it. Their limit didn't move with your chair.",
                    },
                    {
                      id: "later",
                      label: "Every later street: they check or bet, then you choose",
                      verdict: "best",
                      why: "An ace on the turn is easy from here. They check, you check, and you've paid nothing.",
                    },
                  ],
                  explain:
                    "Same bet, same reason. The difference turns up later, when they have to tell you something before you spend.",
                },
                shift: "The play on the flop stayed put. What changed is every decision after it.",
              },
              {
                id: "short",
                changes: "depth",
                from: "start",
                say: "First again, against the rec. You both started with $60.",
                table: { spot: kingQueenShort },
                question: {
                  id: "short",
                  think: "choose",
                  concepts: ["spr", "commitment"],
                  kind: "act",
                  prompt: "$27 in the middle, $48 behind.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "No disaster at this depth. You'd be hoping they start it, and this one mostly calls.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.75,
                      verdict: "best",
                      why: "$20 now leaves $28 for a pot of $67. On most turns the rest goes in.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "fine",
                      why: "Nearly the same thing. Two bets just get the same $48 from a few more eights.",
                    },
                  ],
                  explain:
                    "Two bets and it's done. An ace on the turn is easy now too. Check it. If they put you in, it's $28 to win $95 and you've got the price. Don't push it in yourself, because it's mostly aces that call.",
                },
                shift:
                  "Still a bet, for a different reason. At $300 you bet because they pay twice. Here you bet to finish the hand before the seat can charge you for it.",
              },
            ],
            lesson:
              "In two of those you sat in the same bad seat, and it cost you much less. Somebody who bets for you takes most of the sting out. So does a short stack.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Before you bet from the front: will somebody bet if I check? If yes, check and raise. If they only call, bet it yourself.",
    "Name your blank, your bad card and your answer to a raise before the chips go in.",
    "Two people behind you: listen to the bettor, then the caller, then look at your hand. One pair needs to be a good one.",
    "The cheapest pot from the worst seat is the one you folded before the flop.",
  ],
  drills: [
    {
      id: "a9-early",
      table: { spot: aceNineEarly },
      tags: { level: 1, street: "pre" },
      questions: [
        {
          id: "open",
          think: "choose",
          concepts: ["out-of-position", "domination"],
          kind: "act",
          prompt: "Under the gun, six-handed, five people to act behind you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "It makes top pair with a poor kicker, and you'd play it first against anyone who calls behind.",
            },
            {
              id: "limp",
              act: "call",
              verdict: "wrong",
              why: "The same bad seat, and now with four people in it.",
            },
            {
              id: "raise",
              act: "raise",
              to: 10,
              verdict: "wrong",
              why: "The hands that call $10 in this game are better aces and small pairs. On the button, sure.",
            },
          ],
          explain:
            "What's the good flop? An ace, and then somebody calls twice and you're wondering about the nine. A hand whose best day looks like that wants the button or the muck.",
        },
      ],
    },
    {
      id: "three-fixes",
      tags: { level: 1 },
      questions: [
        {
          id: "which-fix",
          think: "goal",
          concepts: ["out-of-position"],
          kind: "sort",
          prompt: "Six complaints from the first seat. Which fix would have helped most?",
          buckets: [
            { id: "fewer", label: "Fold it before the flop" },
            { id: "earlier", label: "Plan earlier" },
            { id: "shorter", label: "Get it in" },
          ],
          items: [
            {
              id: "qt",
              label: "“I called in the small blind with Q-T and flopped a ten. Now what?”",
              in: "fewer",
              why: "Second-best kickers, first to act, whole hand. It was over at “called”.",
            },
            {
              id: "heart",
              label: "“The third heart came and I just sort of froze”",
              in: "earlier",
              why: "You could see two hearts on the flop. That was the time to decide.",
            },
            {
              id: "aces",
              label: "“Aces, $90 behind, $80 in the pot, and I was thinking about trapping”",
              in: "shorter",
              why: "One bet and it's in. Don't invent streets to be first on.",
            },
            {
              id: "bored",
              label: "“Under the gun with K-9 offsuit. I hadn't played one in an hour”",
              in: "fewer",
              why: "Boredom is a fold with a drink in it.",
            },
            {
              id: "called",
              label: "“I bet, they called, a four came, and I had no idea”",
              in: "earlier",
              why: "Cards that do nothing are most of the deck. Have an answer ready for them.",
            },
            {
              id: "set",
              label: "“Flopped a set on a wet board with one pot-sized bet left”",
              in: "shorter",
              why: "Every card you wait for helps somebody else.",
            },
          ],
          explain:
            "There are three places to save money: before the flop, before the turn, and by having less hand left to play. Most complaints about bad position are really about one of those.",
        },
      ],
    },
    {
      id: "qq-station",
      table: { spot: queensStation },
      tags: {
        level: 1,
        players: ["station"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "will-they",
          think: "predict",
          concepts: ["station"],
          kind: "choice",
          prompt:
            "You raised queens and the button called. If you check, what happens next, most of the time?",
          options: [
            {
              id: "checks",
              label: "They check behind, and it's the turn",
              verdict: "best",
              why: "You've watched for an hour. They haven't bet at anyone.",
            },
            {
              id: "bets",
              label: "They bet a ten, and you can raise",
              verdict: "wrong",
              why: "A ten is a hand they love to call with. Betting it hasn't come up tonight.",
            },
            {
              id: "folds",
              label: "They lose interest in the pot",
              verdict: "wrong",
              why: "They'll be interested the moment you bet. That's the plan.",
            },
          ],
          explain:
            "Checking first only buys something if they do something with it. This person calls. They don't bet.",
        },
        {
          id: "flop",
          think: "choose",
          concepts: ["value-target", "station"],
          kind: "act",
          prompt: "$23 in the middle, $190 behind.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You gave the turn away for nothing, and there are aces and kings in the deck.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "fine",
              why: "Called. So would twice as much have been.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.8,
              verdict: "best",
              why: "Tens, sixes, eights and ace-something all pay it.",
            },
          ],
          explain:
            "An {overpair} against somebody who calls and never bets: do the betting yourself, first seat or not. The seat makes the check the default. It doesn't make it compulsory.",
        },
      ],
    },
    {
      id: "suited-connector-seats",
      tags: { level: 2, street: "pre" },
      questions: [],
      whatIf: {
        id: "87",
        title: "Eight-seven of spades, three times",
        start: {
          table: { spot: eightSevenButton },
          question: {
            id: "button",
            think: "choose",
            concepts: ["position", "implied-odds"],
            kind: "act",
            prompt:
              "The cutoff makes it $10 at $1/$2. You're on the button, and you both have $300.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "Never a crime. This is about the best chance it gets, though.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Last to act, plenty behind, one person who pays people off.",
              },
              {
                id: "raise",
                act: "raise",
                to: 32,
                verdict: "wrong",
                why: "This rec raised because they like their hand, and people who like their hand call.",
              },
            ],
            explain:
              "It misses most flops. When it hits, you want to be last and you want a lot behind.",
          },
        },
        twists: [
          {
            id: "small-blind",
            changes: "position",
            from: "start",
            say: "Same raise. Now you're in the small blind.",
            table: { spot: eightSevenSmallBlind },
            question: {
              id: "small-blind",
              think: "choose",
              concepts: ["out-of-position", "realize-equity"],
              kind: "act",
              prompt: "The button folds. It's $9 more to you, and the big blind is still to act.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "First on every street with a hand that usually needs two cards to get there.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You're $1 cheaper than the button was and in a far worse chair. That's a bad swap.",
                },
              ],
              explain:
                "Your draws now see the turn and then face a bet, instead of checking their way to the river. And the big blind can still wake up behind you.",
            },
            shift:
              "The cards, the raiser and the money are the same. Only your chair moved, and it took the call with it.",
          },
          {
            id: "short",
            changes: "depth",
            from: "start",
            say: "Back on the button. You both have $70.",
            table: { spot: eightSevenShort },
            question: {
              id: "short",
              think: "choose",
              concepts: ["implied-odds", "effective-stack"],
              kind: "act",
              prompt: "$10 to call, and $60 is all you could ever win from them after it.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "You'd pay a seventh of your stack to see a flop that misses you most of the time.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "You're last, which is nice, but there's nothing much to be last for.",
                },
              ],
              explain:
                "Position is worth the most when there's money left to play for. Take the money away and the best seat in the house can't save eight-high.",
            },
            shift:
              "Your seat is the good one again and it's a fold anyway. Being last pays you on the later streets, and with $60 behind there hardly are any.",
          },
        ],
        lesson: "One hand, one raise, one call out of three. It needed the seat **and** the money.",
      },
    },
    {
      id: "a6-one-card",
      table: { spot: flushDrawFirst },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "next-card",
          think: "predict",
          concepts: ["out", "realize-equity"],
          kind: "number",
          prompt:
            "You have the nut flush draw, first to act. This person usually bets the turn as well. How often does a heart come on the **next card**?",
          hint: "Nine hearts left, 47 cards you haven't seen.",
          answer: 19,
          within: 2,
          unit: "%",
          explain:
            "9 out of 47 is 19%. The 35% people quote needs both cards, and from this seat the second one usually comes with another bill.",
        },
        {
          id: "call",
          think: "choose",
          concepts: ["pot-odds", "implied-odds"],
          kind: "act",
          prompt: "$15 to call, $36 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "The best flush draw there is, an ace that sometimes wins by itself, and $225 to win when it comes.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "The price asks for 29%. The heart is 19%, an ace helps now and then, and the money behind covers the gap.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.4,
              verdict: "fine",
              why: "A good play against somebody who folds. This one bet a king-high board and has a king quite often.",
            },
          ],
          explain:
            "It's a call from either seat. What the seat changes is the turn. On the button, if they check, you can check too and see the river for nothing. From here that's up to them. If they bet the turn you pay again from either chair, and this person usually does.",
        },
      ],
    },
    {
      id: "jj-three-cards",
      table: { spot: jacksPlan },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "now",
          think: "choose",
          concepts: ["overpair", "check-raise"],
          kind: "act",
          prompt: "You checked jacks, and they bet $17 into $27.",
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
              verdict: "fine",
              why: "Keeps everything in. It also lets hearts and overcards come along cheaply.",
            },
            {
              id: "raise",
              act: "raise",
              size: 1.4,
              verdict: "best",
              why: "Eights, sixes with a kicker and hearts pay it, and nearly half the deck is about to annoy you.",
            },
          ],
          explain:
            "Jacks are good now and won't look as good on a queen, a king, an ace or a heart. Money goes in while it's easy.",
        },
        {
          id: "if-blank",
          think: "choose",
          concepts: ["barrel"],
          kind: "choice",
          prompt:
            "Say you raise and they call. Before the turn: what's the plan for a card like the [2s]?",
          options: [
            {
              id: "check",
              label: "Check and see what they do with it",
              verdict: "wrong",
              why: "They rarely bet twice. You'd be handing the hearts a free look.",
            },
            {
              id: "bet",
              label: "Bet again. The same eights and hearts are still paying",
              verdict: "best",
              why: "Nothing changed, so neither did the reason.",
            },
            {
              id: "decide",
              label: "Wait and decide when it comes",
              verdict: "wrong",
              why: "It has come. You're first, and they're watching you think.",
            },
          ],
          explain: "The blank is the commonest card in the deck. It deserves the first plan.",
        },
        {
          id: "if-king",
          think: "choose",
          concepts: ["scare-card", "overpair"],
          kind: "choice",
          prompt: "And if it's the [Kh] instead?",
          options: [
            {
              id: "bet",
              label: "Bet big and represent the king",
              verdict: "wrong",
              why: "They called a raise with an eight or two hearts. The hearts just got there, and the eight wasn't leaving for a story.",
            },
            {
              id: "small",
              label: "Bet small to find out where I am",
              verdict: "wrong",
              why: "Flushes raise and eights call. You'd have paid to be confused.",
            },
            {
              id: "check",
              label: "Check, and let go of a big bet",
              verdict: "best",
              why: "The flush came in and a king on top of it. This is what the bad card looks like.",
            },
          ],
          explain:
            "Two bad things in one card. If you've already said “heart, I check”, this costs you nothing more. If you haven't, it's usually another $50.",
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
      id: "qq-who-is-behind",
      tags: { level: 2, pot: "single", multiway: true },
      questions: [],
      whatIf: {
        id: "queens-three-way",
        title: "Queens on ten-eight-four, three people",
        start: {
          table: { spot: queensThreeWay, at: threeFirst },
          question: {
            id: "start",
            think: "choose",
            concepts: ["multiway", "check-raise"],
            kind: "act",
            prompt: "Two ordinary recs behind you. $39 in the middle.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "The cutoff bets a ten, and then you raise and get called.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.65,
                verdict: "fine",
                why: "Good too, and simpler. If you hadn't seen the cutoff do it, this would be the play.",
              },
            ],
            explain:
              "Close, and it leans to the check because you're going to raise and you've seen the cutoff pay.",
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
          "You bet twice and checked twice, and your cards settled only one of the four. The rest came from who was behind you, and whether anybody was.",
      },
    },
    {
      id: "aa-short",
      table: { spot: acesShort },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "short",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "choose",
          concepts: ["spr", "commitment"],
          kind: "act",
          prompt: "$27 in the middle and $98 behind. You're first.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "It works if they bet. If they don't, a spade or a jack comes free and you still can't fold.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.92,
              verdict: "best",
              why: "$25 now makes a $77 pot with $73 left. Two bets and the seat can't hurt you.",
            },
            {
              id: "tiny",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "That's a $41 pot with $91 behind. You've added a street to a hand you wanted shorter.",
            },
          ],
          explain:
            "You're not folding aces for $98, so all that's left is getting it in while tens and spade draws still want to pay. Pick the size that makes the turn bet the last one.",
        },
      ],
    },
    {
      id: "which-hates-it",
      tags: { level: 2 },
      questions: [
        {
          id: "least-bothered",
          think: "read",
          concepts: ["position", "spr"],
          kind: "choice",
          prompt: "Four hands, all first to act on the flop. Which one minds the seat **least**?",
          options: [
            {
              id: "aces",
              label: "Aces on ten-high, $90 in the pot and $80 behind",
              verdict: "best",
              why: "One bet left. There's nothing to outwait.",
            },
            {
              id: "draw",
              label: "A flush draw, $30 in the pot and $400 behind",
              verdict: "wrong",
              why: "It wants a free card and doesn't get to ask for one.",
            },
            {
              id: "second",
              label: "Second pair, $27 in the pot and $280 behind",
              verdict: "wrong",
              why: "It wants a cheap showdown, and somebody else sets the price.",
            },
            {
              id: "top",
              label: "Top pair with a weak kicker, two callers behind",
              verdict: "wrong",
              why: "Two answers missing and a kicker it can't defend. It may hate it most.",
            },
          ],
          explain:
            "The seat hurts hands that want something cheap: a card, a showdown, a small bet called. It hardly touches a big hand with little left to bet.",
        },
      ],
    },
    {
      id: "say-the-approach",
      table: { spot: kingsFirst },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "plan",
          think: "choose",
          concepts: ["out-of-position", "check-raise"],
          kind: "say",
          prompt:
            "Kings on [Js 9s 2c], first to act, a button who bets most flops you check. Say what you do now, and what you'll do with each answer you might get.",
          model:
            "I check, because they usually bet for me. A small bet is a worried hand or a draw, so I raise it big. A big bet is a jack or better, so I mostly call and look at the turn. If they check behind, nothing big is over there and I bet most turns myself. Spades and tens are the cards I don't like.",
          points: [
            "You checked for a reason that was about them",
            "You had a different answer for a small bet and a big one",
            "You knew what a check behind you means",
            "You named the bad turn cards before one arrived",
          ],
          explain:
            "That's the approach against one person. What to do with each size, and how to raise, get a lesson each. First, the seat you're in most: your big blind.",
        },
      ],
    },
  ],
};
