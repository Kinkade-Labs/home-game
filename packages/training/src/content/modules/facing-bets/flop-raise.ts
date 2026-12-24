import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { flopJam, flopRaise, flopRaiseManiac, flopRaiseNit, flopRaiseSmall } from "./spots";

const worriedJack: Spot = {
  id: "facing-bets.king-jack-small-raise",
  hero: "BTN",
  cards: "Ks Jc",
  villains: {
    BB: { type: "rec", notes: "Said “I just wanted to see where I was” after a raise earlier." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Jd 7c 3s", acts: "BB check, BTN bet 10, BB raise 25" },
  },
};
const acesWet: Spot = {
  id: "facing-bets.aces-big-flop-raise",
  stack: 300,
  hero: "CO",
  cards: "Ah Ac",
  villains: { BB: { type: "rec", notes: "Loose and quiet. First raise you've seen from them." } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "9s 8s 6d", acts: "BB check, CO bet 15, BB raise 65" },
  },
};
const nutDraw: Spot = {
  id: "facing-bets.nut-draw-raised",
  hero: "CO",
  cards: "Ah 5h",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Kh 9h 4s", acts: "BB check, CO bet 12, BB raise 40" },
  },
};
const sixesSet: Spot = {
  id: "facing-bets.sixes-set-raised",
  hero: "BTN",
  cards: "6c 6d",
  villains: { BB: { type: "rec" } },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qh Th 6s", acts: "BB check, BTN bet 15, BB raise 50" },
  },
};
const nitShove: Spot = {
  id: "facing-bets.king-ten-nit-shoves",
  hero: "BTN",
  cards: "Kc Th",
  villains: {
    BB: {
      type: "nit",
      stack: 90,
      notes: "Down to $90 and hasn't played a hand any faster for it.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kd 8s 4c", acts: "BB check, BTN bet 12, BB allin" },
  },
};
const aceKingAir: Spot = {
  id: "facing-bets.ace-king-raised-off",
  hero: "HJ",
  cards: "Ad Ks",
  villains: { SB: { type: "unknown" } },
  line: {
    pre: "HJ raise 10, SB call",
    flop: { cards: "9c 8c 5h", acts: "SB check, HJ bet 12, SB raise 40" },
  },
};
const jacksLow: Spot = {
  id: "facing-bets.jacks-low-flop-raise",
  hero: "BTN",
  cards: "Js Jh",
  villains: {
    BB: { type: "rec", notes: "Raises a little when they're unsure and a lot when they aren't." },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "9d 6c 2h", acts: "BB check, BTN bet 12, BB raise 28" },
  },
};
const jacksLowNit = vary(jacksLow, {
  id: "facing-bets.jacks-low-flop-raise-nit",
  villains: { BB: { type: "nit", notes: "Has raised one flop tonight, with a set." } },
});
const jacksLowTrapper = vary(jacksLow, {
  id: "facing-bets.jacks-low-flop-raise-trapper",
  villains: {
    BB: {
      type: "rec",
      tendencies: ["slowplays"],
      notes: "Just called with a set on both of the flops where they had one.",
    },
  },
});

