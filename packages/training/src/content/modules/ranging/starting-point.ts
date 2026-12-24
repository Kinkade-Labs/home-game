import { type Spot, vary } from "../../../spot";
import type { Lesson } from "../../types";
import { REC_CALLS_ALL, REG_PLAYS } from "./ranges";
import { tags, twoCallers } from "./spots";

const afterCall = { street: "pre", acts: 2 } as const;

const regCalls = vary(twoCallers, {
  id: "ranging.reg-calls",
  villains: { CO: { type: "reg", notes: "Has re-raised four times in the last hour." } },
});

/** One nit, one call, for the what-if. */
const nitAlone: Spot = {
  id: "ranging.nit-call",
  stack: 300,
  hero: "HJ",
  cards: "Ac Kc",
  villains: { CO: { type: "nit" } },
  line: {
    pre: "HJ raise 10, CO call, BTN fold, SB fold, BB fold",
    flop: { cards: "9s 6d 2c", acts: "" },
  },
};
const nitAloneReg = vary(nitAlone, {
  id: "ranging.nit-call-reg",
  villains: { CO: { type: "reg", notes: "Has re-raised four times in the last hour." } },
});
const nitShort = vary(nitAlone, { id: "ranging.nit-call-short", villains: { CO: { stack: 70 } } });
const nitBlind: Spot = {
  ...nitAlone,
  id: "ranging.nit-call-blind",
  hero: "BTN",
  villains: { BB: { type: "nit" } },
  line: { pre: "BTN raise 10, SB fold, BB call", flop: { cards: "9s 6d 2c", acts: "BB check" } },
};

const openAfterTrap: Spot = {
  id: "ranging.opens-after-the-trap",
  hero: "BTN",
  cards: "Jh Jc",
  villains: {
    UTG: { type: "rec", notes: "An hour ago: limped this seat, got raised, re-raised with aces." },
  },
  line: { pre: "UTG raise 12, HJ fold, CO fold" },
};

const nitFacesUtg: Spot = {
  id: "ranging.nit-faces-utg",
  hero: "UTG",
  cards: "Qd Qh",
  villains: { HJ: { type: "nit" } },
  line: {
    pre: "UTG raise 10, HJ call, CO fold, BTN fold, SB fold, BB fold",
    flop: { cards: "8c 5d 2s", acts: "" },
  },
};
const earlyLimp: Spot = {
  id: "ranging.early-limp",
  hero: "BTN",
  cards: "Ad Js",
  villains: { UTG: { type: "rec" } },
  line: { pre: "UTG call, HJ fold, CO fold" },
};
const lateLimp: Spot = {
  id: "ranging.late-limp",
  hero: "BB",
  cards: "Ad Js",
  villains: { BTN: { type: "rec" } },
  line: { pre: "UTG fold, HJ fold, CO fold, BTN call, SB fold" },
};
const coldFour: Spot = {
  id: "ranging.cold-four-bet",
  blinds: [2, 5],
  stack: 1000,
  hero: "CO",
  cards: "Qs Qd",
  villains: {
    HJ: { type: "whale" },
    BTN: {
      type: "rec",
      notes: "Forty minutes ago someone re-raised and he just called it cold. He showed jacks.",
    },
  },
  line: { pre: "HJ raise 20, CO raise 75, BTN raise 220, SB fold, BB fold, HJ fold" },
};
const squeezed: Spot = {
  id: "ranging.squeezed",
  hero: "HJ",
  cards: "Tc 9c",
  villains: { CO: { type: "rec" }, SB: { type: "reg" } },
  line: { pre: "HJ raise 10, CO call, BTN fold, SB raise 55, BB fold" },
};
const limpCallKing: Spot = {
  id: "ranging.limp-call",
  hero: "CO",
  cards: "Ah Qh",
  villains: { UTG: { type: "rec" } },
  line: {
    pre: "UTG call, HJ fold, CO raise 14, BTN fold, SB fold, BB fold, UTG call",
    flop: { cards: "Kd 7s 3c", acts: "UTG check, CO bet 15, UTG call" },
    turn: { card: "5h", acts: "UTG check" },
  },
};

