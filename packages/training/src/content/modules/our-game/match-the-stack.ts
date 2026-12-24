import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** $650 in front of you and the whale, $200 in front of the reg. */
export const deepAceJack: Spot = {
  id: "our-game.aj-matched",
  stack: 650,
  hero: "BTN",
  cards: "As Js",
  villains: {
    CO: { type: "whale", notes: "Started with $200. It's been that kind of evening." },
    BB: { type: "reg", stack: 200, notes: "Tops up to $200 and not a dollar more." },
  },
  line: { pre: "CO call" },
};

/** You've got $200, the whale on your right has $650. Rebuy? */
export const couldMatch: Spot = {
  id: "our-game.aj-could-match",
  hero: "BTN",
  cards: "As Js",
  villains: {
    CO: { type: "whale", stack: 650, notes: "In four hands out of five, and winning them." },
  },
  line: { pre: "CO call" },
};
const regDeep = vary(couldMatch, {
  id: "our-game.aj-could-match-reg",
  villains: { CO: { type: "reg", notes: "Won it slowly, off everyone." } },
});
const nobodyDeep = vary(couldMatch, {
  id: "our-game.aj-could-match-nobody",
  villains: { CO: { stack: 200 } },
});

const twoDeep: Spot = {
  id: "our-game.a9-deep-behind",
  hero: "HJ",
  cards: "Ad 9d",
  villains: {
    CO: { type: "reg", stack: 650, notes: "Directly on your left. Re-raises when it suits them." },
    BTN: { type: "whale", stack: 650 },
  },
  line: { pre: "UTG fold" },
};

/** Top pair, and a nit who's woken up with $650 behind. */
const nitWakes: Spot = {
  id: "our-game.aj-deep-nit-raise",
  stack: 650,
  hero: "BTN",
  cards: "As Js",
  villains: { CO: { type: "nit", notes: "Limps small pairs. Second raise of the night." } },
  line: {
    pre: "CO call, BTN raise 14, SB fold, BB fold, CO call",
    flop: { cards: "Jd 8c 3s", acts: "CO check, BTN bet 20, CO call" },
    turn: { card: "5h", acts: "CO check, BTN bet 50, CO raise 180" },
  },
};

/** The hand the extra money's for. */
const eights: Spot = {
  id: "our-game.88-deep-whale",
  stack: 650,
  hero: "BTN",
  cards: "8d 8h",
  villains: {
    CO: { type: "whale", notes: "Called a $200 river with third pair earlier. It was good, too." },
  },
  line: {
    pre: "CO call, BTN raise 14, SB fold, BB fold, CO call",
    flop: { cards: "Jd 8c 3s", acts: "CO check, BTN bet 30, CO call" },
    turn: { card: "5h", acts: "CO check, BTN bet 90, CO call" },
    river: { card: "2d", acts: "CO check" },
  },
};
const threeStacks: Spot = {
  id: "our-game.qq-three-stacks",
  stack: 650,
  hero: "BTN",
  cards: "Qs Qh",
  villains: {
    HJ: { type: "station", stack: 90 },
    CO: { type: "whale" },
    BB: { type: "rec", stack: 240 },
  },
  line: { pre: "HJ call, CO call" },
};

