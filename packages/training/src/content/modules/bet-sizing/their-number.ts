import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { nutFlush, nutFlushMissed, nutFlushReg, nutFlushStation, tag } from "./spots";

const fivesRiver: Spot = {
  id: "bet-sizing.55-set-river",
  stack: 300,
  hero: "BTN",
  cards: "5d 5c",
  villains: {
    BB: {
      type: "rec",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Kc 9d 5s", acts: "BB check, BTN bet 15, BB call" },
    turn: { card: "2h", acts: "BB check, BTN bet 45, BB call" },
    river: { card: "Jd", acts: "BB check" },
  },
};
const missedRiver = vary(fivesRiver, { id: "bet-sizing.76-missed-river", cards: "7d 6d" });

const tenEightRiver: Spot = {
  id: "bet-sizing.t8-second-pair-river",
  stack: 300,
  hero: "BTN",
  cards: "Tc 8c",
  villains: {
    BB: {
      type: "station",
      notes:
        "Leads out the moment a river gives them trips. Called $65 with pocket sevens an orbit ago.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: "Qs 6s 5c", acts: "BB check, BTN bet 10, BB call" },
    turn: { card: "Th", acts: "BB check, BTN check" },
    river: { card: "Qd", acts: "BB check" },
  },
};

const acesQuiet: Spot = {
  id: "bet-sizing.aa-dry-river",
  hero: "HJ",
  cards: "Ah Ac",
  stack: 300,
  villains: {
    BTN: {
      type: "nit",
    },
  },
  line: {
    pre: "HJ raise 12, BTN call",
    flop: { cards: "Ts 7d 3c", acts: "HJ bet 15, BTN call" },
    turn: { card: "2s", acts: "HJ bet 35, BTN call" },
    river: { card: "8h", acts: "" },
  },
};

const tripsRiver: Spot = {
  id: "bet-sizing.a8-trips-flop",
  stack: 300,
  hero: "CO",
  cards: "Ad 8d",
  villains: {
    BB: { type: "rec", notes: "Called $75 into $90 with top pair tonight. Let one go for $130." },
  },
  line: {
    pre: "CO raise 10, BB call",
    flop: { cards: "Jh 8s 8c", acts: "BB check, CO bet 10, BB call" },
    turn: { card: "4d", acts: "BB check, CO bet 25, BB call" },
    river: { card: "2s", acts: "BB check" },
  },
};

export const theirNumber: Lesson = {
  id: "bet-sizing.their-number",
  title: "Find their number",
  asks: "What's the most that hand will pay?",
  summary: "Picture one hand of theirs and turn the price up until it folds.",
  teaches: ["value-target"],
  steps: [
    {
      id: "make-it-fold",
      title: "First, get a jack to fold",
      table: { spot: nutFlush },
      blocks: [
        {
          kind: "text",
          text: "You have the best flush there is. $121 in the middle, $240 behind, and they've checked. They've been calling along with one pair, mostly a jack.\n\nBefore you think about getting paid, try something backwards.",
        },
        {
          kind: "question",
          question: {
            id: "fold-a-jack",
            kind: "size",
            think: "predict",
            concepts: ["elastic", "fold-equity"],
            prompt: "Pretend you *want* [Ah Jd] to fold. What would you bet?",
            hint: "They've paid $80 and they've folded to $140.",
            from: 0.2,
            to: 1.95,
            bands: [
              { upTo: 0.5, verdict: "wrong", why: "A jack pays this without much of a speech." },
              {
                upTo: 0.88,
                verdict: "wrong",
                why: "Longer speech. Still pays, more often than not.",
              },
              {
                upTo: 1.35,
                verdict: "best",
                why: "Somewhere from $110 to $160 is where one pair on a three-spade board gives up.",
              },
              { upTo: 1.95, verdict: "fine", why: "It folds. It was already folding at $140." },
            ],
            explain:
              "Somewhere near $110 a jack stops calling. You can't know it to the dollar. You do know it isn't $40 and it isn't $240.\n\nThat's their number for this hand, and you just found it by asking the question most people never ask with the nuts.",
          },
        },
      ],
    },
    {
      id: "come-under",
      title: "Now come under it",
      table: { spot: nutFlush },
      blocks: [
        {
          kind: "text",
          text: "“How much should I bet for value?” is a hard question. It's vague, and greed and nerves both get a vote. “How much would make them fold?” is easier, because you've been on the other end of it your whole life. You know what $140 with one pair feels like.\n\nSo answer the easy one, then take a step down.",
        },
        {
          kind: "question",
          question: {
            id: "paid-by-a-jack",
            kind: "size",
            think: "choose",
            concepts: ["value-target", "value-bet"],
            prompt: "Same jack, honest question this time. You want the call.",
            from: 0.2,
            to: 1.95,
            bands: [
              {
                upTo: 0.45,
                verdict: "wrong",
                why: "It calls, and you've left fifty dollars in their stack.",
              },
              { upTo: 0.63, verdict: "fine", why: "Called. There was a bit more in it." },
              {
                upTo: 0.87,
                verdict: "best",
                why: "$80 to $105. Just short of where it hurts.",
              },
              {
                upTo: 1.05,
                verdict: "fine",
                why: "Right on the edge. When they pay, lovely, and they won't as often.",
              },
              {
                upTo: 1.95,
                verdict: "wrong",
                why: "You've just told us this is the price that folds a jack.",
              },
            ],
            explain:
              "If $110 or so folds a jack, $80 to $100 is what a jack is worth to you. A lot of players bet $45 here, “so they'll call”. They'd have called twice that.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "The scared value bet",
          text: "You wait an hour for the nut flush and then bet $30 so it won't get away. If they were folding a jack to $90 you'd have a point. Ask what folds them first. It's usually more than your nerves say.",
        },
      ],
    },
    {
      id: "whose-number",
      title: "Whose number, though?",
      table: { spot: nutFlush },
      blocks: [
        {
          kind: "text",
          text: "Every hand has its own. Tens and nines and sevens came along for $35 on the turn. They won't come for $90. So there are two numbers on this river, one near $50 and one near $110, and you only get to bet once.",
        },
        {
          kind: "question",
          question: {
            id: "river-piles",
            kind: "sort",
            think: "read",
            concepts: ["value-target", "elastic", "combo"],
            prompt: "Two bets to try on: $45 and $90. Who pays what?",
            buckets: [
              { id: "both", label: "Pays $90" },
              { id: "small", label: "Pays $45, not $90" },
            ],
            items: [
              { id: "jacks", label: "A-J, K-J, Q-J, J-T", hands: "AJ, KJ, QJ, JT", in: "both" },
              { id: "tens", label: "T-T, 9-9, 8-8", hands: "TT-88", in: "small" },
              {
                id: "sevens",
                label: "A-7, and suited sevens like 8-7",
                hands: "A7, 97s, 87s",
                in: "small",
              },
              {
                id: "flushes",
                label: "A smaller flush",
                hands: "QsTs, Qs9s, Qs8s, Ts9s, Ts8s, 9s8s, 6s5s, 5s3s",
                in: "both",
                why: "These pay anything. There are eight of them, so don't build the bet around them.",
              },
            ],
            explain: "50 hands pay $90 and all 83 pay $45. So: more callers, or more from each?",
          },
        },
        {
          kind: "math",
          title: "Over all 83",
          lines: [
            { say: "$45, everybody", sum: "45 * 83", is: 3735, unit: "$" },
            { say: "$90, jacks and better", sum: "90 * 50", is: 4500, unit: "$" },
          ],
        },
        {
          kind: "text",
          text: "Close-ish, and $90 wins. If tens and sevens were most of what they had, it'd go the other way.\n\nThe hand you choose to bet for is your {value-target}. Pick it out loud. A size without one is just a number you've seen other people use.",
        },
      ],
    },
    {
      id: "go-over",
      title: "Same number, other side",
      table: { spot: nutFlushMissed },
      blocks: [
        {
          kind: "text",
          text: "Now it's [As Kd]. You raised, bet the flop, bet the turn when the spade gave you a draw to the best flush, and it didn't come. Ace-high. They have what they had a minute ago, near enough, and a jack still quits near $110.\n\nSo you already know your bluff size. And you're holding a useful card: with the [As] in your hand, nobody over there has the nut flush.",
        },
        {
          kind: "question",
          question: {
            id: "bluff-break-even",
            kind: "number",
            think: "predict",
            concepts: ["break-even", "fold-equity"],
            prompt:
              "Say you bet $150 into the $121. How often do they have to fold for that to break even?",
            hint: "What you risk, over what you risk plus what's out there.",
            answer: 55,
            within: 3,
            unit: "%",
            explain:
              "150 ÷ (150 + 121) is 55%. They have about 88 hands. A dozen or so are flushes that aren't leaving, and 33 are small pairs that are. Then it's down to the 42 jacks: if 16 of those fold too, you're level. If they'd also play 8-5 or 5-3 suited there are a few straights out there, and you need nearer 20.\n\nSo the sum isn't asking “would a jack ever fold?” It's asking whether 16 or 20 of them do. You've seen this person drop a pair to a bet like that once. It's a good sign and it isn't a habit yet, so check, and watch for the next one. Two or three of those and you fire.",
          },
        },
        {
          kind: "text",
          text: "Under the number for value, over it for a bluff. It's one piece of information used twice, which is why a good value bet and a good bluff on the same river are often different sizes. A bet of $90 with ace-high would be the worst of the lot: big enough to hurt, and exactly what a jack pays.",
        },
      ],
    },
    {
      id: "no-number",
      title: "When there isn't one",
      table: { spot: tenEightRiver },
      blocks: [
        {
          kind: "text",
          text: "Sometimes you run the question and nothing comes back. You've got second pair here, checked twice to you by someone who'd have bet a queen. You go to turn your ten into a bluff, or you wonder if you should. So: what makes pocket sevens fold?",
        },
        {
          kind: "question",
          question: {
            id: "no-fold",
            kind: "choice",
            think: "predict",
            concepts: ["inelastic", "thin-value", "station"],
            prompt:
              "They called $65 with sevens an orbit ago. $41 in the middle. What does that make a big bet with your ten?",
            options: [
              {
                id: "bluff",
                label: "A bluff that won't work, so check",
                verdict: "wrong",
                why: "It won't work as a bluff. Look at who's calling, though: sevens, sixes, fives. You beat them all.",
              },
              {
                id: "value",
                label: "A value bet, and a big one",
                verdict: "best",
                why: "If a big price doesn't fold a worse hand, you've found someone to charge.",
              },
              {
                id: "thin",
                label: "A value bet, but keep it to $15",
                verdict: "wrong",
                why: "Thin is about how often you're ahead. It isn't about the size. Sevens pays $60 with the same face.",
              },
            ],
            explain:
              "“Nothing folds” is an answer. Whatever you're holding, if it beats what's calling, bet, and bet what they'll stand. Second pair for one and a half times the pot feels ridiculous until pocket sevens calls it.\n\nThere's probably a number somewhere that would shift them, three or four pots up. You don't need to find it.",
          },
        },
        {
          kind: "text",
          text: "The other blank is when nothing *calls*, at any price. Then a big bet and a small bet win the same pot. With nothing, take the small cheap one. With a monster, check and hope they find something.",
        },
      ],
    },
    {
      id: "match-them",
      title: "Someone who's comparing",
      table: { spot: nutFlushReg },
      blocks: [
        {
          kind: "text",
          text: "Under with the good ones, over with the bad ones. You can see the hole in that. If somebody writes it down, your $90 means a flush and your $150 means nothing, and they'll stop paying the first and start calling the second.\n\nWhat stops it being a problem is that somebody has to notice. Most of the room is thinking about their own two cards. The regular in this seat has played with you for a year.",
        },
        {
          kind: "question",
          question: {
            id: "one-size",
            kind: "choice",
            think: "choose",
            concepts: ["balance", "reg"],
            prompt: "The nut flush, against this reg. What do you do about your size?",
            options: [
              {
                id: "as-before",
                label: "$90, same as against the rec",
                verdict: "wrong",
                why: "Only if you'd bet $90 with the ace-high as well. Would you?",
              },
              {
                id: "one-size",
                label: "One size here, whatever I have",
                verdict: "best",
                why: "Say $115 with the flush and $115 with nothing. Each is a bit off its best number. That's the fee for being watched.",
              },
              {
                id: "reverse",
                label: "Reverse it: small bluffs, big flushes",
                verdict: "fine",
                why: "Works beautifully, once. It needs you to know what they've noticed. People guess wrong about that a lot.",
              },
            ],
            explain:
              "A solver assumes it's being watched. It may use two or three sizes on a river, but it puts good hands and bluffs in every one of them. One size for both is the simple way for a person to do the same.\n\nYou only pay that fee when somebody's looking. Tonight that's probably one seat, and you know which one.",
          },
        },
      ],
    },
    {
      id: "a-band",
      title: "It's a band, not a line",
      table: { spot: fivesRiver },
      blocks: [
        {
          kind: "text",
          text: "Nobody walks around with $137 written on them. And this time nobody's shown you anything: you've never seen this rec look at a river bet. So start from what most people do. Top pair pays $90 here without a speech. At $180 most of them have gone. A king's number is somewhere in between, with fuzz on it, and you've got a set.\n\nWhich side of the fuzz should you be on? Look at what each mistake costs.",
        },
        {
          kind: "math",
          title: "$141 in the middle, and a king's real number is $140",
          lines: [
            { say: "You bet $120. You missed", sum: "140 - 120", is: 20, unit: "$" },
            { say: "You bet $160. You missed all of it", is: 140, unit: "$" },
          ],
        },
        {
          kind: "question",
          question: {
            id: "set-size",
            kind: "size",
            think: "choose",
            concepts: ["value-target", "elastic"],
            prompt: "Your set of fives. Size it for a king.",
            from: 0.2,
            to: 1.6,
            bands: [
              {
                upTo: 0.55,
                verdict: "wrong",
                why: "Most kings pay this and wonder why you didn't ask for more.",
              },
              { upTo: 0.68, verdict: "fine", why: "Safe. Slightly too safe." },
              {
                upTo: 0.95,
                verdict: "best",
                why: "About $100 to $135: near the top of what most people pay, not past it.",
              },
              {
                upTo: 1.15,
                verdict: "fine",
                why: "You're in the fuzz. Some kings pay it, and the ones that don't cost you the whole bet.",
              },
              { upTo: 1.6, verdict: "wrong", why: "Most one-pair hands are in the muck by now." },
            ],
            explain:
              "Going a little under costs you a little. Going a little over costs you everything. So for value, stop at the last price you're fairly sure of. For a bluff it flips: a little over costs a few dollars extra, a little under gets called.\n\nThen watch what they do with it. The next time this person looks at a river bet, the fuzz is narrower.",
          },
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
            id: "river",
            title: "The three-spade river",
            start: {
              table: { spot: nutFlush },
              question: {
                id: "start",
                kind: "act",
                think: "choose",
                concepts: ["value-target"],
                prompt: "Nut flush. $121 out there, $240 behind.",
                options: [
                  {
                    id: "small",
                    act: "bet",
                    size: 0.3,
                    verdict: "wrong",
                    why: "They're paying $90.",
                  },
                  {
                    id: "under",
                    act: "bet",
                    size: 0.75,
                    verdict: "best",
                    why: "A jack's number, less a bit.",
                  },
                  {
                    id: "shove",
                    act: "allin",
                    verdict: "wrong",
                    why: "The eight small flushes pay it. Everyone else has an easy fold.",
                  },
                ],
                explain: "Jacks are the target and they give up near $110. Come in under it.",
              },
            },
            twists: [
              {
                id: "missed",
                changes: "cards",
                from: "start",
                say: "You have [As Kd]. One spade, not two. Ace-high.",
                table: { spot: nutFlushMissed },
                question: {
                  id: "missed",
                  kind: "act",
                  think: "choose",
                  concepts: ["fold-equity", "bluff"],
                  prompt: "They check. Every hand that came this far has at least a pair.",
                  options: [
                    {
                      id: "check",
                      act: "check",
                      verdict: "best",
                      why: "You've got ace-high and one fold to go on. That's a hunch, and it costs $150.",
                    },
                    {
                      id: "under",
                      act: "bet",
                      size: 0.75,
                      verdict: "wrong",
                      why: "The best value size on this river. So it's the worst bluff size.",
                    },
                    {
                      id: "over",
                      act: "bet",
                      size: 1.25,
                      verdict: "fine",
                      why: "The right size for the bluff: past what a jack pays. It needs about 16 of their 42 jacks to go, and you've seen one queen.",
                    },
                  ],
                  explain:
                    "The story's good. You bet when the spade came, and the best flush can't be over there because you're holding the [As]. What's missing is a habit. If you'd watched them let a pair go at this price two or three times, $150 would be the bet, and you'd make it without a second look.",
                },
                shift:
                  "Their hands didn't change and neither did their number. For value you need them to do what they've done before. For a bluff you need them to do it at least 16 times in 42, and that wants more evidence.",
              },
              {
                id: "station",
                changes: "player",
                from: "start",
                say: "Nut flush again. The big blind is a station who called an all in with second pair on Friday.",
                table: { spot: nutFlushStation },
                question: {
                  id: "station",
                  kind: "act",
                  think: "choose",
                  concepts: ["inelastic", "station"],
                  prompt: "What now?",
                  options: [
                    {
                      id: "small",
                      act: "bet",
                      size: 0.3,
                      verdict: "wrong",
                      why: "Why would you do that to yourself?",
                    },
                    {
                      id: "under",
                      act: "bet",
                      size: 0.75,
                      verdict: "fine",
                      why: "Paid. By someone who'd have paid $240.",
                    },
                    {
                      id: "shove",
                      act: "allin",
                      verdict: "best",
                      why: "Their number for a jack is more than you've got left. So bet what you've got left.",
                    },
                  ],
                  explain:
                    "Run the same question: what folds a jack? Nothing you can put in the middle. When the number is bigger than your stack, your stack is the bet.",
                },
                shift:
                  "You asked what folds a jack and the answer came back “nothing”. That's worth another $150.",
              },
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "The nut flush, and it's the regular who talks about your bet sizes.",
                table: { spot: nutFlushReg },
                question: {
                  id: "reg",
                  kind: "say",
                  think: "choose",
                  concepts: ["balance", "reg"],
                  prompt: "Say what you'd bet, and what you'd bet with [As Kd] in the same seat.",
                  model:
                    "About the pot with both. A jack isn't sure at that price, so my flush gets paid some of the time and my ace-high gets a fold some of the time. I give up a bit on each hand so that the size doesn't tell them which one it is.",
                  points: [
                    "Both hands got the same size",
                    "You knew that it costs you something",
                    "You didn't pretend the whole table needs this treatment",
                  ],
                  explain:
                    "The exact number matters less than its being the same number. If they stop watching, go back to under and over.",
                },
                shift:
                  "The number near $110 still exists. What changed is that using it perfectly would give you away.",
              },
            ],
            lesson:
              "One question, four answers. Under it, over it, there isn't one, and don't let them see you use it.",
          },
        },
      ],
    },
  ],
  takeaways: [
    "Stuck on a value size? Ask what would make them fold, then come down a step.",
    "Value goes under their number, bluffs go over it. In between is where you pay for nothing.",
    "If nothing folds them, bet for value. If nothing calls, bet small or don't bother.",
    "One size for both is a fee. Pay it to the people who are watching.",
  ],
  drills: [
    {
      id: "bluff-over",
      table: { spot: missedRiver },
      tags: tag(2, "river", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "size-it",
          kind: "size",
          think: "choose",
          concepts: ["fold-equity", "bluff"],
          prompt:
            "Seven-high. $141 in the middle, $230 behind, and you've decided to bluff the king-tens. How much?",
          from: 0.25,
          to: 1.6,
          bands: [
            { upTo: 0.7, verdict: "wrong", why: "Folds nines and tens, and feeds the kings." },
            {
              upTo: 1.05,
              verdict: "wrong",
              why: "Plenty of king-tens pay this. It's a gift with extra steps.",
            },
            {
              upTo: 1.4,
              verdict: "best",
              why: "Past what most people will pay with one pair.",
            },
            {
              upTo: 1.6,
              verdict: "fine",
              why: "Works about as often. A bit more lost when somebody turns up with king-jack.",
            },
          ],
          explain:
            "A king's number in this pot is somewhere from $110 to $150. If you're going to do this, $160 to $195 is the smallest bet that's clearly on the far side. You've never seen this rec fold a king, mind you, and that's a good reason to pick another night.",
        },
      ],
    },
    {
      id: "nit-overpair",
      table: { spot: acesQuiet },
      tags: tag(2, "river", "out", "single", "deep", "nit"),
      questions: [
        {
          id: "their-hand",
          kind: "choice",
          think: "read",
          concepts: ["nit", "value-target"],
          prompt:
            "A nit called your raise, then $15, then $35 on [Ts 7d 3c 2s 8h]. Which hand are you hoping gets to call the river?",
          options: [
            {
              id: "overpairs",
              label: "Jacks, nines, maybe A-T",
              verdict: "best",
              why: "Two calls and no raise: a decent pair that's worried.",
            },
            {
              id: "sets",
              label: "Tens, sevens or threes",
              verdict: "wrong",
              why: "Possible, and you're not hoping for it.",
            },
            {
              id: "draws",
              label: "Two spades, now that they've missed",
              verdict: "wrong",
              why: "A missed draw has no number at all.",
            },
          ],
          explain:
            "They re-raise queens and up, mostly. So the hands you beat are jacks, nines, eights that just turned into a set and spoiled it, and the odd ace-ten.",
        },
        {
          id: "their-price",
          kind: "act",
          think: "choose",
          concepts: ["nit", "elastic"],
          prompt: "$127 in the middle. Bet for jacks.",
          options: [
            {
              id: "small",
              act: "bet",
              to: 45,
              verdict: "best",
              why: "Jacks can manage it, with a face.",
            },
            {
              id: "big",
              act: "bet",
              size: 0.8,
              verdict: "wrong",
              why: "A nit, one pair, a hundred dollars. What calls that mostly has you beat.",
            },
            {
              id: "check",
              act: "check",
              verdict: "fine",
              why: "They won't often bet jacks, so you usually win a smaller pot. No disaster.",
            },
          ],
          explain:
            "You haven't seen this one face a river, but you know nits: one pair pays a small bill and folds a serious one. Aces look like a big hand. The bet is for their jacks, though, and jacks here are worth about $45.",
        },
      ],
    },
    {
      id: "trips-under",
      table: { spot: tripsRiver },
      tags: tag(1, "river", "in", "single", "deep", "rec"),
      questions: [
        {
          id: "trips",
          kind: "size",
          think: "choose",
          concepts: ["value-target"],
          prompt: "Three eights. $91 in the middle and you're betting for a jack. How much?",
          hint: "What have they paid with top pair, and what have they folded?",
          from: 0.2,
          to: 2,
          bands: [
            { upTo: 0.5, verdict: "wrong", why: "They called $75 with this hand tonight." },
            { upTo: 0.73, verdict: "fine", why: "Paid, a little light." },
            { upTo: 1.05, verdict: "best", why: "$70 to $95. In reach of what you've seen." },
            { upTo: 1.3, verdict: "fine", why: "Closing in on the $130 they let go." },
            { upTo: 2, verdict: "wrong", why: "That's the bet they folded top pair to." },
          ],
          explain:
            "$75 got a yes and $130 got a no. Bet nearer the yes. It'd be the same bet with jacks full, since the hand paying you is the same.",
        },
      ],
    },
    {
      id: "under-over",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "sort-hands",
          kind: "sort",
          think: "choose",
          concepts: ["value-target", "bluff", "showdown-value"],
          prompt:
            "River: [Kd Tc 6h 3s 2d]. $100 in the middle, you're last to act, and a rec has checked. They pay about $90 with a king and not much more. What does each of *your* hands do?",
          buckets: [
            { id: "under", label: "Bet under $90" },
            { id: "over", label: "Go over it" },
            { id: "check", label: "Check" },
          ],
          items: [
            { id: "ak", label: "[Ah Kc]", in: "under" },
            { id: "sixes", label: "[6s 6c]", in: "under", why: "Bigger hand, same customer." },
            { id: "two-pair", label: "[Kh Ts]", in: "under" },
            {
              id: "qj",
              label: "[Qs Js]",
              in: "over",
              why: "Missed, can't win by checking, and a king folds past the number.",
            },
            { id: "nine-eight", label: "[9s 8s]", in: "over" },
            {
              id: "jt",
              label: "[Jh Td]",
              in: "check",
              why: "Beats sixes, loses to kings. Betting big folds what you beat, betting small gets a king.",
            },
            { id: "sevens", label: "[7c 7d]", in: "check" },
          ],
          explain:
            "A-K, K-T and a set all bet the *same* amount, because they're all selling to the same king. And tens and sevens stay out of it: they've got enough to win a showdown and not enough to be paid.",
        },
      ],
    },
    {
      id: "who-has-no-number",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "no-number",
          kind: "choice",
          think: "predict",
          concepts: ["inelastic"],
          prompt:
            "River on [Qh 9h 4c 2s 7d]. For which of these is it pointless to look for a better price?",
          options: [
            {
              id: "missed-hearts",
              label: "A rec with [Ah 5h]",
              verdict: "best",
              why: "Ace-high, missed. $10 is as much a fold as $100.",
            },
            {
              id: "queen",
              label: "A rec with [Qs Td]",
              verdict: "wrong",
              why: "Yes to $60, no to $200. That's a number, and finding it is the job.",
            },
            {
              id: "nine",
              label: "A nit with [Ac 9c]",
              verdict: "wrong",
              why: "A small number, but it has one.",
            },
          ],
          explain:
            "Missed draws are finished. If your bet was for those hearts, the time was the turn.",
        },
      ],
    },
    {
      id: "when-to-match",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "who",
          kind: "choice",
          think: "choose",
          concepts: ["balance", "exploit"],
          prompt:
            "You like $80 with your good hands on rivers and $150 with your bluffs. Who do you have to stop doing that against?",
          options: [
            {
              id: "station",
              label: "The station who's paid you off twice",
              verdict: "wrong",
              why: "They'd need to fold sometimes for the pattern to matter. You should drop the bluffs, not the sizes.",
            },
            {
              id: "tourist",
              label: "Someone new who has played four hands",
              verdict: "wrong",
              why: "They've seen neither bet yet.",
            },
            {
              id: "friend",
              label: "The friend you've played every Friday for three years",
              verdict: "best",
              why: "They've seen both, and they were probably in the hand.",
            },
          ],
          explain:
            "It's about who has seen you do it, and cares. In a home game that's more people than in a casino, so check this one honestly.",
        },
      ],
    },
    {
      id: "number-folds-needed",
      tags: { level: 1, players: [], multiway: false },
      questions: [
        {
          id: "overshoot",
          kind: "number",
          think: "predict",
          concepts: ["break-even"],
          prompt:
            "Their number is about $90. You bluff $150 into $100. How often must they fold to break even?",
          answer: 60,
          within: 3,
          unit: "%",
          explain:
            "150 ÷ 250 is 60%. A $90 bluff would need only 47%, and it gets called by exactly the hand you wanted gone. Cheap bluffs that don't work aren't cheap.",
        },
      ],
    },
    {
      id: "second-pair-big",
      table: { spot: tenEightRiver },
      tags: tag(3, "river", "in", "single", "deep", "station"),
      questions: [
        {
          id: "bet-it",
          kind: "act",
          think: "choose",
          concepts: ["thin-value", "station", "inelastic"],
          prompt: "Second pair, $41 in the middle. They've checked twice.",
          options: [
            {
              id: "check",
              act: "check",
              verdict: "wrong",
              why: "You win a small pot from someone who was ready to pay for a bigger one.",
            },
            {
              id: "small",
              act: "bet",
              size: 0.4,
              verdict: "fine",
              why: "Called by sevens, sixes and fives. They'd call more.",
            },
            {
              id: "big",
              act: "bet",
              size: 1.5,
              verdict: "best",
              why: "Every draw missed, they like calling, and sevens paid $65 an orbit ago.",
            },
          ],
          explain:
            "What would make sevens fold? Nothing sensible. So charge. Now and then a better ten calls and you lose $60, and it's still right. If they check-raise, you're done with the hand: that's a queen or better every time you'll remember.",
        },
      ],
    },
    {
      id: "bad-reasons",
      tags: { level: 2, players: [], multiway: false },
      questions: [
        {
          id: "which-reason",
          kind: "choice",
          think: "choose",
          concepts: ["value-target"],
          prompt:
            "Four people explain a $120 value bet into $150 on [As 9d 4c 4h 2s]. Whose reason is the good one?",
          options: [
            {
              id: "strength",
              label: "“I had a full house, so I bet big”",
              verdict: "wrong",
              why: "How big is your hand is a different question from how big is their number.",
            },
            {
              id: "standard",
              label: "“That's about my normal river bet”",
              verdict: "wrong",
              why: "A habit might be right by accident.",
            },
            {
              id: "target",
              label: "“An ace folds around $150, so I came in under”",
              verdict: "best",
              why: "A hand, its price, and a step back from it.",
            },
            {
              id: "odds",
              label: "“I wanted to give them bad odds”",
              verdict: "wrong",
              why: "To do what? The cards are all out. There's nothing left to draw to.",
            },
          ],
          explain:
            "Three true things to say about a river bet: who it's for, what they'll pay, and that you stopped short of it.",
        },
      ],
    },
    {
      id: "set-to-river",
      tags: tag(3, "flop", "in", "single", "deep", "rec"),
      questions: [],
      whatIf: {
        id: "fives",
        title: "A set of fives, and three numbers",
        start: {
          table: { spot: fivesRiver, at: { street: "flop", acts: 1 } },
          question: {
            id: "flop",
            kind: "choice",
            think: "predict",
            concepts: ["value-target", "dry"],
            prompt:
              "[Kc 9d 5s], $21 in the middle, they check. Whose number are you betting to on this flop?",
            options: [
              {
                id: "nines",
                label: "A nine's: it can pay about $15",
                verdict: "best",
                why: "Kings pay any normal bet, so the hand worth shopping for is the next one down.",
              },
              {
                id: "kings",
                label: "A king's: it could pay $40 now",
                verdict: "fine",
                why: "It could. You'd lose the nines, and there are two streets left to charge the king.",
              },
              {
                id: "missed",
                label: "Queen-jack's: keep it in for $5",
                verdict: "wrong",
                why: "Five dollars from a hand that mostly never pays again.",
              },
            ],
            explain:
              "Early on you can afford to aim lower down, because the better hands stay in and pay again later. $15 keeps nines, tens, kings, everything with a piece.",
          },
        },
        twists: [
          {
            id: "turn",
            changes: "action",
            next: true,
            from: "last",
            say: "$15 got called. The turn is the [2h]. $51 in the middle.",
            table: { spot: fivesRiver, at: { street: "turn", acts: 1 } },
            question: {
              id: "turn",
              kind: "act",
              think: "choose",
              concepts: ["value-target", "barrel"],
              prompt: "They check.",
              options: [
                {
                  id: "small",
                  act: "bet",
                  size: 0.33,
                  verdict: "wrong",
                  why: "One more from a nine, at the cost of a small river from a king.",
                },
                {
                  id: "pot",
                  act: "bet",
                  size: 0.9,
                  verdict: "best",
                  why: "The target's a king now, and a king pays this. It also makes the pot big enough for a real river bet.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "$275 into $51. You've gone straight past everybody's number.",
                },
              ],
              explain:
                "The target moved up. Nines have paid their share. Kings have two bets left in them, and the first one should be big enough that the second can be too.",
            },
            shift:
              "Same set, same person. You were shopping for a nine's price on the flop and you're shopping for a king's now.",
          },
          {
            id: "river",
            changes: "action",
            next: true,
            from: "last",
            say: "$45, called. The river is the [Jd]. $141 in the middle.",
            table: { spot: fivesRiver },
            question: {
              id: "river",
              kind: "act",
              think: "choose",
              concepts: ["value-target", "elastic"],
              prompt: "Check to you. $230 behind.",
              options: [
                {
                  id: "third",
                  act: "bet",
                  size: 0.35,
                  verdict: "wrong",
                  why: "Kings just paid $45 and would happily pay twice as much more.",
                },
                {
                  id: "under",
                  act: "bet",
                  size: 0.85,
                  verdict: "best",
                  why: "About as much as a king will pay without a fight.",
                },
                {
                  id: "shove",
                  act: "allin",
                  verdict: "wrong",
                  why: "Two pair and better pay. A king folds, and there are far more kings.",
                },
              ],
              explain:
                "The jack helps a few of their hands into two pair, which is fine by you, and it doesn't change what a king can stand.",
            },
            shift:
              "The target stayed on kings. The street changed, and on the last one their price is as high as it's going to get, so this is where you get it.",
          },
        ],
        lesson:
          "Three streets, three prices, and each time you started from a hand of theirs. If you can name the hand, the size takes ten seconds.",
      },
    },
  ],
};
