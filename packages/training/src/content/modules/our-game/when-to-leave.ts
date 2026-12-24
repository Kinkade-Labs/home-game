import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

/** 12:40, four left, $600 each, and the whale went home ten minutes ago. */
export const twelveForty: Spot = {
  id: "our-game.aq-twelve-forty",
  players: 4,
  stack: 600,
  hero: "BTN",
  cards: "As Qs",
  villains: {
    CO: { type: "reg", notes: "Drinking water since eleven." },
    BB: { type: "rec", notes: "Yawning. Says they're fine." },
  },
  line: { pre: "CO raise 10" },
};
const whaleStayed = vary(twelveForty, {
  id: "our-game.aq-whale-stayed",
  villains: { BB: { type: "whale", notes: "Just ordered food for everyone." } },
});
const smallAgain = vary(twelveForty, { id: "our-game.aq-twelve-forty-small", stack: 200 });
const aces = vary(twelveForty, { id: "our-game.aa-twelve-forty", cards: "Ad Ac" });

const queensUp: Spot = {
  id: "our-game.qq-locking-it-up",
  hero: "BTN",
  cards: "Qh Qc",
  villains: { HJ: { type: "rec", notes: "Raises the hands they like, to whatever feels right." } },
  line: { pre: "HJ raise 12" },
};
const lastHand: Spot = {
  id: "our-game.j6-last-hand",
  players: 5,
  hero: "CO",
  cards: "Jh 6c",
  villains: {
    HJ: { type: "station", notes: "“Last hand! Everyone's in!”" },
    BTN: { type: "whale" },
    BB: { type: "rec" },
  },
  line: { pre: "HJ call" },
};

