import { type Spot, vary } from "../../../spot";
import type { DrillItem, DrillTags } from "../../types";

/*
 * One flop, [Qh 9h 4s], dealt over and over: five hands against the same rec, then the best of
 * them against other people. Shares are from the app's practice players (rangeAfter).
 */

const rec = {
  type: "rec",
  notes: "Calls with a pair or a draw. Raises when he's delighted.",
} as const;

const flop = "Qh 9h 4s";
const blank = "6c";

const nines: Spot = {
  id: "your-hand.cp-nines",
  stack: 300,
  hero: "BTN",
  cards: "9c 9d",
  villains: { BB: rec },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: flop, acts: "BB check, BTN bet 20, BB call" },
    turn: { card: blank, acts: "BB check, BTN bet 60, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
};
const aceQueen = vary(nines, {
  id: "your-hand.cp-ace-queen",
  cards: "As Qc",
  line: {
    flop: { cards: flop, acts: "BB check, BTN bet 14, BB call" },
    turn: { card: blank, acts: "BB check, BTN bet 35, BB call" },
    river: { card: "2d", acts: "BB check" },
  },
});
const tenNine = vary(nines, {
  id: "your-hand.cp-ten-nine",
  cards: "Ts 9s",
  villains: {
    BB: {
      notes: "Calls with a pair or a draw. Raises when he's delighted.",
    },
  },
  line: {
    flop: { cards: flop, acts: "BB check, BTN bet 14, BB call" },
    turn: { card: blank, acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB bet 25" },
  },
});
const sevenSixHearts = vary(nines, {
  id: "your-hand.cp-seven-six",
  cards: "7h 6h",
  line: {
    flop: { cards: flop, acts: "BB check, BTN bet 14, BB call" },
    turn: { card: blank, acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB check" },
  },
});
const aceKing = vary(nines, {
  id: "your-hand.cp-ace-king",
  cards: "Ad Kc",
  line: {
    flop: { cards: flop, acts: "BB check, BTN check" },
    turn: { card: blank, acts: "BB check, BTN check" },
    river: { card: "2d", acts: "BB bet 20" },
  },
});
const sixFive = vary(nines, {
  id: "your-hand.cp-six-five",
  cards: "6s 5s",
  line: { flop: { cards: flop, acts: "BB check" }, turn: null },
});

const aceQueenNit = vary(aceQueen, {
  id: "your-hand.cp-ace-queen-nit",
  villains: { BB: { type: "nit", notes: "Three hours. No raises after the flop." } },
  line: {
    flop: { cards: flop, acts: "BB check, BTN bet 14, BB call" },
    turn: { card: blank, acts: "BB check, BTN bet 25, BB raise 90" },
    river: null,
  },
});
const aceQueenShort: Spot = {
  id: "your-hand.cp-ace-queen-short",
  stack: 80,
  hero: "BTN",
  cards: "As Qc",
  villains: {
    BB: {
      type: "rec",
      notes: "Calls with a pair or a draw. Down to his last $80.",
    },
  },
  line: {
    pre: "BTN raise 10, BB call",
    flop: { cards: flop, acts: "BB check, BTN bet 16, BB allin" },
  },
};

const ninesDry: Spot = {
  id: "your-hand.cp-nines-dry",
  stack: 300,
  hero: "BTN",
  cards: "9c 9d",
  villains: {
    BB: {
      type: "maniac",
      tendencies: ["stabs-when-checked-to"],
      notes: "Hasn't let a checked flop go by without betting the turn.",
    },
  },
  line: { pre: "BTN raise 10, BB call", flop: { cards: "Ks 9h 4c", acts: "BB check" } },
};

const queenEightStation = vary(aceQueen, {
  id: "your-hand.cp-queen-eight-station",
  cards: "Qs 8s",
  villains: {
    BB: {
      type: "station",
      tendencies: ["calls-any-size"],
      notes: "Has paid off a turn and a river with bottom pair.",
    },
  },
});

const tags = (
  level: DrillTags["level"],
  street: DrillTags["street"],
  player: "rec" | "nit" | "station" | "maniac",
  depth: DrillTags["depth"] = "deep",
): DrillTags => ({
  level,
  players: [player],
  street,
  depth,
  position: "in",
  pot: "single",
  multiway: false,
});

export const checkpoint: DrillItem[] = [
  {
    id: "ace-queen",
    table: { spot: aceQueen },
    tags: tags(2, "river", "rec"),
    questions: [
      {
        id: "flop",
        think: "predict",
        concepts: ["value-target", "hand-category"],
        kind: "choice",
        at: { street: "flop", acts: 1 },
        prompt: "[As Qc] on [Qh 9h 4s], and he checks. Which plan does it deserve?",
        options: [
          {
            id: "one",
            label: "One bet, then keep it small in case of hearts",
            verdict: "wrong",
            why: "Hearts are eleven cards out of 47. Meanwhile every queen and nine he has would've paid twice more.",
          },
          {
            id: "three",
            label: "Three bets, with an eye on hearts",
            verdict: "best",
            why: "Best kicker, a man who calls, and lots of worse queens.",
          },
          {
            id: "trap",
            label: "A check, to look weak",
            verdict: "wrong",
            why: "He calls bets. He doesn't make them.",
          },
        ],
        explain: "Glad to be called three times, sorry to be raised.",
      },
      {
        id: "river",
        think: "choose",
        concepts: ["value-target", "thin-value"],
        kind: "act",
        prompt:
          "You've bet $14 and $35. The turn was the [6c], the river's the [2d], and he checks. $119 in the middle, $241 behind.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "The hearts missed. The worry you had is over and the customers are still here.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.3,
            verdict: "fine",
            why: "Called by all of them, for half of what they'd have paid.",
          },
          {
            id: "real",
            act: "bet",
            size: 0.65,
            verdict: "best",
            why: "Worse queens pay, and plenty of nines have come too far to stop.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "Twice the pot. King-queen might. The nines won't, and there are more nines.",
          },
        ],
        explain:
          "He'd have raised two pair or a set along the way, so you're ahead of nearly everything. Third bet, as planned.",
      },
    ],
  },
  {
    id: "ten-nine",
    table: { spot: tenNine },
    tags: tags(2, "river", "rec"),
    questions: [
      {
        id: "turn",
        think: "goal",
        at: { street: "turn", acts: 1 },
        concepts: ["thin-value", "pot-control"],
        kind: "choice",
        prompt:
          "Same flop, same man, and you're holding [Ts 9s]. You bet $14, he called, and the turn's the [6c]. You check. Is that a good check?",
        options: [
          {
            id: "leak",
            label: "No: one more bet, while the hearts still pay",
            verdict: "best",
            why: "It's worth two bets, and on this board the second one goes in now. Hearts, jack-ten and small pairs call today.",
          },
          {
            id: "plan",
            label: "Yes: it's a bet or two, not a pot to grow",
            verdict: "fine",
            why: "Close. You keep the pot small and he might bluff the river. You've also let the draws look for nothing.",
          },
          {
            id: "scared",
            label: "No: with a pair and a kicker you should bet every street",
            verdict: "wrong",
            why: "Three bets with second pair gets you paid by queens. Backwards.",
          },
        ],
        explain:
          "Close. You're ahead of most of what calls a second bet, and behind most of what calls a third. What matters is that you knew it wasn't a three-bet hand before you got to the river.",
      },
      {
        id: "river",
        think: "choose",
        concepts: ["bluff-catcher", "pot-odds"],
        kind: "act",
        prompt: "You did check. The river's the [2d] and he bets $25 into $49.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "fine",
            why: "All right if you think he'd only bet a queen. But every heart missed, and so did jack-ten and king-jack.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "You need 25%, and there are a lot of misses on this board.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "wrong",
            why: "The missed draws fold, the queens don't. You had it right with the call.",
          },
        ],
        explain:
          "You looked like you'd given up, and that's when a missed draw has a go. Queens bet $25 as well, so it's close, and you only need to be right one time in four. If you'd watched him check his misses down all night, you'd fold. If he'd made it $75, you'd have a different hand.",
      },
    ],
  },
  {
    id: "seven-six",
    table: { spot: sevenSixHearts },
    tags: tags(2, "river", "rec"),
    questions: [
      {
        id: "flop",
        think: "goal",
        concepts: ["semi-bluff"],
        kind: "choice",
        at: { street: "flop", acts: 2 },
        prompt: "[7h 6h] this time. You bet $14 on [Qh 9h 4s]. What's the bet doing?",
        options: [
          {
            id: "value",
            label: "Building a pot while it's ahead",
            verdict: "wrong",
            why: "It's seven-high. It's ahead of six-high.",
          },
          {
            id: "both",
            label: "Hoping for a fold, with nine hearts in case",
            verdict: "best",
            why: "Two good endings. That's the bet.",
          },
          {
            id: "info",
            label: "Finding out if he has a queen",
            verdict: "wrong",
            why: "He calls with queens, nines, fours and hearts. You've found out that he has cards.",
          },
        ],
        explain: "A draw, betting for the usual two reasons.",
      },
      {
        id: "turn",
        think: "goal",
        concepts: ["hand-category", "showdown-value"],
        kind: "choice",
        at: { street: "turn", acts: 1 },
        prompt: "He called, the turn's the [6c], and he checks. What has the hand become?",
        options: [
          {
            id: "same",
            label: "The same draw: a six is nothing",
            verdict: "wrong",
            why: "It beats more than half of what he's got. It wasn't doing that a card ago.",
          },
          {
            id: "both",
            label: "A small pair that can win on its own, plus the hearts",
            verdict: "best",
            why: "So a free card is fine now, and folding out ace-high isn't much of a prize.",
          },
          {
            id: "value",
            label: "A value hand: bet it for all it's worth",
            verdict: "wrong",
            why: "Worth to whom? The hands that call are nines and queens, mostly.",
          },
        ],
        explain:
          "Betting again is fine too: you've got a lot of outs when you're called. But for the first time in the hand, checking has something to win. Say you check.",
      },
      {
        id: "river",
        think: "choose",
        concepts: ["showdown-value"],
        kind: "act",
        prompt: "[2d]. No heart. He checks. $49 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "You win this more often than not, for free.",
          },
          {
            id: "small",
            act: "bet",
            size: 0.3,
            verdict: "wrong",
            why: "Ace-high folds, fours maybe call, nines certainly do. You were beating the ones that left.",
          },
          {
            id: "big",
            act: "bet",
            size: 1,
            verdict: "wrong",
            why: "You've turned the winning hand into a bluff against a man who calls.",
          },
        ],
        explain: "Draw, then half a hand, then a quiet showdown. Turn it over.",
      },
    ],
  },
  {
    id: "ace-king",
    table: { spot: aceKing },
    tags: tags(2, "river", "rec"),
    questions: [
      {
        id: "river",
        think: "choose",
        concepts: ["bluff-catcher", "pot-odds"],
        kind: "act",
        prompt:
          "[Ad Kc]. Everybody checked the flop and the turn, and on the [2d] he bets $20 into $21.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "The whole pot, from a man who raises when he's delighted and otherwise checks. You need 33% and you beat fewer than that.",
          },
          {
            id: "call",
            act: "call",
            verdict: "fine",
            why: "A small mistake, a couple of dollars. But this is the big size, not the hopeful one, and ace-king is only ever catching bluffs.",
          },
          {
            id: "raise",
            act: "raise",
            size: 0.8,
            verdict: "wrong",
            why: "To fold out what? He's got a deuce he loves, or he's got nothing.",
          },
        ],
        explain:
          "Ace-king wanted a cheap showdown, and nobody offered one. Half the pot would have been a call. Losing $10 with ace-king is a good result, and nobody ever tells a story about it.",
      },
    ],
  },
  {
    id: "six-five",
    table: { spot: sixFive },
    tags: tags(1, "flop", "rec"),
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["air", "rec"],
        kind: "act",
        prompt: "[6s 5s] on the same flop. He checks. $21 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "No pair, no draw, and he calls with a pair or a draw. This flop's full of both.",
          },
          {
            id: "bet",
            act: "bet",
            size: 0.65,
            verdict: "wrong",
            why: "It's the bet you made with seven-six of hearts, without the hearts.",
          },
          {
            id: "big",
            act: "bet",
            size: 1.2,
            verdict: "wrong",
            why: "More money, same three customers: queens, nines, hearts.",
          },
        ],
        explain:
          "Air needs folds and he isn't stocking them. Against a man who folds nines, bet. Tonight, wave it through.",
      },
    ],
  },
  {
    id: "nines-full-throttle",
    table: { spot: nines },
    tags: tags(2, "river", "rec"),
    questions: [
      {
        id: "flop",
        think: "goal",
        concepts: ["slowplay", "hand-category"],
        kind: "choice",
        at: { street: "flop", acts: 1 },
        prompt:
          "Now [9c 9d], and that flop gives you three of them. He checks. What's the case for checking back?",
        options: [
          {
            id: "none",
            label: "There isn't much of one against him, on this board",
            verdict: "best",
            why: "Hearts and jack-ten are live, and he won't bet your hand for you. Two noes.",
          },
          {
            id: "safe",
            label: "Only a set of queens beats it, so it's safe to wait",
            verdict: "wrong",
            why: "Safe today. Around half the deck brings a heart or finishes a straight draw.",
          },
          {
            id: "hide",
            label: "He'll never see it coming if I check first",
            verdict: "wrong",
            why: "He isn't looking for it. He's looking at his own cards.",
          },
        ],
        explain: "Can the next card hurt? Yes. Will he bet for you? No. So you bet the pot, $20.",
      },
      {
        id: "river",
        think: "choose",
        concepts: ["commitment", "value-target"],
        kind: "act",
        prompt:
          "You bet $20, then $60 on the [6c], and he called both. The river is the [2d] and he checks. $181 in the middle, $210 behind.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "wrong",
            why: "You did all that building and now you'd rather not go inside?",
          },
          {
            id: "small",
            act: "bet",
            size: 0.35,
            verdict: "fine",
            why: "Gets called by nearly everything with a pair. It leaves $145 of his on the table.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "best",
            why: "A bit more than the pot, which looks normal because you planned it. Every queen has a decision, and most of them make the wrong one.",
          },
        ],
        explain:
          "Nearly every hand he can have is losing. The missed draws fold to anything, so charge the queens as much as they'll stand.",
      },
    ],
  },
  {
    id: "ace-queen-nit",
    table: { spot: aceQueenNit },
    tags: tags(2, "turn", "nit"),
    questions: [
      {
        id: "flop",
        think: "predict",
        concepts: ["nit", "value-target"],
        kind: "choice",
        at: { street: "flop", acts: 1 },
        prompt: "[As Qc] once more, with a nit in the big blind. How many bets is it for now?",
        options: [
          {
            id: "two",
            label: "Two, and be careful with the second",
            verdict: "best",
            why: "He calls once with queens, tens and draws, and twice with good queens.",
          },
          {
            id: "three",
            label: "Three, same as against the rec",
            verdict: "wrong",
            why: "The rec's nines were half of that third bet. This man folds his.",
          },
          {
            id: "none",
            label: "None: if he calls, I'm beaten",
            verdict: "wrong",
            why: "He's tight, not psychic. He has king-queen too.",
          },
        ],
        explain: "One fewer than it was. The cards are identical.",
      },
      {
        id: "turn",
        think: "choose",
        concepts: ["hand-category", "nit"],
        kind: "act",
        prompt: "He called $14. You bet $25 on the [6c], and he makes it $90. $65 more to you.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "best",
            why: "Nines, sixes, fours. You need 28%, and against those you've got nothing at all.",
          },
          {
            id: "call",
            act: "call",
            verdict: "wrong",
            why: "First raise in three hours. He didn't pick you out for a bluff.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "He'd call before you'd finished pushing the chips.",
          },
        ],
        explain:
          "Thick against one man, nothing against another, and it took one raise. It was the best of the five hands you were dealt on this flop, not counting the set.",
      },
    ],
  },
  {
    id: "ace-queen-short",
    table: { spot: aceQueenShort },
    tags: tags(2, "flop", "rec", "short"),
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["hand-category", "spr", "pot-odds"],
        kind: "act",
        prompt:
          "Same ace-queen, same rec, but you both started with $80. You bet $16 and he shoves for $70. It's $54 more, with $107 in the middle.",
        options: [
          {
            id: "fold",
            act: "fold",
            verdict: "fine",
            why: "Right if he only does this with sets and two pair. For his last $54, most recs aren't that fussy.",
          },
          {
            id: "call",
            act: "call",
            verdict: "best",
            why: "Hearts, worse queens, and now and then a set. At this depth, against him, it's a stacks hand.",
          },
        ],
        explain:
          "The price got better, and that alone isn't enough. Against sets and two pair alone you'd have next to nothing, and you'd fold for $54 as well. What makes it a call is that short stacks get impatient: eight king-queens on top of the sets already gets you over the price, before you count a single heart draw. With $290 behind, a raise from this man would be a different message.",
      },
    ],
  },
  {
    id: "nines-dry",
    table: { spot: ninesDry },
    tags: tags(2, "flop", "maniac"),
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["slowplay", "giving-rope"],
        kind: "act",
        prompt: "Three nines again, on [Ks 9h 4c]. He checks. $21 in the middle.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "best",
            why: "Hardly a card in the deck can hurt you, and he's about to bet with jack-six.",
          },
          {
            id: "pot",
            act: "bet",
            size: 1,
            verdict: "fine",
            why: "Kings pay, and it comes out about level with checking. Most of what he holds isn't a king, though, and it was going to pay you by itself.",
          },
          {
            id: "shove",
            act: "allin",
            verdict: "wrong",
            why: "$290 to win $21, against the easiest $290 at the table.",
          },
        ],
        explain:
          "The same three nines you bet as fast as you could against the rec. A sleepy board and a restless man: both answers flipped, so waiting is finally allowed. It isn't a big win. It's just no longer a mistake.",
      },
    ],
  },
  {
    id: "queen-eight-station",
    table: { spot: queenEightStation },
    tags: tags(3, "river", "station"),
    questions: [
      {
        id: "move",
        think: "choose",
        concepts: ["thin-value", "station"],
        kind: "act",
        prompt:
          "[Qs 8s], top pair and not much of a kicker. A station called $14 and $35, the river's the [2d], and he checks. $119 out there.",
        options: [
          {
            id: "check",
            act: "check",
            verdict: "fine",
            why: "Fine against most people, whose third call would be a better queen. He'll call with a nine, a six or a four, and there are a lot of those.",
          },
          {
            id: "bet",
            act: "bet",
            size: 0.67,
            verdict: "best",
            why: "He pays with every nine, six and four, and together those outnumber the better queens.",
          },
          {
            id: "tiny",
            act: "bet",
            size: 0.2,
            verdict: "wrong",
            why: "He'd have paid three or four times that with the same hand and the same face.",
          },
        ],
        explain:
          "Against most of the table this is a two-bet hand. He gives it a third, because he pays with every pair under a queen. He wouldn't do as much for second pair: then his queens would be calling as well, and you'd be the one paying.",
      },
    ],
  },
  {
    id: "five-hands-sorted",
    tags: { level: 1 },
    questions: [
      {
        id: "sort",
        think: "goal",
        concepts: ["hand-category", "thin-value", "showdown-value", "air", "semi-bluff"],
        kind: "sort",
        prompt:
          "A new flop: [Jd 8d 5c]. You raised, a rec called in the big blind, $300 deep, and he checks. Jobs, please.",
        buckets: [
          { id: "stacks", label: "Stacks" },
          { id: "thick", label: "Thick value" },
          { id: "thin", label: "Thin value" },
          { id: "showdown", label: "Showdown" },
          { id: "draw", label: "Draw" },
          { id: "air", label: "Air" },
        ],
        items: [
          { id: "fives", label: "[5h 5s]", in: "stacks" },
          { id: "ace-jack", label: "[Ah Jc]", in: "thick" },
          { id: "ace-eight", label: "[As 8s]", in: "thin" },
          {
            id: "sixes",
            label: "[6h 6c]",
            in: "showdown",
            why: "Beats what missed, plus a five. Loses to every eight.",
          },
          { id: "ace-king", label: "[Ac Ks]", in: "showdown" },
          { id: "diamonds", label: "[Ad 4d]", in: "draw" },
          { id: "king-deuce", label: "[Kh 2h]", in: "air" },
        ],
        explain:
          "If any of these came easily, say it again with a station in the seat, and see which two you'd move.",
      },
    ],
  },
];
