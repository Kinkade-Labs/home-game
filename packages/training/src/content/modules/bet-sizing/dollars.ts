import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { acesFourBet, tag } from "./spots";

const acesOneRaise = vary(acesFourBet, {
  id: "bet-sizing.aa-one-raise-flop",
  line: { pre: "CO raise 10, BTN call", flop: { cards: "As 9c 2d", acts: "" } },
});
const acesFiveWay = vary(acesOneRaise, {
  id: "bet-sizing.aa-five-way-flop",
  line: {
    pre: "UTG call, CO raise 10, BTN call, SB call, BB call, UTG call",
    flop: { cards: "As 9c 2d", acts: "SB check, BB check, UTG check" },
  },
});

const eightsOneRaise: Spot = {
  id: "bet-sizing.88-one-raise",
  stack: 300,
  hero: "BTN",
  cards: "8h 8c",
  villains: {
    CO: { type: "rec", notes: "Raises big hands on wet boards. Peels light for a bit." },
  },
  line: {
    pre: "CO raise 10, BTN call",
    flop: { cards: "9s 8d 4s", acts: "CO check" },
  },
};
const eightsReRaised = vary(eightsOneRaise, {
  id: "bet-sizing.88-re-raised",
  line: { pre: "CO raise 10, BTN raise 35, CO call" },
});
const eightsCrowd = vary(eightsOneRaise, {
  id: "bet-sizing.88-crowd",
  line: {
    pre: "UTG call, HJ call, CO raise 10, BTN call, BB call, UTG call, HJ call",
    flop: { cards: "9s 8d 4s", acts: "BB check, UTG check, HJ check, CO check" },
  },
});

const nineEightBluff: Spot = {
  id: "bet-sizing.98-small-pot-bluff",
  hero: "BTN",
  cards: "9s 8s",
  villains: { BB: { type: "rec", notes: "Calls $10 without looking. Looks at $40." } },
  line: {
    pre: "BTN raise 8, BB call",
    flop: { cards: "Kd 6c 2h", acts: "BB check, BTN bet 6, BB call" },
    turn: { card: "3c", acts: "BB check, BTN check" },
    river: { card: "Qs", acts: "BB check" },
  },
};

const kingsThreeFigures: Spot = {
  id: "bet-sizing.kk-three-figures",
  stack: 300,
  hero: "CO",
  cards: "Kh Kd",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Called $85 with top pair earlier, fast. Had top pair again in a pot the same size, took a full minute over $110, and folded it face up.",
    },
  },
  line: {
    pre: "CO raise 12, BB call",
    flop: { cards: "Jh 7d 4c", acts: "BB check, CO bet 18, BB call" },
    turn: { card: "2d", acts: "BB check, CO bet 45, BB call" },
    river: { card: "6s", acts: "BB check" },
  },
};

const kingsFourBet: Spot = {
  id: "bet-sizing.kk-four-bet-low",
  stack: 300,
  hero: "CO",
  cards: "Kc Ks",
  villains: {
    BTN: { type: "rec", notes: "Called the four-bet quickly. Folds nines to big bets." },
  },
  line: {
    pre: "CO raise 10, BTN raise 30, CO raise 90, BTN call",
    flop: { cards: "Td 5c 2h", acts: "" },
  },
};