export const whenToLeave: Lesson = {
  id: "our-game.when-to-leave",
  title: "One more orbit",
  asks: "Stay or go?",
  summary: "Three things that should decide it, and the one that usually does.",
  teaches: ["variance"],
  steps: [
    {
      id: "twelve-forty",
      title: "Twelve-forty",
      table: { spot: twelveForty },
      blocks: [
        {
          kind: "text",
          text: "It's 12:40. The whale left ten minutes ago, waving. There are four of you, it's gone well for everyone who's still here, and each of you has about $600.\n\nThe reg makes it $10. You've got [As Qs] on the button.",
        },
        {
          kind: "question",
          question: {
            id: "aq-hand",
            think: "choose",
            concepts: ["3-bet", "in-position"],
            kind: "act",
            prompt: "First, the hand.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "Four-handed, on the button, with one of the best hands you'll see this hour.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "It plays well and you've got position. A bit modest.",
              },
              {
                id: "raise",
                act: "raise",
                to: 32,
                verdict: "best",
                why: "61% against a reg's opens from there, and you're last for the rest of it.",
              },
            ],
            explain:
              "That was the easy question. You could answer it half asleep, and it's worth noticing if you just did.",
          },
        },
        {
          kind: "text",
          text: "Now the other one. **Should you still be here?**",
        },
      ],
    },
    {
      id: "what-changed",
      title: "What's changed since nine?",
      blocks: [
        {
          kind: "compare",
          head: ["", "Nine o'clock", "Now"],
          rows: [
            ["Who's here", "Seven, one of them a whale", "Four, two of them good"],
            ["In front of you", "$200", "$600"],
            ["You", "Awake, fed", "Rubbing your eyes"],
            ["The score", "Level", "Up $400"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "which-row",
            think: "goal",
            concepts: ["variance", "tilt"],
            kind: "choice",
            prompt: "Three of those rows should decide whether you stay. Which one shouldn't?",
            options: [
              {
                id: "who",
                label: "Who's here",
                verdict: "wrong",
                why: "It's the biggest of the lot. Your profit was sitting in one of those chairs.",
              },
              {
                id: "front",
                label: "What's in front of everyone",
                verdict: "wrong",
                why: "It's three times the game you sat down in, and nobody voted for it.",
              },
              {
                id: "you",
                label: "How awake you are",
                verdict: "wrong",
                why: "You're the one making the decisions. It counts.",
              },
              {
                id: "score",
                label: "The score",
                verdict: "best",
                why: "It tells you what already happened. The next hand doesn't know.",
              },
            ],
            explain:
              "And yet it's the one we all use. People who are up go home to protect it, and people who are down stay to fix it, so by one in the morning you've got a table full of tired people who are losing. If you're awake and winning, you should be there.",
          },
        },
      ],
    },
    {
      id: "who-pays-you",
      title: "Every dollar comes from a chair",
      blocks: [
        {
          kind: "text",
          text: "Nobody takes a cut of our game. So it adds up to nothing: whatever one of us can expect to win tonight, the rest of us can expect to lose. If you think you're a favorite at this table, you should be able to point at who isn't.\n\nPut some made-up numbers on it. Four of you: two good players, a rec who's losing $15 an hour without minding, and a whale who's losing $60 and having the best time of anyone. Then the whale goes home, and a nit who breaks even takes the chair.",
        },
        {
          kind: "math",
          title: "What's in it for each good player",
          lines: [
            { say: "With the whale, two of you share", sum: "(15 + 60) / 2", is: 37.5, unit: "$" },
            { say: "With the nit in that chair", sum: "15 / 2", is: 7.5, unit: "$" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "more-than-half",
            think: "goal",
            concepts: ["ev", "whale"],
            kind: "choice",
            prompt: "You didn't change a thing. What does that say about the last hour of a night?",
            options: [
              {
                id: "play-better",
                label: "Concentrate harder once the easy money's gone",
                verdict: "wrong",
                why: "You can try. At 12:40 it's a big ask, and there's hardly a prize left.",
              },
              {
                id: "leave-after",
                label: "When the person losing goes home, a lot of the reason to stay goes too",
                verdict: "best",
                why: "Most of it left in the same car.",
              },
              {
                id: "nothing",
                label: "Not much: $7.50 an hour is still a profit",
                verdict: "fine",
                why: "True, if you're the good player, and awake. Hold that thought.",
              },
            ],
            explain:
              "None of this is about hunting anyone. Same people, same fun. It's just that when you're deciding whether to stay *for the poker*, the poker mostly depends on who's still in it.",
          },
        },
      ],
    },
    {
      id: "biggest-game",
      title: "The biggest game of the night",
      blocks: [
        {
          kind: "question",
          question: {
            id: "how-big-now",
            think: "read",
            concepts: ["deep", "effective-stack"],
            kind: "number",
            prompt: "$600 each at $1/$2. How many big blinds deep is that?",
            answer: 300,
            within: 0,
            unit: "bb",
            explain:
              "You sat down with 100. Nobody announced anything. It grew, one good pot at a time.",
          },
        },
        {
          kind: "text",
          text: "Here's what 300 deep means for an ordinary hand. You re-raise that ace-queen to $32, one person calls, and you both make something.",
        },
        {
          kind: "math",
          title: "One hand where nobody does anything strange",
          lines: [
            { say: "Before the flop, with the blinds", sum: "32 * 2 + 3", is: 67, unit: "$" },
            { say: "You bet $45 and get called", sum: "67 + 45 * 2", is: 157, unit: "$" },
            { say: "$110 on the turn", sum: "157 + 110 * 2", is: 377, unit: "$" },
            {
              say: "$270 on the river, and you've each put in",
              sum: "32 + 45 + 110 + 270",
              is: 457,
              unit: "$",
            },
          ],
        },
        {
          kind: "text",
          text: "At nine, the worst that hand could do was $200. So it's the deepest game of the evening, against the best line-up of the evening, and you're bringing the tiredest version of yourself to it. Any one of those is fine. It's the three together.",
        },
      ],
    },
    {
      id: "three-questions",
      title: "Three questions",
      blocks: [
        {
          kind: "callout",
          tone: "key",
          title: "Ask them in the quiet between hands",
          text: "**Can I still say what people have?** In groups, out loud in your head, like at nine.\n\n**Is the money I play well against still here?**\n\n**Is this still a size I'm fine losing at?** The stack in front of you now, not the $200 you brought.",
        },
        {
          kind: "question",
          question: {
            id: "reasons-sort",
            think: "goal",
            concepts: ["tilt", "variance"],
            kind: "sort",
            prompt: "Which of these are real reasons, and which are just the score talking?",
            buckets: [
              { id: "real", label: "A real reason" },
              { id: "score", label: "The score talking" },
            ],
            items: [
              {
                id: "up",
                label: "“I'm up $400, I should lock it in”",
                in: "score",
                why: "It's locked in when you're asleep. It isn't safer next Friday.",
              },
              {
                id: "stuck",
                label: "“I can't leave stuck”",
                in: "score",
                why: "You can. It's the same $200 whether you leave now or in the morning.",
              },
              { id: "reading", label: "“I've just called a bet and I don't know why”", in: "real" },
              {
                id: "whale-here",
                label: "“They're on their fourth buy-in and just opened a beer”",
                in: "real",
                why: "A real reason to stay. They count too.",
              },
              {
                id: "due",
                label: "“I've had nothing all night, it has to turn”",
                in: "score",
                why: "The deck doesn't keep a tab.",
              },
              {
                id: "limit",
                label: "“I said two buy-ins, and that's two”",
                in: "real",
                why: "This one isn't about the score. It's a promise you made when you were thinking clearly.",
              },
            ],
            explain:
              "One of those needs care. Being down isn't a reason to stop, but it's often when you *play* worst, and that is. If you've set a number, keep to it. It's there because you won't be able to judge yourself at the time.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Stay or go?",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "one-more-hour",
            title: "Twelve-forty, and you're tired",
            start: {
              table: { spot: twelveForty },
              question: {
                id: "start",
                think: "choose",
                concepts: ["variance", "deep"],
                kind: "choice",
                prompt:
                  "A reg, a rec, somebody quiet, $600 each. You're yawning. Play this hand, and then?",
                options: [
                  {
                    id: "orbit",
                    label: "“Last orbit for me”",
                    verdict: "best",
                    why: "Four hands, then a coat. You've had the good part.",
                  },
                  {
                    id: "hour",
                    label: "One more hour",
                    verdict: "wrong",
                    why: "Biggest game, hardest line-up, worst you.",
                  },
                  {
                    id: "now",
                    label: "Up and out, right after this hand",
                    verdict: "fine",
                    why: "Nothing wrong with it. A bit abrupt when you've got everybody's money.",
                  },
                ],
                explain: "Two of the three answers are no. That's plenty.",
              },
            },
            twists: [
              {
                id: "aces",
                changes: "cards",
                from: "start",
                say: "You look down, and it isn't ace-queen. It's [Ad Ac].",
                table: { spot: aces },
                question: {
                  id: "aces",
                  think: "choose",
                  concepts: ["variance"],
                  kind: "choice",
                  prompt: "Clearly the night's turning. Does this change whether you go?",
                  options: [
                    {
                      id: "stay",
                      label: "Yes. You leave when the cards go cold",
                      verdict: "wrong",
                      why: "The deck gets shuffled in five seconds and won't remember being nice to you.",
                    },
                    {
                      id: "go",
                      label: "No. Raise them, play the hand, last orbit",
                      verdict: "best",
                      why: "Lovely hand. It's one hand.",
                    },
                    {
                      id: "win",
                      label: "Only if they hold up",
                      verdict: "wrong",
                      why: "Then you'd be leaving, or not, because of the river.",
                    },
                  ],
                  explain:
                    "Win a big one and you'll feel sharp. Lose it and you'll feel you can't go now. It's 12:41 either way.",
                },
                shift:
                  "Best hand in the deck, and nothing moved. None of the three questions has your cards in it.",
              },
              {
                id: "whale",
                changes: "player",
                from: "start",
                say: "Ace-queen again. The whale came back in: forgot their keys, and now they're in the big blind, ordering food for everyone.",
                table: { spot: whaleStayed },
                question: {
                  id: "whale",
                  think: "choose",
                  concepts: ["whale", "deep"],
                  kind: "choice",
                  prompt: "$600 each, and you're still a bit tired.",
                  options: [
                    {
                      id: "hour",
                      label: "Have some food and give it an hour",
                      verdict: "best",
                      why: "The money you play well against sat back down. If you can still say what people have, stay.",
                    },
                    {
                      id: "orbit",
                      label: "Last orbit, as planned",
                      verdict: "fine",
                      why: "If you're properly tired, this is still right. No whale's worth playing asleep for.",
                    },
                    {
                      id: "all-night",
                      label: "Until they leave, however long that takes",
                      verdict: "wrong",
                      why: "Then they're choosing your bedtime, and by three you're the whale.",
                    },
                  ],
                  explain:
                    "One chair, and the answer turns round. Eating helps with the other question, too.",
                },
                shift:
                  "The size is the same and so are your eyelids. Who's here was the biggest of the three, and it flipped.",
              },
              {
                id: "small",
                changes: "depth",
                from: "start",
                say: "No whale. But suppose it had been a quiet night, and everyone's got $200.",
                table: { spot: smallAgain },
                question: {
                  id: "small",
                  think: "choose",
                  concepts: ["effective-stack"],
                  kind: "choice",
                  prompt: "Four of you, a normal-sized game, tired, a good chat going.",
                  options: [
                    {
                      id: "stay",
                      label: "Stay for a bit, for the company",
                      verdict: "best",
                      why: "You're giving up very little. Being there with your friends is a fine reason by itself.",
                    },
                    {
                      id: "orbit",
                      label: "Last orbit",
                      verdict: "fine",
                      why: "Also fine. Sleep's good.",
                    },
                    {
                      id: "must",
                      label: "You have to go: no whale, no edge",
                      verdict: "wrong",
                      why: "It's a home game, not a job. The point was that $1,200 pots at 1am aren't a small thing.",
                    },
                  ],
                  explain:
                    "A small game among friends at one in the morning costs about as much as a round of drinks, and lasts longer.",
                },
                shift:
                  "Same people, same hour, same you. The stakes went back to something where being tired doesn't cost much.",
              },
            ],
            lesson: "People, size, and your own head. Cards and the score aren't on the list.",
          },
        },
      ],
    },
    {
      id: "saying-it",
      title: "How to go",
      blocks: [
        {
          kind: "text",
          text: "Decide two things before you sit down: an hour, and a number of buy-ins. It's the same trick as writing a shopping list before you're hungry.\n\nThen say it out loud when you get there. “Last orbit for me.” It gives the people you've won from a few more hands at you, which is decent, and it makes you actually go, which is the hard bit.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The orbit after the last orbit",
          text: "The last ten minutes are where the strange money goes. “It's the last hand” turns jack-six into a must-see. Three people straddle. Somebody tries to win back four hours in one flop. The last hand is a hand: same cards, same price, one difference, which is that you don't have to play it.",
        },
        {
          kind: "question",
          question: {
            id: "write-rule",
            think: "choose",
            concepts: ["tilt"],
            kind: "say",
            prompt:
              "Write your rule for next Friday. An hour, a number, and what'd make you break it.",
            model:
              "Home by one. Two buy-ins, then I'm watching. I'll stay an extra hour if the game's loose and I can still say what everyone has, and not because I'm down.",
            points: [
              "A time",
              "A number of buy-ins you'd be fine losing",
              "Any exception is about the table or your head, not the score",
            ],
            explain:
              "Tell somebody at the table. We're very good at holding each other to things, especially embarrassing ones.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Can I say what they have? Is the loose money still here? Am I fine losing this stack?",
    "The score's not one of the questions, up or down.",
    "Late, deep and short-handed is the biggest game of the night. Notice when you've drifted into it.",
    "Pick the hour and the buy-ins before the first hand. Say “last orbit” and mean it.",
  ],
  drills: [
    {
      id: "six-nights",
      tags: { level: 1 },
      questions: [
        {
          id: "stay-or-go",
          think: "goal",
          concepts: ["variance", "tilt"],
          kind: "sort",
          prompt: "Six nights. Stay, or say “last orbit”?",
          buckets: [
            { id: "stay", label: "Stay" },
            { id: "go", label: "Last orbit" },
          ],
          items: [
            {
              id: "up-loose",
              label: "Up $500, wide awake, two people giving it away",
              in: "stay",
              why: "You're winning *because* it's a good game. Don't leave it.",
            },
            {
              id: "down-fine",
              label: "Down $200, playing well, a whale on your right",
              in: "stay",
              why: "One buy-in down in the best seat in the house.",
            },
            {
              id: "down-angry",
              label: "Down $400, and you've raised four hands in a row to “get going”",
              in: "go",
            },
            {
              id: "level-tired",
              label: "Level, 1am, just called a river without knowing why",
              in: "go",
            },
            {
              id: "up-regs",
              label: "Up $300, and only the three best players are left",
              in: "go",
              why: "Go because of who's left, not because of the $300.",
            },
            {
              id: "early",
              label: "Down $60 at half past nine",
              in: "stay",
              why: "It's half past nine.",
            },
          ],
          explain:
            "Two of them are up: one stays, one goes. Three are down: two stay, one goes. Sorting by the score gets you nowhere.",
        },
      ],
    },
    {
      id: "locking-it-up",
      table: { spot: queensUp },
      tags: { level: 1, players: ["rec"], street: "pre" },
      questions: [
        {
          id: "queens",
          think: "choose",
          concepts: ["3-bet", "tilt"],
          kind: "act",
          prompt:
            "You're up $500 for the night and thinking about bed. A rec raises to $12 and you've got queens.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "If you're protecting the $500, stand up. If you're sitting there, play.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Not bad poker. Check that it's a poker reason and not a nervous one.",
            },
            {
              id: "raise",
              act: "raise",
              to: 38,
              verdict: "best",
              why: "The same raise you'd make when you're level.",
            },
          ],
          explain:
            "Playing scared to keep a win is the friendliest-looking kind of tilt. The chips you've won are as real as the ones you brought, and they play the same.",
        },
      ],
    },
    {
      id: "how-deep-is-it",
      tags: { level: 1 },
      questions: [
        {
          id: "with-straddle",
          think: "read",
          concepts: ["straddle", "effective-stack"],
          kind: "number",
          prompt:
            "Half past midnight, $500 each at $1/$2, and somebody straddles $4 nearly every hand. How deep are you, counting in the straddle?",
          answer: 125,
          within: 0,
          unit: "bb",
          explain:
            "Not so deep in blinds. In money, each of those blinds is double the one you sat down to. Ask the third question in dollars: is $500 a fine amount to lose tonight?",
        },
      ],
    },
    {
      id: "last-hand",
      table: { spot: lastHand },
      tags: { level: 1, players: ["station", "whale", "rec"], street: "pre" },
      questions: [
        {
          id: "jack-six-last",
          think: "choose",
          concepts: ["open-raise", "limp"],
          kind: "act",
          prompt: "“Last hand! Everyone's in!” You've got jack-six offsuit.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "It'd be a fold at nine. They'll boo. You'll live.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "$2 for a good mood is a fair price, as long as it stops at $2 when a jack comes.",
            },
            {
              id: "raise",
              act: "raise",
              to: 15,
              verdict: "wrong",
              why: "Three people who've announced they're calling, and you've got jack-high.",
            },
          ],
          explain:
            "The $2 was never the problem. It's the pair of jacks with a six next to it, on the last hand of the night, with everybody watching and nobody folding.",
        },
      ],
    },
    {
      id: "which-fact",
      tags: { level: 2 },
      questions: [
        {
          id: "what-decides",
          think: "goal",
          concepts: ["variance", "deep"],
          kind: "choice",
          prompt:
            "Midnight. You're down $180. You're not tired. The loose player on your right has $900 and has just said “one more hour, then I have to go”. You've got $150. Which fact matters most?",
          options: [
            {
              id: "down",
              label: "You're down $180",
              verdict: "wrong",
              why: "It'd be the same decision if you were up $180.",
            },
            {
              id: "hour",
              label: "The best seat here, for one more hour",
              verdict: "best",
              why: "You're awake, they're loose, and there's a time limit on it. Stay.",
            },
            {
              id: "late",
              label: "It's midnight",
              verdict: "wrong",
              why: "It's a number on the oven. You're awake.",
            },
            {
              id: "short",
              label: "You've only got $150",
              verdict: "fine",
              why: "Worth a thought. Topping up to $200 is easy, and $150 is workable.",
            },
          ],
          explain: "And when the hour's up and they go, ask again, honestly.",
        },
      ],
    },
    {
      id: "the-sign",
      tags: { level: 2 },
      questions: [
        {
          id: "tired-sign",
          think: "read",
          concepts: ["read", "tilt"],
          kind: "choice",
          prompt: "Which of these is the best sign that you've stopped playing well?",
          options: [
            {
              id: "losing",
              label: "You've lost the last three big pots",
              verdict: "wrong",
              why: "You can play three pots beautifully and lose the lot.",
            },
            {
              id: "blank",
              label: "Somebody bets the river and all you can think is “hm”",
              verdict: "best",
              why: "At nine you'd have had two groups and a guess.",
            },
            {
              id: "yawn",
              label: "You're yawning",
              verdict: "fine",
              why: "It's a hint. Plenty of people play fine through a yawn.",
            },
            {
              id: "folding",
              label: "You've folded for half an hour",
              verdict: "wrong",
              why: "Half an hour of folding is mostly what poker is.",
            },
          ],
          explain:
            "It's the first of the four questions, and it's the first to go. When “what can they have?” comes back empty, the other three are only going through the motions.",
        },
      ],
    },
    {
      id: "good-manners",
      tags: { level: 1 },
      questions: [
        {
          id: "leaving-up",
          think: "choose",
          concepts: ["read"],
          kind: "choice",
          prompt:
            "You're up $600, mostly from two people who are still here. You've had enough. What do you do?",
          options: [
            {
              id: "vanish",
              label: "Win the next pot and stand up",
              verdict: "wrong",
              why: "You're entitled to. They'll remember it for longer than you'll remember the $600.",
            },
            {
              id: "orbit",
              label: "“Last orbit for me”, and play it properly",
              verdict: "best",
              why: "They get their shots, you get your bed, and there's a game next week.",
            },
            {
              id: "gift",
              label: "Play another two hours, so they can win it back",
              verdict: "wrong",
              why: "Kind, and nobody asked. If you'd rather give it back, buy breakfast.",
            },
          ],
          explain: "In a casino you can leave whenever you like. Here, you'd like to be invited.",
        },
      ],
    },
    {
      id: "one-hand",
      tags: { level: 2 },
      questions: [
        {
          id: "what-it-can-cost",
          think: "predict",
          concepts: ["deep", "geometric"],
          kind: "number",
          prompt:
            "Two of you have $600. There's $40 on the flop, and somebody bets about the whole pot on each street and gets called. How much does each of you put in after the flop?",
          hint: "$40, then the pot's $120. Then?",
          answer: 520,
          within: 15,
          unit: "$",
          explain:
            "$40, $120, $360. Three calls. That's what's possible in *each* hand from now on, which is why the third question is about what's in front of you and not what you came with.",
        },
      ],
    },
  ],
};
