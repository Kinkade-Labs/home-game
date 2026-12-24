import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";

const jacksCold: Spot = {
  id: "preflop.jacks-cold-four-bet",
  stack: 300,
  hero: "CO",
  cards: "Jc Js",
  villains: {
    BTN: { type: "rec" },
    SB: { type: "nit", notes: "Coffee, clean stack, about one hand an hour." },
  },
  line: { pre: "CO raise 10, BTN raise 30, SB raise 90, BB fold" },
};
const jacksManiac = vary(jacksCold, {
  id: "preflop.jacks-cold-four-bet-maniac",
  villains: {
    SB: { type: "maniac", notes: "Two huge raises out of nowhere tonight. Showed A-6 and 9-8." },
  },
});
const jacksManiacAlone = vary(jacksManiac, {
  id: "preflop.jacks-maniac-alone",
  line: { pre: "CO raise 10, BTN fold, SB raise 40, BB fold" },
});
const acesCold = vary(jacksCold, { id: "preflop.aces-cold-four-bet", cards: "As Ah" });
const queensCold = vary(jacksCold, { id: "preflop.queens-cold-four-bet", cards: "Qd Qs" });

const bigOpen: Spot = {
  id: "preflop.aces-big-open",
  stack: 300,
  hero: "BTN",
  cards: "Ac Ah",
  villains: { HJ: { type: "rec", notes: "Every raise tonight has been $10. This one's $22." } },
  line: { pre: "HJ raise 22" },
};
const ninesBigOpen = vary(bigOpen, { id: "preflop.ace-jack-big-open", cards: "Ac Jh" });

const queensFortyPercent: Spot = {
  id: "preflop.queens-forty-percent",
  stack: 300,
  hero: "BTN",
  cards: "Qh Qd",
  villains: {
    CO: {
      type: "rec",
      notes:
        "When he likes his hand and somebody re-raises, he usually just shoves. “I hate flops.”",
    },
  },
  line: { pre: "CO raise 12, BTN raise 40, SB fold, BB fold, CO raise 120" },
};

const queensRegLate: Spot = {
  id: "preflop.queens-reg-late",
  hero: "BTN",
  cards: "Qs Qc",
  villains: {
    SB: { type: "reg", notes: "Re-raises your button about once an orbit, all kinds of hands." },
  },
  line: { pre: "BTN raise 10, SB raise 45, BB fold" },
};
const habitualLimper: Spot = {
  id: "preflop.king-queen-limper-raises",
  players: 9,
  hero: "BTN",
  cards: "Kh Qh",
  villains: {
    UTG1: {
      type: "station",
      notes: "Has limped every hand he's played tonight. This is his first raise.",
    },
  },
  line: { pre: "UTG1 raise 15" },
};
const shortShove: Spot = {
  id: "preflop.tens-short-shove",
  hero: "HJ",
  cards: "Td Ts",
  villains: {
    BTN: { type: "rec", stack: 55, notes: "Third buy-in, down to $55, talking about bedtime." },
  },
  line: { pre: "HJ raise 10, CO fold, BTN allin, SB fold, BB fold" },
};
const kingsFiveBet: Spot = {
  id: "preflop.kings-five-bet",
  blinds: [2, 5],
  stack: 1000,
  hero: "CO",
  cards: "Kd Kc",
  villains: {
    BTN: {
      type: "rec",
      notes: "Loose, friendly, and has just called with every big pair but one.",
    },
  },
  line: { pre: "CO raise 20, BTN raise 70, SB fold, BB fold, CO raise 210, BTN allin" },
};
const aceKingLimpRaise: Spot = {
  id: "preflop.ace-king-limp-reraise",
  stack: 300,
  hero: "BTN",
  cards: "Ad Ks",
  villains: { UTG: { type: "rec", notes: "Limps, calls, repeats. Never this." } },
  line: { pre: "UTG call, BTN raise 14, SB fold, BB fold, UTG raise 70" },
};