export const matchTheStack: Lesson = {
  id: "our-game.match-the-stack",
  title: "How much should I have in front of me?",
  asks: "The big stack has $650 and I'm allowed to match it. Do I?",
  summary: "What the extra money is for, who it helps, and the one bad reason to put it there.",
  teaches: ["match-the-stack", "effective-stack"],
  steps: [
    {
      id: "matched",
      title: "You're allowed to",
      table: { spot: deepAceJack },
      blocks: [
        {
          kind: "text",
          text: "In our game you usually buy in for $40 to $200. But when you sit down or rebuy, you can go up to the **biggest stack at the table**. So at some point in the evening somebody has $650 and the app offers it to you, politely, usually about ninety seconds after you've lost a pot.\n\nSay you took it. $650 on the button, and the whale limps.",
        },
        {
          kind: "question",
          question: {
            id: "against-each",
            think: "read",
            concepts: ["match-the-stack", "effective-stack"],
            kind: "choice",
            prompt:
              "The whale has $650. The reg in the big blind has $200. What did your extra $450 change?",
            options: [
              {
                id: "both",
                label: "You're playing for $650 with anyone who's in the hand",
                verdict: "wrong",
                why: "The reg can only lose what they've got, and so they can only win that much from you.",
              },
              {
                id: "whale",
                label: "Everything against the whale, nothing against the reg",
                verdict: "best",
                why: "$650 deep on one side, $200 on the other, in the same hand.",
              },
              {
                id: "looks",
                label: "Mostly how you look. A big stack scares people",
                verdict: "wrong",
                why: "It might scare a nit. The whale hasn't counted theirs, never mind yours.",
              },
            ],
            explain:
              "Matching the stack doesn't make the game deeper. It makes the game deeper *with that person*. So the question is never “do I want $650 on the table?”. It's “do I want to play a $650 pot with them?”",
          },
        },
      ],
    },
    {
      id: "what-is-it-for",
      title: "Where does the extra $450 go?",
      blocks: [
        {
          kind: "text",
          text: "Mostly nowhere. Take an ordinary good hand: you raise their limp, they call, there's $31 in the middle, and you bet two thirds of the pot three times.",
        },
        {
          kind: "math",
          title: "Three normal bets into $31",
          lines: [
            { say: "Flop", sum: "31 * 2 / 3", is: 21, unit: "$" },
            { say: "Turn, into $73", sum: "73 * 2 / 3", is: 49, unit: "$" },
            { say: "River, into $171", sum: "171 * 2 / 3", is: 114, unit: "$" },
            {
              say: "All together, with the $14 before the flop",
              sum: "14 + 21 + 49 + 114",
              is: 198,
              unit: "$",
            },
          ],
        },
        {
          kind: "text",
          text: "That's a $200 stack, to within two dollars. It's not a coincidence that $200 feels like the right amount at $1/$2.\n\nSo the other $450 only goes in when somebody *raises*, or bets far more than usual. Those hands don't come along often, and when they do, somebody has something enormous. Before you put the money there, ask how often that somebody will be you.",
        },
      ],
    },
    {
      id: "we-tried-it",
      title: "What three times the chips buys",
      blocks: [
        {
          kind: "text",
          text: "So picture the whole evening against that whale, not one hand. Most of what you win comes from ordinary good hands and ordinary bets. Line them up with the rare ones.",
        },
        {
          kind: "compare",
          head: ["", "$200 each", "$650 each"],
          rows: [
            ["A good pair, three normal bets", "Wins about $200", "Wins about $200"],
            ["Your set against their two pair", "Wins $200", "Can win $650"],
            ["Your two pair against their set", "Loses $200", "Can lose $650"],
          ],
          note: "Only the bottom two rows moved, and they moved together.",
        },
        {
          kind: "question",
          question: {
            id: "what-did-we-learn",
            think: "goal",
            concepts: ["match-the-stack", "effective-stack", "variance"],
            kind: "choice",
            prompt: "Three times the chips. What did they buy?",
            options: [
              {
                id: "three-times",
                label: "Roughly three times the winnings, eventually",
                verdict: "wrong",
                why: "That's what it feels like it should do. The top row is most of your winnings, and it didn't change.",
              },
              {
                id: "swings",
                label: "A bit more profit, maybe, and much bigger nights in both directions",
                verdict: "best",
                why: "The whale was worth sitting with at $200. They were already the reason.",
              },
              {
                id: "worse",
                label: "Less, because the good player's money is at risk",
                verdict: "wrong",
                why: "Risk went up. That isn't the same as winnings going down.",
              },
            ],
            explain:
              "The profit comes from *who's there*, not from how much is piled up behind it. So matching is a fine idea against the right person, and never one you have to be in a hurry about.",
          },
        },
      ],
    },
    {
      id: "which-hands",
      title: "Different hands for deeper water",
      blocks: [
        {
          kind: "question",
          question: {
            id: "deep-hands",
            think: "goal",
            concepts: ["deep", "nuts", "implied-odds"],
            kind: "sort",
            prompt:
              "You match the whale. Compared with $200, which of these just got better, and which got more dangerous?",
            buckets: [
              { id: "better", label: "Got better" },
              { id: "worse", label: "Got more dangerous" },
            ],
            items: [
              { id: "sixes", label: "6-6", in: "better", why: "A set is what $650 is for." },
              {
                id: "a5s",
                label: "A-5 suited",
                in: "better",
                why: "The best flush, or a small loss.",
              },
              {
                id: "aj",
                label: "A-J offsuit",
                in: "worse",
                why: "One good pair. Glad to play $200, not sure about $650.",
              },
              { id: "87s", label: "8-7 suited, on the button", in: "better" },
              { id: "kt", label: "K-T offsuit", in: "worse" },
              {
                id: "j4s",
                label: "J-4 suited",
                in: "worse",
                why: "The flush you make and wish you hadn't.",
              },
            ],
            explain:
              "It's the straddle lesson run backwards. Shallow is good for one pair; deep is good for hands that end up as the best possible hand. If you match the stack and go on playing your $200 hands the $200 way, you've bought the danger without the upside.",
          },
        },
      ],
    },
    {
      id: "nit-wakes-up",
      title: "Your $450, in action",
      table: { spot: nitWakes },
      blocks: [
        {
          kind: "text",
          text: "Here's how it goes wrong. You're matched up at $650, and this time it's a nit with the other big stack. They limped, called your raise, called $20 on [Jd 8c 3s]. The turn's a five. You bet $50, and they make it $180.",
        },
        {
          kind: "question",
          question: {
            id: "aj-nit",
            think: "choose",
            concepts: ["nit", "check-raise", "deep"],
            kind: "act",
            prompt: "Top pair, best kicker. $130 to call, and $436 more behind that.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "They limp small pairs, and eights and threes both got there. You've lost $84.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "The $130 isn't the price. The price is $130 and then whatever they bet on the river.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$566 to find out it's a set.",
              },
            ],
            explain:
              "At $200 this is where the hand ends, with your last $116 against theirs. It'd be a mistake then too, for $116. Now the same mistake costs up to $566. That's what depth does: it leaves your good decisions about the same and makes the bad ones expensive.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "So, before you press the button",
          text: "Who has the big stack, and are you glad to play three big streets with them? Do they act before you or after you? And could you lose it tonight and be in a normal mood tomorrow?",
        },
      ],
    },
    {
      id: "wrong-side",
      title: "When $200 is a shield",
      table: { spot: twoDeep },
      blocks: [
        {
          kind: "text",
          text: "You've got $200. Two people have $650: the whale on the button and the reg, who's sitting right behind you and acts after you all night.\n\nYou'd love to play the whale for $650. You can't have that by itself, though.",
        },
        {
          kind: "question",
          question: {
            id: "match-two",
            think: "choose",
            concepts: ["match-the-stack", "effective-stack", "position", "reg"],
            kind: "choice",
            prompt: "Match them?",
            options: [
              {
                id: "match",
                label: "Yes. The whale's money is worth it",
                verdict: "wrong",
                why: "The reg gets to choose which of your pots with the whale to join. They'll be choosing well.",
              },
              {
                id: "stay",
                label: "Stay at $200 for now",
                verdict: "best",
                why: "The reg can win $200 from you and no more. And $200 is still plenty to win from a whale.",
              },
              {
                id: "middle",
                label: "Split it: rebuy to about $400",
                verdict: "fine",
                why: "Reasonable if you're comfortable against the reg. It's half a shield.",
              },
            ],
            explain:
              "Being the short stack isn't a sulk, it's a defense. If the reg goes home, or you swap to a seat on the whale's left, ask again. The answer might be different by eleven.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "The offer comes up again",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "rebuy-to-match",
            title: "$200 in front of you, $650 in front of them",
            start: {
              table: { spot: couldMatch },
              question: {
                id: "start",
                think: "choose",
                concepts: ["match-the-stack", "effective-stack", "whale"],
                kind: "choice",
                prompt:
                  "The whale has the $650 and sits on your right. Money's fine, you feel good, and you play these pots well. After this hand, do you top up to match?",
                options: [
                  {
                    id: "yes",
                    label: "Yes, match them",
                    verdict: "best",
                    why: "Loose, on your right, acting first for the rest of the night. This is the one.",
                  },
                  {
                    id: "no",
                    label: "No, stay at $200",
                    verdict: "fine",
                    why: "Nothing wrong with it. Most of what they'll give you fits in $200.",
                  },
                ],
                explain: "Everything lines up: the person, the seat, and you.",
              },
            },
            twists: [
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "Same chair, same $650. It's the reg sitting behind it.",
                table: { spot: regDeep },
                question: {
                  id: "reg",
                  think: "choose",
                  concepts: ["reg", "match-the-stack", "effective-stack"],
                  kind: "choice",
                  prompt: "Match?",
                  options: [
                    {
                      id: "yes",
                      label: "Yes, I've still got position on them",
                      verdict: "wrong",
                      why: "That helps. You'd still be putting out $450 to play the one person who's happy about it.",
                    },
                    {
                      id: "no",
                      label: "No, stay at $200",
                      verdict: "best",
                      why: "The money you win tonight is in the other seats, and $200 reaches it.",
                    },
                  ],
                  explain:
                    "You don't have to be scared of them. There just isn't a reason to make those pots bigger.",
                },
                shift:
                  "The amount, the seat and the offer are identical. The only thing you were ever matching was the person.",
              },
              {
                id: "nobody",
                changes: "depth",
                from: "start",
                say: "Back to the whale, who's just lost two in a row and is down to $200. The $650's on the far side of the table, with a nit who's folding till midnight.",
                table: { spot: nobodyDeep },
                question: {
                  id: "nobody",
                  think: "choose",
                  concepts: ["match-the-stack", "effective-stack"],
                  kind: "choice",
                  prompt: "The app will still let you go to $650. Do you?",
                  options: [
                    {
                      id: "yes",
                      label: "Yes, for when the whale rebuys",
                      verdict: "wrong",
                      why: "Then do it when they rebuy. Until then the only person you're deep with is the nit.",
                    },
                    {
                      id: "no",
                      label: "No, there's nobody to play it against",
                      verdict: "best",
                      why: "The whale has $200, so against them you've got $200 whatever's in front of you.",
                    },
                  ],
                  explain:
                    "Extra chips are only in play against somebody who's got them too. Here that's one person, waiting for a set.",
                },
                shift:
                  "The whale's as good a customer as ever, and matching stopped making sense. It's always about the two stacks, never the tallest one.",
              },
            ],
            lesson: "Match a person, not a number. And do it when things are calm.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The one bad reason",
          text: "“If I match, I can get it all back in one hand.” You can. You can also lose three times as much in one hand, and you're about to play it annoyed. The offer turns up right after you've been stacked, because that's when you're rebuying. Take your $200. If matching's still a good idea in half an hour, it'll still be there.",
        },
      ],
    },
  ],
  takeaways: [
    "Matching makes you deep with whoever has the money, and nobody else. Decide about them.",
    "Yes: loose, on your right, and you're calm. No: a good player on your left.",
    "Three normal bets use up $200. The rest only goes in when somebody has something huge.",
    "Never match to get it back in one hand.",
  ],
  drills: [
    {
      id: "against-each-one",
      table: { spot: threeStacks },
      tags: { level: 1, players: ["station", "whale", "rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "most-from-rec",
          think: "read",
          concepts: ["match-the-stack", "effective-stack"],
          kind: "number",
          prompt:
            "You've got $650, matched with the whale. What's the most you can lose to the big blind in this hand?",
          answer: 240,
          within: 0,
          unit: "$",
          explain: "All of theirs. The other $410 is only in danger from the whale.",
        },
        {
          id: "queens-size",
          think: "choose",
          concepts: ["isolation", "match-the-stack", "effective-stack"],
          kind: "act",
          prompt: "The station limps with $90, the whale limps. You've got queens.",
          options: [
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Four people and a pair of queens is a guessing game.",
            },
            {
              id: "ten",
              act: "raise",
              to: 10,
              verdict: "wrong",
              why: "Two people who call $10 with anything, and more behind.",
            },
            {
              id: "right",
              act: "raise",
              to: 20,
              verdict: "best",
              why: "A proper price for limpers who don't mind paying it.",
            },
            { id: "all", act: "allin", verdict: "wrong", why: "$650 into $7." },
          ],
          explain:
            "How deep you are doesn't change this raise much. It changes what happens if the whale's still raising on the turn.",
        },
      ],
    },
    {
      id: "five-tables",
      tags: { level: 2 },
      questions: [
        {
          id: "match-sort",
          think: "goal",
          concepts: ["match-the-stack", "effective-stack", "position"],
          kind: "sort",
          prompt: "Somebody has $700 and you're allowed to match. Yes or no?",
          buckets: [
            { id: "yes", label: "Match" },
            { id: "no", label: "Stay at $200" },
          ],
          items: [
            { id: "whale-right", label: "A whale, on your right", in: "yes" },
            { id: "reg-left", label: "A reg, on your left", in: "no" },
            {
              id: "station-right",
              label: "A station, two seats to your right",
              in: "yes",
              why: "They pay off big hands, and you're usually last.",
            },
            {
              id: "nit-any",
              label: "A nit, anywhere",
              in: "no",
              why: "When their $700 goes in, you don't want yours there.",
            },
            {
              id: "just-lost",
              label: "The whale who's just stacked you, five seconds ago",
              in: "no",
              why: "Right person, wrong five seconds.",
            },
            {
              id: "maniac-left",
              label: "A maniac, on your left",
              in: "no",
              why: "Tempting, and you'd be first to act in $700 pots against somebody who bets every time.",
            },
          ],
          explain:
            "Two questions do nearly all of it: who is it, and do they act before me? The fifth one's about you.",
        },
      ],
    },
    {
      id: "how-many-pots",
      tags: { level: 1 },
      questions: [
        {
          id: "pots",
          think: "goal",
          concepts: ["spr"],
          kind: "number",
          prompt:
            "You raise a limper to $15 and only they call, so there's $33 in the middle. You both started with $650. About how many pots are behind?",
          hint: "At $200 it'd be about five and a half.",
          answer: 19,
          within: 1.5,
          unit: ":1",
          explain:
            "$635 ÷ $33. At five and a half, top pair can play for everything. At nineteen it can't, except against somebody who really will call with anything.",
        },
      ],
    },
    {
      id: "good-reason",
      tags: { level: 1 },
      questions: [
        {
          id: "reasons",
          think: "goal",
          concepts: ["tilt", "match-the-stack", "effective-stack"],
          kind: "sort",
          prompt: "Why are you topping up to $650?",
          buckets: [
            { id: "good", label: "Good reason" },
            { id: "bad", label: "Bad reason" },
          ],
          items: [
            {
              id: "calls",
              label: "“They've got it, they call too much, and I act after them”",
              in: "good",
            },
            { id: "back", label: "“I'm down $300”", in: "bad" },
            {
              id: "bully",
              label: "“A big stack lets me push people around”",
              in: "bad",
              why: "The people with $200 can only be pushed for $200. You could do that already.",
            },
            {
              id: "afford",
              label: "“I can afford it”",
              in: "bad",
              why: "It's a reason you're allowed to. It isn't a reason to.",
            },
            {
              id: "suited",
              label: "“I'm playing pairs and suited aces against two loose stacks”",
              in: "good",
            },
            {
              id: "everyone",
              label: "“Everyone else has”",
              in: "bad",
              why: "Then it's a bigger game than the one you came for. Decide if you want to be in it.",
            },
          ],
          explain:
            "The good ones name a person and a plan. The bad ones are about the size of the pile.",
        },
      ],
    },
    {
      id: "what-its-for",
      table: { spot: eights },
      tags: {
        level: 3,
        players: ["whale"],
        street: "river",
        position: "in",
        pot: "single",
        depth: "deep",
      },
      questions: [
        {
          id: "flop-size",
          at: { street: "flop", acts: 1 },
          think: "goal",
          concepts: ["deep", "geometric", "set"],
          kind: "choice",
          prompt:
            "Middle set, $31 in the middle, $636 behind, and the whale's got it too. What's different from $200?",
          options: [
            {
              id: "slow",
              label: "Go slowly, so they don't run away",
              verdict: "wrong",
              why: "They don't run. And $636 won't fit in by itself.",
            },
            {
              id: "bigger",
              label: "Bet about the pot now, so the big bets later look normal",
              verdict: "best",
              why: "$30, $90, and then the river bet is $270. Two thirds each time only uses up $200.",
            },
            {
              id: "same",
              label: "Nothing. Same bets, same hand",
              verdict: "wrong",
              why: "You'd win $184 from somebody who had $636 for you.",
            },
          ],
          explain: "This is the hand you matched for, so size it that way from the first bet.",
        },
        {
          id: "turn-size",
          at: { street: "turn", acts: 1 },
          think: "choose",
          concepts: ["value-bet", "inelastic", "whale"],
          kind: "act",
          prompt: "They called $30. A five, and $91 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "A street with a set and a whale, thrown away.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.33,
              verdict: "wrong",
              why: "$30 again. At this rate you'll need five more streets.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "Jacks, eights, straight draws: this person hasn't been asked for enough yet.",
            },
          ],
          explain:
            "Each pot-sized bet triples the next one. That's how a $31 pot gets to be a $1,300 one.",
        },
        {
          id: "river-size",
          think: "choose",
          concepts: ["overbet", "value-bet", "whale"],
          kind: "act",
          prompt: "A deuce. $271 in the middle, $516 behind, and they check.",
          options: [
            {
              id: "half",
              act: "bet",
              size: 0.45,
              verdict: "fine",
              why: "It gets called a bit more often than the pot does, and wins less than half as much.",
            },
            {
              id: "pot",
              act: "bet",
              size: 1,
              verdict: "best",
              why: "$270, and you've seen them pay $200 with third pair. This is about the number you know works.",
            },
            {
              id: "all",
              act: "allin",
              verdict: "fine",
              why: "It needs more than half of the people who'd call $270 to call $516 as well. One $200 call can't tell you that.",
            },
          ],
          explain:
            "Put the two bets side by side. Say worse hands always call $270. For the shove to match that, they have to call $516 at least 52 times in a hundred, and nobody's bet twice the pot at this person yet. If you'd watched them pay that with one pair, shove.\n\nYou'll finish with $246 in front of you and it isn't a failure. With $200 stacks you'd have run out on the turn. The other $200 they've just called is what you matched them for.",
        },
      ],
    },
    {
      id: "reg-moves",
      tags: { level: 2 },
      questions: [
        {
          id: "seat-change",
          think: "goal",
          concepts: ["position", "reg"],
          kind: "choice",
          prompt:
            "You matched the whale an hour ago and you've both got about $700. Now a reg with $700 sits down on your left. What's the sensible change?",
          options: [
            {
              id: "nothing",
              label: "None. You're deep with the whale and that's what counts",
              verdict: "wrong",
              why: "You're deep with the reg too, now, and they're the one with position.",
            },
            {
              id: "tighter",
              label: "Play fewer medium hands, and look for a seat on the other side",
              verdict: "best",
              why: "Your chips can't leave the table, but you can choose the pots, and maybe the chair.",
            },
            {
              id: "war",
              label: "Re-raise the reg a lot, so they know",
              verdict: "wrong",
              why: "You sat down to play the whale. Don't audition for somebody else.",
            },
          ],
          explain:
            "How deep you want to be depends on who's there, and that changes without anyone asking you. Check again whenever a chair fills.",
        },
      ],
    },
    {
      id: "nit-again",
      table: { spot: nitWakes, at: { street: "turn", acts: 1 } },
      tags: {
        level: 2,
        players: ["nit"],
        street: "turn",
        position: "in",
        pot: "single",
        depth: "deep",
      },
      questions: [
        {
          id: "second-bet",
          think: "goal",
          concepts: ["pot-control", "nit"],
          kind: "choice",
          prompt:
            "Back up one bet. The nit has called your raise and $20 on jack-eight-three, and checks the turn. You've got top pair and $616 behind. What are you worried about?",
          options: [
            {
              id: "free",
              label: "Letting a draw see the river for free",
              verdict: "wrong",
              why: "There's ten-nine, and nits mostly fold that before the flop.",
            },
            {
              id: "raise",
              label: "Bloating a pot against somebody who raises only monsters",
              verdict: "best",
              why: "Bet if you like, worse jacks do call. But know before you do it that a raise is the end.",
            },
            {
              id: "nothing",
              label: "Nothing. It's top pair, top kicker",
              verdict: "wrong",
              why: "It's one pair, in the deepest pot of the night, with the tightest person in the room.",
            },
          ],
          explain:
            "Checking here isn't timid. One more bet on the river gets the same jacks to pay, and the sets never get to raise you.",
        },
      ],
    },
    {
      id: "take-the-two-hundred",
      tags: { level: 1 },
      questions: [
        {
          id: "just-stacked",
          think: "choose",
          concepts: ["tilt"],
          kind: "choice",
          prompt:
            "Your aces just lost to nine-six for $200. The winner has $480 now. The app offers you anything from $40 to $480.",
          options: [
            {
              id: "max",
              label: "$480, while they're feeling lucky",
              verdict: "wrong",
              why: "They might well play badly. So might you, and you're the one deciding right now.",
            },
            {
              id: "usual",
              label: "Your usual $200, and look again in half an hour",
              verdict: "best",
              why: "It covers nearly every pot you'll play. The $480 isn't going anywhere.",
            },
            {
              id: "forty",
              label: "$40, to be careful",
              verdict: "wrong",
              why: "It isn't careful, it's a different game: one bet and a prayer. Fine if you like it, odd as a reaction.",
            },
          ],
          explain:
            "The best time to decide how much to have in front of you is before you sit down. The second best is when nothing's just happened.",
        },
      ],
    },
  ],
};