export const flopRaiseLesson: Lesson = {
  id: "facing-bets.flop-raise",
  title: "I bet, they raised",
  asks: "How much of that is real?",
  summary: "A flop raise has a lot of possible reasons. Size, board and person sort them out.",
  teaches: ["check-raise"],
  steps: [
    {
      id: "why-raise",
      title: "They could have called",
      table: { spot: flopRaise },
      blocks: [
        {
          kind: "text",
          text: "$2/$5. You raise [Ad Qh], the big blind calls, and the flop's [Qs Ts 4h]. You bet $25 with top pair, top kicker. They make it $110.\n\nThis person plays loads of hands and mostly just calls. So they had an easy option, and they didn't take it. A raise is always picked *instead of* something, and that's where to start.",
        },
        {
          kind: "question",
          question: {
            id: "what-is-this",
            think: "read",
            concepts: ["check-raise", "wet", "rec"],
            kind: "choice",
            prompt:
              "A quiet, loose player puts in a big raise on a flop full of draws. What's going on, most likely?",
            options: [
              {
                id: "move",
                label: "They think I'm weak and they're trying to move me",
                verdict: "wrong",
                why: "That's a plan, and plans like that are rare from somebody who mostly calls.",
              },
              {
                id: "fear",
                label: "They've got two pair or a set and hate the next card",
                verdict: "best",
                why: "They like their hand and they can see the spades. Last hour's lost set has a lot to do with it.",
              },
              {
                id: "draw",
                label: "They're on a flush draw and hoping I fold",
                verdict: "wrong",
                why: "Some do. This kind of player calls with draws: they'd like to see the card, not pay extra for it.",
              },
            ],
            explain:
              "Call it worry, with a very good hand attached. The one flop they raised tonight was two pair. People like this *do* raise big hands on wet boards, and the more the board scares them the bigger they make it.",
          },
        },
      ],
    },
    {
      id: "four-reasons",
      title: "Everything's still possible on a flop",
      blocks: [
        {
          kind: "text",
          text: "There are four ordinary reasons to raise, and on the flop all of them are open.\n\n1. **More money in.** They've got it.\n2. **You, gone.** A bluff, or a draw helping itself.\n3. **Fear of the next card.** A hand that's good now and might not be soon.\n4. **To find out.** “If he calls, I'll know.”\n\nThe last two only make sense with cards to come. So a flop raise is the loosest raise there is: it has room for a scared pair of jacks as well as a set. By the river two of those reasons are gone, and the raise means something else.",
        },
        {
          kind: "question",
          question: {
            id: "small-or-big",
            think: "read",
            concepts: ["bet-sizing-tell", "check-raise"],
            kind: "sort",
            prompt:
              "You bet $25. An ordinary rec raises. Sort by the raise you'd expect from each hand.",
            buckets: [
              { id: "small", label: "Small: to $55 or so" },
              { id: "big", label: "Big: to $110 and up" },
            ],
            items: [
              {
                id: "jj",
                label: "J-J on nine-high",
                in: "small",
                why: "Probably good, not sure, wants to be told.",
              },
              { id: "two-pair-wet", label: "Two pair with a flush draw out", in: "big" },
              { id: "top-pair", label: "Top pair, weak kicker", in: "small" },
              {
                id: "set-wet",
                label: "A set on three connected cards",
                in: "big",
                why: "Every card is a bad card.",
              },
              { id: "tens", label: "T-T on eight-high", in: "small" },
              {
                id: "straight",
                label: "The low end of a straight",
                in: "big",
                why: "It's the best hand, and it can see the ways it won't be.",
              },
            ],
            explain:
              "They size by how they feel. Unsure comes out small. Sure and frightened comes out big. It's a lean, not a law, and a reg will do it on purpose to fool you. Most of the room isn't doing anything on purpose.",
          },
        },
      ],
    },
    {
      id: "count-it",
      title: "So what is $110?",
      table: { spot: flopRaise },
      blocks: [
        {
          kind: "question",
          question: {
            id: "raise-range",
            think: "read",
            concepts: ["combo", "check-raise"],
            kind: "sort",
            prompt: "On [Qs Ts 4h], big, from this player. How does [Ad Qh] do against each group?",
            buckets: [
              { id: "bad", label: "You're way behind" },
              { id: "even", label: "Roughly a coin flip" },
              { id: "good", label: "You're way ahead" },
            ],
            items: [
              {
                id: "two-pair",
                label: "Q-T, and Q-4, T-4 suited",
                hands: "QT, Q4s, T4s",
                in: "bad",
                why: "About 21%: an ace, or the board pairing for you.",
              },
              { id: "sets", label: "T-T and 4-4", hands: "TT, 44", in: "bad", why: "About 3%." },
              {
                id: "big-draws",
                label: "The monster draws: K-J, A-J, J-9 of spades",
                hands: "KsJs, AsJs, Js9s",
                in: "even",
              },
              { id: "kq", label: "K-Q, now and then", hands: "KQ:0.25", in: "good" },
            ],
            explain:
              "16 combos of two pair and sets, three big draws, and a couple of king-queens. All together you win about 25% of the time.",
          },
        },
        {
          kind: "math",
          title: "$85 more",
          lines: [
            { say: "The pot now", sum: "42 + 25 + 110", is: 177, unit: "$" },
            { say: "What you need", sum: "85 / (177 + 85)", is: 32, unit: "%" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "move",
            think: "choose",
            concepts: ["check-raise", "pot-odds", "domination"],
            kind: "act",
            prompt:
              "$85 to call, $870 behind them, and there's a turn and a river still to pay for.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "best",
                why: "A bit short on price, and this is only the first instalment.",
              },
              {
                id: "call",
                act: "call",
                verdict: "fine",
                why: "One look isn't a disaster if they'd do it with a few more king-queens. Be ready to fold a blank turn to the next bet.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "wrong",
                why: "What worse hand calls? You'd fold the king-queens and play for stacks with the sets.",
              },
            ],
            explain:
              "Top pair, top kicker is a great hand against what they *call* with. They didn't call. If all eight king-queens and a few more spade draws raised like this, you'd have 40% and be glad to stay. This person has shown you two pair. A smaller raise, a wilder person or a shorter stack changes it as well, and you'll meet all three.",
          },
        },
      ],
    },
    {
      id: "he-will",
      title: "“See if he does it again”",
      table: { spot: flopRaise },
      blocks: [
        {
          kind: "text",
          text: "The popular play here is to call $85 “to see if they do it again”. Run it forward. The pot's $262. The turn's the [2c]. A person with ten-four suited, who was scared of the turn and has just survived it, does what?",
        },
        {
          kind: "question",
          question: {
            id: "what-next",
            think: "predict",
            concepts: ["barrel", "commitment"],
            kind: "choice",
            prompt: "What do you expect on a blank turn?",
            options: [
              {
                id: "check",
                label: "A check. They've said their piece",
                verdict: "wrong",
                why: "They were worried about one card. There's another one coming.",
              },
              {
                id: "bets",
                label: "Another bet, around $175",
                verdict: "best",
                why: "Nothing they were afraid of happened. They'll charge you for the river as well.",
              },
              {
                id: "depends",
                label: "No idea, that's why I'm calling",
                verdict: "wrong",
                why: "That's an $85 question, and you can answer it from here.",
              },
            ],
            explain:
              "So the real price isn't $85. It's $85, then about $175, then whatever's on the river, all to beat king-queen. If you'd fold to the $175, ask what the $85 was for.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Paying to be told twice",
          text: "Calling is fine when you like what most turn cards do for you, or when they'll often stop. “Let's see if he does it again” is neither. He will.",
        },
      ],
    },
    {
      id: "what-stays",
      title: "What does continue?",
      table: { spot: flopRaise },
      blocks: [
        {
          kind: "text",
          text: "If they raise to $110 like this, keep the hands that can win a big pot, or that turn into one often enough.",
        },
        {
          kind: "question",
          question: {
            id: "who-continues",
            think: "choose",
            concepts: ["implied-odds", "flush-draw", "set"],
            kind: "pick",
            prompt: "Which of these carry on against that $110?",
            options: [
              {
                id: "set",
                label: "[Tc Th]",
                right: true,
                why: "About 86% against the raise. Put more in: the board can only get worse.",
              },
              {
                id: "flush-draw",
                label: "[As 9s]",
                right: true,
                why: "About 36% now, position, and when a spade comes two pair pays you.",
              },
              {
                id: "kj",
                label: "[Kc Jd]",
                right: true,
                why: "Eight cards make a straight, though two of them are spades. The price alone isn't enough. You need about $240 more from them each time you hit, and somebody this attached, with $870 behind, will usually pay it. At $1/$2 depths it's a fold.",
              },
              {
                id: "q9",
                label: "[Qd 9d]",
                right: false,
                why: "15%. Top pair, and it's drawing to nearly nothing against two pair.",
              },
              { id: "at", label: "[Ac Tc]", right: false, why: "18%. Nice cards. Second pair." },
            ],
            explain:
              "Notice the draws stay and the medium pairs go. Queen-nine is *winning* against more hands than king-jack is, on a normal day. But when they've got two pair, king-jack has eight cards and queen-nine has hardly any.",
          },
        },
      ],
    },
    {
      id: "dry-and-trappers",
      title: "Two times it means less",
      blocks: [
        {
          kind: "text",
          text: "**On a dry board.** [Kc 8d 3h]. Nothing's coming, so a set has nothing to be scared of. Most people just call with it and wait. A raise there is odd. It might still be a set, but it's more often a king asking a question, or someone who doesn't believe you.\n\n**From someone who traps.** You've seen them flop a set twice and only call. If that's what they do with sets, then a raise has fewer sets in it than usual.",
        },
        {
          kind: "question",
          question: {
            id: "which-means-most",
            think: "read",
            concepts: ["dry", "slowplay", "check-raise"],
            kind: "choice",
            prompt:
              "Three flop raises, all to about four times the bet. Which is most likely to be a monster?",
            options: [
              {
                id: "dry",
                label: "A rec on [Kc 8d 3h]",
                verdict: "wrong",
                why: "A set would mostly sit quietly here. A king might not.",
              },
              {
                id: "trapper",
                label: "On [Js Ts 7d], from someone who slowplayed two sets tonight",
                verdict: "wrong",
                why: "On this board even some trappers wake up. But you've seen what they usually do with sets.",
              },
              {
                id: "wet",
                label: "A cautious rec on [Js Ts 7d]",
                verdict: "best",
                why: "Scared, and holding something worth being scared for.",
              },
            ],
            explain:
              "A raise takes strong hands out of someone's *calls*. That only works if they raise strong hands. Ask what this person does with a set on this board, and then you know whether the raise is one.",
          },
        },
      ],
    },
    {
      id: "all-in-for-ninety",
      title: "Same flop, and they're all in",
      table: { spot: flopJam },
      blocks: [
        {
          kind: "text",
          text: "Now the version we see every week. $1/$2, and the big blind bought in for $100. You raise to $10 with the same [Ad Qh], they call, the same flop comes. You bet $15 and they push in all $90.\n\nThat's $75 to call, into $126.",
        },
        {
          kind: "question",
          question: {
            id: "what-joined",
            think: "read",
            concepts: ["check-raise", "effective-stack"],
            kind: "choice",
            prompt:
              "The last player had $1,000 and made it $110. This one had $100 and shoved. How is the list different?",
            options: [
              {
                id: "same",
                label: "It isn't. Two pair and sets, same as before",
                verdict: "wrong",
                why: "Those are all still in. So is anybody who'd have called with a queen if there'd been more money to worry about.",
              },
              {
                id: "looser",
                label: "One pair and flush draws have joined in",
                verdict: "best",
                why: "With $90 left, king-queen feels like enough. And a flush draw would rather get it over with than guess twice.",
              },
              {
                id: "stronger",
                label: "It's stronger. They're risking everything",
                verdict: "wrong",
                why: "Everything is $90. That's a normal turn bet to the other player.",
              },
            ],
            explain:
              "All in is a scary phrase, so look at the number. A short stack hasn't got a small raise to make, which means the worried hands and the great ones all come out as the same bet.",
          },
        },
        {
          kind: "compare",
          head: ["What shoves $90", "Combos", "You win"],
          rows: [
            ["Two pair and sets", "16", "14%"],
            ["K-Q, Q-J, Q-9 suited", "18", "84%"],
            ["Spade draws", "12", "54%"],
            ["All of that", "46", "52%"],
            ["Two pair and sets, plus *half* the rest", "31", "42%"],
          ],
        },
        {
          kind: "question",
          question: {
            id: "jam-move",
            think: "choose",
            concepts: ["pot-odds", "commitment"],
            kind: "act",
            prompt: "$75 to win $126, which needs 37%.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "It's right if this person only shoves two pair. Then you'd have 14%. You'd want to have seen something that tells you so.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Good enough even if they leave half their queens and draws at home. And there's nothing more to pay.",
              },
            ],
            explain:
              "That last bit matters as much as the list. With $1,000 the $85 was a deposit. Here $75 is the whole bill, and you see both cards for it.\n\nThe bigger the stack, the more care it needs. From $200 the same shove costs you $175 and asks for 44%, so it gets close, and you're back to asking who it is.",
          },
        },
      ],
    },
    {
      id: "what-if",
      title: "Three more raises",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "ace-queen",
            title: "Ace-queen on queen-ten-four",
            start: {
              table: { spot: flopRaise },
              question: {
                id: "start",
                think: "choose",
                concepts: ["check-raise"],
                kind: "act",
                prompt: "The rec makes it $110.",
                options: [
                  {
                    id: "fold",
                    act: "fold",
                    verdict: "best",
                    why: "Mostly two pair and sets, and more bets on the way.",
                  },
                  {
                    id: "call",
                    act: "call",
                    verdict: "fine",
                    why: "Close, if you'll really let go next street.",
                  },
                  {
                    id: "raise",
                    act: "raise",
                    size: 0.8,
                    verdict: "wrong",
                    why: "Only better hands play on.",
                  },
                ],
                explain: "25% against a price of 32%, with the expensive streets still to come.",
              },
            },
            twists: [
              {
                id: "fifty-five",
                changes: "size",
                from: "start",
                say: "They make it **$55** instead.",
                table: { spot: flopRaiseSmall },
                question: {
                  id: "fifty-five",
                  think: "choose",
                  concepts: ["bet-sizing-tell", "pot-odds"],
                  kind: "act",
                  prompt: "$30 more into $122.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "One time in five is all you need, and a small raise has worse queens in it.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "The price came down and the range got weaker. You're ahead of most of this.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "fine",
                      why: "King-queen and the draws do pay. If they come back at you again it's awkward, which is why calling is simpler.",
                    },
                  ],
                  explain:
                    "Add king-queen, queen-jack, ace-ten and the smaller draws to the two pairs and you win around 60%. You need 20%.",
                },
                shift:
                  "Both things moved in your favour together. That's usual with recs: a smaller raise is cheaper *and* weaker.",
              },
              {
                id: "nit",
                changes: "player",
                from: "start",
                say: "$110 again, and it's a **nit** who hasn't raised after the flop all night.",
                table: { spot: flopRaiseNit },
                question: {
                  id: "nit",
                  think: "choose",
                  concepts: ["nit"],
                  kind: "act",
                  prompt: "$85 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "best",
                      why: "Tens, fours, queen-ten. If they're feeling loose, ace-queen, and then you chop.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "wrong",
                      why: "You were fine calling the rec once because of king-queen. A nit calls with king-queen.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "wrong",
                      why: "Into about nine combos, seven of them sets.",
                    },
                  ],
                  explain:
                    "Around 13%. You're allowed to do this one without looking at your cards again.",
                },
                shift:
                  "With the rec it was close. All that's gone is the handful of hands that made it close.",
              },
              {
                id: "maniac",
                changes: "player",
                from: "start",
                say: "$110, and it's a **maniac**. That's their third flop raise in half an hour, and one was a gutshot.",
                table: { spot: flopRaiseManiac },
                question: {
                  id: "maniac",
                  think: "choose",
                  concepts: ["maniac", "giving-rope"],
                  kind: "act",
                  prompt: "$85 to call.",
                  options: [
                    {
                      id: "fold",
                      act: "fold",
                      verdict: "wrong",
                      why: "You'd be folding the best hand about two times in three.",
                    },
                    {
                      id: "call",
                      act: "call",
                      verdict: "best",
                      why: "Tens, queens, any spade, any straight draw. Call, and call again on most turns.",
                    },
                    {
                      id: "raise",
                      act: "raise",
                      size: 0.8,
                      verdict: "fine",
                      why: "You're well ahead. You just stop them bluffing the turn, which they were about to do.",
                    },
                  ],
                  explain:
                    "About 67% against everything a person like this raises. Decide now that you're calling the turn as well, so that $200 doesn't talk you out of it.",
                },
                shift:
                  "Same bet, same cards, from a fold to a hand you're glad you've got. And your plan for the *next* bet flipped too.",
              },
            ],
            lesson:
              "$110 was a close fold. Half the size made it a call, a nit made it a quick fold, and a maniac made it a hand you're happy to have. If a friend asks what you do with top pair when you get raised, ask them how much and by whom.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "They could have called. Ask what made them raise instead: greed, a bluff, fear or curiosity.",
    "Small raise, unsure hand. Big raise on a wet board from a quiet player, two pair or better.",
    "Keep strong draws and hands that can win a big pot. Don't call to see if they'll do it again. They will.",
    "All in for $90 isn't all in for $400. Short stacks shove hands that deep ones would only call with.",
  ],
  drills: [
    {
      id: "small-raise-jack",
      table: { spot: worriedJack },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "why",
          think: "read",
          concepts: ["check-raise", "bet-sizing-tell"],
          kind: "choice",
          prompt:
            "You bet $10 on [Jd 7c 3s] and they make it $25. Earlier they told the table they'd raised to see where they were. What's this one?",
          options: [
            {
              id: "same",
              label: "Probably the same thing: a jack or a pair like tens",
              verdict: "best",
              why: "They told you how they think. Take the hint.",
            },
            {
              id: "set",
              label: "Sevens or threes, building a pot slowly",
              verdict: "wrong",
              why: "It's possible, and six combos. On a board this dry most people would just call with them.",
            },
            {
              id: "bluff",
              label: "Nothing. It's too small to be a real hand",
              verdict: "wrong",
              why: "Small doesn't mean empty. It means not sure.",
            },
          ],
          explain:
            "Small raise, dry board, and a person who raises for information. Everything says a pair.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["pot-odds", "kicker"],
          kind: "act",
          prompt: "You have [Ks Jc]. $15 more into $56.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You beat queen-jack, jack-ten, tens, nines and eights. You need 21%.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "Ahead most of the time, in position, and it cost $15.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "fine",
              why: "Worse jacks may well pay. Tens tend to get their answer and leave.",
            },
          ],
          explain:
            "Around two-thirds of the time you've got the best hand. Let them keep wondering.",
        },
      ],
    },
    {
      id: "aces-raised",
      table: { spot: acesWet },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "read",
          think: "read",
          concepts: ["check-raise", "wet"],
          kind: "sort",
          prompt:
            "First raise you've seen from them, and it's big: $15 to $65 on [9s 8s 6d]. Which hands do that?",
          buckets: [
            { id: "raises", label: "Raises big" },
            { id: "calls", label: "Mostly calls" },
          ],
          items: [
            {
              id: "two-pair",
              label: "9-8, and 8-6, 9-6 suited",
              hands: "98, 86s, 96s",
              in: "raises",
            },
            { id: "sets", label: "9-9, 8-8, 6-6", hands: "99, 88, 66", in: "raises" },
            { id: "straights", label: "T-7 and 7-5", hands: "T7, 75s", in: "raises" },
            { id: "top-pair", label: "A-9, K-9, Q-9 suited", hands: "A9, K9s, Q9s", in: "calls" },
            {
              id: "draws",
              label: "Spades like [Ks 4s]",
              hands: "Ks4s, Qs3s, Ks2s, As3s",
              in: "calls",
            },
          ],
          explain:
            "The list of hands a quiet player raises this way is short, and two aces beat none of it.",
        },
        {
          id: "move",
          think: "choose",
          concepts: ["overpair", "check-raise"],
          kind: "act",
          prompt: "You have [Ah Ac]. $50 more, with $225 behind that.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "One pair, about 12% against that list, no spade, and two more streets of this.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "What card are you hoping for? Two aces, maybe a paired board. They'll bet the others.",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "Everything that folds to it wasn't in the list.",
            },
          ],
          explain:
            "Add tens, jacks and a few big spade draws to that list and you're at 28%, still short of the 33% you need, with the turn and river unpaid. It takes somebody you've seen raise a worried pair this big. As it stands, aces are a good hand from before the flop.",
        },
      ],
    },
    {
      id: "nut-draw",
      table: { spot: nutDraw },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["flush-draw", "implied-odds", "pot-odds"],
          kind: "act",
          prompt: "You bet $12 with the best flush draw and they make it $40.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "You need 28% and you have nearly 40, before counting what a heart wins you later.",
            },
            {
              id: "call",
              act: "call",
              verdict: "best",
              why: "In position, with nine hearts and some aces, against someone who'll pay you with two pair.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "What calls a shove is two pair and sets, and you win about 32% of those. They'd have to fold two times in five to make up for it. This raise says they won't.",
            },
          ],
          explain:
            "That 40% counts everything they raise. What calls a shove is the good end of it. Raising again is for people who raise a lot and then fold. This raise says they like their hand, so take the good price and let them pay you when it comes.",
        },
        {
          id: "turns",
          think: "predict",
          concepts: ["flush-draw", "clean-out"],
          kind: "pick",
          prompt:
            "Suppose you call. They're likely to have two pair or a set, with some big kings. Which turn cards are you glad to see?",
          options: [
            { id: "7h", label: "[7h]", right: true, why: "The best flush. Get paid." },
            {
              id: "9d",
              label: "[9d]",
              right: false,
              why: "King-nine just filled up, and fours did too. Your heart might now cost you a stack.",
            },
            {
              id: "ac",
              label: "[Ac]",
              right: false,
              why: "A pair of aces, still behind two pair. It looks like help.",
            },
            { id: "2h", label: "[2h]", right: true },
          ],
          explain:
            "Clean hearts, basically. Against the hands that raise, an ace mostly buys you a second-best hand, and a card that pairs the board can turn your flush draw into a trap. That's the difference between counting outs against a deck and counting them against a range.",
        },
      ],
    },
    {
      id: "set-raised",
      table: { spot: sixesSet },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["set", "wet", "commitment"],
          kind: "act",
          prompt: "[Qh Th 6s], you bet $15 with a set, they make it $50. $175 left.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "wrong",
              why: "Tens are three combos. You're ahead of nearly everything else.",
            },
            {
              id: "call",
              act: "call",
              verdict: "fine",
              why: "They'll bet the turn. A heart, king, jack, nine or eight might stop them, and that's a lot of cards.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "best",
              why: "Queen-ten and the big draws aren't folding now. Some of them would on a bad turn.",
            },
          ],
          explain:
            "About 71% against what raises. They've told you they want a big pot on a board that's about to change. Agree with them immediately.",
        },
      ],
    },
    {
      id: "nit-shoves-short",
      table: { spot: nitShove },
      tags: {
        level: 2,
        players: ["nit"],
        street: "flop",
        depth: "short",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["nit", "pot-odds"],
          kind: "act",
          prompt:
            "You bet $12 with [Kc Th] on [Kd 8s 4c] and the nit check-raises all in for $80. $68 to call, into $113.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Eights, fours, king-eight, king-queen. Their short stack didn't change what they shove.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Short stacks shove lighter if they're the sort of person who shoves light.",
            },
          ],
          explain:
            "You need 38% and have about 10%. Ace-queen called a $90 shove because king-queen and flush draws were in it. There's no draw on this board, and a nit with king-jack calls you.",
        },
      ],
    },
    {
      id: "ace-king-air",
      table: { spot: aceKingAir },
      tags: {
        level: 1,
        players: ["unknown"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["check-raise", "out"],
          kind: "act",
          prompt: "You bet $12 with ace-king on [9c 8c 5h] and a stranger makes it $40.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Ace-high on their kind of flop. $12 was a fair try.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Six outs, and against two pair or a straight some of them aren't even outs.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "A stranger raised on nine-eight-five. Let's not find out for $178.",
            },
          ],
          explain:
            "Raising ace-king before the flop doesn't mean you own the pot after it. Most bets that get raised are allowed to just end.",
        },
      ],
    },
    {
      id: "jacks-three-raisers",
      questions: [],
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "normal",
        position: "in",
        pot: "single",
        multiway: false,
      },
      whatIf: {
        id: "jacks",
        title: "Jacks, nine-high, three raisers",
        start: {
          table: { spot: jacksLow },
          question: {
            id: "rec",
            think: "choose",
            concepts: ["bet-sizing-tell", "overpair"],
            kind: "act",
            prompt:
              "You bet $12, they make it $28. They raise a little when unsure and a lot when they aren't.",
            options: [
              {
                id: "fold",
                act: "fold",
                verdict: "wrong",
                why: "It's their unsure size. Nines with an ace, tens, eights.",
              },
              {
                id: "call",
                act: "call",
                verdict: "best",
                why: "Ahead about two times in three, and they'll often keep going on their own.",
              },
              {
                id: "raise",
                act: "raise",
                size: 0.8,
                verdict: "fine",
                why: "Gets value from ace-nine and tens. It also lets the sets have what they wanted.",
              },
            ],
            explain: "Dry board, small raise, and a player who's told you what small means.",
          },
        },
        twists: [
          {
            id: "nit",
            changes: "player",
            from: "start",
            say: "A nit does it. They've raised one flop tonight, with a set.",
            table: { spot: jacksLowNit },
            question: {
              id: "nit",
              think: "choose",
              concepts: ["nit", "overpair"],
              kind: "act",
              prompt: "$16 more into $61.",
              options: [
                {
                  id: "fold",
                  act: "fold",
                  verdict: "best",
                  why: "Nines, sixes, deuces, maybe a bigger pair they were quiet with before the flop. Nobody else is home.",
                },
                {
                  id: "call",
                  act: "call",
                  verdict: "fine",
                  why: "It's $16, and tens are just about possible. Fold the turn without a jack.",
                },
                {
                  id: "raise",
                  act: "raise",
                  size: 0.8,
                  verdict: "wrong",
                  why: "There's no worse hand here that wants to continue.",
                },
              ],
              explain: "Small raises from a nit aren't unsure. A nit who's unsure calls.",
            },
            shift:
              "Same $28. For the rec, small meant nervous. For the nit, any raise at all means two pair or better.",
          },
          {
            id: "trapper",
            changes: "player",
            from: "start",
            say: "Now it's someone who flopped a set twice tonight and just called both times.",
            table: { spot: jacksLowTrapper },
            question: {
              id: "trapper",
              think: "read",
              concepts: ["slowplay", "check-raise"],
              kind: "choice",
              prompt: "What does their raise do to the chance of a set?",
              options: [
                {
                  id: "up",
                  label: "Raises it. A raise is a strong hand",
                  verdict: "wrong",
                  why: "For most people. This one calls with the strongest hands.",
                },
                {
                  id: "down",
                  label: "Lowers it. They call with those",
                  verdict: "best",
                  why: "Both sets you've seen went call, call. This is something else.",
                },
                {
                  id: "same",
                  label: "Nothing. Two hands isn't enough to go on",
                  verdict: "wrong",
                  why: "It isn't proof, but it's two more sets than you've watched most people play.",
                },
              ],
              explain:
                "So you're in better shape with jacks here than against anyone else in this drill. It's their *calls* you should worry about.",
            },
            shift:
              "The action's the same, and for this person it points the opposite way. A raise only means strong from people who raise strong hands.",
          },
        ],
        lesson:
          "One raise, three meanings. You can't read the action until you know what they'd have done with a set.",
      },
    },
    {
      id: "reason-or-excuse",
      tags: { level: 2 },
      questions: [
        {
          id: "sort",
          think: "goal",
          concepts: ["check-raise", "implied-odds"],
          kind: "sort",
          prompt: "You bet the flop and got raised. Which are good reasons to call?",
          buckets: [
            { id: "reason", label: "Good reason" },
            { id: "excuse", label: "Not one" },
          ],
          items: [
            {
              id: "size",
              label: "It's their small raise, and I beat the hands they do that with",
              in: "reason",
            },
            { id: "again", label: "I want to see if they bet the turn", in: "excuse" },
            {
              id: "draw",
              label: "I've got nine clean outs and they'll pay when I hit",
              in: "reason",
            },
            {
              id: "top-pair",
              label: "I can't fold top pair on the flop",
              in: "excuse",
              why: "You can. It's one of the cheaper streets to do it on.",
            },
            {
              id: "maniac",
              label: "They've raised three flops in an hour and one was a gutshot",
              in: "reason",
            },
            {
              id: "bully",
              label: "They'll keep doing it if I fold",
              in: "excuse",
              why: "Maybe. Then you'll have seen a pattern, and you can call with a good hand.",
            },
          ],
          explain:
            "The good ones could be said about the next hand too. The bad ones are about how it feels to fold.",
        },
      ],
    },
    {
      id: "price-of-the-plan",
      table: { spot: flopRaise },
      tags: {
        level: 2,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "three-streets",
          think: "predict",
          concepts: ["commitment"],
          kind: "number",
          prompt:
            "You're thinking of “calling them down” with ace-queen. $85 now, then about two-thirds of the pot on the turn, and again on the river. Roughly what does the whole plan cost?",
          hint: "After your $85 the pot is $262. Two-thirds of that is about $175. Then do it again with the bigger pot.",
          answer: 670,
          within: 80,
          unit: "$",
          explain:
            "$85, then $175, which makes the pot $612. Two-thirds of that is about $410. So around $670 to find out if they've got king-queen. If you're going to call down, that's the number to think about on the flop.",
        },
      ],
    },
    {
      id: "queen-nine-fold",
      table: {
        spot: vary(flopRaise, { id: "facing-bets.queen-nine-flop-raise", cards: "Qd 9d" }),
      },
      tags: {
        level: 1,
        players: ["rec"],
        street: "flop",
        depth: "deep",
        position: "in",
        pot: "single",
        multiway: false,
      },
      questions: [
        {
          id: "move",
          think: "choose",
          concepts: ["domination", "check-raise"],
          kind: "act",
          prompt: "Now you've got [Qd 9d]. Same flop, same $110.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Top pair is what it's called. 15% is what it is.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "Behind two pair, behind sets, behind king-queen. What are you ahead of, a draw?",
            },
            {
              id: "raise",
              act: "raise",
              size: 0.8,
              verdict: "wrong",
              why: "They're scared of the *board*. They aren't scared of you.",
            },
          ],
          explain:
            "With ace-queen it was close enough to think about. The kicker did all of that work.",
        },
      ],
    },
  ],
};