export const IT_IS_ACES: Lesson = {
  id: "preflop.it-is-aces",
  title: "The lines that mean it",
  asks: "I've got a big hand. Is this the time to fold it?",
  summary: "Some raises are honest because there was an easier option and they didn't take it.",
  teaches: ["bet-sizing-tell"],
  steps: [
    {
      id: "jacks",
      title: "A man who plays one hand an hour",
      table: { spot: jacksCold },
      blocks: [
        {
          kind: "text",
          text: "$300 stacks. You open jacks to $10, the button re-raises to $30. Then the {nit} in the small blind, who wasn't in the hand, puts his coffee down and makes it $90.\n\nThat's called a cold {4-bet}: the fourth bet, from someone who had only his blind in there.",
        },
        {
          kind: "question",
          question: {
            id: "jacks-move",
            think: "choose",
            concepts: ["4-bet", "nit", "population-read"],
            kind: "act",
            prompt: "$132 in the middle, $80 to you.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "Two people said they were strong, and he raised both of them.",
              },
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "You need 38%. Against queens and up and ace-king suited you've got 25%, and the button hasn't spoken yet.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "wrong",
                why: "He folds nothing. He waited an hour for this hand.",
              },
            ],
            explain:
              "Jacks are the fourth-best hand in the deck, and here they're a comfortable fold. There's nothing brave about it once you've asked the question on the next screen.",
          },
        },
      ],
    },
    {
      id: "with-less",
      title: "What would he have done with less?",
      table: { spot: jacksCold },
      blocks: [
        {
          kind: "text",
          text: "Give him a hand that's very good but not *that* good, and watch what he does with it.",
        },
        {
          kind: "compare",
          head: ["If he had…", "He'd have…"],
          rows: [
            ["J-J or T-T", "Called the $30, or folded"],
            ["A-Q", "Folded, and mentioned it later"],
            ["A-K", "Mostly called"],
            ["Q-Q", "Called, or raised and felt ill"],
            ["K-K or A-A", "This"],
          ],
        },
        {
          kind: "text",
          text: "All those hands had a comfortable option, and he'd have taken it. So the only hands left are the ones for which calling wasn't good enough.\n\nIt works on any line. Don't ask “what does this raise mean?” Ask “**what did he turn down to make it?**” The easier the option he skipped, the stronger he is.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "Balanced players break this. Most people aren't balanced",
          text: "A solver has bluffs in every one of these spots. That's exactly what's missing at our tables, so when the line says aces, take its word for it.",
        },
      ],
    },
    {
      id: "honest-lines",
      title: "Honest, or not?",
      blocks: [
        {
          kind: "question",
          question: {
            id: "eight-lines",
            think: "read",
            concepts: ["population-read", "3-bet", "4-bet"],
            kind: "sort",
            prompt:
              "For each one, was there an easier option he'd have taken with a merely good hand?",
            buckets: [
              { id: "honest", label: "Believe it" },
              { id: "open", label: "Could be lots of things" },
            ],
            items: [
              {
                id: "limp-reraise",
                label: "A rec limps up front, gets raised, and re-raises",
                in: "honest",
              },
              {
                id: "bb-early",
                label: "A rec in the big blind re-raises an under-the-gun open",
                in: "honest",
                why: "Calling was cheap and ended the betting. He passed on it.",
              },
              {
                id: "limper-opens",
                label: "Someone who limps everything opens for a raise up front",
                in: "honest",
                why: "He limps ace-jack and sevens. What doesn't he limp?",
              },
              {
                id: "maniac",
                label: "A maniac re-raises, for the fifth time this hour",
                in: "open",
                why: "He doesn't have an easier option. This is the easy one.",
              },
              {
                id: "reg-button",
                label: "A reg re-raises your button open from the small blind",
                in: "open",
                why: "From there he raises or folds. Calling wasn't really on his menu.",
              },
              {
                id: "short",
                label: "A tired rec shoves his last $45 over a $10 raise",
                in: "open",
                why: "Short stacks run out of options. It could be sixes, it could be A-9, it could be that he's tired.",
              },
              { id: "rec-four", label: "A rec makes the fourth raise", in: "honest" },
            ],
            explain:
              "The three on the open side have one thing in common: raising *was* the comfortable choice. The maniac likes it, the reg's supposed to, and the short stack's nearly all in anyway.",
          },
        },
      ],
    },
    {
      id: "size-talks",
      title: "When the number changes",
      table: { spot: queensFortyPercent },
      blocks: [
        {
          kind: "text",
          text: "You re-raise queens to $40. The original raiser thinks about it and makes it **$120**. Not all in, though this is a man who'd shove tens, jacks or ace-king to get out of seeing a flop. He says so himself.",
        },
        {
          kind: "question",
          question: {
            id: "why-not-all-in",
            think: "read",
            concepts: ["bet-sizing-tell", "4-bet"],
            kind: "choice",
            prompt: "Why $120 and not the whole $300?",
            options: [
              {
                id: "careful",
                label: "He's keeping $180 back in case you shove",
                verdict: "wrong",
                why: "He's put in 40% of his stack. He isn't folding, and he knows it.",
              },
              {
                id: "bluff",
                label: "It's a bluff that saves money when it fails",
                verdict: "wrong",
                why: "$120 is an expensive way to save money.",
              },
              {
                id: "wants-call",
                label: "He'd like to be called, and doesn't want to scare you",
                verdict: "best",
                why: "With a hand he was nervous about, he shoved. This time he's not nervous.",
              },
            ],
            explain:
              "Fear shoves and greed leaves change. He shoves the hands that worry him, and this isn't that. What's left is mostly aces and kings.\n\nThat matters for your queens. You need 33% to call the $80. Against aces and kings you've got 18, so it's a fold, one of the few times you'll say so. Against somebody you didn't know, you'd have to leave ace-king in. Then you'd be at 40%, and you'd be calling.",
          },
        },
        {
          kind: "text",
          text: "It happens in single raises too. Someone who's made it $10 all night makes it $22. That's a {bet-sizing-tell|sizing tell}: either a hand like jacks that he doesn't want to play a flop with, or something better that he wants paid. Whichever it is, it isn't K-T, so your A-J can go.",
        },
      ],
    },
    {
      id: "when-you-have-them",
      title: "And if you've got the aces?",
      table: { spot: bigOpen },
      blocks: [
        {
          kind: "text",
          text: "Turn it round. Somebody has just told everybody that he likes this one more than usual. $22, when it's always $10. And you look down at [Ac Ah].",
        },
        {
          kind: "question",
          question: {
            id: "aces-size",
            think: "choose",
            concepts: ["3-bet", "value-bet", "inelastic"],
            kind: "act",
            prompt: "$25 in the middle, $300 each.",
            options: [
              {
                id: "call",
                act: "call",
                verdict: "wrong",
                why: "He's volunteered to play a big pot. Don't talk him out of it.",
              },
              {
                id: "normal",
                act: "raise",
                to: 66,
                verdict: "best",
                why: "The usual three times. Nearly everything he makes it $22 with will pay this, and then there's $135 in the middle and $234 behind.",
              },
              {
                id: "huge",
                act: "raise",
                to: 120,
                verdict: "best",
                why: "Queens call it, ace-king usually does, and the flop hasn't come yet to scare them. Best of all if you've ever seen him pay a big re-raise.",
              },
              {
                id: "shove",
                act: "allin",
                verdict: "fine",
                why: "Some of them do call. Jacks and ace-king get a chance to be sensible, and you'd rather they weren't.",
              },
            ],
            explain:
              "When their hand doesn't care about the price, ask for a lot. The $22 tells you he likes it. It doesn't tell you he likes it for $120, so both sizes are good until you know him better. If he's paid off a big re-raise before, go straight to $120. If he's folded one, $66 keeps his jacks and ace-queen around.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "The same $90",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "jacks",
            title: "$10, $30, $90",
            start: {
              table: { spot: jacksCold },
              question: {
                id: "start",
                think: "choose",
                concepts: ["4-bet"],
                kind: "act",
                prompt: "Jacks, against the nit's cold fourth raise.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "He'd have called with anything less than this.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "wrong",
                    why: "$80 for a one in eight chance of a jack.",
                  },
                  {
                    id: "shove",
                    act: "allin",
                    verdict: "wrong",
                    why: "You'll get called by exactly the hands you're worried about.",
                  },
                ],
                explain: "One hand an hour, and it's this one.",
              },
            },
            twists: [
              {
                id: "queens",
                changes: "cards",
                from: "start",
                say: "You've got **queens** instead.",
                table: { spot: queensCold },
                question: {
                  id: "queens",
                  think: "choose",
                  concepts: ["4-bet", "nit"],
                  kind: "act",
                  prompt: "Third-best hand in the deck. Same nit, same $90.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "About 27% against kings, aces and ace-king suited. You need 38%.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "If you think he can do it with jacks. Have you ever seen it?",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "Worse hands fold and better hands don't. The usual problem, for the whole $300.",
                    },
                  ],
                  explain:
                    "It feels different from jacks because queens are “too good to fold”. But nearly all the hands that beat jacks here beat queens too. You've only passed one, and he may not even raise it.",
                },
                shift:
                  "A better hand and the same answer. The gap between jacks and queens is big against most people and almost nothing against two or three hands.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "Jacks again. The small blind's a **maniac**. He's done this twice tonight and turned over A-6 and 9-8.",
                table: { spot: jacksManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "4-bet"],
                  kind: "act",
                  prompt: "$80 to you, a rec on the button behind.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "The maniac might have nothing. The button made it $30 before he did, and he's still there.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "$80 more, and the man who re-raised first can now shove over both of you.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "wrong",
                      why: "It works on the maniac. The button calls with queens, kings, aces and ace-king, and that's most of what he had.",
                    },
                  ],
                  explain:
                    "The $90 says a lot less now, and you'd love to play the maniac alone. But a rec re-raised to $30, and that usually means jacks or better and ace-king. If the maniac goes away and the button calls your shove, you win 37% and need 42. That's about $37 lost, even counting the maniac's dead $90. It'd take a button who re-raises light, too.",
                },
                shift:
                  "You stopped believing one of them. The other one's raise means what it meant before, and it's still in front of you.",
              },
              {
                id: "maniac-alone",
                changes: "action",
                from: "last",
                say: "Same maniac. This time the **button folds**, and he re-raises you himself, to $40.",
                table: { spot: jacksManiacAlone },
                question: {
                  id: "maniac-alone",
                  think: "choose",
                  concepts: ["value-bet", "range"],
                  kind: "act",
                  prompt: "$52 in the middle, $30 to you, nobody else left.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You've waited all night for him to do this when you've got something.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Keeps his nonsense in, and you've got position. You'll have to sit still when a queen comes and he keeps betting.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      to: 110,
                      verdict: "best",
                      why: "Well ahead of a quarter of the deck, and he hates folding.",
                    },
                  ],
                  explain:
                    "He didn't turn down an easier option, because raising is his easy option. The argument that made this a fold was about what the nit would've done with less, and then about what the button had. Both of them are gone.",
                },
                shift:
                  "Same man, same jacks. What made it a raise was the empty seat on the button.",
              },
              {
                id: "aces",
                changes: "cards",
                from: "start",
                say: "Back to the nit. You've got [As Ah].",
                table: { spot: acesCold },
                question: {
                  id: "aces",
                  think: "choose",
                  concepts: ["value-bet", "4-bet"],
                  kind: "act",
                  prompt: "$80 to call, $290 in front of you.",
                  options: [
                    {
                      id: "call",
                      act: "call",
                      verdict: "fine",
                      why: "Tricky, and he'll bet kings on most flops. An ace flops, he stops.",
                    },
                    {
                      id: "small",
                      act: "raise",
                      to: 190,
                      verdict: "best",
                      why: "Leaves him room to do something with kings, and it's all going in after that.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "best",
                      why: "He waited an hour for kings. He'll call and shake his head.",
                    },
                  ],
                  explain:
                    "When the line says a monster and you've got the bigger one, stop thinking about being clever. Get it in while he's still in love.",
                },
                shift:
                  "The read's the same in all of these: he has it. With jacks that's the reason to leave, and with aces it's the reason to raise.",
              },
            ],
            lesson:
              "Ask what they'd have done with less, and ask it about everybody who's raised. If there was an easy option and they skipped it, they've told you what they have.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Ask what they turned down. The easier the option they skipped, the stronger they are.",
    "Limp then re-raise, a cold fourth raise, a big blind raising an early open: from most people, believe it.",
    "A size they've never used before means a hand they don't usually have.",
    "It doesn't apply to maniacs, short stacks, or regs in seats where they're meant to raise. When two people have raised, check both.",
  ],
  drills: [
    {
      id: "ace-king-limp-reraise",
      table: { spot: aceKingLimpRaise },
      tags: { level: 1, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "with-jacks",
          think: "read",
          concepts: ["limp", "3-bet"],
          kind: "choice",
          prompt:
            "He limped, you made it $14, and he's made it $70. What would he have done with nines?",
          options: [
            {
              id: "call",
              label: "Called the $12",
              verdict: "best",
              why: "It's all he's done all night.",
            },
            {
              id: "this",
              label: "The same thing",
              verdict: "wrong",
              why: "He's had nines, or something like them, a dozen times tonight. You'd have seen it.",
            },
            {
              id: "fold",
              label: "Folded",
              verdict: "wrong",
              why: "He limps and calls with far worse.",
            },
          ],
          explain: "So nines aren't in there, nor is anything else he was happy to call with.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "limp"],
          kind: "act",
          prompt: "And your ace-king?",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Against queens and up you're 31%, and against kings and aces it's 19%. The price asks for 39%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "You've got position, and you can fold when it misses. You'll also hit an ace against aces.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "A lovely shove against people who fold queens. He limped so that you'd do this.",
            },
          ],
          explain:
            "Ace-king's a great hand for making other people fold, and a middling one for calling when they won't.",
        },
      ],
    },
    {
      id: "queens-reg",
      table: { spot: queensRegLate },
      tags: { level: 2, players: ["reg"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["reg", "commitment"],
          kind: "act",
          prompt: "$35 more to call. $200 each.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "This isn't one of the honest lines. He does it every orbit.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "It keeps his bluffs in. You'll be guessing on ace-high and king-high flops.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "You're about 67% against everything he does this with. When he calls it's jacks, tens, A-Q, A-K and the two pairs that beat you, and you're still a bit ahead.",
            },
          ],
          explain:
            "From the small blind he raises or folds, so the raise didn't skip anything. Queens are miles ahead of a range that wide. Fold queens to the nit and get them in against this.",
        },
      ],
    },
    {
      id: "limper-wakes-up",
      table: { spot: habitualLimper },
      tags: { level: 2, players: ["station"], street: "pre", depth: "normal" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["population-read", "domination"],
          kind: "act",
          prompt: "You have [Kh Qh] on the button. His first raise of the night, $15.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "He limps everything he's ever liked. This is something he likes more.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "Position and hearts. Fine if you can fold top pair when he keeps going, and that's a big if.",
            },
            {
              id: "raise",
              act: "raise",
              to: 48,
              verdict: "wrong",
              why: "You'd be raising the tightest range at the table.",
            },
          ],
          explain:
            "He's the loosest player here, and that's why the raise is so strong. Ace-jack, eights and king-queen all had a place to go: he limps them.",
        },
      ],
    },
    {
      id: "ace-jack-big-open",
      table: { spot: ninesBigOpen },
      tags: { level: 1, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "what-changed",
          think: "read",
          concepts: ["bet-sizing-tell"],
          kind: "choice",
          prompt: "It's been $10 every time, and this one's $22. What's the likeliest story?",
          options: [
            {
              id: "steal",
              label: "He's trying to steal the blinds",
              verdict: "wrong",
              why: "$10 has been stealing them fine.",
            },
            {
              id: "strong",
              label: "A big pair or ace-king he feels strongly about",
              verdict: "best",
              why: "He either wants paid or wants no flop. Both start with a very good hand.",
            },
            {
              id: "random",
              label: "Nothing. People just throw in chips",
              verdict: "wrong",
              why: "Some do. He's made the same bet all night, so when it changes, something changed it.",
            },
          ],
          explain:
            "It's the change that talks. $22 from someone who always makes it $22 says nothing.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["domination"],
          kind: "act",
          prompt: "You've got ace-jack offsuit on the button.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Jacks, queens, ace-king. You'd be paying double to be behind.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "You flop an ace, and it's his ace too.",
            },
            {
              id: "raise",
              act: "raise",
              to: 66,
              verdict: "wrong",
              why: "He's just told you he isn't folding.",
            },
          ],
          explain: "At $10 you'd have re-raised this or called it. The extra $12 told you not to.",
        },
      ],
    },
    {
      id: "tens-bedtime",
      table: { spot: shortShove },
      tags: { level: 1, players: ["rec"], street: "pre", depth: "short" },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["effective-stack", "pot-odds"],
          kind: "act",
          prompt: "$45 more to call, $68 in the middle.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "It's a scary word, “all in”. It's $45, and he'd have to be waiting for tens or better and ace-king before you didn't have the price.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "You need 40%. If he shoves sevens and A-9 you've got 53. If he's fussier, nines and up and ace-queen, you've still got 44.",
            },
          ],
          explain:
            "He didn't turn anything down. With $55 there's fold or this. Same words as the scary lines, no story behind them. You don't need to know exactly what he shoves, because every sensible guess leaves you above the price, and nobody's left to act behind you.",
        },
      ],
    },
    {
      id: "kings-against-everything",
      table: { spot: kingsFiveBet },
      tags: { level: 3, players: ["rec"], street: "pre", depth: "deep" },
      questions: [
        {
          id: "the-price",
          think: "predict",
          concepts: ["pot-odds"],
          kind: "number",
          prompt:
            "You've raised twice, to $20 and to $210, and he's all in. $1,217 in the middle, $790 to you. What do you need?",
          answer: 39,
          within: 3,
          unit: "%",
          explain: "790 ÷ 2,007 is 39%. You have 18% against aces and 82% against queens.",
        },
        {
          id: "what-would-it-take",
          think: "predict",
          concepts: ["range", "population-read"],
          kind: "choice",
          prompt: "What would have to be true for folding kings to be right?",
          options: [
            {
              id: "often-aces",
              label: "He has aces more often than any other hand",
              verdict: "wrong",
              why: "Not enough. Put three combos of queens next to his six of aces and you're level with the price. Put five ace-kings there and it's a call.",
            },
            {
              id: "deep",
              label: "It's $1,000, and that's a lot to lose with one pair",
              verdict: "wrong",
              why: "The size of the number isn't a reason. What he has is.",
            },
            {
              id: "only-aces",
              label: "He does this with aces and practically nothing else",
              verdict: "best",
              why: "Then you're 18 to 20% and the price wants 39. Six aces and three ace-kings is still only 35%, which is still a fold.",
            },
          ],
          explain:
            "At 200 blinds, from a rec whose fifth raise you've never seen, it's close enough that good players argue. At 100 blinds or less, don't be a hero: put it in. Folding kings needs certainty, and you hardly ever have any.",
        },
      ],
    },
    {
      id: "which-person",
      tags: { level: 1, players: ["maniac", "nit"] },
      questions: [
        {
          id: "who-breaks-it",
          think: "read",
          concepts: ["maniac", "population-read"],
          kind: "choice",
          prompt:
            "A cold fourth raise usually means the top couple of hands. For which player would you doubt it most?",
          options: [
            {
              id: "loose",
              label: "One who plays nearly every hand, by calling",
              verdict: "wrong",
              why: "If anything he's stronger. All his ordinary hands get called with.",
            },
            {
              id: "maniac",
              label: "One who's shown two silly hands after big raises tonight",
              verdict: "best",
              why: "You've seen the bluffs. That beats any rule about most people.",
            },
            {
              id: "quiet",
              label: "One you've never seen raise at all",
              verdict: "wrong",
              why: "Then it's the first hand worth raising. Off you go.",
            },
            {
              id: "chatty",
              label: "One who's talking a lot about how weak he is",
              verdict: "wrong",
              why: "People who are weak mostly keep it to themselves.",
            },
          ],
          explain:
            "“Loose” isn't one thing. Loose by calling makes the raises stronger. Loose by raising makes them weaker.",
        },
      ],
    },
    {
      id: "steps-of-size",
      tags: { level: 2 },
      questions: [
        {
          id: "sort-sizes",
          think: "read",
          concepts: ["bet-sizing-tell"],
          kind: "sort",
          prompt: "Each of these recs has just raised. How much does the size alone tell you?",
          buckets: [
            { id: "plenty", label: "Plenty" },
            { id: "little", label: "Not much" },
          ],
          items: [
            { id: "usual-big", label: "Makes it $15, like the last nine times", in: "little" },
            { id: "new-big", label: "Makes it $30, after nine raises to $12", in: "plenty" },
            {
              id: "forty",
              label: "Makes the fourth raise $80 of his $200",
              in: "plenty",
              why: "Room to be called, no room to fold.",
            },
            {
              id: "first-hand",
              label: "Sits down and makes his first ever raise $20",
              in: "little",
              why: "You don't know his usual yet. Now you know one.",
            },
            {
              id: "limpers",
              label: "Makes it $20 over three limpers, usually $10 with none",
              in: "little",
              why: "That's just arithmetic.",
            },
          ],
          explain:
            "You need his normal before you can notice the difference. That's what folding for an hour is for.",
        },
      ],
    },
    {
      id: "say-what-he-skipped",
      tags: { level: 2, players: ["rec"] },
      questions: [
        {
          id: "say-it",
          think: "read",
          concepts: ["closing-the-action", "population-read"],
          kind: "say",
          prompt:
            "You open under the gun with ace-king. A rec who calls his big blind a lot re-raises you for the first time. Talk through his other hands.",
          model:
            "With small pairs and suited stuff he calls, because it's cheap and nobody's behind him. Same with ace-queen, tens and probably jacks. So it's queens, kings, aces or ace-king. I'm in bad shape against most of that. I might call once with position and see a flop, but I'm not raising again.",
          points: [
            "You listed hands he'd have called with",
            "You said why calling was easy for him there",
            "You ended with a short list",
            "Your play came out of the list",
          ],
          explain:
            "Do it in that order, from the bottom of his hands up. By the time you reach the top there's not much left to argue about.",
        },
      ],
    },
  ],
};
