import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { queensRaised } from "./spots";

/*
 * Shares come from what the app's practice players hold after each action (rangeAfter), and the
 * queens' numbers against the rec are: 98% on a quiet turn, 90% when the five of clubs comes, 8%
 * when he raises it, 90% on a blank river if he only calls and checks.
 */

const onFlop = { street: "flop", acts: 1 } as const;
const turnChecked = { street: "turn", acts: 1 } as const;

const queensManiac = vary(queensRaised, {
  id: "your-hand.queens-raised-maniac",
  villains: {
    BB: {
      type: "maniac",
      notes: "Raised two scary turns already tonight. Showed ten-eight and laughed.",
    },
  },
});
const queensCalled = vary(queensRaised, {
  id: "your-hand.queens-called",
  line: {
    turn: { card: "5c", acts: "BB check, BTN bet 40, BB call" },
    river: { card: "3d", acts: "BB check" },
  },
});
const queensWithClub = vary(queensRaised, { id: "your-hand.queens-with-club", cards: "Qc Qs" });

const kingJack: Spot = {
  id: "your-hand.king-jack-improves",
  stack: 300,
  hero: "BTN",
  cards: "Kd Jd",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Ks Th 4c", acts: "BB check, BTN bet 14, BB call" },
    turn: { card: "Jc", acts: "BB check" },
  },
};

const sevenSix: Spot = {
  id: "your-hand.seven-six-pairs",
  hero: "CO",
  cards: "7s 6s",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Qd 9s 5h", acts: "BB check, CO bet 12, BB call" },
    turn: { card: "6d", acts: "BB check" },
  },
};

const eightsStory: Spot = {
  id: "your-hand.eights-three-jobs",
  stack: 300,
  hero: "BTN",
  cards: "8s 8c",
  villains: { BB: { type: "rec", notes: "Bets when he gets there. Beams when he does." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9d 8h 3h", acts: "BB check, BTN bet 20, BB call" },
    turn: { card: "Th", acts: "BB bet 45, BTN call" },
    river: { card: "3s", acts: "BB bet 100" },
  },
};

const tensPromoted: Spot = {
  id: "your-hand.tens-promoted",
  hero: "BTN",
  cards: "Ts Tc",
  villains: { BB: { type: "rec", notes: "If he had a queen you'd have heard about it." } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh 7d 4s", acts: "BB check, BTN check" },
    turn: { card: "2c", acts: "BB check" },
  },
};

const aceKingArrives: Spot = {
  id: "your-hand.ace-king-arrives",
  stack: 300,
  hero: "BTN",
  cards: "Ad Kc",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "8s 5d 2c", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "Ks", acts: "BB check" },
  },
};

const acesWoken: Spot = {
  id: "your-hand.aces-woken",
  stack: 300,
  hero: "CO",
  cards: "As Ad",
  villains: {
    BTN: { type: "nit", notes: "Called the raise, called the flop, and has just sat up straight." },
  },
  line: {
    pre: "CO raise 12, BTN call",
    flop: { cards: "Ts 6h 4d", acts: "CO bet 20, BTN call" },
    turn: { card: "6c", acts: "CO bet 40, BTN raise 130" },
  },
};

