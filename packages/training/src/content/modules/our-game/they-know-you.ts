import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** Ace-ten, three streets, against a reg who's seen you before. A normal night. */
export const aceTen: Spot = {
  id: "our-game.at-normal-night",
  stack: 300,
  hero: "BTN",
  cards: "Ah Tc",
  villains: { BB: { type: "reg" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ts 7d 3c", acts: "BB check, BTN bet 12, BB call" },
    turn: { card: "4h", acts: "BB check, BTN bet 30, BB call" },
    river: { card: "Kd", acts: "BB check" },
  },
};
export const aceTenCaught = vary(aceTen, {
  id: "our-game.at-caught-bluffing",
  villains: {
    BB: {
      type: "reg",
      notes:
        "Saw you turn over a missed draw an hour ago. Since then, called your river bet with a pair of sevens and wasn't sorry.",
    },
  },
});
const aceTenQuiet = vary(aceTen, {
  id: "our-game.at-quiet-night",
  villains: {
    BB: { type: "reg", notes: "“Oh, you're playing one?” It's your first hand in an hour." },
  },
});
const aceTenPhone = vary(aceTen, {
  id: "our-game.at-rec-on-phone",
  villains: {
    BB: {
      type: "rec",
      notes:
        "Booking a holiday. Called two rivers tonight with second pair and went back to the phone.",
    },
  },
});
const missedCaught = vary(aceTenCaught, { id: "our-game.98-caught-bluffing", cards: "9s 8s" });
const missedQuiet = vary(aceTenQuiet, { id: "our-game.98-quiet-night", cards: "9s 8s" });
const aceKingCaught = vary(aceTenCaught, { id: "our-game.ak-caught-bluffing", cards: "As Kc" });

/** Now you're the one being read: they think you fold. */
export const kingNine: Spot = {
  id: "our-game.k9-they-think-you-fold",
  stack: 300,
  hero: "BB",
  cards: "Ks 9s",
  villains: {
    BTN: {
      type: "reg",
      notes: "Watched you fold to three river bets tonight. Has bet every river against you since.",
    },
  },
  line: {
    pre: "BTN raise 10, SB fold, BB call",
    flop: { cards: "Kd 8h 3c", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "5s", acts: "BB check, BTN bet 28, BB call" },
    river: { card: "2h", acts: "BB check, BTN bet 80" },
  },
};
const kingNineRec = vary(kingNine, {
  id: "our-game.k9-rec-river",
  villains: { BTN: { type: "rec", notes: "Couldn't tell you who won the last hand." } },
});

export const theyKnowYou: Lesson = {
  id: "our-game.they-know-you",
  title: "They've seen you do this",
  asks: "We've played every Friday for five years. What do they think I have?",
  summary: "The file your friends keep on you, how to use it, and why to stop at one level.",
  teaches: ["table-image"],
  steps: [
    {
      id: "a-normal-friday",
      title: "A normal Friday",
      table: { spot: aceTen },
      blocks: [
        {
          kind: "text",
          text: "You've bet [Ah Tc] twice on [Ts 7d 3c 4h] and been called twice by one of the {reg|regs}. The river's the king of diamonds. They check, with $105 in the middle.\n\nYou'd like one more bet out of them. Who's going to pay it?",
        },
        {
          kind: "question",
          question: {
            id: "who-is-here",
            think: "read",
            concepts: ["range", "combo", "value-target"],
            kind: "sort",
            prompt:
              "You bet $60. On an ordinary night, against somebody careful, where do these go?",
            buckets: [
              { id: "beats", label: "Calls, and beats you" },
              { id: "some", label: "Calls some of the time" },
              { id: "folds", label: "Folds" },
            ],
            items: [
              { id: "kt", label: "K-T", hands: "KT", in: "beats" },
              { id: "k7", label: "K-7 suited", hands: "K7s", in: "beats" },
              {
                id: "sets",
                label: "T-T, 7-7, 3-3 and T-7 suited",
                hands: "TT, 77, 33, T7s",
                in: "beats",
              },
              {
                id: "straight",
                label: "6-5 suited",
                hands: "65s",
                in: "beats",
                why: "It had a {gutshot} on the flop, and the four was the card.",
              },
              {
                id: "tens",
                label: "Worse tens: Q-T, J-T, T-9, T-8 suited",
                hands: "QT, JT, T9, T8s",
                in: "some",
              },
              {
                id: "sevens",
                label: "Sevens: A-7, 8-7, 7-6 suited",
                hands: "A7s, 87s, 76s",
                in: "folds",
              },
              { id: "pairs", label: "8-8, 9-9, 6-6", hands: "88, 99, 66", in: "folds" },
            ],
            explain:
              "The king is a bad card for a second bet of value: it makes your pair look smaller to everyone. Twenty-one hands beat you. There are 26 worse tens, and if about half of them pay, that's 13. You'd be betting to lose more often than you win. So on a normal night, check.",
          },
        },
      ],
    },
    {
      id: "not-a-normal-friday",
      title: "Not a normal Friday",
      table: { spot: aceTenCaught },
      blocks: [
        {
          kind: "text",
          text: "Same hand. But an hour ago you bet three streets with a flush draw that never came, somebody called, and you had to turn over nine-high. This reg was sitting next to you. They've brought it up twice, once while you were in the kitchen. And half an hour ago they called your river bet with a pair of sevens, lost, and said they'd do it again.",
        },
        {
          kind: "question",
          question: {
            id: "at-tonight",
            think: "choose",
            concepts: ["table-image", "thin-value"],
            kind: "act",
            prompt: "$105 in the middle, and they check.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "fine",
                why: "Right on any other night. If all you had was them going on about the bluff, I'd still check. But you've seen them pay.",
              },
              {
                id: "sixty",
                act: "bet",
                size: 0.57,
                verdict: "best",
                why: "If they called with sevens, they're calling with a ten. They're not calling your hand, they're calling the last one.",
              },
              {
                id: "jam",
                act: "allin",
                verdict: "wrong",
                why: "$248 is a new question. Annoyed is good for about $60 to $80.",
              },
            ],
            explain:
              "Do the count again. The same 21 hands beat you. To be worth betting, you need at least 21 worse ones to pay, and there are 26 tens and eight sevens. So nearly all the tens have to call, or most of them and a few sevens.\n\nPeople talking about your bluff doesn't get you there. Somebody who's *called* with a pair of sevens since does. Your cards didn't improve. Your reputation got worse, and that's worth money.",
          },
        },
      ],
    },
    {
      id: "the-file",
      title: "There's a file on you",
      blocks: [
        {
          kind: "text",
          text: "Everything so far has been about them: what they have, what they call with, who they are. Among strangers that's nearly the whole job. Among friends there's a second file, and it's yours. They've been filling it in for five years.\n\nDon't try to guess what it says. **List what you've shown.** They can only have written down what they saw.",
        },
        {
          kind: "question",
          question: {
            id: "in-the-file",
            think: "read",
            concepts: ["table-image", "showdown"],
            kind: "sort",
            prompt: "Tonight so far. Which of these are in the file?",
            buckets: [
              { id: "in", label: "They saw it" },
              { id: "out", label: "Only you know" },
            ],
            items: [
              { id: "bluff", label: "The bluff that got called", in: "in" },
              {
                id: "laydown",
                label: "The two pair you folded, brilliantly",
                in: "out",
                why: "They saw you fold. As far as anyone knows it was jack-high.",
              },
              { id: "hour", label: "An hour without playing a hand", in: "in" },
              {
                id: "stolen",
                label: "The river you stole and mucked",
                in: "out",
                why: "They may suspect. Most people assume you had it.",
              },
              {
                id: "limp",
                label: "Limping aces, once, and showing them",
                in: "in",
                why: "They'll be scared of your limps for a month.",
              },
              { id: "plan", label: "Your decision to play tighter this week", in: "out" },
            ],
            explain:
              "People feel as if everyone saw their good folds and clever thoughts. They saw your chips move and the cards you turned over. That's the file, and it's shorter and cruder than you'd like.",
          },
        },
      ],
    },
    {
      id: "use-it",
      title: "What to do with it",
      blocks: [
        {
          kind: "compare",
          head: ["What they've seen", "What they'll do", "So you"],
          rows: [
            [
              "You got caught bluffing",
              "Call you more",
              "Value-bet thinner and bigger. Stop bluffing that person",
            ],
            ["You haven't played in an hour", "Give you credit", "Take a pot or two with nothing"],
            ["You folded three rivers", "Bet at you more", "Call one with a decent hand"],
            [
              "You only bet big when you have it",
              "Fold to your big bets",
              "Bluff one. Then value-bet smaller",
            ],
          ],
          note: "Each row works once or twice. Then the file gets a new page.",
        },
        {
          kind: "text",
          text: "Notice you don't change what you *are*. You look at what they believe, work out what mistake it leads them into, and then let them make it. The best time for a big hand is just after a bad bluff. The best time for a bluff is after an hour of nothing.",
        },
      ],
    },
    {
      id: "who-is-reading",
      title: "Is anyone reading it?",
      blocks: [
        {
          kind: "text",
          text: "Most of the table isn't. They're looking at their own cards, or at pictures of a dog. Your {table-image|image} only exists in the heads of people who are paying attention.",
        },
        {
          kind: "question",
          question: {
            id: "who-notices",
            think: "read",
            concepts: ["table-image", "read"],
            kind: "sort",
            prompt: "Whose decisions change because of what you showed an hour ago?",
            buckets: [
              { id: "yes", label: "Theirs do" },
              { id: "no", label: "Not theirs" },
            ],
            items: [
              { id: "asks", label: "Said “did you have it?” after you mucked", in: "yes" },
              {
                id: "station",
                label: "Calls with any pair, whoever's betting",
                in: "no",
                why: "They were calling you before you did anything.",
              },
              {
                id: "story",
                label: "Told the bluff story to somebody who arrived late",
                in: "yes",
              },
              { id: "phone", label: "Asked whose turn it was, and it was theirs", in: "no" },
              { id: "reg", label: "The reg who sat out a hand to watch you play one", in: "yes" },
              {
                id: "nit",
                label: "Folds to big bets from everybody",
                in: "no",
                why: "They have one rule, and you're covered by it.",
              },
            ],
            explain:
              "If nobody's reading, play the person, as you've done all along. One or two people at any table are, and it's usually the ones who talk about hands. And they tend to remember the last big thing and not the pattern.",
          },
        },
      ],
    },
    {
      id: "one-level",
      title: "Then stop",
      blocks: [
        {
          kind: "text",
          text: "They saw you bluff, so they'll call. That's one step, and there's money in it.\n\nThey saw you bluff, so they'll call, but they know that you know, so you'll have it, so they'll fold, so you should bluff. That's four steps. You're both now playing against somebody you made up.",
        },
        {
          kind: "question",
          question: {
            id: "how-many-levels",
            think: "predict",
            concepts: ["table-image", "read"],
            kind: "choice",
            prompt: "What actually beats “but they know that I know”?",
            options: [
              {
                id: "deeper",
                label: "Going one level deeper than they do",
                verdict: "wrong",
                why: "You'd have to know exactly where they stopped. They don't know that themselves.",
              },
              {
                id: "evidence",
                label: "Something they did since: have they called you lighter yet?",
                verdict: "best",
                why: "If they've called with third pair, they're on step one. If they haven't, they may not be playing this game at all.",
              },
              {
                id: "random",
                label: "Mixing it up so nobody can tell",
                verdict: "fine",
                why: "It's what to do against the one friend who really does keep up. Against the others you'd be giving up the easy money.",
              },
            ],
            explain:
              "One step, and then look for evidence. And before you switch back, check that *they've* switched. People do this constantly: they get caught bluffing, value-bet once, and go straight back to bluffing somebody who's still calling.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The private war",
          text: "Two friends who are sure they've got each other worked out will put in $200 each with second pair and ace-high. It makes a great story. It's told by the third person in the hand, who had a set.",
        },
      ],
    },
    {
      id: "what-if",
      title: "The same river, other nights",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "other-nights",
            title: "$105, and they check to you",
            start: {
              table: { spot: aceTenCaught },
              question: {
                id: "start",
                think: "choose",
                concepts: ["table-image", "thin-value"],
                kind: "act",
                prompt: "Ace-ten. They watched you get caught an hour ago.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "Safe. You're saving them from a call they've shown you they want to make.",
                  },
                  {
                    id: "bet",
                    act: "bet",
                    size: 0.57,
                    verdict: "best",
                    why: "The tens and the sevens are curious tonight.",
                  },
                ],
                explain:
                  "A bet that loses a little on an ordinary night, and makes money on this one.",
              },
            },
            twists: [
              {
                id: "quiet",
                changes: "player",
                from: "start",
                say: "Rub out the bluff. Tonight you've folded for an hour, and they've noticed that instead.",
                table: { spot: aceTenQuiet },
                question: {
                  id: "quiet",
                  think: "choose",
                  concepts: ["table-image", "thin-value"],
                  kind: "act",
                  prompt: "Ace-ten, the same river.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "They give you credit, so only hands that beat you will pay.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.57,
                      verdict: "wrong",
                      why: "The sevens fold and the tens believe you. That leaves king-ten.",
                    },
                  ],
                  explain: "Respect is lovely, and it's bad for thin bets.",
                },
                shift:
                  "The hands they can have are the same. Which of them put $60 in depends on what they think you're like.",
              },
              {
                id: "missed",
                changes: "cards",
                from: "last",
                say: "Still the quiet night. Now it's [9s 8s]: the straight draw that didn't come.",
                table: { spot: missedQuiet },
                question: {
                  id: "missed",
                  think: "choose",
                  concepts: ["table-image", "bluff", "break-even"],
                  kind: "act",
                  prompt: "Nine-high, and an hour of good behavior behind you.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "You win this about one time in twenty.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.7,
                      verdict: "best",
                      why: "$75 needs to work 42% of the time. The sevens and pocket pairs go, and so do half the tens, which is just about enough on a normal night. After an hour of folding, more of the tens believe you.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "$248 to win $105, and it folds hardly anything extra.",
                    },
                  ],
                  explain:
                    "The king's a good card for the story and the story has a good narrator. This is what the hour of folding was for.",
                },
                shift:
                  "The credit that made ace-ten a check makes nine-high a bet. It's one belief, and you spend it differently depending on what you're holding.",
              },
              {
                id: "phone",
                changes: "player",
                from: "start",
                say: "Ace-ten again. The big blind's a rec, and they're booking a holiday.",
                table: { spot: aceTenPhone },
                question: {
                  id: "phone",
                  think: "choose",
                  concepts: ["rec", "thin-value"],
                  kind: "act",
                  prompt: "They check without looking up.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They called twice with something, and a river bet hasn't put them off yet tonight.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.57,
                      verdict: "best",
                      why: "Any ten calls, and a seven might. You've watched them do it twice, for no reason to do with you.",
                    },
                  ],
                  explain:
                    "They'd call with a ten or a seven from anybody. They haven't got a file on you. They've got a flight to Lisbon.",
                },
                shift:
                  "The same bet as with the angry reg, for a completely different reason. There, it's what they think of you. Here, it's that they don't.",
              },
            ],
            lesson:
              "What have I shown, did this person see it, and what will it make them do? If the answer to the second one's no, skip the rest.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "List what you've shown. That's your image; your good folds aren't in it.",
    "Caught bluffing: bet more hands for value. Quiet for an hour: take one with nothing.",
    "It only works on people who are watching. Most aren't.",
    "One step, then look for evidence. Past that you're arguing with yourself.",
  ],
  drills: [
    {
      id: "ace-king-angry",
      table: { spot: aceKingCaught },
      tags: { level: 1, players: ["reg"], street: "river", position: "in", pot: "single" },
      questions: [
        {
          id: "ak-size",
          think: "choose",
          concepts: ["value-bet", "table-image"],
          kind: "act",
          prompt:
            "This time the river king is yours. They still haven't let the bluff go. $105 in the middle.",
          options: [
            {
              id: "small",
              act: "bet",
              size: 0.25,
              verdict: "wrong",
              why: "$25 from somebody who's dying to call. Ask for more.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.75,
              verdict: "best",
              why: "Tens and sevens that would've folded to $80 last week want to see it tonight.",
            },
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "They won't bet it for you. They'll just show you a ten.",
            },
          ],
          explain:
            "On a quiet night half pot gets more, since only good hands look you up. Being caught bluffing is a sort of loan. This is when you collect.",
        },
      ],
    },
    {
      id: "nine-eight-angry",
      table: { spot: missedCaught },
      tags: { level: 1, players: ["reg"], street: "river", position: "in", pot: "single" },
      questions: [
        {
          id: "bluff-again",
          think: "choose",
          concepts: ["bluff", "table-image"],
          kind: "act",
          prompt:
            "Nine-high on ten-seven-trey-four-king. It's the same person, an hour after they saw your last one.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "best",
              why: "They're looking for a reason. Don't be it.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.7,
              verdict: "wrong",
              why: "“They'd never think I'd do it *again*.” They think you do nothing else.",
            },
            {
              id: "all",
              act: "allin",
              verdict: "wrong",
              why: "It's the same bluff in a bigger coat.",
            },
          ],
          explain:
            "It'd be a good bluff against somebody who arrived ten minutes ago. Give this one up and wait for a king.",
        },
      ],
    },
    {
      id: "they-think-you-fold",
      table: { spot: kingNine },
      tags: {
        level: 3,
        players: ["reg"],
        street: "river",
        position: "out",
        pot: "single",
        depth: "deep",
      },
      questions: [
        {
          id: "k9-turn",
          at: { street: "turn", acts: 2 },
          think: "choose",
          concepts: ["bluff-catcher"],
          kind: "act",
          prompt: "Top pair, so-so kicker. They've bet $10 and now $28 into $41.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "One more folded king and they'll start betting without looking.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Good against plenty, and nothing's changed since the flop.",
            },
            {
              id: "raise",
              act: "raise",
              to: 90,
              verdict: "wrong",
              why: "It gets rid of exactly the hands you're hoping they've got.",
            },
          ],
          explain:
            "Two streets, no surprises. Now think about what's in the file before they bet again.",
        },
        {
          id: "what-does-it-say",
          at: { street: "river", acts: 1 },
          think: "read",
          concepts: ["table-image"],
          kind: "choice",
          prompt: "A deuce. You check. What do they think you do on rivers?",
          options: [
            {
              id: "call",
              label: "Call, because you've got top pair",
              verdict: "wrong",
              why: "They don't know you've got top pair. They know what you did with the last three.",
            },
            {
              id: "fold",
              label: "Fold to a big bet, like the last three times",
              verdict: "best",
              why: "It's what they've seen, and they've been acting on it.",
            },
            {
              id: "nothing",
              label: "They haven't thought about it",
              verdict: "wrong",
              why: "They've bet each river against you since. That's a thought.",
            },
          ],
          explain:
            "Three folds tonight, all of them perhaps correct. That isn't what gets written down.",
        },
        {
          id: "k9-river",
          think: "choose",
          concepts: ["bluff-catcher", "hero-call"],
          kind: "act",
          prompt: "They bet $80 into $97.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "fine",
              why: "Close. You haven't actually seen one of those river bets turned over. It's just a lot of rivers.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "31% needed, which is about what a decent king has here on an average night. Betting *every* river means more bluffs than that.",
            },
            {
              id: "raise",
              act: "allin",
              verdict: "wrong",
              why: "You've caught them or you haven't. Raising doesn't help either way.",
            },
          ],
          explain:
            "Win or lose, call here once and the rivers calm down. If this was the first river they'd ever bet at you, folding would be fine.",
        },
      ],
    },
    {
      id: "file-or-not",
      tags: {
        level: 2,
        players: ["reg"],
        street: "river",
        position: "out",
        pot: "single",
        depth: "deep",
      },
      questions: [],
      whatIf: {
        id: "who-bets-k9",
        title: "$80 on the river",
        start: {
          table: { spot: kingNine },
          question: {
            id: "reg-bet",
            think: "choose",
            concepts: ["table-image", "bluff-catcher"],
            kind: "act",
            prompt:
              "King-nine. The reg who's bet each river at you since you started folding them.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "fine",
                why: "That's what the bet's for. It isn't a terrible fold, just the fourth one.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "A decent hand, a fair price, and somebody with a theory about you.",
              },
            ],
            explain: "They're bluffing your history, not your hand.",
          },
        },
        twists: [
          {
            id: "rec-bet",
            changes: "player",
            from: "start",
            say: "Same three bets, from a rec who couldn't tell you who won the last hand.",
            table: { spot: kingNineRec },
            question: {
              id: "rec-bet",
              think: "choose",
              concepts: ["rec", "bluff-catcher"],
              kind: "act",
              prompt: "$80 into $97.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "A rec who bets three times has a better king or more. You win about 7%.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "wrong",
                  why: "“They think I fold.” They don't think about you at all.",
                },
              ],
              explain:
                "No file, so no reason for them to be bluffing you in particular, and recs don't do much of the other kind.",
            },
            shift:
              "Your three folded rivers happened in both hands. They only matter if the person betting was watching.",
          },
        ],
        lesson: "Before you use your image, check that anybody's got a copy.",
      },
    },
    {
      id: "step-one",
      tags: { level: 2 },
      questions: [
        {
          id: "how-far",
          think: "predict",
          concepts: ["table-image", "read"],
          kind: "choice",
          prompt:
            "You got caught bluffing at nine. At ten the same friend called your river bet with third pair and lost. It's half past ten and you've got nothing on a river against them. Bluff?",
          options: [
            {
              id: "yes",
              label: "Yes. They just got burned, they'll fold now",
              verdict: "wrong",
              why: "Maybe. You've got one piece of evidence and it says they call.",
            },
            {
              id: "no",
              label: "No. The last thing you saw them do was call light",
              verdict: "best",
              why: "Switch when they do, not when you think they ought to.",
            },
            {
              id: "small",
              label: "A small one, to test it",
              verdict: "wrong",
              why: "The hands that called big will call small as well.",
            },
          ],
          explain:
            "The day they fold a decent hand to you and show it, start again. Until then it's still value-betting season.",
        },
      ],
    },
    {
      id: "show-it",
      tags: { level: 2 },
      questions: [
        {
          id: "show-this",
          think: "goal",
          concepts: ["table-image"],
          kind: "choice",
          prompt:
            "No side games on. You raise with six-five, bet the flop, and everyone folds. Do you show it?",
          options: [
            {
              id: "show",
              label: "Show. They'll pay off your next big hand",
              verdict: "fine",
              why: "It can work, if you've got the patience to wait for the big hand and they're still thinking about it when it comes.",
            },
            {
              id: "muck",
              label: "Muck, and say nothing",
              verdict: "best",
              why: "They assumed you had it. That's worth another pot or two just as it is.",
            },
            {
              id: "lie",
              label: "Muck, and tell them it was aces",
              verdict: "wrong",
              why: "They've known you for five years.",
            },
          ],
          explain:
            "A showed bluff is an advert, and adverts cost something: here, all the folds you were getting. Sometimes that's worth it. By default, let them wonder.",
        },
      ],
    },
    {
      id: "always-adjusts",
      tags: { level: 3 },
      questions: [
        {
          id: "the-one-who-does",
          think: "goal",
          concepts: ["balance", "exploit"],
          kind: "choice",
          prompt:
            "There's one friend who really does keep up. You bluff, they call lighter next time; you stop, they stop. You've gone round it for years. What's the plan against them?",
          options: [
            {
              id: "ahead",
              label: "Try to stay one switch ahead",
              verdict: "wrong",
              why: "You'll be right about half the time, which is what a coin manages for free.",
            },
            {
              id: "straight",
              label: "Play it straight, same sizes",
              verdict: "best",
              why: "It gives them nothing to read, and then your edge can come from the other six.",
            },
            {
              id: "avoid",
              label: "Fold whenever they're in",
              verdict: "fine",
              why: "Smaller pots with them is sensible. No pots is giving them your blinds.",
            },
          ],
          explain:
            "This is where the {balance|balanced} answer earns its keep: against the one person who'd punish anything else. Then go and value-bet somebody who's on their phone.",
        },
      ],
    },
    {
      id: "your-file",
      tags: { level: 1 },
      questions: [
        {
          id: "write-it",
          think: "read",
          concepts: ["table-image"],
          kind: "say",
          prompt:
            "Write your own file. Three lines somebody at our table could honestly have about you, from what you've actually shown.",
          model:
            "Raises more when they've had a drink. Never bluffs a river, or never shows it. Calls too much from the big blind and then folds the flop.",
          points: [
            "Things they've seen, not things you intend",
            "At least one you don't like",
            "One you could use next Friday",
          ],
          explain:
            "The line you don't like is the useful one. It's either a leak to fix or a belief to charge them for.",
        },
      ],
    },
    {
      id: "count-the-tens",
      tags: { level: 2 },
      questions: [
        {
          id: "share",
          think: "predict",
          concepts: ["combo", "thin-value"],
          kind: "number",
          prompt:
            "You bet the river. 15 hands that beat you will call. On a normal night 10 worse ones call too; tonight, because of what you showed, it's 30. When you get called tonight, how often are you good?",
          hint: "30 out of everything that calls.",
          answer: 67,
          within: 2,
          unit: "%",
          explain:
            "30 ÷ 45. On the normal night it was 10 ÷ 25, or 40%, and a check. You need better than half when you're last and they've checked.",
        },
      ],
    },
  ],
};
