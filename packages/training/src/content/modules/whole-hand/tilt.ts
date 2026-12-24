import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { kingTenSteaming, queenJack, queenJackSteaming } from "./spots";

const secondPairSteaming: Spot = {
  id: "whole-hand.a8-steamer-barrels",
  hero: "BB",
  cards: "Ac 8d",
  villains: {
    BTN: {
      type: "rec",
      notes: "Lost two buy-ins in half an hour. Has raised six hands in a row and stopped talking.",
    },
  },
  line: {
    pre: "BTN raise 15, BB call",
    flop: { cards: "Jd 8s 4c", acts: "BB check, BTN bet 20" },
  },
};
const secondPairCalm = vary(secondPairSteaming, {
  id: "whole-hand.a8-calm-bettor",
  villains: { BTN: { type: "nit", notes: "Up a little, sipping tea. Third raise of the night." } },
});

export const tilt: Lesson = {
  id: "whole-hand.tilt",
  title: "When you're not yourself",
  asks: "I just lost a big one. Am I still playing poker?",
  summary:
    "Spotting it in yourself, what it costs, a rule to have ready, and what to do when it's somebody else.",
  teaches: ["tilt", "table-image"],
  steps: [
    {
      id: "what-it-looks-like",
      title: "Nobody threw a chip",
      blocks: [
        {
          kind: "text",
          text: "{tilt|Tilt} is a bigger word than it deserves to be. People picture somebody red in the face, shoving seven-deuce. Mostly it's quieter than that, and it's one of us. It's any time your mood is picking the play.",
        },
        {
          kind: "question",
          question: {
            id: "tilt-or-not",
            think: "read",
            concepts: ["tilt"],
            kind: "sort",
            prompt: "You overhear these on a Friday. Which are the mood talking?",
            buckets: [
              { id: "mood", label: "The mood" },
              { id: "poker", label: "Poker" },
            ],
            items: [
              { id: "see-it", label: "“I know I'm beat. I just want to see it.”", in: "mood" },
              {
                id: "lock",
                label: "“I'm up $200, so I'm folding everything till we finish.”",
                in: "mood",
                why: "Winning does it too. Folding queens to protect a good night is the same thing with a smile on.",
              },
              {
                id: "whale",
                label: "“I'm calling lighter. They've bet every hand for an hour.”",
                in: "poker",
              },
              {
                id: "owed",
                label: "“I haven't had a hand all night. I'm playing this one.”",
                in: "mood",
              },
              {
                id: "caught",
                label:
                  "“Good spot to bluff, against somebody who missed the last one. But I'd been caught once, so I checked.”",
                in: "mood",
                why: "The quiet kind. If they'd watched you get caught it'd be a reason, because they'd call. They didn't.",
              },
              {
                id: "personal",
                label: "“They keep raising me. Not this time.”",
                in: "mood",
                why: "Maybe they do keep raising you. Then what are they raising with? If there's no answer to that, it's the mood.",
              },
              {
                id: "fold-aces",
                label: "“Aces, and I folded the river. They never bluff.”",
                in: "poker",
              },
            ],
            explain:
              "The poker ones have another person in them, doing something. The mood ones are about you: what you want, what you're owed, what you've had enough of.",
          },
        },
      ],
    },
    {
      id: "the-sign",
      title: "The test",
      blocks: [
        {
          kind: "text",
          text: "You can't check your own mood very well while you're in it. You can check this: **what do they have?**\n\nIf you can say it in groups, the way you would on a good night, you're still playing. If what comes out is “something”, or “it doesn't matter”, or the last hand, you've stopped.",
        },
        {
          kind: "question",
          question: {
            id: "which-sign",
            think: "read",
            concepts: ["tilt", "range"],
            kind: "choice",
            prompt: "Three people just lost a big pot. Which one's all right to keep playing?",
            options: [
              {
                id: "quiet",
                label: "Calm, polite, calling faster than they were",
                verdict: "wrong",
                why: "Calm on the outside. Fast calls mean nobody's asking the questions.",
              },
              {
                id: "fine",
                label: "“I'm fine.” And in the next three pots",
                verdict: "wrong",
                why: "They might have been dealt three hands. It's a lot of good timing, though.",
              },
              {
                id: "reads",
                label: "Mad, swearing a bit, and telling you why it was sixes or a big draw",
                verdict: "best",
                why: "Upset and still thinking about the other person. That's allowed.",
              },
            ],
            explain:
              "Being annoyed isn't the problem. Everybody's annoyed. It's when the annoyance starts doing the thinking.",
          },
        },
      ],
    },
    {
      id: "what-it-costs",
      title: "One bored call",
      blocks: [
        {
          kind: "text",
          text: "Say you're good at this, and over a long time you win about $10 an hour at $1/$2. That would be a lovely result. Most people don't.\n\nNow somebody bets $100 into $100 on the river, and you call because you want to see it. You think you're good about one time in ten.",
        },
        {
          kind: "math",
          title: "What it cost, on average",
          lines: [
            { say: "One time in ten you win", sum: "0.10 * 200", is: 20, unit: "$" },
            { say: "Nine times in ten you lose", sum: "0.90 * 100", is: 90, unit: "$" },
            { say: "So the call costs", sum: "90 - 20", is: 70, unit: "$" },
            { say: "At $10 an hour, that's this many hours", sum: "70 / 10", is: 7, unit: "" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "where-the-edge-goes",
            think: "predict",
            concepts: ["tilt", "ev"],
            kind: "choice",
            prompt: "So where does most of a good player's advantage go, on a bad night?",
            options: [
              {
                id: "unlucky",
                label: "Into the big pot they lost with the best hand",
                verdict: "wrong",
                why: "It's the biggest number on the night. But you'd get that money in again, and it comes back over time.",
              },
              {
                id: "few",
                label: "Into a handful of calls they knew were bad",
                verdict: "best",
                why: "One of those is a whole evening. Three is the month.",
              },
              {
                id: "missed",
                label: "Into clever bluffs they didn't find",
                verdict: "wrong",
                why: "Nice to have. They're crumbs next to this.",
              },
            ],
            explain:
              "Good poker makes money slowly, in small bits. This is the fast way to give it back. The lost pot didn't cost you your edge. What you did for the next half hour might.",
          },
        },
      ],
    },
    {
      id: "have-a-rule",
      title: "Decide it while you're calm",
      blocks: [
        {
          kind: "text",
          text: "Somebody did check this once. They took a few hundred experienced players in a big online game and looked at the next dozen hands after a $1,000 pot. At six-handed tables, about twice as many played **looser** after losing one than after winning one. The ones who loosened up after a loss did worse than they normally do.\n\nNobody's measured what fixes it that we know of. The rest of this screen is what people who've played a lot do about it. Keep what works.",
        },
        {
          kind: "callout",
          tone: "table",
          title: "A rule you can use at midnight",
          text: "Lose a hand that stings: stand up, sit out two hands, get some water. Back in the chair, say who the three loosest people at the table are and what the last pot went to showdown with. If you can't, call it a night. We'll still be here next week.",
        },
        {
          kind: "text",
          text: "Another way to do it is to count slips and leave the money out of it. Aces into kings isn't a slip, however much it cost. Calling $60 and not being able to say what you beat is one, even if you won.\n\nFirst slip, two hands off. Second, go for a walk. Third, you're done, however good the game is. It catches you while you're still winning, which a rule about losses can't.",
        },
        {
          kind: "question",
          question: {
            id: "your-rule",
            think: "choose",
            concepts: ["tilt"],
            kind: "say",
            prompt: "Write yours. It should be something you'd really do in front of us.",
            model:
              "If I lose more than half a stack in one hand, I sit out two and go outside. If I call a river and can't say what I beat, that's a slip, and the third one's my last hand. If I've bought in twice and I'm reaching for my wallet, I go home.",
            points: [
              "Something that sets it off, that you can't argue with",
              "Something you do, physically",
              "A point where you go home",
            ],
            explain:
              "It has to be decided now. The person you're writing it for won't be in the mood for new ideas.",
          },
        },
      ],
    },
    {
      id: "theirs",
      title: "When it's them",
      blocks: [
        {
          kind: "text",
          text: "It happens to everybody else too. You don't have to be unkind about it. You do have to notice, because the person in that seat just changed and the name didn't.",
        },
        {
          kind: "what-if",
          whatIf: {
            id: "before-and-after",
            title: "Queen-high, before and after",
            start: {
              table: { spot: queenJack },
              question: {
                id: "qj-before",
                think: "choose",
                concepts: ["bluff", "break-even"],
                kind: "act",
                prompt:
                  "You bet the hearts twice and missed. $115 in the middle, and they check to you.",
                options: [
                  {
                    id: "check",
                    act: "check",
                    verdict: "fine",
                    why: "Safe. You almost never win it with queen-high.",
                  },
                  {
                    id: "bet",
                    act: "bet",
                    size: 0.7,
                    verdict: "best",
                    why: "An eight, a six, small pairs, and the odd ace-high. This person let second pair go earlier, and that's most of what's here.",
                  },
                  {
                    id: "shove",
                    act: "allin",
                    verdict: "wrong",
                    why: "$243 to win $115. The $80 folds nearly all the same hands.",
                  },
                ],
                explain:
                  "It has to work about 41% of the time. Kings and better are about a quarter of what they've got, and most of the rest is the kind of pair they've already folded once tonight.",
              },
            },
            twists: [
              {
                id: "after-the-loss",
                changes: "player",
                from: "start",
                say: "Same person, an hour later. They lost $400 with aces, and they've called every bet since. One was $90 on a river, with third pair.",
                table: { spot: queenJackSteaming },
                question: {
                  id: "qj-after",
                  think: "choose",
                  concepts: ["tilt", "bluff"],
                  kind: "act",
                  prompt: "Same cards, same board, same check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "The eights that folded at nine o'clock are calling at ten. You needed them.",
                    },
                    {
                      id: "bet",
                      act: "bet",
                      size: 0.7,
                      verdict: "wrong",
                      why: "It was a good bluff, against the person who was sitting there before.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "“This'll wake them up.” It'll get called.",
                    },
                  ],
                  explain:
                    "They're not reading your story. They want some of that $400 back and this looks like a chance. Losing a big pot doesn't always do this to people. You know it's done it to this one, because you saw what they called $90 with.",
                },
                shift:
                  "Their cards are about the same. What they do with the middle ones has flipped, and the middle ones were your whole bluff.",
              },
              {
                id: "king-ten",
                changes: "cards",
                from: "last",
                say: "Same seat, same mood. Now you've got [Ks Ts].",
                table: { spot: kingTenSteaming },
                question: {
                  id: "kt-after",
                  think: "choose",
                  concepts: ["tilt", "value-target", "inelastic"],
                  kind: "act",
                  prompt: "$115 in the middle, $243 behind. They check.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "wrong",
                      why: "They'd like to call something. You've got something.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.4,
                      verdict: "fine",
                      why: "What you'd have bet two hours ago. They'll call more than that now.",
                    },
                    {
                      id: "big",
                      act: "bet",
                      size: 0.85,
                      verdict: "best",
                      why: "$100, which is about what they've already paid with third pair tonight. Eights, sixes and nines all call it.",
                    },
                  ],
                  explain:
                    "Everything that made the bluff bad makes this good. Bet your real hands bigger, and leave the rest alone.",
                },
                shift:
                  "Nothing about them changed this time. You did, and now all that calling is on your side.",
              },
            ],
            lesson:
              "Someone steaming plays like somebody else. Find out how: this one calls, so value-bet them and don't bluff them. Then check again, because it wears off.",
          },
        },
      ],
    },
    {
      id: "who-uses-it",
      title: "You got caught. Who's going to use it?",
      blocks: [
        {
          kind: "question",
          question: {
            id: "image",
            think: "predict",
            concepts: ["table-image"],
            kind: "choice",
            prompt:
              "An hour ago you got caught with nine-high for $150 and people laughed. Now there's a good spot to bluff a rec who was outside on the phone for that one, and hasn't heard. What do you do about your image?",
            options: [
              {
                id: "wait",
                label: "Stay quiet for an hour until it's forgotten",
                verdict: "wrong",
                why: "You're letting a hand that's over play this one. It's a very polite sort of tilt.",
              },
              {
                id: "milk",
                label: "Only bet good hands now. They'll all call",
                verdict: "wrong",
                why: "The person you bluffed might. This one was outside. You'd be giving up a good spot for a reason they've never heard of.",
              },
              {
                id: "nothing",
                label: "Not much. Ask if this person folds here, and bet if they do",
                verdict: "best",
                why: "They didn't see it, and they're thinking about their own cards. The worry's yours, so don't make it their read.",
              },
            ],
            explain:
              "Your {table-image|image} matters with whoever saw it and is keeping track: a reg, or the person you did it to. They will remember. We're friends, so somebody will bring it up at breakfast, for years. But being teased about it and being called down because of it are different things. Watch who's started calling you lighter, and change against *them*: stop bluffing, bet your good hands. Everyone else gets the same game as before.",
          },
        },
        {
          kind: "callout",
          tone: "key",
          title: "Be decent about it",
          text: "Don't needle somebody who's having a bad night. It's bad manners, and it's our game. If a friend's four buy-ins deep and not enjoying it, the good play is to deal them out for a hand and get them something to eat.",
        },
      ],
    },
  ],
  takeaways: [
    "If you can't say what they have, you've stopped playing. Stand up.",
    "One bored call can cost you a whole night's good work.",
    "Make the rule before you sit down.",
    "Somebody just lost a big one: watch what they do with chips. If they're calling everything, bet your good hands bigger and don't bluff.",
  ],
  drills: [
    {
      id: "mood-or-cards",
      tags: { level: 1 },
      questions: [
        {
          id: "mood-sort",
          think: "read",
          concepts: ["tilt", "variance"],
          kind: "sort",
          prompt: "Tilt, or just how it went?",
          buckets: [
            { id: "tilt", label: "Tilt" },
            { id: "went", label: "How it went" },
          ],
          items: [
            { id: "folded-hours", label: "Folded for two hours, nothing playable", in: "went" },
            { id: "jt", label: "Then played jack-four, “for a change”", in: "tilt" },
            { id: "cooler", label: "Lost a stack, set against a bigger set", in: "went" },
            {
              id: "straddle",
              label: "Started straddling right after that",
              in: "tilt",
              why: "Bigger pots, worse hands, less thinking. It feels like doing something.",
            },
            { id: "fast", label: "Snap-called the next river to “get it over with”", in: "tilt" },
            { id: "bluffed", label: "Got bluffed, and said so, and laughed", in: "went" },
          ],
          explain:
            "Losing isn't tilt, and neither is being bored. It's what you do with the next hand.",
        },
      ],
    },
    {
      id: "which-rule",
      tags: { level: 1 },
      questions: [
        {
          id: "rule-saved",
          think: "choose",
          concepts: ["tilt"],
          kind: "choice",
          prompt:
            "Somebody loses $200 with aces, tops up, and is all in again with king-nine four minutes later. Which rule would have caught it?",
          options: [
            {
              id: "sit-out",
              label: "“After I lose a stack, I sit out two hands”",
              verdict: "best",
              why: "The king-nine would've been dealt to an empty chair. It doesn't ask them how they feel, either.",
            },
            {
              id: "calm",
              label: "“I'll stay calm and play my normal game”",
              verdict: "wrong",
              why: "They'd tell you they were. That's a hope with a period on it.",
            },
            {
              id: "limit",
              label: "“I stop when I'm down four buy-ins”",
              verdict: "fine",
              why: "A good rule for the end of the night. It lets the second one go in the fire first.",
            },
          ],
          explain:
            "A rule works if somebody else could tell whether you'd followed it. “Sit out two hands” passes. “Stay calm” doesn't.",
        },
      ],
    },
    {
      id: "second-pair-storm",
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [],
      whatIf: {
        id: "a8-moods",
        title: "Second pair, two moods",
        start: {
          table: { spot: secondPairSteaming },
          question: {
            id: "a8-steam",
            think: "choose",
            concepts: ["tilt", "bluff-catcher"],
            kind: "act",
            prompt:
              "Sixth raise in a row from someone who's lost two buy-ins and gone silent. You called with ace-eight and checked. They bet $20 into $31.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "To six raises in a row? They don't have it six times in a row.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "They're raising anything, so they've got anything. A pair of eights is well ahead of that, for one bet.",
              },
              {
                id: "raise",
                act: "raise",
                size: 1,
                verdict: "wrong",
                why: "You'd stop somebody who's busy bluffing for you, and the only hands that carry on are the ones that beat an eight.",
              },
            ],
            explain:
              "There are two ways to steam. Some people call everything. This one's raising everything. Either way their hands got worse, so yours got better.\n\nWhat you've seen is six raises *before* the flop. You haven't seen whether they keep firing after it. So call this one, and look at a second bet as a new piece of news.",
          },
        },
        twists: [
          {
            id: "a8-nit",
            changes: "player",
            from: "start",
            say: "Same cards, same $20. It's the nit with the tea.",
            table: { spot: secondPairCalm },
            question: {
              id: "a8-nit",
              think: "choose",
              concepts: ["nit"],
              kind: "act",
              prompt: "Third raise of the night, and a bet.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "fine",
                  why: "Not silly. An overpair or a jack is most of it. There's also ace-king and ace-queen, which bet once and stop.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "best",
                  why: "One call at 28%. Ace-king often fires once and goes quiet, and if there's a second bet you're gone.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 1,
                  verdict: "wrong",
                  why: "Ace-king folds. The rest is delighted.",
                },
              ],
              explain:
                "One bet from a nit after raising includes hands that missed. Two bets hardly do. So you call today and fold tomorrow.",
            },
            shift:
              "You still called, for a different reason and with a shorter plan. Here a second bet ends it. Against the steamer you'd call again on a quiet turn, and then think properly about the river.",
          },
        ],
        lesson:
          "The mood in the other chair changes how far you go, even when the first move's the same.",
      },
    },
    {
      id: "value-or-not",
      table: { spot: kingTenSteaming },
      tags: {
        level: 2,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "steam-who",
          think: "predict",
          concepts: ["tilt", "value-target"],
          kind: "pick",
          prompt:
            "They lost $400 half an hour ago and have called everything since, $90 with third pair included. You bet $100 with king-ten. Which of these pays, tonight?",
          options: [
            { id: "a8", label: "[Ad 8d]", right: true },
            { id: "nines", label: "[9c 9d]", right: true },
            {
              id: "a6",
              label: "[As 6s]",
              right: true,
              why: "Third pair with an ace. On a normal night, no.",
            },
            {
              id: "missed",
              label: "[Th 9h]",
              right: false,
              why: "Even now, ten-high can't call. It might do something else, though.",
            },
            { id: "k7", label: "[Kd 7d]", right: true },
          ],
          explain:
            "The line between calling and folding has slid down a couple of pairs. That's all this kind of tilt is, and it's where your extra $40 comes from.",
        },
        {
          id: "steam-raise",
          think: "choose",
          concepts: ["tilt", "line"],
          kind: "choice",
          prompt: "You bet $100 and they shove for $243. Now what?",
          options: [
            {
              id: "auto",
              label: "Snap-call. They're on tilt",
              verdict: "wrong",
              why: "They're also holding two cards, and when it's a raise those are mostly two pair and sets.",
            },
            {
              id: "fold",
              label: "Fold. All I've seen them do is call",
              verdict: "best",
              why: "The mood has changed what they call with. Nothing says it's changed what they raise with.",
            },
            {
              id: "price",
              label: "Call. It's $143 to win $458, that's too good a price",
              verdict: "fine",
              why: "It needs about 24%, so not a disaster. But that's one worse hand for every three better ones, and you can't name the worse ones.",
            },
          ],
          explain:
            "“They're on tilt” is a read like any other. How do you know, and what do they do when it happens? You've watched them **call** a lot. That's why the $100 was a good bet, and it's no help at all with this one. Say 25 hands beat you here: you'd need eight worse ones to be shoving. If they'd shoved a river with one pair since the aces, you'd have a reason to look for them. Until then, fold.",
        },
      ],
    },
    {
      id: "cost-in-hours",
      tags: { level: 1 },
      questions: [
        {
          id: "cost",
          think: "predict",
          concepts: ["ev", "tilt"],
          kind: "number",
          prompt:
            "You call $60 into a pot that already has $120 in it with their bet, and you're good one time in six. On average, what does the call cost you?",
          hint: "One time in six you win $120. Five times in six you lose $60.",
          answer: 30,
          within: 3,
          unit: "$",
          explain:
            "One sixth of $120 is $20. Five sixths of $60 is $50. So $30 a go. At $10 an hour that's three hours of playing well, for ten seconds of curiosity.",
        },
      ],
    },
    {
      id: "the-good-night",
      tags: { level: 2 },
      questions: [
        {
          id: "locking-up",
          think: "choose",
          concepts: ["tilt"],
          kind: "choice",
          prompt:
            "You're up $350, the best night in months, with an hour to go. You look down at jacks and somebody has raised. What's the thought to watch out for?",
          options: [
            {
              id: "raise",
              label: "“What does this person raise with?”",
              verdict: "wrong",
              why: "That's the thought you want.",
            },
            {
              id: "protect",
              label: "“I'd rather not give any of this back”",
              verdict: "best",
              why: "Jacks are worth the same as they were when you were stuck. If the money on the table is making you fold them, the money's playing.",
            },
            {
              id: "deep",
              label: "“We're both deeper than usual”",
              verdict: "wrong",
              why: "True, useful, and it changes how jacks play. That's poker.",
            },
          ],
          explain:
            "It's fine to go home happy. Cash out and go, really. What costs you is staying, and playing scared of your own chips.",
        },
      ],
    },
    {
      id: "are-they-tilted",
      tags: { level: 2 },
      questions: [
        {
          id: "steaming-signs",
          think: "read",
          concepts: ["tilt", "read"],
          kind: "pick",
          prompt:
            "A friend just lost a big pot. Which of these would make you change how you play against them?",
          options: [
            {
              id: "calls",
              label: "They've called three raises in a row, and they usually fold",
              right: true,
              why: "A change from their own normal, in what they do with chips.",
            },
            { id: "sigh", label: "They sighed", right: false, why: "They always sigh." },
            { id: "size", label: "Their raises went from $10 to $30", right: true },
            {
              id: "story",
              label: "They told the whole table about it",
              right: false,
              why: "Some people talk it out and they're fine. Some go quiet and aren't.",
            },
            {
              id: "just-lost",
              label: "They lost the pot. That's enough",
              right: false,
              why: "It's a reason to watch. Plenty of people shrug and fold the next twenty.",
            },
          ],
          explain:
            "Look at the chips, and compare them with how they usually play. Losing makes tilt likelier. It doesn't make it certain.",
        },
      ],
    },
    {
      id: "still-in-the-game",
      tags: { level: 1 },
      questions: [
        {
          id: "stay-or-go",
          think: "choose",
          concepts: ["tilt"],
          kind: "choice",
          prompt:
            "Two buy-ins down. The game's great: two whales, everybody happy. You sat out two hands and had some water, and you still can't stop thinking about the river card. What now?",
          options: [
            {
              id: "tight",
              label: "Stay, but play tighter",
              verdict: "fine",
              why: "Better than nothing if you mean it. People who promise themselves this usually last an orbit.",
            },
            {
              id: "go",
              label: "Go home, or just watch for a while",
              verdict: "best",
              why: "A great game is only great for somebody who's playing well in it. Tonight that's not you, and they'll be back.",
            },
            {
              id: "too-good",
              label: "Stay. You can't leave a game this good",
              verdict: "wrong",
              why: "It's good because of people making mistakes. You're about to make it better.",
            },
          ],
          explain:
            "The test was whether you can say what people have. You can't, because you're still back in the other hand. That's an answer.",
        },
      ],
    },
    {
      id: "one-more-rule",
      tags: { level: 1 },
      questions: [
        {
          id: "friend-rule",
          think: "choose",
          concepts: ["tilt"],
          kind: "say",
          prompt:
            "What do **you** do when you're tilting? Be specific. If you don't know, ask whoever drives home with you.",
          model:
            "I stop folding my big blind. I call rivers fast. I start explaining the last hand to people who were there.",
          points: [
            "Something you do, which somebody else could see",
            "Something with chips in it",
            "It's true, even though it's a bit embarrassing",
          ],
          explain:
            "Now you've got a tell on yourself. The next time you're explaining a hand to somebody who was in it, that's your two hands off.",
        },
      ],
    },
  ],
};