export const dollars: Lesson = {
  id: "bet-sizing.dollars",
  title: "They read dollars",
  asks: "Why does “half pot” work here and not there?",
  summary: "Most people answer $60, not 40%. So the same job costs a different fraction.",
  teaches: ["elastic", "population-read"],
  steps: [
    {
      id: "twenty-into-one-eighty",
      title: "$20 into $183",
      table: { spot: acesFourBet },
      blocks: [
        {
          kind: "text",
          text: "You raised, they raised, you raised again, they called. $183 in the middle, $210 behind, and you've flopped top set. A dry board too. Lovely.\n\nThen you look at what they've got: kings maybe, queens, jacks, tens, and a few ace-kings holding the last ace in the deck.",
        },
        {
          kind: "question",
          question: {
            id: "four-bet-aces",
            kind: "act",
            think: "choose",
            concepts: ["elastic", "value-target"],
            prompt: "First to act. What do you do?",
            hint: "Which group is bigger, and what will it pay?",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Safe, on a board like this. But queens will often check too, and then you've collected nothing from them.",
              },
              {
                id: "tiny",
                act: "bet",
                to: 20,
                verdict: "best",
                why: "Queens can't fold $20 with $183 out there. They'd like to. They can't.",
              },
              {
                id: "third",
                act: "bet",
                size: 0.33,
                verdict: "wrong",
                why: "$60 folds a lot of the queens. The ace-kings would have paid you later in any case.",
              },
              {
                id: "half",
                act: "bet",
                size: 0.5,
                verdict: "wrong",
                why: "$90 with an ace on the board. Only ace-king is sticking around, and it wasn't going anywhere.",
              },
            ],
            explain:
              "About 18 hands are queens, jacks and tens. Four are ace-king. The ace-kings get their money in whatever you do. The pairs will pay one small bill, so send a small bill.\n\nA tenth of the pot sounds like a joke. Nobody at the table hears “a tenth”. They hear “twenty dollars”.",
          },
        },
      ],
    },
    {
      id: "same-job",
      title: "One job, three pots",
      table: { spot: eightsReRaised },
      blocks: [
        {
          kind: "text",
          text: "Remember the small bet's job: strong hands raise it, weak ones call it. On a wet flop at $1/$2, what does that take?",
        },
        {
          kind: "compare",
          head: ["The pot", "What does the job", "As a share"],
          rows: [
            ["One raise, $23", "$10 to $15", "About half"],
            ["Re-raised, $73", "$25", "A third"],
            ["Four bets, $183", "$20 to $30", "A tenth or so"],
          ],
          note: "The pot is eight times bigger at the bottom than at the top. The bet has about doubled.",
        },
        {
          kind: "text",
          text: "It looks like three rules. It's one: a rec with pocket sevens can stand about this much *money* on a flop. Pots grow. Pocket sevens doesn't get braver.\n\nSo when somebody says “bet half pot on the flop”, the next question is “half of what?”",
        },
        {
          kind: "question",
          question: {
            id: "re-raised-set",
            kind: "size",
            think: "choose",
            concepts: ["elastic", "value-target"],
            prompt:
              "Middle set in a re-raised pot, $73. Sevens and sixes to keep in, bigger hands to annoy.",
            from: 0.1,
            to: 1.5,
            bands: [
              {
                upTo: 0.2,
                verdict: "fine",
                why: "Everybody calls. It's a bit too polite to get raised much.",
              },
              {
                upTo: 0.45,
                verdict: "best",
                why: "$16 to $35. Real money that pocket sevens can still say yes to.",
              },
              {
                upTo: 0.75,
                verdict: "fine",
                why: "The draws and overpairs come. The little pairs have begun to leave.",
              },
              {
                upTo: 1.5,
                verdict: "wrong",
                why: "$60 and up, on the flop. Sevens have gone home.",
              },
            ],
            explain:
              "Half the pot was right with $23 out there, and it came to about $12. Here it's three times that, and from where they're sitting it isn't the same bet at all.",
          },
        },
      ],
    },
    {
      id: "their-line",
      title: "Somewhere there's a line",
      table: { spot: kingsThreeFigures },
      blocks: [
        {
          kind: "text",
          text: "Dollars aren't smooth, either. Plenty of people have a line somewhere, and at $1/$2 a good first guess is $100. It's the third digit. It's only a guess until you've watched the person, and watching means the same sort of hand in the same sort of pot.\n\nKings here, and you've got that. $151 in the middle, and this person paid $85 with top pair and threw top pair away for $110.",
        },
        {
          kind: "question",
          question: {
            id: "third-digit",
            kind: "choice",
            think: "choose",
            concepts: ["elastic", "population-read"],
            prompt: "You're betting for a jack. Which one?",
            options: [
              {
                id: "seventy-five",
                label: "$75, half the pot",
                verdict: "fine",
                why: "Called. You had room.",
              },
              {
                id: "ninety-five",
                label: "$95",
                verdict: "best",
                why: "The biggest number that still has two digits in it.",
              },
              {
                id: "one-ten",
                label: "$110",
                verdict: "wrong",
                why: "Fifteen dollars more, and it's the bet they folded this hand to.",
              },
              {
                id: "one-fifty",
                label: "$150, the pot",
                verdict: "wrong",
                why: "Against someone who doesn't mind three figures, sure. You've watched this one mind.",
              },
            ],
            explain:
              "$95 and $110 are the same bet to a computer: 63% and 73%. To this person one is money and the other is *a hundred dollars*. For a bluff, turn it around: $110 gets you a lot more than $95 does.\n\nTwo hands make a decent hint and no more. Watch for each person's own line, and keep checking it. Some people's is $50. Some people's is their last green chip, and some people haven't got one.",
          },
        },
      ],
    },
    {
      id: "tiny-pots",
      title: "And in small pots",
      table: { spot: nineEightBluff },
      blocks: [
        {
          kind: "text",
          text: "It works in the other direction. Nobody's done much here and there's $29 in the middle. Your nine-high needs a pair of sixes to go away.",
        },
        {
          kind: "question",
          question: {
            id: "small-pot-bluff",
            kind: "size",
            think: "choose",
            concepts: ["fold-equity", "overbet"],
            prompt: "“Calls $10 without looking. Looks at $40.” Size your bluff.",
            from: 0.25,
            to: 3,
            bands: [
              {
                upTo: 0.8,
                verdict: "wrong",
                why: "Nobody lays down a pair for the price of a sandwich.",
              },
              {
                upTo: 1.1,
                verdict: "fine",
                why: "A pot-sized bet of $29. It sounds firmer than it feels.",
              },
              {
                upTo: 1.9,
                verdict: "best",
                why: "$35 to $55: about where this person starts looking.",
              },
              {
                upTo: 3,
                verdict: "fine",
                why: "Works, probably. By now you're risking a lot to win $29.",
              },
            ],
            explain:
              "A bet of the whole pot sounds serious and it's $29. In a small pot you may need one and a half times what's there just to look like you mean it. Check the sum, though: $45 to win $29 has to work 61% of the time. Checking and losing $0 is always available.",
          },
        },
      ],
    },
    {
      id: "not-everyone",
      title: "Who doesn't do this",
      table: { spot: acesFourBet },
      blocks: [
        {
          kind: "text",
          text: "Some people do think in shares. The reg who studies, the friend who learned online. Put one of them in this seat and $20 into $183 is 11%. They won't fold anything with a chance, and now and then they'll raise it as a bluff.\n\nWith three aces, let them. With less, remember what you're selling.",
        },
        {
          kind: "math",
          title: "What $20 into $183 offers them",
          lines: [
            { say: "They put in $20 to win", sum: "183 + 20 + 20", is: 223, unit: "$" },
            { say: "So they need to be good", sum: "20 / 223", is: 9, unit: "%" },
          ],
        },
        {
          kind: "text",
          text: "A {gutshot} gets there on the next card about 9% of the time. So small dollars in a big pot are for boards where there isn't much to draw to. On [Ts 9s 8d] the same $20 is a gift with a bow on it.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "A fraction you carry around",
          text: "“I bet two-thirds.” In a $20 pot that's $13 and nobody notices. In a $300 pot it's $200 and somebody goes for a walk. It's the same rule and two completely different bets. Convert to dollars before you say it out loud.",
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
            id: "aces",
            title: "Twenty dollars with aces",
            start: {
              table: { spot: acesFourBet },
              question: {
                id: "start",
                kind: "choice",
                think: "predict",
                concepts: ["elastic"],
                prompt: "$20 into $183. Who does that size keep that $60 would lose?",
                options: [
                  {
                    id: "pairs",
                    label: "Queens, jacks and tens",
                    verdict: "best",
                    why: "They pay a little, once.",
                  },
                  {
                    id: "ace-king",
                    label: "Ace-king",
                    verdict: "wrong",
                    why: "That's here for $60 or for $210.",
                  },
                  {
                    id: "nobody",
                    label: "Nobody, it just looks weak",
                    verdict: "wrong",
                    why: "It might look weak as well. Queens call it either way.",
                  },
                ],
                explain: "It's a $20 bet at people who can stand $20.",
              },
            },
            twists: [
              {
                id: "one-raise",
                changes: "action",
                from: "start",
                say: "Same aces, same flop, same person. But all that happened before the flop was your $10 and their call. $23 in the middle.",
                table: { spot: acesOneRaise },
                question: {
                  id: "one-raise",
                  kind: "choice",
                  think: "predict",
                  concepts: ["elastic", "dry"],
                  prompt: "$20 again?",
                  options: [
                    {
                      id: "same",
                      label: "Yes: $20 is $20, so the same hands call",
                      verdict: "wrong",
                      why: "They read dollars, and they can also see there's only $23 to win.",
                    },
                    {
                      id: "too-big",
                      label: "No, tens and nines won't pay that here",
                      verdict: "best",
                      why: "The whole pot, on an ace-high board. $8 is about what a pair of tens has in it.",
                    },
                    {
                      id: "too-small",
                      label: "No, go bigger: my hand's huge",
                      verdict: "wrong",
                      why: "You've got three of the aces. Who's paying?",
                    },
                  ],
                  explain:
                    "Dollars matter most, and they aren't the only thing. With $183 out there, folding hurts. With $23 it doesn't. So the same $20 went from “I suppose so” to “no thanks”. $8, or a check.",
                },
                shift:
                  "The hands you'd like to be paid by are still middling pairs. What they'll pay fell, because there's so much less to lose by folding.",
              },
              {
                id: "crowd",
                changes: "players",
                from: "last",
                say: "Now three more people called the $10. Five of you, $50 in the middle, checked to you.",
                table: { spot: acesFiveWay },
                question: {
                  id: "crowd",
                  kind: "act",
                  think: "choose",
                  concepts: ["multiway", "elastic"],
                  prompt: "Top set, four opponents.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "Quiet board, and someone may stab. You could also get four checks.",
                    },
                    {
                      id: "third",
                      act: "bet",
                      size: 0.35,
                      verdict: "best",
                      why: "Small money, and four chances that somebody has a nine or a stubborn pair.",
                    },
                    {
                      id: "pot",
                      act: "bet",
                      size: 1,
                      verdict: "wrong",
                      why: "$50 into four people on an ace-high board means one thing, and you're holding most of it.",
                    },
                  ],
                  explain:
                    "The pot's bigger, so a smaller share of it does the job, just as it did in the re-raised pot. Two-thirds here would be $35, and with two or three people still to act behind them, a pair of nines isn't calling that.",
                },
                shift:
                  "$8 became $18 because there's more in the middle and more people who might have something. As a share of the pot it went nowhere, about a third both times.",
              },
            ],
            lesson:
              "$20, $8, $18. As fractions that's 11%, 35% and 36%, and there's no pattern you'd want to memorize. As “what will a middling pair pay, tonight, with this much out there?”, it's the same question three times.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Say the bet in dollars before you make it. That's how they'll hear it.",
    "As the pot grows, the same job takes a smaller share: about half, then a third, then a tenth.",
    "At $1/$2 the third digit is often a line. Find out if it is for this person, then stay under it for value and go over it to bluff.",
    "In a tiny pot, a pot-sized bet is still a tiny bet.",
  ],
  drills: [
    {
      id: "same-set-three-pots",
      tags: tag(2, "flop", "in", "single", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "eights",
        title: "Middle set, three pots",
        start: {
          table: { spot: eightsOneRaise },
          question: {
            id: "one-raise",
            kind: "size",
            think: "choose",
            concepts: ["elastic", "wet"],
            prompt: "$23 in the middle. You want sevens to call and nines-up to raise.",
            from: 0.1,
            to: 1.8,
            bands: [
              { upTo: 0.27, verdict: "fine", why: "Gets the calls. Doesn't provoke anyone." },
              {
                upTo: 0.7,
                verdict: "best",
                why: "$7 to $16. Cheap for a pair, big enough to raise.",
              },
              {
                upTo: 1.1,
                verdict: "fine",
                why: "Good against draws. The light pairs start to go.",
              },
              { upTo: 1.8, verdict: "wrong", why: "Most of what you wanted in is out." },
            ],
            explain: "About half the pot, about $12. Hang on to the $12 part.",
          },
        },
        twists: [
          {
            id: "re-raised",
            changes: "action",
            from: "start",
            say: "Same cards, but you re-raised before the flop. $73 in the middle.",
            table: { spot: eightsReRaised },
            question: {
              id: "re-raised",
              kind: "act",
              think: "choose",
              concepts: ["elastic", "3-bet-pot"],
              prompt: "Same job.",
              options: [
                {
                  id: "third",
                  act: "bet",
                  size: 0.34,
                  verdict: "best",
                  why: "A bit more than last time in dollars, a lot less as a share.",
                },
                {
                  id: "half",
                  act: "bet",
                  size: 0.5,
                  verdict: "fine",
                  why: "Works against overpairs and draws. Sixes and sevens are wincing.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "wrong",
                  why: "You've told sevens to go and nines-up to be careful.",
                },
              ],
              explain: "Half was right with $23 out there. Here a third is.",
            },
            shift: "The dollars doubled, the pot tripled. The share fell.",
          },
          {
            id: "crowd",
            changes: "players",
            from: "start",
            say: "No re-raise, but three more people came along for $10. $51 in the middle, and they've all checked.",
            table: { spot: eightsCrowd },
            question: {
              id: "crowd",
              kind: "act",
              think: "choose",
              concepts: ["multiway", "wet", "elastic"],
              prompt: "Five of you, a wet board, middle set.",
              options: [
                {
                  id: "check",
                  act: "check",
                  verdict: "wrong",
                  why: "Any seven, ten, jack or spade turns this into a guessing game.",
                },
                {
                  id: "third",
                  act: "bet",
                  to: 20,
                  verdict: "best",
                  why: "A nine calls, draws call, and two pair can still raise.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 1,
                  verdict: "fine",
                  why: "Charges the draws, who may well call on a board like this. You lose the pairs.",
                },
              ],
              explain:
                "With that many people there's nearly always a draw, so going bigger isn't crazy. But $20 is real money with three people left to act, and that's what they'll weigh.",
            },
            shift:
              "Same set, same board, same $10 before the flop. More people means more in the middle, and the share came down again.",
          },
        ],
        lesson: "$12, $25, $20. Learn the dollars, and look at the pot afterwards.",
      },
    },
    {
      id: "feels-bigger",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "which-bigger",
          kind: "choice",
          think: "predict",
          concepts: ["elastic"],
          prompt:
            "$1/$2, a rec with one pair on the river. Which bet are they more likely to fold to?",
          options: [
            {
              id: "pot-thirty",
              label: "$30 into $30",
              verdict: "wrong",
              why: "The whole pot, and it's thirty bucks.",
            },
            {
              id: "half-two-fifty",
              label: "$125 into $250",
              verdict: "best",
              why: "Half the pot, and it's a hundred and twenty-five dollars.",
            },
            {
              id: "same",
              label: "About the same: the pots differ too",
              verdict: "fine",
              why: "A fair answer about somebody you've never seen. By the book they'd fold more to the pot-sized one. By the wallet, the other way.",
            },
          ],
          explain:
            "The math says the pot-sized bet needs a better hand to call. The person says $30 is a round of drinks. That's the way to lean with someone who reads dollars, until they show you otherwise.",
        },
      ],
    },
    {
      id: "green-chip",
      table: { spot: kingsThreeFigures },
      tags: tag(2, "river", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "bluffing-instead",
          kind: "number",
          think: "predict",
          concepts: ["break-even"],
          prompt:
            "Say you had nothing here and wanted a jack to fold, so you went to $120, over their line. $151 in the middle. How often must it work?",
          answer: 44,
          within: 3,
          unit: "%",
          explain:
            "120 ÷ 271 is 44%. $95 would need only 39%, but it's on the wrong side of a number they care about. Paying $25 to cross that line is cheap.",
        },
        {
          id: "with-kings",
          kind: "act",
          think: "choose",
          concepts: ["elastic", "value-bet"],
          prompt: "You don't have nothing. You have kings. They check.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Jacks have been paying all the way.",
            },
            { id: "small", act: "bet", size: 0.3, verdict: "fine", why: "Snapped off." },
            {
              id: "ninety-five",
              act: "bet",
              size: 0.63,
              verdict: "best",
              why: "As big as it gets with two digits.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "wrong",
              why: "Over the price they folded this to.",
            },
          ],
          explain:
            "Same number, two sides of it. You've seen this before; here the number happens to be round.",
        },
      ],
    },
    {
      id: "four-bet-kings",
      table: { spot: kingsFourBet },
      tags: tag(2, "flop", "out", "4bet", "deep", "rec"),
      questions: [
        {
          id: "kings",
          kind: "act",
          think: "choose",
          concepts: ["elastic", "spr"],
          prompt: "Kings, a harmless flop, $183 in the middle and $210 behind.",
          options: [
            {
              id: "small",
              act: "bet",
              to: 35,
              verdict: "best",
              why: "Nines, jacks, ace-queen: everyone's still here, and what's left is an easy bet on the turn.",
            },
            {
              id: "half",
              act: "bet",
              size: 0.5,
              verdict: "fine",
              why: "Queens and jacks don't mind. You lose the nines and the ace-highs, who were drawing thin.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "fine",
              why: "Queens and jacks still pay it. It's a lot to ask of everyone else when two easy bets get there too.",
            },
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "A free look at an ace, and the queens were ready to pay.",
            },
          ],
          explain:
            "$35 now makes it $253 with $175 behind, and one more comfortable bet finishes the job. Only an ace hurts you, so there's no need to rush the price.",
        },
      ],
    },
    {
      id: "who-thinks-how",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "people",
          kind: "sort",
          think: "read",
          concepts: ["population-read", "reg"],
          prompt: "Who's hearing dollars, and who's hearing a share of the pot?",
          buckets: [
            { id: "dollars", label: "Dollars" },
            { id: "share", label: "Share of the pot" },
          ],
          items: [
            { id: "asks", label: "“How much is it?”, then stares at their chips", in: "dollars" },
            { id: "counts", label: "Counts the pot before every call", in: "share" },
            { id: "online", label: "Your friend who learned online", in: "share" },
            {
              id: "whale",
              label: "The whale on a third buy-in",
              in: "dollars",
              why: "If they're hearing anything.",
            },
            { id: "opens", label: "Raises to $15 whoever has limped", in: "dollars" },
            { id: "says-third", label: "Says “a third?” under their breath", in: "share" },
          ],
          explain:
            "Against the share people, small bets in big pots don't get you light calls so much as correct ones. Everyone else is reading the price tag.",
        },
      ],
    },
    {
      id: "match-size-to-pot",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "match",
          kind: "sort",
          think: "choose",
          concepts: ["elastic", "3-bet-pot"],
          prompt:
            "$1/$2, a wet flop, you're last to act with a big hand and you want light calls and raises. What share of the pot?",
          buckets: [
            { id: "half", label: "About half" },
            { id: "third", label: "About a third" },
            { id: "tenth", label: "A tenth to a fifth" },
          ],
          items: [
            { id: "single", label: "One raise and a call, $21", in: "half" },
            { id: "three-bet", label: "Re-raised and called, $73", in: "third" },
            { id: "four-bet", label: "Four bets, $183", in: "tenth" },
            { id: "five-way", label: "One raise, five players, $51", in: "third" },
            {
              id: "limped",
              label: "Two limpers and the blinds, $8",
              in: "half",
              why: "Or more. $4 is barely a bet at any table.",
            },
          ],
          explain:
            "Nearly all of those come out between $10 and $30. If you'd used half pot for the lot, you'd have gone from $4 to $90 with the same hand and the same aim.",
        },
      ],
    },
    {
      id: "home-game-line",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "whose-line",
          kind: "choice",
          think: "read",
          concepts: ["population-read"],
          prompt:
            "Your friend buys in for $60 at a time and has called $25, $30 and $20 on rivers tonight. They folded to $45 twice. What does that tell you?",
          options: [
            {
              id: "tight",
              label: "They're tight on rivers",
              verdict: "wrong",
              why: "They've called three of five. They're not tight, they're on a budget.",
            },
            {
              id: "line",
              label: "Their line is somewhere around $35 or $40",
              verdict: "best",
              why: "Under it they're curious. Over it they're careful.",
            },
            {
              id: "nothing",
              label: "Nothing: it depends on the pot each time",
              verdict: "best",
              why: "Also right. You don't know the pots or the hands, so it's a hunch to test. The split is very clean in dollars, though, so it's a hunch worth having.",
            },
          ],
          explain:
            "$35 or $40 is a good guess, and it's a guess: five bets, and nobody told you how big the pots were or what they threw away. $30 of a $60 stack is half of everything, so it does hang together. Test it the cheap way. Next good hand, bet $30 and see.",
        },
      ],
    },
    {
      id: "small-pot-check",
      table: { spot: nineEightBluff },
      tags: tag(3, "river", "in", "single", "normal", "rec"),
      questions: [
        {
          id: "what-calls",
          kind: "pick",
          think: "predict",
          concepts: ["fold-equity", "elastic"],
          prompt: "You bet $45 into $29. Which of these do you expect to fold?",
          options: [
            { id: "six", label: "[7h 6h]", right: true },
            {
              id: "king",
              label: "[Kh 9h]",
              right: false,
              why: "Top pair on a board where nothing happened. It's calling.",
            },
            { id: "fours", label: "[4d 4s]", right: true },
            {
              id: "queen",
              label: "[Ac Qc]",
              right: false,
              why: "Just hit a queen. Grumbles, pays, more often than you'd like.",
            },
            { id: "ace-high", label: "[Ah Jd]", right: true },
          ],
          explain:
            "Sixes, small pairs and ace-high go. Kings and fresh queens don't. If they check-called the flop with a lot of kings, leave this one alone; they usually bet or raise a king at some point, which is why it's worth a go.",
        },
      ],
    },
  ],
};