export const newJob: Lesson = {
  id: "your-hand.new-job",
  title: "Same cards, new job",
  asks: "It was good a street ago. What is it now?",
  summary: "The job goes with the situation. A card can change it, and so can a bet.",
  teaches: ["hand-category", "scare-card"],
  needs: ["your-hand.six-jobs", "your-hand.showdown"],
  steps: [
    {
      id: "queens-flop",
      title: "Queens, and life is good",
      table: { spot: queensRaised, at: onFlop },
      blocks: [
        {
          kind: "text",
          text: "$2/$5. You raised [Qs Qh] on the button, a rec called, and the flop is [Jc 9c 2s]. He checks. You've seen these queens before. What are they for?",
        },
        {
          kind: "question",
          question: {
            id: "flop-job",
            think: "goal",
            concepts: ["hand-category", "overpair"],
            kind: "choice",
            prompt: "Give them a job on this flop.",
            options: [
              {
                id: "thick",
                label: "Thick value: jacks, nines and draws pay, and a raise would worry me",
                verdict: "best",
                why: "He's in the sentence, the customers are named, and so's the thing you don't want.",
              },
              {
                id: "stacks",
                label: "Stacks: overpair, get the thousand in",
                verdict: "wrong",
                why: "What puts in $980 with you here? Sets, two pair, a big club draw. Not king-jack.",
              },
              {
                id: "showdown",
                label: "Showdown: the board's dangerous, so keep it small",
                verdict: "wrong",
                why: "The board's dangerous **later**. Today it's full of people who want to call.",
              },
            ],
            explain:
              "Thick value, as good as it gets. You're ahead of about 98% of what he calls with. Remember that number, because it's about to have a bad evening.",
          },
        },
      ],
    },
    {
      id: "the-club",
      title: "Then a club",
      table: { spot: queensRaised, at: turnChecked },
      blocks: [
        {
          kind: "text",
          text: "You bet $25, he called, and the turn is the [5c]. He checks.\n\nThe flush draw got there. But look at who's **not** a flush: every jack, every nine without two clubs, the straight draws. You still beat about nine in ten of his hands. What you've lost is appetite. King-jack was good for three bets on the flop. With three clubs out it's good for one more, if the price is kind.",
        },
        {
          kind: "question",
          question: {
            id: "turn-job",
            think: "goal",
            concepts: ["thin-value", "scare-card"],
            kind: "choice",
            prompt: "So what are the queens now?",
            options: [
              {
                id: "still-thick",
                label: "Still thick: nine in ten is nine in ten",
                verdict: "wrong",
                why: "Ahead of nine in ten, yes. Paid three times by nine in ten, no.",
              },
              {
                id: "thin",
                label: "Thin value: one more small bet, or a check",
                verdict: "best",
                why: "$40 gets called by jacks, nines and a lone club. Then you'd like to be finished.",
              },
              {
                id: "dead",
                label: "Nothing: he had clubs all along",
                verdict: "wrong",
                why: "He had clubs around one time in ten. That's the feared hand talking.",
              },
            ],
            explain: "One card, one step down. Your queens didn't get worse. His willingness did.",
          },
        },
      ],
    },
    {
      id: "the-raise",
      title: "Then a raise",
      table: { spot: queensRaised },
      blocks: [
        {
          kind: "text",
          text: "You bet $40. He makes it $160. You haven't seen a raise from this seat all night.",
        },
        {
          kind: "question",
          question: {
            id: "sort-the-raise",
            think: "read",
            concepts: ["range", "rec"],
            kind: "sort",
            prompt: "What does each of these do when a rec has it here and you bet $40?",
            buckets: [
              { id: "raises", label: "Raises" },
              { id: "calls", label: "Calls" },
              { id: "folds", label: "Folds" },
            ],
            items: [
              {
                id: "flushes",
                label: "Two clubs",
                hands:
                  "AcTc, Ac8c, Ac7c, Ac6c, Ac4c, Ac3c, Ac2c, KcQc, KcTc, Kc8c, Kc7c, QcTc, Tc8c, 8c7c, 7c6c",
                in: "raises",
                why: "He's scared of a fourth club, so he doesn't wait.",
              },
              { id: "jacks", label: "K-J, Q-J, J-T", hands: "KJ, QJ, JT", in: "calls" },
              { id: "nines", label: "A-9, T-9", hands: "A9, T9", in: "calls" },
              { id: "small-pairs", label: "7-7 and 6-6", hands: "77, 66", in: "folds" },
            ],
            explain:
              "The raise is flushes, and a set now and then. Everything you were beating is in the other two piles, and he isn't. You went from beating nine in ten to beating one in twelve, and the board didn't change between those two numbers. **He** did.",
          },
        },
        {
          kind: "question",
          question: {
            id: "after-raise",
            think: "choose",
            concepts: ["hand-category", "pot-odds"],
            kind: "act",
            prompt: "$120 more to call. $292 in the middle.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "You need 29%. You've got about 6.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "Against a flush with one card to come, nothing saves you. Not even a queen.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "He's got it, and now he's got the rest of your $1,000 too.",
              },
            ],
            explain:
              "Fold the overpair that was a monster twenty seconds ago. You weren't wrong on the flop. You'd only be wrong if you kept believing the flop.",
          },
        },
      ],
    },
    {
      id: "say-it",
      title: "Three questions a street",
      table: { spot: queensRaised },
      blocks: [
        {
          kind: "compare",
          head: ["What happened", "Beats", "Job"],
          rows: [
            ["Flop: he checks", "98%", "Thick value"],
            ["Turn: a club, he checks", "90%", "Thin value"],
            ["He raises to $160", "8%", "None. Fold"],
          ],
          note: "Two black marks. The first was a card, the second was a bet. The bet was ten times bigger.",
        },
        {
          kind: "text",
          text: "Do it out loud, in your head, each time the action comes back: **What was it? What just happened? So what is it?** It takes three seconds.\n\nOnly two things ever happen: a card comes, or somebody acts. A card moves his hands around. An action throws some of them away. Usually it's the action that moves your job furthest, and it's the one people skip, because they're looking at the board.",
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Loyal to the flop",
          text: "Most of the money people lose with overpairs, they lose after being **right** on the flop. “I had him the whole way.” You did, until you didn't. Queens don't owe you anything for having been good, and you don't owe them a call.",
        },
      ],
    },
    {
      id: "better-and-worse",
      title: "Better and worse at once",
      table: { spot: kingJack },
      blocks: [
        {
          kind: "text",
          text: "[Kd Jd] on [Ks Th 4c]. Top pair, good for two or three bets. He called one. Now the turn's the [Jc], and you've got two pair.\n\nGood card?",
        },
        {
          kind: "question",
          question: {
            id: "good-card",
            think: "read",
            concepts: ["hand-category", "scare-card"],
            kind: "choice",
            prompt: "What did that jack do for you?",
            options: [
              {
                id: "better",
                label: "Made you stronger: a pair became two pair",
                verdict: "wrong",
                why: "True of your cards. But ace-queen and queen-nine just made a straight, and you were beating both of those.",
              },
              {
                id: "both",
                label: "Both: your hand's bigger, and so are eighteen of his",
                verdict: "best",
                why: "You beat 96% of him before that card and 91% after it, holding a better hand.",
              },
              {
                id: "worse",
                label: "Killed it: any queen has you beat now",
                verdict: "wrong",
                why: "Not any queen. He needs an ace or a nine with it. Queen-ten has a pair and a draw, and it'll pay you.",
              },
            ],
            explain:
              "You climbed one rung and he climbed two, some of the time. It's still a value hand: his tens, jacks and kings pay, and queen-ten can't fold. What changed is what a raise means. On the flop a raise was two pair and you'd have been sad. Now it's a straight, and you **are** the two pair.",
          },
        },
      ],
    },
    {
      id: "bluff-gets-a-pair",
      title: "The bluff that woke up with a pair",
      table: { spot: sevenSix },
      blocks: [
        {
          kind: "text",
          text: "Jobs go up as well. You raised [7s 6s], and bet the [Qd 9s 5h] flop with a {gutshot} and a bit of cheek. He called. The turn's the [6d].\n\nOn the flop your whole plan was a fold. Seven-high wasn't winning anything at showdown.",
        },
        {
          kind: "question",
          question: {
            id: "six-pair",
            think: "choose",
            concepts: ["showdown-value", "air"],
            kind: "act",
            prompt: "He checks. $45 in the middle, and you've got third pair and a gutshot.",
            options: [
              {
                id: "check",
                act: "check",
                verdict: "best",
                why: "It wins about half the time now if it's checked down. That's a new thing for this hand, and worth looking after.",
              },
              {
                id: "bet",
                act: "bet",
                size: 0.6,
                verdict: "fine",
                why: "Not terrible, since an eight still makes a straight. But ace-high and king-high are losing to you now, and they're who folds.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "$178 into $45, to fold out what you beat.",
              },
            ],
            explain:
              "A bluff has to give up its showdown to win. Seven-high had nothing to give up. A pair of sixes does. Same instinct as before (“keep the pressure on”), but the hand it belonged to is gone.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Queens, four more times",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "queens",
            title: "Queens and a club",
            start: {
              table: { spot: queensRaised },
              question: {
                id: "start",
                think: "choose",
                concepts: ["hand-category", "rec"],
                kind: "act",
                prompt: "The rec who doesn't raise has raised to $160.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "About one in twelve of these is worse than queens.",
                  },
                  { id: "call", act: "call", verdict: "wrong", why: "29% needed, 6% available." },
                ],
                explain: "The job's gone. Let them go with it.",
              },
            },
            twists: [
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Same board, same $160. It's the {maniac}, who's raised two scary turns already.",
                table: { spot: queensManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "bluff-catcher"],
                  kind: "act",
                  prompt: "$120 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "He sees three clubs the way other people see a green light. You beat four in five of these.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Ten-eight, eight-seven, a lone club, a pair of deuces with ambition. You're ahead now and he'll bet again.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "The bluffs run, the flushes stay. Why would you do that to yourself?",
                    },
                  ],
                  explain:
                    "Against him the queens are a bluff-catcher, and there are bluffs. About 63% to win, for a 29% price.",
                },
                shift:
                  "The card hurt you the same amount both times. The raise only meant something from a man who doesn't make them.",
              },
              {
                id: "club",
                changes: "cards",
                from: "start",
                say: "The quiet rec again, and one of your queens is the club: [Qc Qs].",
                table: { spot: queensWithClub },
                question: {
                  id: "club",
                  think: "choose",
                  concepts: ["reverse-implied-odds", "overpair"],
                  kind: "act",
                  prompt: "An overpair **and** a flush draw. $120 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "A fourth club gives you a queen-high flush, and he's holding the ace or king in plenty of his.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "Two good things that don't add up to much. It's about 12% against his raises. You need 29.",
                    },
                  ],
                  explain:
                    "It looks twice as strong. Then you count: when the club comes, his ace-high and king-high flushes still beat you, and when it doesn't you've got queens against a flush.",
                },
                shift:
                  "The hand got prettier and the fold stayed a fold. Six per cent became twelve. You were short by a mile and now you're short by half a mile.",
              },
              {
                id: "just-calls",
                changes: "action",
                from: "start",
                say: "Back to [Qs Qh]. This time he just calls the $40, the river is the [3d], and he checks.",
                table: { spot: queensCalled },
                question: {
                  id: "just-calls",
                  think: "choose",
                  concepts: ["thin-value", "value-target"],
                  kind: "act",
                  prompt: "$172 in the middle. What are the queens for now?",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "fine",
                      why: "You win nine times in ten and collect nothing extra. Safe, a bit thin on ambition.",
                    },
                    {
                      id: "half",
                      act: "bet",
                      size: 0.45,
                      verdict: "best",
                      why: "Jacks and nines called twice and nothing came. He'd have raised a flush by now.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "The only hands that call that are the two or three that trapped you.",
                    },
                  ],
                  explain:
                    "He didn't raise, so most of his flushes aren't there. The river's a blank. They're a value hand again, for one modest bet, and if he {check-raise|check-raises} you fold without a tear.",
                },
                shift:
                  "Thick, thin, and now thin again and grateful. The call told you as much as the raise did, in the other direction.",
              },
            ],
            lesson:
              "The queens were a fold, a call, a fold and a bet. The board was the same in the first three. Keep your eyes on what he **did**.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Each street: what was it, what just happened, what is it now?",
    "A card shuffles his hands. A bet or a raise throws half of them away.",
    "You can improve and get worse on the same card.",
    "You were right on the flop. Now play the turn.",
  ],
  drills: [
    {
      id: "queens-turns",
      tags: { level: 1 },
      questions: [
        {
          id: "sort-turns",
          think: "predict",
          concepts: ["scare-card", "hand-category"],
          kind: "sort",
          prompt:
            "[Qs Qh] on [Jc 9c 2s]. A rec called your flop bet. What does each turn do to your hand's job?",
          buckets: [
            { id: "same", label: "Leaves it alone" },
            { id: "down", label: "Takes it down a step" },
            { id: "up", label: "Moves it up" },
          ],
          items: [
            { id: "trey", label: "[3h]", in: "same" },
            { id: "deuce", label: "[2d]", in: "same", why: "Pairs a card he hardly ever has." },
            {
              id: "eight-club",
              label: "[8c]",
              in: "down",
              why: "The flush, and queen-ten and ten-seven for a straight. Two steps, really.",
            },
            {
              id: "king",
              label: "[Kd]",
              in: "down",
              why: "King-jack and king-nine made two pair and queen-ten a straight. His other jacks still call, just not three times.",
            },
            {
              id: "queen",
              label: "[Qd]",
              in: "up",
              why: "Three queens. King-ten and ten-eight made straights, but nearly everything else is about to pay you.",
            },
            {
              id: "ace",
              label: "[Ah]",
              in: "down",
              why: "He calls flops with ace-high, so this one often lands in his hand. It's the overcard to mind.",
            },
          ],
          explain:
            "The quiet cards leave you with a three-bet hand. A king or an ace beats you a bit more often and quietens the rest. The [8c] does the most damage: it finishes the flush and two straights at once, and even then you're ahead of about four in five.",
        },
      ],
    },
    {
      id: "card-or-bet",
      tags: { level: 1 },
      questions: [
        {
          id: "who-did-it",
          think: "read",
          concepts: ["hand-category", "range"],
          kind: "sort",
          prompt:
            "Your hand's job changed in each of these. What changed it: the card, or what he did?",
          buckets: [
            { id: "card", label: "The card" },
            { id: "action", label: "What he did" },
          ],
          items: [
            { id: "nit-raises", label: "Aces on T-6-2-3. The nit raises the turn", in: "action" },
            { id: "overcard", label: "Tens on 8-5-2. The turn's a king", in: "card" },
            {
              id: "double-check",
              label: "Second pair. He checks the flop, then the turn",
              in: "action",
              why: "And up it goes. If he had top pair he'd have bet one of those.",
            },
            { id: "flush", label: "Your flush draw comes in", in: "card" },
            {
              id: "third-barrel",
              label: "Top pair, and the nit bets a third street",
              in: "action",
            },
            {
              id: "blank-call",
              label: "Queens. He just calls on a scary turn",
              in: "action",
              why: "No raise means no flush, mostly. That's a promotion.",
            },
          ],
          explain:
            "Two were cards. Four were things he did, and two of those were **good** news. People watch the board and miss the other player, who's telling them more.",
        },
      ],
    },
    {
      id: "aces-nit",
      table: { spot: acesWoken },
      tags: {
        level: 2,
        players: ["nit"],
        street: "turn",
        depth: "deep",
        position: "out",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "was",
          think: "goal",
          concepts: ["hand-category", "overpair"],
          kind: "choice",
          at: { street: "flop", acts: 2 },
          prompt: "You bet $20 with aces on [Ts 6h 4d] and a nit called. What are they?",
          options: [
            {
              id: "thick",
              label: "Thick value",
              verdict: "best",
              why: "Ace-ten, jacks, nines: all calling, all behind.",
            },
            {
              id: "stacks",
              label: "Stacks, against anyone",
              verdict: "wrong",
              why: "Against a nit, for $288, with one pair? He'd need to be having a very different day.",
            },
            {
              id: "showdown",
              label: "Showdown",
              verdict: "wrong",
              why: "With the best overpair there is? Get paid first.",
            },
          ],
          explain: "Aces on a dull board. Bet it.",
        },
        {
          id: "is",
          think: "choose",
          concepts: ["hand-category", "nit"],
          kind: "act",
          prompt: "The turn pairs the [6c]. You bet $40 and he makes it $130. $90 more to you.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Tens full, fours full, ace-six. He's called and called, and now he's raised. Nits don't get creative on turns.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You need 27% and there's a river bet behind it. Tell me the worse hand he's raising.",
            },
            { id: "shove", act: "allin", verdict: "wrong", why: "That finds out, all right." },
          ],
          explain:
            "What was it? Thick. What happened? A man who doesn't raise, raised. What is it? A pair. If you'd seen him raise jacks here once, you could call. You'd remember it, too.",
        },
      ],
    },
    {
      id: "ace-king-lands",
      table: { spot: aceKingArrives },
      tags: {
        level: 1,
        players: ["rec"],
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
          concepts: ["hand-category", "value-bet"],
          kind: "choice",
          prompt:
            "You bet $10 at [8s 5d 2c] with ace-king, hoping he'd go away. He called. The turn's the [Ks]. What now?",
          options: [
            {
              id: "still-bluff",
              label: "Keep bluffing: the king's a great card to scare him with",
              verdict: "wrong",
              why: "It is. You've got it, though. If he folds you've scared off a customer.",
            },
            {
              id: "thick",
              label: "Thick value: now I want him to call",
              verdict: "best",
              why: "Eights, fives, sevens, and any king he floated with. All worse, some of them curious.",
            },
            {
              id: "check",
              label: "Check it down: got there, don't push it",
              verdict: "wrong",
              why: "You've got top pair, top kicker on a board with nothing on it.",
            },
          ],
          explain:
            "The bet you'd make as a bluff and the bet you'd make for value might be the same $25. What's changed is what you do about his answer, and how much you'd like to charge.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["value-target"],
          kind: "act",
          prompt: "He checks. $41 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "Three-bet hands don't check turns against recs.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "An eight can still talk itself into this. He's seen people bluff kings.",
            },
            {
              id: "huge",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "That's the size you'd use if you wanted the eights to fold. You've stopped wanting that.",
            },
          ],
          explain: "Promoted from nothing to the best one-pair hand there is. Dress for it.",
        },
      ],
    },
    {
      id: "eights-three-jobs",
      table: { spot: eightsStory },
      tags: {
        level: 3,
        players: ["rec"],
        street: "river",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop",
          think: "goal",
          concepts: ["hand-category", "set"],
          kind: "choice",
          at: { street: "flop", acts: 3 },
          prompt: "Pocket eights, one last time. You bet $20 on [9d 8h 3h] and he called. Job?",
          options: [
            {
              id: "stacks",
              label: "Stacks",
              verdict: "best",
              why: "You're beating all of it but a set of nines.",
            },
            {
              id: "thick",
              label: "Thick value",
              verdict: "wrong",
              why: "You'd be glad of a raise here. That makes it the bigger one.",
            },
            {
              id: "showdown",
              label: "Showdown",
              verdict: "wrong",
              why: "That was the king-high flop. This one has another eight on it.",
            },
          ],
          explain: "Three eights, full of hope.",
        },
        {
          id: "turn",
          think: "goal",
          concepts: ["hand-category", "pot-odds", "out"],
          kind: "choice",
          at: { street: "turn", acts: 1 },
          prompt:
            "The turn's the [Th] and he bets $45 into $61. What have your three eights become?",
          options: [
            {
              id: "still-stacks",
              label: "Still stacks: raise before a worse card comes",
              verdict: "wrong",
              why: "The worse card came. Hearts got there, so did queen-jack, seven-six and jack-seven, and he bet.",
            },
            {
              id: "gone",
              label: "Nothing: fold, he's told you",
              verdict: "wrong",
              why: "He has told you. But ten cards still fill you up or make quads, and the price is 30%.",
            },
            {
              id: "draw",
              label: "A draw: behind, with ten cards to win it",
              verdict: "best",
              why: "You beat about one in five of his bets, and catch up on enough of the others. Around 36% in all, for a price of 30.",
            },
          ],
          explain:
            "A set turned into a draw without losing a card. So you call for the reason you'd call with a flush draw: behind, good outs, decent price, and he pays when it comes.",
        },
        {
          id: "river",
          think: "choose",
          concepts: ["hand-category", "value-target"],
          kind: "act",
          prompt: "The river is the [3s]. He bets $100 into $151. You have $225.",
          options: [
            { id: "fold", act: "fold", verdict: "wrong", why: "You're full. Look again." },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "It wins, and it leaves $125 in front of a man holding a flush.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "Flushes and straights bet this, and they aren't going to fold for $125 more. Only nines full, tens full or quads beat you.",
            },
          ],
          explain:
            "Stacks, then a draw, then stacks. Two cards and one bet did all that, and your hand was two black eights from beginning to end.",
        },
      ],
    },
    {
      id: "tens-promoted",
      table: { spot: tensPromoted },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "flop-to-turn",
          think: "read",
          concepts: ["range", "hand-category"],
          kind: "choice",
          prompt:
            "Tens on [Qh 7d 4s]. You both checked the flop, the turn's the [2c], and he checks again. What did his second check do?",
          options: [
            {
              id: "nothing",
              label: "Nothing: he checked last time too",
              verdict: "wrong",
              why: "Last time he checked to the raiser, as people do. This time you'd shown weakness, and he still didn't want it.",
            },
            {
              id: "removes-queens",
              label: "Took most of his queens out",
              verdict: "best",
              why: "A rec with a queen bets it when nobody else will. Now you beat about nine in ten.",
            },
            {
              id: "trap",
              label: "Made a big hand more likely",
              verdict: "wrong",
              why: "He raises sets and beams about it. He isn't lying in wait twice.",
            },
          ],
          explain:
            "Tens were a showdown hand on the flop. He's checked twice, and each check threw out some better hands. Nothing happened to the tens.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["thin-value", "value-target"],
          kind: "act",
          prompt: "$21 in the middle.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "They're good. They were good for a bit more, too.",
            },
            {
              id: "bet",
              act: "bet",
              size: 0.6,
              verdict: "best",
              why: "Sevens, fours, small pairs and ace-high think you're stealing. Let them.",
            },
            {
              id: "huge",
              act: "bet",
              size: 2,
              verdict: "wrong",
              why: "Now only the queens he's been hiding want to talk to you.",
            },
          ],
          explain:
            "Promoted to thin value by somebody tapping the table. A lot of people only ever let their hands get demoted.",
        },
      ],
    },
    {
      id: "fire-the-aces",
      tags: { level: 2 },
      questions: [
        {
          id: "pick-turns",
          think: "predict",
          concepts: ["scare-card", "overpair"],
          kind: "pick",
          prompt:
            "Aces on [9s 8s 4d]. A rec called a big flop bet. Which turns take them out of the three-bet business?",
          options: [
            {
              id: "ten-spades",
              label: "[Ts]",
              right: true,
              why: "Flush, plus queen-jack and seven-six.",
            },
            {
              id: "seven-hearts",
              label: "[7h]",
              right: true,
              why: "Jack-ten, ten-six and six-five get home, and any lone ten or six is open-ended.",
            },
            {
              id: "two-clubs",
              label: "[2c]",
              right: false,
              why: "Everybody's still drawing. Charge them.",
            },
            {
              id: "king-diamonds",
              label: "[Kd]",
              right: false,
              why: "Under your aces. Outside of king-nine and king-eight, it only made his hands **better** at paying you.",
            },
            {
              id: "six-spades",
              label: "[6s]",
              right: true,
              why: "Spades, ten-seven, seven-five. Take your pick.",
            },
          ],
          explain:
            "The king's the one worth noticing. To queens it's a bad card. To aces it's next to nothing, and king-jack just found a reason to pay you. The same card can fire one hand and promote the one next to it.",
        },
      ],
    },
    {
      id: "bluff-wakes-up",
      table: { spot: sevenSix },
      tags: {
        level: 2,
        players: ["rec"],
        street: "turn",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "folds-what",
          think: "predict",
          concepts: ["showdown-value", "semi-bluff"],
          kind: "sort",
          prompt: "Seven-six on [Qd 9s 5h 6d]. If you bet $25, where do these go?",
          buckets: [
            { id: "folds-worse", label: "Folds, and you were winning" },
            { id: "calls", label: "Calls, and you're losing" },
          ],
          items: [
            { id: "ace-high", label: "A-T, A-4", hands: "AT, A4", in: "folds-worse" },
            { id: "queens", label: "K-Q, Q-T", hands: "KQ, QT", in: "calls" },
            { id: "nines", label: "K-9, T-9", hands: "K9, T9", in: "calls" },
            {
              id: "fives",
              label: "A-5, 5-4 suited",
              hands: "A5, 54s",
              in: "folds-worse",
              why: "Not every time. When he calls, that's the one customer you've got.",
            },
          ],
          explain:
            "It's the nervous bet in disguise. On the flop, folding out ace-high was a triumph: ace-high was beating you. Then you made a pair, and the same fold became a small loss.",
        },
      ],
    },
    {
      id: "say-the-story",
      table: { spot: queensCalled },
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
          id: "tell-it",
          think: "goal",
          concepts: ["hand-category"],
          kind: "say",
          prompt:
            "Queens on [Jc 9c 2s], then the [5c], then the [3d]. He check-called twice and checks the river. Say the queens' job on each street, and what changed it.",
          model:
            "Thick on the flop: jacks and nines pay. The club made them thin, since a jack only wants one more bet. He called and didn't raise, so most flushes are out, and the river missed everybody. So they're worth one more modest bet.",
          points: [
            "A job for each street, not one for the whole hand",
            "The club as a card that shrank his appetite",
            "His call as news: no raise, so fewer flushes",
            "What you'd do on the river, and why",
          ],
          explain:
            "If you can tell it like that, you won't be the person at the bar saying “I had queens, what was I supposed to do?”",
        },
      ],
    },
  ],
};