export const STARTING_POINT: Lesson = {
  id: "ranging.starting-point",
  title: "The range starts before the flop",
  asks: "What did that raise, call or limp already tell me?",
  summary:
    "Take the junk off the bottom and the monsters off the top. What's left is where you start.",
  teaches: ["capped", "cold-call"],
  steps: [
    {
      id: "what-just-left",
      title: "He called. Who just left?",
      table: { spot: twoCallers, at: afterCall },
      blocks: [
        {
          kind: "text",
          text: "You make it $10 with [Ac Kc]. The cutoff, a {nit}, looks at his cards, counts out two red chips and calls.\n\nThere's no flop yet. He could have folded, called or raised, and he called. That's already most of what you'll ever know about his hand.",
        },
        {
          kind: "question",
          question: {
            id: "who-left",
            think: "read",
            concepts: ["range", "capped"],
            kind: "pick",
            prompt: "Which of these can you cross off, or nearly?",
            options: [
              {
                id: "aces",
                label: "A-A",
                right: true,
                why: "This is a man who has re-raised once in three hours, and it was kings. He knows what to do with aces.",
              },
              {
                id: "aq",
                label: "A-Q suited",
                right: false,
                why: "He likes it. He doesn't like it enough to make it $35.",
              },
              {
                id: "eight-five",
                label: "8-5 suited",
                right: true,
                why: "He's been folding better than that since lunch.",
              },
              {
                id: "kings",
                label: "K-K",
                right: true,
                why: "The one re-raise you've seen from him was kings.",
              },
              {
                id: "eights",
                label: "8-8",
                right: false,
                why: "Exactly the kind of hand he calls with: too good to fold, no reason to raise.",
              },
            ],
            explain:
              "He crossed off two groups for you with one word. The bad hands folded and the very best ones would have raised, so a call has lost its bottom **and** its top.",
          },
        },
      ],
    },
    {
      id: "both-ends",
      title: "Both ends come off",
      table: { spot: twoCallers, at: afterCall },
      blocks: [
        {
          kind: "text",
          text: "An action means something because of what they could have done instead. So don't ask “what does a call mean?” Ask it hand by hand: **what would this one have done?**\n\nThere are 1,326 ways to be dealt two cards. A nit folds about 1,200 of them to your raise. He re-raises 34. That leaves 84.",
        },
        {
          kind: "range",
          title: "A nit, facing your $10",
          layers: [
            { label: "Calls", range: "22-JJ, AJs-AQs, KQs, AQo", tone: "medium" },
            { label: "Re-raises, so not here", range: "QQ+, AK", tone: "gone" },
          ],
          note: "The dark squares fold. The grid counts all the {combo|combos}; the ace and king in your own hand take a few more away.",
        },
        {
          kind: "callout",
          tone: "key",
          title: "The top's gone",
          text: "A range that has lost its best hands is {capped}. It isn't a fact about calling. It's a claim about **him**: his big hands would have raised, he didn't raise, so they aren't here.",
        },
      ],
    },
    {
      id: "cut-the-reg",
      title: "Your turn with the scissors",
      table: { spot: regCalls, at: afterCall },
      blocks: [
        {
          kind: "text",
          text: "Same seat, same $10, different person. This is a {reg} who's re-raised four times in the last hour. He plays about twice as many hands as the nit here, and they're all painted in below: calls and re-raises together.\n\nThen he just calls.",
        },
        {
          kind: "question",
          question: {
            id: "cut-reg",
            think: "read",
            concepts: ["capped", "cold-call"],
            kind: "range",
            prompt: "This is every hand he doesn't fold. Take off what he'd have re-raised.",
            hint: "Start in the top left corner. Leave anything you could argue about.",
            start: REG_PLAYS,
            must: "22-88, A6s-A9s, KTs, QTs, JTs, T9s, 98s, 87s, 76s",
            not: "QQ+, AK",
            explain:
              "Queens, kings, aces and ace-king go: 34 combos out of 214. He might also re-raise jacks, A-Q and some A-5 suited, so those are yours to argue about. What stays is pairs, suited aces and connected cards. It's a wider call than the nit's, with an even surer cap, because you've *seen* him use the other option.",
          },
        },
      ],
    },
    {
      id: "does-she-raise",
      title: "Does this person raise at all?",
      table: { spot: twoCallers },
      blocks: [
        {
          kind: "text",
          text: "Back to the first hand. The nit called, and then so did the big blind, a {rec}. Earlier tonight she showed down aces in a pot where she'd only called before the flop.",
        },
        {
          kind: "question",
          question: {
            id: "can-she-have-aces",
            think: "read",
            concepts: ["capped", "closing-the-action"],
            kind: "choice",
            prompt: "Two people called the same $10. Who can have pocket kings?",
            options: [
              {
                id: "her",
                label: "She can. He nearly never does",
                verdict: "best",
                why: "She's shown you that her big hands sit inside her calls. He's shown you that his don't.",
              },
              {
                id: "neither",
                label: "Neither. Kings re-raise, so a call rules them out",
                verdict: "wrong",
                why: "True of him. You watched her do the opposite with a better hand.",
              },
              {
                id: "both",
                label: "Either of them. People trap",
                verdict: "wrong",
                why: "Some do. But his one re-raise in three hours was kings. Go with what you saw.",
              },
              {
                id: "him",
                label: "He can. A nit's call is a strong hand",
                verdict: "wrong",
                why: "His call is stronger on average, and it still has no kings in it. Strong and capped is a normal thing to be.",
              },
            ],
            explain:
              "A call only caps someone whose big hands would have raised. Plenty of live players hardly ever re-raise, and even fewer do it from the blinds. Against them the aces are still in the call, and the rare re-raise is about the best hand in the deck.",
          },
        },
        {
          kind: "range",
          title: "Her call: wide, with the top still on",
          layers: [
            { label: "Everything else she calls with", range: REC_CALLS_ALL, tone: "medium" },
            { label: "Big hands she didn't raise", range: "QQ+, AK", tone: "value" },
          ],
          note: "As it was before the flop: about 30% of all hands. She was last to act, so nobody could raise behind her and the price was good. That lets in a lot of pretty, hopeless cards.",
        },
      ],
    },
    {
      id: "in-words",
      title: "Say it in one breath",
      blocks: [
        {
          kind: "text",
          text: "Nobody's drawing grids at the table. What you carry to the flop is a sentence, and four of them cover most of the room when you've raised.",
        },
        {
          kind: "compare",
          head: ["Who called you", "Say", "About"],
          rows: [
            ["A nit", "pairs and big cards", "1 hand in 15"],
            ["A reg on the button", "pairs, suited aces, suited neighbors", "1 in 8"],
            [
              "A rec in the big blind",
              "any pair, any suited ace, pretty suited cards, two face cards",
              "1 in 4 up to 1 in 2",
            ],
            ["A {station} or a {whale}", "an ace, a suit, a pair, a hunch", "half, or more"],
          ],
          note: "The rec's list is the one people argue about. In this module she plays about a quarter of her hands from there. At a loose Friday game it can be nearly half, and then every list below gets longer at the bottom.",
        },
        {
          kind: "text",
          text: "Then add half a sentence about the top: “and no big pairs, he'd have raised”, or “and she can still have aces”. That's a whole starting range in about four seconds.",
        },
        {
          kind: "question",
          question: {
            id: "station-sentence",
            think: "read",
            concepts: ["range", "station"],
            kind: "choice",
            prompt:
              "You make it $10 and the station on your left calls, as he has all night. Which sentence do you take to the flop?",
            options: [
              {
                id: "nit-list",
                label: "“Pairs and big cards. It was a raise, after all”",
                verdict: "wrong",
                why: "That's the nit's sentence. For this man, calling a raise isn't a big step.",
              },
              {
                id: "anything",
                label: "“Could be anything”",
                verdict: "wrong",
                why: "It feels honest and it's useless. J-4 offsuit did fold. And if you start with “anything”, you've got nothing to cut when he calls the flop.",
              },
              {
                id: "wide-list",
                label: "“Pairs, aces, most suited stuff, big pairs still in”",
                verdict: "best",
                why: "Wide, with a shape, and with the top left on because he never raises it.",
              },
            ],
            explain:
              "A wide list is still a list. You'll cut it on the flop, and you can only cut something you've said.",
          },
        },
      ],
    },
    {
      id: "the-menu",
      title: "Read the menu too",
      blocks: [
        {
          kind: "text",
          text: "What they could have done depends on where they sat and who was already in. The same three words, “he just called”, come off very different menus.",
        },
        {
          kind: "compare",
          head: ["They…", "It was chosen over", "So it's"],
          rows: [
            [
              "limp first in, up front",
              "folding, with everyone still to act",
              "something they like the look of, now and then a trap",
            ],
            ["limp on the button", "folding for one more dollar", "nearly anything"],
            ["raise two limpers", "a cheap flop with everyone", "stronger than a normal open"],
            [
              "re-raise a raise *and* a call",
              "calling for a great price",
              "strong: two people have shown interest",
            ],
            [
              "re-raise from the big blind",
              "closing the hand for a few dollars",
              "very strong, from most people",
            ],
          ],
        },
        {
          kind: "question",
          question: {
            id: "menus",
            think: "read",
            concepts: ["limp", "squeeze", "range"],
            kind: "sort",
            prompt:
              "All from the same ordinary rec. Which come from a short list of good hands, and which from a long list of anything?",
            buckets: [
              { id: "short", label: "Short list" },
              { id: "long", label: "Long list" },
            ],
            items: [
              {
                id: "iso",
                label: "Raises to $20 over two limpers at $1/$2",
                in: "short",
                why: "He could have seen this flop for $2.",
              },
              {
                id: "bb-reraise",
                label: "Re-raises an early raise from the big blind",
                in: "short",
                why: "Calling was easy and safe. He wanted more than that.",
              },
              {
                id: "sb-complete",
                label: "Tosses in the extra dollar in the small blind",
                in: "long",
                why: "It's a dollar.",
              },
              {
                id: "bb-call",
                label: "Calls a small raise in the big blind",
                in: "long",
                why: "Half paid already and nobody left to raise.",
              },
              {
                id: "button-limp",
                label: "Limps the button behind two limpers",
                in: "long",
                why: "Cheap, last to act, good company. Why not?",
              },
              {
                id: "limp-reraise",
                label: "Limps up front, then re-raises",
                in: "short",
                why: "He could have just called the raise, which is what he does with all the rest.",
              },
            ],
            explain:
              "The more comfortable the option they turned down, the more it says that they turned it down. A cheap call that's always on offer says very little when they take it.",
          },
        },
      ],
    },
    {
      id: "same-nine-sets",
      title: "Same sets, different lists",
      table: { spot: twoCallers },
      blocks: [
        {
          kind: "text",
          text: "Here comes the flop, [9s 6d 2c], and she checks. This is where starting early pays.\n\nBoth of them can have 9-9, 6-6 and 2-2. That's three {combo|combos} each, nine sets for him and nine for her. Identical. But he arrived with 69 combos and she arrived with 312.",
        },
        {
          kind: "question",
          question: {
            id: "nit-sets",
            think: "read",
            concepts: ["combo", "range"],
            kind: "number",
            prompt: "Nine of the nit's 69 combos are sets. What share is that?",
            hint: "Nine into 69 goes about seven and a half times.",
            answer: 13,
            within: 2,
            unit: "%",
            explain:
              "9 ÷ 69 is 13%: about one time in eight. For her it's 9 ÷ 312, which is 3%. Nobody has bet yet, and one of them is already four times as likely to have you in real trouble.",
          },
        },
        {
          kind: "spectrum",
          title: "What each of them brought to 9-6-2",
          rows: [
            {
              label: "The nit, 69 combos",
              parts: [
                { label: "Sets", share: 13, tone: "value" },
                {
                  label: "Jacks and tens",
                  share: 18,
                  tone: "accent",
                  does: "The best pairs he can have",
                },
                { label: "Smaller pairs", share: 43, tone: "medium" },
                { label: "A-Q, A-J, K-Q", share: 26, tone: "air", does: "Missed" },
              ],
            },
            {
              label: "The rec, 312 combos",
              parts: [
                { label: "Sets", share: 3, tone: "value" },
                { label: "Tens up to aces", share: 8, tone: "accent", does: "Aces included" },
                { label: "Nines", share: 11, tone: "medium" },
                { label: "Smaller pairs and sixes", share: 16, tone: "medium" },
                { label: "Straight draws", share: 5, tone: "draw" },
                { label: "Missed", share: 57, tone: "air" },
              ],
            },
          ],
          note: "Counted from the two grids, with your cards and the flop taken out. This is before anyone does anything on the flop.",
        },
      ],
    },
    {
      id: "last-hour",
      title: "The hands they've already shown you",
      table: { spot: openAfterTrap },
      blocks: [
        {
          kind: "text",
          text: "One more place to look before the flop, and it isn't this hand.\n\nAn hour ago this {rec} limped under the gun, somebody raised, and he came back over the top with aces. Everyone wrote down “he traps with aces”. Good. Now turn it over. Tonight he's *opened* to $12 from the same seat.",
        },
        {
          kind: "question",
          question: {
            id: "what-is-missing",
            think: "read",
            concepts: ["read", "open-raise"],
            kind: "choice",
            prompt: "What does the hand from an hour ago say about this one?",
            options: [
              {
                id: "fewer-aces",
                label: "He's less likely to have aces here",
                verdict: "best",
                why: "You've seen where his aces go up front: into the limp. This is the other pile.",
              },
              {
                id: "more-aces",
                label: "He's more likely to have them. He plays them hard",
                verdict: "wrong",
                why: "He plays them *slowly*, and then hard. This was a plain raise.",
              },
              {
                id: "nothing",
                label: "Nothing until you've seen it a few more times",
                verdict: "wrong",
                why: "Once isn't proof. It's still the only evidence you've got about him and aces, so lean on it a bit.",
              },
            ],
            explain:
              "Whatever somebody does with a hand tells you what's thinner everywhere else. People remember what they saw. The useful half is what it takes *out* of the other actions.",
          },
        },
        {
          kind: "text",
          text: "Be careful with the thing you've **never** seen, though. Say he's called ten raises from the big blind tonight and re-raised none. That could mean his kings go into the call. It could also mean he hasn't had kings. Queens or better and A-K turn up about once in forty hands, so three times out of four he simply wasn't dealt one in those ten.\n\nWhat settles it is a hand he turns over. If he calls a raise and shows kings, his big hands go into the call, and from then on you leave them in there.",
        },
      ],
    },
    {
      id: "what-if",
      title: "Change the caller",
      blocks: [
        {
          kind: "what-if",
          whatIf: {
            id: "caller",
            title: "One call, four callers",
            start: {
              table: { spot: nitAlone, at: afterCall },
              question: {
                id: "start",
                think: "read",
                concepts: ["capped"],
                kind: "choice",
                prompt:
                  "The nit calls your $10 with $300 in front of him. What does he have most often?",
                options: [
                  {
                    id: "broadway",
                    label: "Big cards: A-Q, A-J, K-Q",
                    verdict: "wrong",
                    why: "They're in there, 24 combos of them. The pairs outnumber them more than two to one.",
                  },
                  {
                    id: "pairs",
                    label: "Pocket pairs, twos through jacks",
                    verdict: "best",
                    why: "60 of his 84 combos are pairs. It isn't close.",
                  },
                  {
                    id: "suited",
                    label: "Suited connectors like 8-7",
                    verdict: "wrong",
                    why: "Most nits fold those. He's here for pairs and paint.",
                  },
                ],
                explain:
                  "Pairs from twos to jacks are 60 combos, and everything else he calls with adds up to 24. When a nit just calls, think “pocket pair” first.",
              },
            },
            twists: [
              {
                id: "reg",
                changes: "player",
                from: "start",
                say: "The nit gets up for a smoke. A {reg} is in the cutoff, and he's re-raised four times this hour.",
                table: { spot: nitAloneReg, at: afterCall },
                question: {
                  id: "reg",
                  think: "read",
                  concepts: ["capped", "reg"],
                  kind: "choice",
                  prompt: "He calls the same $10. What's different about his list?",
                  options: [
                    {
                      id: "stronger",
                      label: "It's stronger, because he's a better player",
                      verdict: "wrong",
                      why: "Better players call with more hands here, and most of the extra ones are weaker.",
                    },
                    {
                      id: "wider-below",
                      label: "Lots more suited hands at the bottom, and the same top missing",
                      verdict: "best",
                      why: "Suited aces, suited broadway cards, connectors. And no queens, kings, aces or A-K, same as the nit.",
                    },
                    {
                      id: "same",
                      label: "Nothing much. A call's a call",
                      verdict: "wrong",
                      why: "It's roughly twice the size, and full of hands the nit would never play.",
                    },
                  ],
                  explain:
                    "He went from 84 combos to about 174. All the extra ones are at the bottom. The cap didn't move an inch.",
                },
                shift:
                  "The bottom moved a long way and the top didn't. Two people can be missing exactly the same hands and still be holding very different ones.",
              },
              {
                id: "short",
                changes: "depth",
                from: "start",
                say: "The nit's back, but he's had a bad night. He started this hand with $70.",
                table: { spot: nitShort, at: afterCall },
                question: {
                  id: "short",
                  think: "read",
                  concepts: ["set-mining", "effective-stack"],
                  kind: "choice",
                  prompt:
                    "He calls $10 and leaves himself $60. Which part of his usual call shrinks most?",
                  options: [
                    {
                      id: "big-cards",
                      label: "A-Q and K-Q",
                      verdict: "wrong",
                      why: "They want to make a pair and get it in. Short stacks suit them fine.",
                    },
                    {
                      id: "nothing",
                      label: "None of it. He looks at his cards, not his chips",
                      verdict: "fine",
                      why: "True of a lot of recs. This nit does the sums before he puts in $10.",
                    },
                    {
                      id: "small-pairs",
                      label: "The small pairs: 2-2 through 7-7 or so",
                      verdict: "best",
                      why: "They call to flop a set and win a stack. Seven times out of eight they don't, and $60 doesn't cover the misses. A careful player knows that.",
                    },
                  ],
                  explain:
                    "Take the small pairs out and his call goes from 84 combos to about half that. What's left is bigger pairs and big cards, so he misses fewer flops and folds fewer of them.",
                },
                shift:
                  "He's the same man in the same seat, and the cap is where it was. The money behind took out the hands that needed it.",
              },
              {
                id: "blind",
                changes: "position",
                from: "start",
                say: "Everyone has $300 again. This time you raise from the button and the nit calls in the big blind.",
                table: { spot: nitBlind, at: { street: "pre", acts: 3 } },
                question: {
                  id: "blind",
                  think: "read",
                  concepts: ["closing-the-action", "capped"],
                  kind: "choice",
                  prompt: "Same nit, same call. What does the seat change?",
                  options: [
                    {
                      id: "tighter",
                      label: "He's tighter: the blinds are the worst seats",
                      verdict: "wrong",
                      why: "They are, and that would make him pickier about paying full price. He's already $2 in and nobody can raise him off it.",
                    },
                    {
                      id: "uncapped",
                      label: "He can have aces now",
                      verdict: "wrong",
                      why: "Not this one. He re-raises them from everywhere. It's the players who hardly ever re-raise from the blinds you need to watch.",
                    },
                    {
                      id: "wider",
                      label: "He's wider: a discount, no one behind, and you raised the button",
                      verdict: "best",
                      why: "Suited kings, Q-T suited, A-T offsuit. All three reasons push the same way.",
                    },
                  ],
                  explain:
                    "From about 84 combos to something like 190. Even careful people loosen up when it's cheap, they're last in, and the raise came from a seat that raises a lot.",
                },
                shift:
                  "The person didn't change and neither did the cap. The menu did: calling got cheaper and safer, so more hands ordered it.",
              },
            ],
            lesson:
              "The person sets the **top**: do the big hands raise, or not? The seat, the price and the stacks mostly move the **bottom**.",
          },
        },
        {
          kind: "callout",
          tone: "trap",
          title: "Starting the read on the flop",
          text: "The flop comes ace-high, someone bets, and *then* we start wondering what they have. By that point the guess is just “could be anything, probably an ace”. You had a list a minute ago. Use it.",
        },
      ],
    },
  ],
  takeaways: [
    "Before the flop comes, say two things: what they'd have folded, and what they'd have raised.",
    "A call only rules out aces if this person re-raises aces.",
    "Take a sentence to the flop: what's in it, and whether the top's still on. “Anything” isn't a sentence.",
    "Same nine sets. One time in eight for the nit, one in thirty-five for the rec. The list they came from is the difference.",
  ],
  drills: [
    {
      id: "paint-the-nit",
      table: { spot: nitFacesUtg },
      tags: tags(1, "flop", "out", ["nit"], { depth: "normal" }),
      questions: [
        {
          id: "paint",
          think: "read",
          at: { street: "pre", acts: 2 },
          concepts: ["range", "capped", "nit"],
          kind: "range",
          prompt:
            "You raise to $10 from first seat and the nit next to you just calls. Paint what he can have.",
          hint: "Pairs first. Then ask which big cards he'd like, but not love.",
          must: "66-TT, AQs",
          not: "KK+, AKs, J9s, T8s, 97s, 86s, A2s-A7s, K2s-K9s, A2o-A9o, K2o-KTo, Q2o-QTo, J2o-JTo",
          explain:
            "Middle pairs and A-Q suited are the heart of it. Small pairs, jacks, A-J suited and K-Q suited are fair guesses. Kings, aces and A-K raise. Everything that's merely pretty went in the muck.",
        },
        {
          id: "flop-comes",
          think: "read",
          concepts: ["overpair", "set"],
          kind: "choice",
          prompt:
            "The flop is [8c 5d 2s]. With the list you just painted, what's he holding most often?",
          options: [
            {
              id: "set",
              label: "A set",
              verdict: "wrong",
              why: "8-8, 5-5 and 2-2 come to nine combos. Real, and still a small slice.",
            },
            {
              id: "missed-ace",
              label: "A-Q or A-J that missed",
              verdict: "wrong",
              why: "You hold two queens, so A-Q is down to eight combos at most. The pairs are far ahead.",
            },
            {
              id: "eight",
              label: "An eight with a good kicker",
              verdict: "wrong",
              why: "A-8 folded before the flop. That's the point of making the list early.",
            },
            {
              id: "smaller-pair",
              label: "A pocket pair smaller than your queens",
              verdict: "best",
              why: "3-3 up to J-J without the sets is most of what he called with.",
            },
          ],
          explain:
            "He called with pairs, so on a low flop he has a pair. You're ahead of nearly all of them, and the few that beat you are sets.",
        },
      ],
    },
    {
      id: "which-limp",
      table: { spot: earlyLimp },
      tags: tags(1, "pre", "in", ["rec"], { depth: "normal", pot: "limped" }),
      questions: [
        {
          id: "early",
          think: "read",
          concepts: ["limp", "range"],
          kind: "choice",
          prompt:
            "Folded to you after one limp, from under the gun. How does his list compare with the same man limping the button?",
          options: [
            {
              id: "stronger-up-front",
              label: "A bit shorter and a bit better, with a trap in it now and then",
              verdict: "best",
              why: "He chose to pay $2 with five people still to speak.",
            },
            {
              id: "same",
              label: "About the same. A limp means he doesn't like his hand",
              verdict: "wrong",
              why: "Up front, the hands he really doesn't like go in the muck.",
            },
            {
              id: "weaker",
              label: "Weaker. Good hands raise from up front",
              verdict: "wrong",
              why: "His very best ones do. But A-9, K-J and sevens limp all night in this game, and that's better than what limps the button.",
            },
          ],
          explain:
            "Loose as he is, J-4 and 9-3 went in the muck up front, and on the button he limps those too. The early limp also hides better hands: a K-Q or eights that he'd have raised from a later seat. The difference is real and it isn't huge. A-J is worth a raise against both, because it wins about six times in ten.",
        },
      ],
    },
    {
      id: "button-limper",
      table: { spot: lateLimp },
      tags: tags(1, "pre", "out", ["rec"], { depth: "normal", pot: "limped" }),
      questions: [
        {
          id: "what-left",
          think: "read",
          concepts: ["limp", "capped"],
          kind: "pick",
          prompt:
            "Everyone folds, the button limps, the small blind folds. He's a rec who raises when he likes his cards. What's mostly gone?",
          options: [
            {
              id: "tens",
              label: "T-T",
              right: true,
              why: "The kind of hand he can't raise fast enough.",
            },
            {
              id: "fours",
              label: "4-4",
              right: false,
              why: "He'd like to see a flop with it, cheaply.",
            },
            { id: "q8", label: "Q-8 suited", right: false, why: "Prime button-limping stock." },
            { id: "aq", label: "A-Q", right: true, why: "He'd have raised it from there." },
            {
              id: "k6",
              label: "K-6 offsuit",
              right: false,
              why: "It's got a king in it and it costs $2.",
            },
          ],
          explain:
            "The top is gone and hardly any of the bottom is. That's the opposite of the early limp: here the good hands had a better option, and the bad ones had no reason to leave.",
        },
      ],
    },
    {
      id: "who-is-capped",
      tags: tags(2, "pre", "in", [], { depth: undefined }),
      questions: [
        {
          id: "sort-people",
          think: "read",
          concepts: ["capped"],
          kind: "sort",
          prompt:
            "You raise and each of these people just calls. Whose call rules out aces and kings?",
          buckets: [
            { id: "capped", label: "Rules them out" },
            { id: "not", label: "Doesn't" },
          ],
          items: [
            {
              id: "trap",
              label: "A nit with two wild raisers still to act behind him",
              in: "not",
              why: "If somebody's going to raise anyway, he can call with aces and let them. That's when careful people trap.",
            },
            {
              id: "nit",
              label: "A nit whose two re-raises tonight were Q-Q and A-A",
              in: "capped",
              why: "He rarely raises, but this is exactly what he raises with.",
            },
            {
              id: "rec-flat",
              label: "A rec who called a raise with kings last week",
              in: "not",
              why: "You've seen it. The top's still in there.",
            },
            {
              id: "station",
              label: "A station you've never seen re-raise",
              in: "not",
              why: "Maybe he hasn't been dealt one, maybe he calls with them. You don't know, so you can't cross them off.",
            },
            { id: "reg", label: "A reg who re-raises about one hand in ten", in: "capped" },
            {
              id: "maniac",
              label: "A maniac who re-raises whenever he's awake",
              in: "capped",
              why: "Mostly. When someone who raises everything suddenly doesn't, some people get nervous. Fair enough, but it's still rare.",
            },
          ],
          explain:
            "The word is “call” each time. What you need is the answer to one question: would this person's aces have raised, from there, with those people behind?",
        },
      ],
    },
    {
      id: "an-hour-ago",
      table: { spot: coldFour },
      tags: tags(2, "pre", "middle", ["rec", "whale"], { pot: undefined }),
      questions: [
        {
          id: "missing-now",
          think: "read",
          concepts: ["4-bet", "cold-call", "read"],
          kind: "choice",
          prompt:
            "You re-raise to $75 with queens. The button makes it $220 with nothing in the pot yet. What does the hand from forty minutes ago add?",
          options: [
            {
              id: "loose",
              label: "He plays too many hands against re-raises, so he's wide here",
              verdict: "wrong",
              why: "He *calls* too many. That makes his raises tighter, because the medium hands are used up elsewhere.",
            },
            {
              id: "no-jacks",
              label: "He calls re-raises with hands like jacks, so this is better than that",
              verdict: "best",
              why: "You know where his jacks go. This isn't there.",
            },
            {
              id: "nothing",
              label: "Nothing. That was another hand",
              verdict: "wrong",
              why: "It's the same decision with the same kind of hand. It's the best evidence you'll get all night.",
            },
            {
              id: "tilted",
              label: "He's fed up with calling, so this could be jacks",
              verdict: "wrong",
              why: "You'd need to have seen something for that. All you've seen is that he calls with them.",
            },
          ],
          explain:
            "Knowing what someone calls with tells you what's missing when they raise. His jacks, and probably his tens and A-Q, just call. That leaves kings, aces and now and then A-K, which most recs just call with too.",
        },
        {
          id: "queens",
          think: "choose",
          concepts: ["4-bet", "range"],
          kind: "act",
          prompt: "$145 more to call, about $780 behind it.",
          options: [
            {
              id: "fold",
              act: "fold",
              verdict: "best",
              why: "Against kings, aces and the odd A-K suited you win about one time in four, and you'd be first to act with $780 still to come.",
            },
            {
              id: "call",
              act: "call",
              verdict: "wrong",
              why: "To see a flop where you'll never be sure? If he did this with every A-K it'd be close to fine. From someone who calls with jacks, A-K calls as well.",
            },
            {
              id: "shove",
              act: "allin",
              verdict: "wrong",
              why: "Kings and aces are delighted. It folds only the hands you'd like to stay.",
            },
          ],
          explain:
            "Folding queens feels awful and takes about four seconds.\n\nIf he'd shown you tens this way, you'd look again at the $145: six ways to have tens would take you from 27% to about 42%, and the call only needs 31. Shoving is a bigger question, even then. You'd be putting in $925, and for that you'd want to know how often he folds, and what he'd call it with that you beat. One pair of tens doesn't answer either.",
        },
      ],
    },
    {
      id: "squeeze-list",
      table: { spot: squeezed },
      tags: tags(2, "pre", "middle", ["reg", "rec"], { depth: "normal", pot: undefined }),
      questions: [
        {
          id: "squeeze-or-open",
          think: "read",
          concepts: ["squeeze", "3-bet"],
          kind: "choice",
          prompt:
            "You open to $10, the rec calls, and the reg in the small blind makes it $55. How does that list compare with his normal opening raise?",
          options: [
            {
              id: "tighter",
              label: "Far shorter: two people have already liked their cards",
              verdict: "best",
              why: "He's raising into a raiser and a caller, and he'll be first to act all the way.",
            },
            {
              id: "same",
              label: "Similar. He raises a lot of hands",
              verdict: "wrong",
              why: "He raises a lot *when nobody's in*. This is a different menu.",
            },
            {
              id: "wider",
              label: "Wider. The caller is dead money, so he can do it with plenty",
              verdict: "fine",
              why: "A few regs do think like that, and good ones do it sometimes. You'd want to have seen it before you rely on it.",
            },
          ],
          explain:
            "An opening raise is chosen over folding. This one is chosen over folding *and* over a cheap call, from a seat where he hates to play a big pot. Think tens and better, A-Q, A-K, with an odd suited ace.",
        },
      ],
    },
    {
      id: "limp-call-whole-hand",
      table: { spot: limpCallKing },
      tags: tags(2, "turn", "in", ["rec"], { depth: "normal" }),
      questions: [
        {
          id: "before-the-flop",
          think: "read",
          at: { street: "pre", acts: 7 },
          concepts: ["limp", "capped"],
          kind: "sort",
          prompt:
            "The rec limps under the gun, then calls your $14. Which of these are still likely?",
          buckets: [
            { id: "in", label: "Still in" },
            { id: "out", label: "Mostly out" },
          ],
          items: [
            {
              id: "junk",
              label: "J-4, 9-3, T-2",
              hands: "J4, 93, T2",
              in: "out",
              why: "He folds those up front, even him.",
            },
            {
              id: "suited-kings",
              label: "K-J and K-T suited, K-Q",
              hands: "KJs, KTs, KQ",
              in: "in",
            },
            {
              id: "monsters",
              label: "Q-Q, K-K, A-A",
              hands: "QQ+",
              in: "out",
              why: "Most would have raised at one of two chances. A few limp aces to re-raise, and he didn't re-raise.",
            },
            { id: "ak", label: "A-K", hands: "AK", in: "out", why: "Same: two chances, no raise." },
            { id: "suited-aces", label: "Smaller suited aces", hands: "A2s-A9s", in: "in" },
            { id: "small-pairs", label: "2-2 to 8-8", hands: "22-88", in: "in" },
          ],
          explain:
            "He passed on a raise twice, first at $2 and then facing your $14. That's two reasons to take the big hands off.",
        },
        {
          id: "flop-call",
          think: "read",
          at: { street: "flop", acts: 3 },
          concepts: ["combo", "range"],
          kind: "choice",
          prompt:
            "The flop is [Kd 7s 3c]. He checks, you bet $15, he calls. Which kings is he calling with?",
          options: [
            {
              id: "ak",
              label: "A-K more than anything",
              verdict: "wrong",
              why: "It's the king you're scared of, and he told you twice he doesn't have it.",
            },
            {
              id: "all-kings",
              label: "Any king, all the way down to K-2",
              verdict: "wrong",
              why: "K-2 folded under the gun. On the button he might have it.",
            },
            {
              id: "medium-kings",
              label: "K-Q, K-J, K-T",
              verdict: "best",
              why: "These limped, called and hit. A-K was crossed off before the flop came.",
            },
          ],
          explain:
            "The flop doesn't get to add hands. You already know which kings limp and call: the good-looking ones that aren't A-K.",
        },
        {
          id: "turn-read",
          think: "read",
          concepts: ["range", "showdown-value"],
          kind: "choice",
          prompt: "The turn is the [5h] and he checks. What's he holding most often?",
          options: [
            {
              id: "sets",
              label: "A set he's sitting on",
              verdict: "wrong",
              why: "7-7 and 3-3 are six combos, and they're possible. The one-pair hands outnumber them several times over.",
            },
            {
              id: "air",
              label: "Nothing. He's about to fold",
              verdict: "wrong",
              why: "There's hardly a draw out there and he put in $15. He's got something.",
            },
            {
              id: "one-pair",
              label: "One pair: a king, a seven, or a pocket pair",
              verdict: "best",
              why: "Nothing on this board is a draw worth the name, so calling meant a pair.",
            },
          ],
          explain:
            "Two streets, one list. It started as pairs and pretty cards, and the flop call kept the ones with a pair. Your ace-high is behind nearly all of it, which is worth knowing before you fire again.",
        },
      ],
    },
    {
      id: "same-raise-two-people",
      whatIf: {
        id: "reraiser",
        title: "You raise, they re-raise",
        start: {
          table: {
            spot: {
              id: "ranging.nit-reraise",
              stack: 300,
              hero: "CO",
              cards: "Jd Jh",
              villains: { BTN: { type: "nit" } },
              line: { pre: "CO raise 10, BTN raise 35, SB fold, BB fold" },
            },
          },
          question: {
            id: "nit",
            think: "read",
            concepts: ["3-bet", "nit"],
            kind: "choice",
            prompt: "The nit makes it $35. What is his list?",
            options: [
              {
                id: "good",
                label: "Good hands: tens and up, A-Q, K-Q suited",
                verdict: "wrong",
                why: "Tens and A-Q *call*. That's what his calls are made of.",
              },
              {
                id: "top",
                label: "Queens or better and A-K",
                verdict: "best",
                why: "That's 34 combos before you hold any of the cards, and he doesn't have many others.",
              },
              {
                id: "mixed",
                label: "Big hands plus some suited aces as bluffs",
                verdict: "wrong",
                why: "He's never bluffed anybody before the flop and doesn't plan to start tonight.",
              },
            ],
            explain:
              "His calls and his raises split one short list. Everything medium is in the call, so the raise is the top and only the top.",
          },
        },
        twists: [
          {
            id: "maniac",
            changes: "player",
            from: "start",
            say: "Same $35. Now it's the maniac.",
            table: {
              spot: {
                id: "ranging.maniac-reraise",
                stack: 300,
                hero: "CO",
                cards: "Jd Jh",
                villains: { BTN: { type: "maniac" } },
                line: { pre: "CO raise 10, BTN raise 35, SB fold, BB fold" },
              },
            },
            question: {
              id: "maniac",
              think: "read",
              concepts: ["3-bet", "maniac"],
              kind: "choice",
              prompt: "How do your jacks stand against this list?",
              options: [
                {
                  id: "behind",
                  label: "Behind. A re-raise is a re-raise",
                  verdict: "wrong",
                  why: "It's a claim, and it's worth what the person making it is worth.",
                },
                {
                  id: "ahead",
                  label: "Ahead of most of it",
                  verdict: "best",
                  why: "He does this with small pairs, any decent ace, K-9 suited. Only three pairs beat you.",
                },
                {
                  id: "coin",
                  label: "A coin flip against two big cards",
                  verdict: "wrong",
                  why: "Some of the time. A lot of his hands are one overcard or none.",
                },
              ],
              explain:
                "Queens, kings and aces are still in there, 18 combos of them. They're now sitting in a pile of a few hundred others.",
            },
            shift:
              "Your cards, the price and the seats are the same. The top of the list is the same too. What changed is how much else is in there with it.",
          },
        ],
        lesson:
          "The strong hands barely change from one person to the next. What changes is how many weaker ones come along.",
      },
      questions: [],
      tags: tags(2, "pre", "out", ["nit"], { pot: undefined }),
    },
    {
      id: "say-it-early",
      table: { spot: twoCallers, at: { street: "pre", acts: 5 } },
      tags: tags(3, "flop", "middle", ["nit", "rec"], { multiway: true }),
      questions: [
        {
          id: "say",
          think: "read",
          concepts: ["range", "capped"],
          kind: "say",
          prompt:
            "Both have called and the flop has just landed. Ignore it. Out loud: what did each of them arrive with, and what didn't they?",
          model:
            "The nit has a pocket pair up to jacks, or A-Q, A-J suited, K-Q suited. No queens-plus, no A-K, no rubbish. The big blind has nearly a third of the deck: any pair, any suited ace, lots of connected cards. She can still have aces, because I've seen her just call with them.",
          points: [
            "You took hands off the nit's top and off his bottom",
            "You named the pairs as the biggest group in his call",
            "You made her list a lot wider than his",
            "You kept her big hands in, and said why",
          ],
          explain:
            "It takes ten seconds and you can do it while the dealer's burning a card. Everything in the rest of this module cuts these two lists down. If you skip this bit, there's nothing to cut.",
        },
      ],
    },
  ],
};
