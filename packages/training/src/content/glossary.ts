/**
 * The words, for tapping on in a lesson: `{polar}` or `{polar|polarized}`. Each is one or two
 * plain sentences, then how it looks at a $1/$2 or $2/$5 table. Two words for one thing are one
 * entry, with the second under `aka`. Where a word is taught isn't written here: it's the first
 * lesson whose `teaches` lists it (`taughtIn`).
 */
import type { ConceptId, GlossaryEntry } from "./types";

export const GLOSSARY: GlossaryEntry[] = [
  // --- Hands and ranges --------------------------------------------------------------------------
  {
    id: "range",
    term: "range",
    short:
      "All the hands someone can have, given what they've done so far. You play against the whole list, not the one hand you're scared of.",
    example:
      "A tight player raises under the gun: big pairs, A-K, A-Q suited, maybe J-J and T-T. That list is his range, and 7-6 isn't on it.",
  },
  {
    id: "combo",
    term: "combo",
    short:
      "One exact pair of cards. A pocket pair can be dealt 6 ways, a suited hand 4 and an offsuit hand 12; cards you can see make those numbers smaller.",
    example:
      "On a king-high flop there are 3 combos of pocket kings left, not 6, because one king is on the board.",
  },
  {
    id: "hand-category",
    term: "hand category",
    short:
      "What your hand is good for against this range: playing for stacks, solid value, thin value, getting to showdown, drawing, or nothing. The same two cards change category when the range in front of them changes.",
    example:
      "Top pair with a good kicker is solid value against a station's calls and only a showdown hand once a nit raises.",
  },
  {
    id: "polar",
    term: "polar",
    short:
      "A betting range made of very strong hands and bluffs, with the middling hands left out. The bettor either has it or has nothing.",
    example:
      "He shoves $180 into $90 on the river. One pair isn't worth that bet to him, so it's a big hand or air.",
  },
  {
    id: "linear",
    term: "linear",
    short:
      "A range that takes the best hands and works straight down with no gap: strong, then good, then decent. It fits when worse hands will call.",
    example:
      "Against a station you re-raise queens, A-K, A-Q and K-Q suited, and leave the 5-4 suited bluffs at home. He calls too much to bluff.",
  },
  {
    id: "merged",
    term: "merged",
    short:
      "Betting medium-strong hands along with the big ones, so worse hands can call and there are few pure bluffs. A linear range, seen on a later street.",
    example:
      "You bet K-J on a K-8-4-2-6 river as well as your sets, because a rec pays with any king and most eights.",
  },
  {
    id: "condensed",
    term: "condensed",
    short:
      "A range that's mostly middling hands: few monsters, not much junk. Players who just call tend to end up here.",
    example:
      "The big blind calls a flop bet and a turn bet on a dry board. Mostly it's one pair: too good to fold, not good enough to raise.",
  },
  {
    id: "capped",
    term: "capped",
    short:
      "Missing the strongest hands, because this player would have played those differently. It's a claim about the person, so check that they really do raise their big hands.",
    example:
      "A reg who re-raises aces and kings just calls your open. His range is capped around jacks and A-Q. A slowplayer making the same call isn't capped.",
  },
  {
    id: "uncapped",
    term: "uncapped",
    short: "Still holding the strongest hands: nothing they've done rules out the top.",
    example:
      "You raised first and he only called. On an ace-high flop you can have aces and A-K. You're uncapped and he probably isn't.",
  },
  {
    id: "nuts",
    term: "nuts",
    short:
      "The best possible hand on this board. People also say “nutted” for hands close enough to it to play for everything.",
    example: "On [Qs 9h 2c] the nuts is pocket queens. When a jack comes on the turn it's K-T.",
  },
  {
    id: "air",
    term: "air",
    short: "A hand with no pair and no real draw: it wins by making them fold, or not at all.",
    example: "You opened A-5 of clubs and the flop is [Kh Js 8h]. That's air.",
  },
  {
    id: "showdown-value",
    term: "showdown value",
    short:
      "Good enough to win sometimes if nobody bets, not good enough to want a big bet called. These hands like small pots.",
    example: "Pocket eights on [Kd 9s 4c]. Bet big and worse folds while better calls.",
  },
  {
    id: "stacks-hand",
    term: "stacks hand",
    aka: [{ id: "stack-hand", term: "stack hand" }],
    short:
      "A hand you're happy to put all of it in with, against this player at this depth. Change the player or the depth and the same two cards stop being one.",
    example:
      "Top two pair with $120 behind against a rec, yes. With $900 behind against a nit who's raising you, no.",
  },
  {
    id: "domination",
    term: "domination",
    short:
      "Two hands share a card and one has the better kicker, so the worse one is often drawing to three outs. The reason pretty offsuit hands lose big pots.",
    example: "You call a nit's raise with K-J and flop a king. He has A-K or K-Q far too often.",
  },
  {
    id: "kicker",
    term: "kicker",
    short: "The side card that settles it when two players have the same pair.",
    example: "On K-8-3 your K-Q beats his K-T on the kicker, unless a ten arrives.",
  },
  {
    id: "overpair",
    term: "overpair",
    short: "A pocket pair higher than anything on the board.",
    example: "Jacks on [9h 6d 2c].",
  },
  {
    id: "set",
    term: "set",
    short:
      "Three of a kind made with a pocket pair. You flop one about one time in eight and a half, and it's well hidden when you do.",
    example: "Pocket fives on [Kc 5d 2s]. A player with A-K rarely sees it coming.",
  },
  {
    id: "trips",
    term: "trips",
    short:
      "Three of a kind with a pair on the board and one card in your hand. Easier to see coming than a set, and your kicker can matter.",
    example: "K-9 on [9h 9c 4d]. A-9 has you out-kicked.",
  },
  {
    id: "suited-connector",
    term: "suited connector",
    short:
      "Two cards in a row in the same suit. They rarely flop a finished hand, so they want deep stacks, a cheap price and somebody who pays.",
    example: "7-6 of hearts with $400 behind is a fine call of $10. With $60 behind it isn't.",
  },
  {
    id: "blocker",
    term: "blocker",
    short:
      "A card in your hand that makes theirs less likely. It's a tiebreaker between close plays, not a reason to do something wild.",
    example:
      "Three spades out and you hold the [As]: nobody else has the ace-high flush, so a big bluff looks a little better.",
  },
  {
    id: "unblock",
    term: "unblock",
    short:
      "Not holding the cards you want them to have. When bluffing, it's good if your cards leave their folding hands alone.",
    example:
      "You bluff a missed-flush river. Holding two hearts yourself is bad news: the hands you wanted him to fold were heart draws.",
  },

  // --- Equity and price --------------------------------------------------------------------------
  {
    id: "equity",
    term: "equity",
    short:
      "Your share of the pot if all the cards came out now with no more betting. Against a range, it's the average over all the hands in it.",
    example:
      "You have a flush draw with one card to come and nine clean outs. Nine of the 46 cards you can't see get there: about 20%.",
  },
  {
    id: "realize-equity",
    term: "realize equity",
    short:
      "Actually getting to showdown, or getting paid, often enough to collect your equity. Position, initiative and nut potential help; being pushed off your hand doesn't.",
    example:
      "Q-7 offsuit has over 30% against a decent range from the big blind, then folds most flops. It collects a lot less than 30%.",
  },
  {
    id: "out",
    term: "out",
    short:
      "A card still in the deck that makes your hand the best one. Count it only if it does that against the hands they really have.",
    example:
      "A gutshot has four outs. If one of them also puts a third heart on the board, call it three and a bit.",
  },
  {
    id: "clean-out",
    term: "clean out",
    short:
      "An out that wins when it comes. A dirty one improves you and improves somebody else more.",
    example:
      "On [Th 9h 2s] with [Qc Js], the [Kh] makes your straight and somebody's flush. The other three kings are cleaner.",
  },
  {
    id: "rule-of-2-and-4",
    term: "rule of 2 and 4",
    short:
      "Outs times two is your rough chance with one card to come; times four with two to come, if you'll see both. Times two comes out a touch low. Times four is good for ordinary draws and runs well high on big ones.",
    example:
      "Nine outs with one card to come: 18% by the rule, nearly 20% really. Fifteen outs on the flop: 60% by the rule, 54% really.",
  },
  {
    id: "pot-odds",
    term: "pot odds",
    aka: [{ id: "price", term: "price" }],
    short:
      "The price of a call: what you put in, divided by the pot after you've put it in. If your equity beats that number and nothing else happens, call.",
    example: "He bets $50 into $100. You pay $50 for a $200 pot, so you need 25%.",
  },
  {
    id: "implied-odds",
    term: "implied odds",
    short:
      "The extra money you expect to win on later streets when you hit. They need two things: chips behind, and someone who pays.",
    example:
      "He bets $20 to make the pot $60 and you have a gutshot on the turn: 4 outs in 46. You need to win about $150 more on the river when it comes.",
  },
  {
    id: "reverse-implied-odds",
    term: "reverse implied odds",
    short:
      "The extra money you expect to lose when you hit and still have the second-best hand. The curse of weak kickers and small flushes.",
    example: "K-T offsuit against a tight raiser: flop a king, win a small one, lose a big one.",
  },
  {
    id: "fold-equity",
    term: "fold equity",
    short:
      "What a bet earns from the times they fold. It depends on them and not on you: some players hand it over and some don't have any to give.",
    example:
      "You shove a flush draw. Against a reg with one pair you win some right there; against a station you just have a flush draw.",
  },
  {
    id: "ev",
    term: "EV",
    short:
      "Expected value: what a play makes on average if you could run it thousands of times. The aim is the highest one, not the play that wins most often.",
    example:
      "A $100 bluff into $100 that works 60% of the time and loses the rest makes $20 on average: $60 won, $40 lost.",
  },
  {
    id: "break-even",
    term: "break-even point",
    short:
      "How often something has to work before it makes money. For a bluff with no outs it's the bet divided by the bet plus the pot.",
    example: "A half-pot bluff has to work one time in three. A pot-sized one, half the time.",
  },
  {
    id: "equity-denial",
    term: "equity denial",
    aka: [{ id: "protection", term: "protection" }],
    short:
      "Betting so hands with a chance have to fold before they get there. Only worth it if you can name the hands that would fold.",
    example:
      "Nines on [8d 5c 2h]: a bet folds Q-J, which had six outs to beat you. Against someone who doesn't fold Q-J, it denies nothing and you're betting for value.",
  },
  {
    id: "variance",
    term: "variance",
    short:
      "How far results swing around the average. It's why one night says little about whether you played well.",
    example:
      "Get it in as an 80% favorite five times and you'll still lose at least one about two times in three.",
  },

  // --- Stacks and geometry -----------------------------------------------------------------------
  {
    id: "effective-stack",
    term: "effective stack",
    short: "The smaller of the two stacks: the most you can win from, or lose to, this one player.",
    example: "You have $900, he has $180. You're playing $180 poker.",
  },
  {
    id: "straddle-depth",
    term: "straddle depth",
    aka: [{ id: "effective-in-straddles", term: "effective in straddles" }],
    short:
      "How deep you are counted in straddles instead of big blinds. The straddle is the real blind that hand, so it's the number that tells you how to play.",
    example: "$300 at $1/$2 is 150 big blinds. Someone puts out $4 and it's 75.",
  },
  {
    id: "side-pot",
    term: "side pot",
    short:
      "When somebody is all in for less, the money past what they put in goes in a second pot. They can't win it; only the players still betting can.",
    example:
      "One player is all in for $60 and two of you keep going. What you two bet now is between you two.",
  },
  {
    id: "match-the-stack",
    term: "match the stack",
    short:
      "The rule at our table that lets you buy in for as much as the biggest stack has. It means the game can get much deeper than the usual buy-in, all at once.",
    example:
      "Most people sat down with $200. Somebody has run it up to $900, so the next person in can have $900 too.",
  },
  {
    id: "spr",
    term: "SPR",
    short:
      "Stack-to-pot ratio: the effective stack divided by the pot, usually measured on the flop. Low means one good pair can play for everything; high means it can't.",
    example:
      "$190 behind and $21 in the middle is an SPR of 9. A re-raised pot with $160 behind and $80 in it is 2.",
  },
  {
    id: "deep",
    term: "deep",
    short:
      "Lots of big blinds behind, say 150 or more. Position, implied odds and the nuts all matter more, and one pair matters less.",
    example:
      "At $2/$5 with $1,500 each, A-A is still the best hand and still not one to put $1,500 in with on [Jh Th 8c].",
  },
  {
    id: "commitment",
    term: "commitment",
    short:
      "The point where folding later would be a mistake against most of what they have. Work out where it is before you bet, not after they shove.",
    example:
      "Pot $120, $130 behind. Bet $80 and you're calling the last $50 with nearly anything you bet.",
  },
  {
    id: "geometric",
    term: "geometric sizing",
    short:
      "Betting the same share of the pot on each street so the last bet is all in. It gets stacks in without one huge bet at the end.",
    example:
      "$20 pot, $260 behind on the flop: bet the pot three times ($20, $60, $180) and it's all in.",
  },
  {
    id: "pot-control",
    term: "pot control",
    short:
      "Checking or calling to keep the pot the size your hand deserves. Overused with good hands against players who'd have paid.",
    example: "Pocket tens on [Qc 7d 3s]: bet the flop, check the turn, decide on the river.",
  },
  {
    id: "set-mining",
    term: "set mining",
    short:
      "Calling before the flop with a small pair, mostly to flop a set. You miss seven times in eight, so it needs a lot behind and an opponent who pays off.",
    example: "Fours against a nit's $15 raise with $400 behind, sure. With $90 behind, no.",
  },

  // --- Boards ------------------------------------------------------------------------------------
  {
    id: "board-texture",
    term: "board texture",
    short:
      "How the community cards fit together: high or low, paired, suited, connected. It decides how many hands connected and how safe a lead is.",
    example: "[Kc 7d 2s] and [Jh Th 8c] are both three cards. They're different games.",
  },
  {
    id: "wet",
    term: "wet",
    short:
      "A board with lots of draws and strong hands around: suited, connected, or both. More people have a reason to stay.",
    example: "[Jh Th 8c]: flush draws, straight draws, pair and a draw, and Q-9 got there.",
  },
  {
    id: "dry",
    term: "dry",
    short: "A board with few draws. You either hit it or you didn't.",
    example:
      "[Kc 7d 2s]: no flush draw, no open-ender. Kings, sevens, a few sets, and lots of nothing.",
  },
  {
    id: "static",
    term: "static",
    short:
      "A board where the best hand now is likely to be best on the river, so there's less hurry to bet.",
    example: "Top pair on [Ad 7c 2h] doesn't fear many turn cards.",
  },
  {
    id: "dynamic",
    term: "dynamic",
    short:
      "A board where the next card can change who's ahead. Good hands want their money in sooner.",
    example:
      "Pocket tens on [9h 8h 5c]: any heart, any overcard, any six or seven, and you're less sure.",
  },
  {
    id: "rainbow",
    term: "rainbow",
    short: "A flop of three different suits, so nobody has a flush draw yet.",
    example: "[Qs 8d 3c].",
  },
  {
    id: "monotone",
    term: "monotone",
    short:
      "A flop all in one suit. Flushes are already out there, and one big card of the suit is worth a lot.",
    example: "[Kd 8d 4d] and you hold [Ac Ah]. Nice hand. No diamond, though.",
  },
  {
    id: "paired-board",
    term: "paired board",
    short:
      "A board with two of the same rank. Fewer people can have hit it, which makes small bets work well and big raises scary.",
    example: "[8c 8d 3h]: anyone without an eight, a three or a pocket pair has nothing.",
  },
  {
    id: "brick",
    term: "brick",
    aka: [{ id: "blank", term: "blank" }],
    short: "A card that changes nothing: no draw comes in, no overcard, no pair that matters.",
    example: "The [2c] on a [Qh Th 7s] flop. Whoever was ahead probably still is.",
  },
  {
    id: "scare-card",
    term: "scare card",
    short:
      "A card that makes good hands feel worse, like an ace or the third heart. It's a bluffing card only against someone who notices.",
    example:
      "You both have nothing on 9-6-2 and the turn is an ace. The raiser can bet that; a caller has a harder time selling it.",
  },
  {
    id: "overcard",
    term: "overcard",
    short: "A card higher than the ones on the board, or a board card higher than your pair.",
    example: "Pocket jacks on [Qd 8s 3c]: the queen is an overcard to your pair.",
  },
  {
    id: "runout",
    term: "runout",
    short: "The turn and river cards, taken together.",
    example: "[Ks 8s 4d], then the [Js], then the [9s]. That runout was kind to the draws.",
  },

  // --- Draws -------------------------------------------------------------------------------------
  {
    id: "flush-draw",
    term: "flush draw",
    short:
      "Four cards of one suit with a card or two to come. Nine outs, about 35% by the river from the flop.",
    example: "[Ah 6h] on [Kh 9h 3c]. The ace makes it the best one.",
  },
  {
    id: "open-ender",
    term: "open-ender",
    short: "Four cards in a row that either end completes. Eight outs, about 31% from the flop.",
    example: "J-T on [Qs 9h 2c]: kings and eights.",
  },
  {
    id: "gutshot",
    term: "gutshot",
    short: "A straight draw missing one rank in the middle. Four outs, about 9% on each card.",
    example: "8-7 on [Jh Ts 3c]: only a nine helps, and Q-8 or K-Q may like it more.",
  },
  {
    id: "backdoor",
    term: "backdoor draw",
    short:
      "A flush or straight draw that needs both the turn and the river. Small on its own (a flush is about 4%), useful as a reason to pick this hand to bet over a similar one.",
    example: "[Ah 5h] on [Kh 8c 3d]: no draw yet, but any heart on the turn gives you one.",
  },
  {
    id: "draw",
    term: "draw",
    short:
      "A hand that isn't much yet and gets good if the right card comes. Count the cards that help, then ask what it costs to wait for one.",
    example: "[8s 7s] on [Ts 6s 2d]: any spade makes a flush, any nine a straight.",
  },
  {
    id: "nut-draw",
    term: "nut draw",
    short:
      "A draw to the best possible hand, so when it comes in you're not paying off somebody's bigger one. The deeper you are, the more that's worth.",
    example: "[Ah 6h] on [Kh 9h 3c]. If a heart comes, nobody has a better flush.",
  },
  {
    id: "combo-draw",
    term: "combo draw",
    short:
      "Two draws at once, or a pair and a draw. Often a favorite over one pair on the flop, so it's happy to get the money in.",
    example: "[Jh Th] on [Qh 9h 2c]: fifteen cards make a straight or a flush.",
  },
  {
    id: "semi-bluff",
    term: "semi-bluff",
    short:
      "A bet with a hand that's probably behind now and has outs. It wins when they fold and sometimes when they don't.",
    example:
      "Raising [8s 7s] on [Ts 6s 2d]. A fold is great; a call still leaves you plenty of cards.",
  },

  // --- Positions ---------------------------------------------------------------------------------
  {
    id: "position",
    term: "position",
    short: "Where you act in the order. The later you act, the more you know when you decide.",
    example:
      "On the button you see what everyone does on the flop, turn and river before putting in a chip.",
  },
  {
    id: "in-position",
    term: "in position",
    short:
      "Acting after your opponent on the flop, turn and river. You get free cards, cheap showdowns and the last word on the pot's size.",
    example: "You're on the button, the big blind calls. He checks and you choose.",
  },
  {
    id: "out-of-position",
    term: "out of position",
    short:
      "Acting first after the flop. You decide with less information, so you play fewer hands and use the check more.",
    example: "You call a raise from the small blind. Now you're first on three streets in a row.",
  },
  {
    id: "initiative",
    term: "initiative",
    short: "Having made the last raise. People check to you, which is an invitation and not a law.",
    example: "You raised, two called. Both check the flop to you: that's initiative.",
  },
  {
    id: "blinds",
    term: "blinds",
    short:
      "The forced bets the two seats left of the button post before the cards. They act last before the flop and first after it.",
    example: "At $1/$2 folding round costs you $3 each orbit.",
  },
  {
    id: "straddle",
    term: "straddle",
    short:
      "A voluntary blind bet of twice the big blind, posted before the cards. It buys the last word before the flop and halves how deep everyone is.",
    example:
      "Under the gun puts out $4 at $1/$2. Your $200 was 100 big blinds; now it plays like 50.",
  },
  {
    id: "closing-the-action",
    term: "closing the action",
    short: "Being the last to decide, so your call can't be raised behind you.",
    example:
      "Somebody makes it $10, two call, and you're in the big blind. Your $8 sees a flop for sure.",
  },

  // --- Before the flop ---------------------------------------------------------------------------
  {
    id: "open-raise",
    term: "open raise",
    short: "The first raise before the flop, when nobody has come in or people have only limped.",
    example:
      "At $1/$2 live, folded to you in the hijack: $8 to $12, depending on what your table calls.",
  },
  {
    id: "limp",
    term: "limp",
    short:
      "Just calling the big blind instead of raising. In most live games it means a wide, medium range and somebody who wants to see a flop.",
    example:
      "Two limps and you have A-J on the button. They've told you they don't love their hands.",
  },
  {
    id: "overlimp",
    term: "overlimp",
    short:
      "Limping after somebody already has. It's cheap, it goes multiway, and it wants a hand that can make something big.",
    example:
      "Three limps to you on the button with [6h 5h]. $2 to see a flop with everybody is a fair deal.",
  },
  {
    id: "isolation",
    term: "isolation raise",
    short:
      "Raising a limper to play a pot alone with them, preferably with the button. Bigger than a normal open, because you want the others gone.",
    example: "The whale limps for $2 and you make it $15 from the cutoff with K-J suited.",
  },
  {
    id: "cold-call",
    term: "cold call",
    short:
      "Calling a raise when you have nothing in yet. It keeps weaker hands in and also lets the players behind you in, or lets them squeeze.",
    example: "The hijack makes it $10 and you call on the button with pocket sevens.",
  },
  {
    id: "flat",
    term: "flat",
    short:
      "Just calling a bet or a raise where you could have raised. What somebody would have raised with is mostly missing from their flats.",
    example:
      "He flats your $35 re-raise. He'd have put in more with aces, so take most of those out.",
  },
  {
    id: "3-bet",
    term: "3-bet",
    short:
      "The re-raise: the blind is the first bet, the open the second, this the third. From many live players it's aces, kings and not much else.",
    example: "He opens $10, you make it $35.",
  },
  {
    id: "4-bet",
    term: "4-bet",
    short: "A raise of the re-raise. In a live game believe it until somebody shows you otherwise.",
    example: "$10, $35, and he makes it $100. Your A-Q was a good hand two raises ago.",
  },
  {
    id: "cold-4-bet",
    term: "cold 4-bet",
    short:
      "The fourth bet from somebody who had nothing in the pot yet. They've watched a raise and a re-raise and still want more.",
    example:
      "$10, $35, and the player in the small blind, quiet all night, makes it $90. Believe them.",
  },
  {
    id: "min-raise",
    term: "min-raise",
    short:
      "The smallest raise the rules allow: it adds as much as the last raise did. After the flop, from most live players, it's a strong hand asking to be called.",
    example: "Blinds $1/$2 and an open to $10. That added $8, so the smallest re-raise is $18.",
  },
  {
    id: "squeeze",
    term: "squeeze",
    short:
      "Re-raising after a raise and one or more calls. The callers are usually capped, and there's more in the middle already.",
    example: "A loose player opens $10, two call, and you make it $55 in the big blind with A-K.",
  },
  {
    id: "dead-money",
    term: "dead money",
    short:
      "Chips in the pot from people who've folded, or who won't fight for them. It pays you to take a pot down, and it makes your price a bit better.",
    example:
      "$10 and two calls, you squeeze and the callers fold. Their $20 is yours if the raiser goes too.",
  },
  {
    id: "single-raised-pot",
    term: "single-raised pot",
    short:
      "One raise before the flop, and at least one call. Ranges are wide and stacks are deep for the pot.",
    example:
      "$10 and one caller from the blinds at $1/$2: about $21 in the middle and $190 behind.",
  },
  {
    id: "3-bet-pot",
    term: "3-bet pot",
    short:
      "A pot that was re-raised before the flop. Narrower ranges and a low SPR, so good pairs play for stacks more easily.",
    example: "$35 each and $165 behind: an SPR a little over 2.",
  },
  {
    id: "4-bet-pot",
    term: "4-bet pot",
    aka: [{ id: "four-bet-pot", term: "four-bet pot" }],
    short:
      "A pot raised four times before the flop. Hardly any hands get there and there's usually about one bet left, so most decisions were made before the flop.",
    example:
      "$95 each at $1/$2 with $105 behind: about $193 in the middle, and the SPR is near a half.",
  },
  {
    id: "bomb-pot",
    term: "bomb pot",
    short:
      "Everybody antes and there's no betting before the flop. Nobody chose to play their cards, so everyone can have anything, and one pair is worth very little.",
    example: "Six of us put in $10. It's a $60 pot on the flop and somebody has seven-deuce.",
  },

  // --- Betting after the flop --------------------------------------------------------------------
  {
    id: "c-bet",
    term: "c-bet",
    short:
      "A continuation bet: the preflop raiser bets the flop too. Good when the board helps you or they fold a lot; a habit otherwise.",
    example: "You raise, one call, [Kc 7d 2s] and he checks. $8 into $21 does the job.",
  },
  {
    id: "range-bet",
    term: "range bet",
    short:
      "Betting everything you'd have here, usually small. It takes two things: a board that's much better for you than for them, and a person who folds the hands that missed it.",
    example:
      "Button against a reg in the big blind on [Ad Kc 5s]: a third of the pot with the good hands and the bad ones. Against a station, bet the good ones and save the rest.",
  },
  {
    id: "barrel",
    term: "barrel",
    short:
      "Another bet on the next street after betting the last one. Pick turns that make their hands worse or yours better.",
    example:
      "You bet a [9c 6d 2s] flop, he calls, and the turn is the [Kh]. His nines just got nervous: barrel.",
  },
  {
    id: "stab",
    term: "stab",
    short: "A bet at a pot nobody seems to want, usually after it's checked to you.",
    example:
      "The raiser checks the flop and you bet $12 into $25 with nothing much. It only has to work a third of the time.",
  },
  {
    id: "probe",
    term: "probe bet",
    short:
      "Betting the turn first to act, after the raiser checked the flop back. He told you something by not betting.",
    example:
      "You check from the big blind, the button checks behind, and you lead the turn for $15 into $21.",
  },
  {
    id: "donk-bet",
    term: "donk bet",
    aka: [{ id: "lead", term: "lead" }],
    short:
      "Betting into the player who raised last, before they get to act. From most live players it's a real pair that's afraid of the next card, so note who does it with what.",
    example: "You raise, the big blind calls and then bets $10 into $21 on [9h 8h 4c].",
  },
  {
    id: "delayed-c-bet",
    term: "delayed c-bet",
    short:
      "The raiser checks the flop and bets the turn instead. Works well when they check twice.",
    example: "You check back [9s 8s 6d] with A-K, he checks the [2c] turn, and you bet.",
  },
  {
    id: "check-raise",
    term: "check-raise",
    short:
      "Checking, then raising when they bet. On the turn or river in a live game it's rarely a bluff.",
    example:
      "A quiet player checks, you bet $30, he makes it $110. Two pair or better until proven otherwise.",
  },
  {
    id: "float",
    term: "float",
    short:
      "Calling a bet with a weak hand, planning to take the pot later. It needs position and somebody who gives up.",
    example: "He bets [Kd 7s 4c], you call with Q-J on the button, he checks the turn, you bet.",
  },
  {
    id: "block-bet",
    term: "block bet",
    short:
      "A small bet from first position on the river, to get called by worse and to avoid facing a bigger one. Some players will read it as weak and raise.",
    example: "$20 into $90 with second pair, hoping to skip the part where he bets $75.",
  },
  {
    id: "overbet",
    term: "overbet",
    short:
      "A bet bigger than the pot. Best when you can have the nuts and they can't, or when they simply don't look at the size.",
    example: "$60 in the middle, the whale has called twice, you have the straight. Bet $120.",
  },
  {
    id: "bet-sizing-tell",
    term: "sizing tell",
    short:
      "When someone's bet size says what they have, because they size by how they feel about their hand.",
    example: "A rec who bets $10 with draws and $40 with top pair has stopped keeping secrets.",
  },
  {
    id: "giving-rope",
    term: "giving rope",
    short:
      "Checking or calling with a strong hand so an aggressive player can keep betting worse ones. It needs someone who really does bet when you don't.",
    example: "The maniac bets the flop and turn into your set. Raising ends the fun. Call.",
  },
  {
    id: "slowplay",
    term: "slowplay",
    short:
      "Playing a big hand quietly. It costs money against players who'd call a bet anyway, which is most of them.",
    example:
      "You check a flopped set to the station. He'd have called $20. He checks too. You made nothing.",
  },
  {
    id: "fast-play",
    term: "fast-play",
    short:
      "Betting and raising a big hand straight away. It's the normal way to get paid by people who call, and it charges the draws.",
    example:
      "You flop a set against the station and bet $20 into $25. No games. They were calling anyway.",
  },
  {
    id: "inducing",
    term: "inducing",
    aka: [{ id: "induce", term: "induce" }],
    short:
      "Checking or betting small so they'll bet or raise with something worse. It only works on somebody who does that; everyone else says thank you and checks.",
    example:
      "You check the river with a full house because the maniac hasn't let a check go by all night.",
  },
  {
    id: "free-card",
    term: "free card",
    short: "A next card nobody had to pay to see, because the street was checked through.",
    example: "You check back a flush draw on the button and get a look at the turn for $0.",
  },

  // --- Why you bet -------------------------------------------------------------------------------
  {
    id: "value-bet",
    term: "value bet",
    short:
      "A bet you want called, because more than half the hands that call are worse than yours.",
    example: "K-Q on [Ks 8d 4c] against a rec: K-J, K-T, eights and pocket nines all pay.",
  },
  {
    id: "value-target",
    term: "value target",
    aka: [{ id: "target", term: "target" }],
    short:
      "The worse hands you're betting for. Name them first; the size that gets the most from them is your size.",
    example: "On a K-8-4-2-2 river with K-Q, the targets are K-J, K-T and 9-9. What do those call?",
  },
  {
    id: "thin-value",
    term: "thin value",
    short:
      "A value bet that's only a little ahead of the hands that call. Thin is about how often you're good, not how small you bet.",
    example: "Second pair on the river against a station who's called with ace-high tonight. Bet.",
  },
  {
    id: "thick-value",
    term: "thick value",
    short:
      "A value bet well ahead of the hands that call. Plenty of worse ones pay, so the question is how much, not whether.",
    example: "A set of kings on [Ks 8d 4c Jh] against someone who won't fold a king or a jack.",
  },
  {
    id: "bluff",
    term: "bluff",
    short:
      "A bet that makes money when better hands fold. Before you fire, name the better hands and ask if this player lets go of them.",
    example:
      "Busted spades on a scary river against a reg who can fold one pair. Against a station, give up.",
  },
  {
    id: "bluff-catcher",
    term: "bluff-catcher",
    short:
      "A hand that beats bluffs and loses to value bets, so how pretty it is doesn't matter. The question is how often this player bluffs.",
    example:
      "Q-J on [Qd 9s 5h 5c 2d] facing a pot-sized river bet. Against a nit it's a fold; against a maniac, a call.",
  },
  {
    id: "hero-call",
    term: "hero call",
    short: "Calling a big bet with a hand that only beats a bluff. Great story, expensive hobby.",
    example: "Third pair for $140 because “he looked weak”.",
  },
  {
    id: "elastic",
    term: "elastic",
    short:
      "Hands (or people) whose answer changes with the size: they call small and fold to big. Against these, size is a real choice.",
    example: "Second pair calls $15 and folds to $45. It's worth finding the most it will pay.",
  },
  {
    id: "inelastic",
    term: "inelastic",
    short:
      "Hands (or people) whose answer doesn't change with the size. If they'll call anyway, bet more; if they'll fold anyway, bluff for less.",
    example:
      "A flush draw on the flop against a station: he calls $15 and he calls $40. Charge him $40.",
  },
  {
    id: "bluff-to-value",
    term: "bluff-to-value ratio",
    short:
      "How many bluffs sit beside the value bets. In theory bigger bets carry more bluffs; in live games big river bets usually carry fewer.",
    example:
      "A balanced pot-sized river bet is one bluff for each two value hands. Your nit's is none for each ten.",
  },

  // --- Whose board it is -------------------------------------------------------------------------
  {
    id: "range-advantage",
    term: "range advantage",
    short:
      "Your whole range has more equity here than theirs. It's a reason to bet often, not a reason to bet big.",
    example:
      "You raised, the big blind called, and the flop is [Kc Qd 4s]. Hand for hand, you've hit that harder than they have.",
  },
  {
    id: "nut-advantage",
    term: "nut advantage",
    short:
      "You have more of the very best hands than they do. That's what makes big bets work, even when the average is about even.",
    example:
      "On [Ac Kd 7s] the raiser can have aces, kings and A-K. A caller who would have re-raised those can't, so the raiser can bet big.",
  },
  {
    id: "multiway",
    term: "multiway",
    short:
      "Three or more players in the pot. Someone has something more often, so bluff less, and want a better hand before you put in big money.",
    example:
      "$10 and four callers. Your overpair is still good on a low flop, but a raise and a call is a different story.",
  },
  {
    id: "heads-up",
    term: "heads-up",
    short:
      "Two players in the pot, or at the table. Pairs go up in value and pressure works better.",
    example: "Everyone folds but the big blind: now ace-high is a hand.",
  },

  // --- Strategy ----------------------------------------------------------------------------------
  {
    id: "exploit",
    term: "exploit",
    short:
      "Moving away from the balanced play on purpose, because this player makes a particular mistake. It wins more against them and would lose to someone who noticed.",
    example:
      "Bluffing the station zero percent of the time. A solver would be horrified. He won't notice.",
  },
  {
    id: "counter-adjust",
    term: "counter-adjust",
    short:
      "Changing back because they've noticed what you were doing and changed first. Most players at a friendly table don't bother, so wait till you see it.",
    example:
      "You've bluffed the reg off three big pots. Tonight they called the fourth. Go back to having it.",
  },
  {
    id: "baseline",
    term: "baseline",
    short:
      "What you do when you know nothing about somebody. A decent, ordinary way to play that you leave as soon as you have a reason to.",
    example: "A stranger sits down. Open your usual hands, bet your good ones, and watch.",
  },
  {
    id: "gto",
    term: "GTO",
    short:
      "Game theory optimal: a strategy that can't be taken advantage of, whatever they do. A good answer when you know nothing; a small one when you know somebody's leak.",
    example:
      "It would call the nit's river shove some of the time. You've seen six of those shoves and six sets, so you fold.",
  },
  {
    id: "balance",
    term: "balanced",
    short:
      "Having enough bluffs and enough value in the same line that your bet gives nothing away. You need it against people who are paying attention.",
    example:
      "Your group has played together for years. They know whether you ever bluff the river.",
  },
  {
    id: "mdf",
    term: "MDF",
    short:
      "Minimum defense frequency: how much you'd have to keep playing so that a bluff with any two cards doesn't profit. It's pot ÷ (pot + bet), and it only matters if they're bluffing enough.",
    example:
      "He bets $50 into $100, so MDF says continue with 67%. If he's a nit, continue with your good hands and feel fine.",
  },
  {
    id: "population-read",
    term: "population read",
    short:
      "What most players in your kind of game do in a spot. Your starting guess until this person shows you something different.",
    example:
      "Live $1/$2 players don't bluff-raise rivers often enough. So a big raise there means what it says.",
  },
  {
    id: "read",
    term: "read",
    short:
      "Something you believe about how a player acts, and how sure you are. Seen it twice beats heard about it, and both beat “he looks the type”.",
    example:
      "He's checked back top pair on the river twice tonight. So when he bets, he has better than that.",
  },
  {
    id: "tendency",
    term: "tendency",
    short:
      "Something a person does more often than most people would. It leans the odds; it isn't a promise about this hand.",
    example:
      "They stab at most pots that get checked to them. So plan for a bet when you check, and don't count on it.",
  },
  {
    id: "tell",
    term: "tell",
    short:
      "Something in how a person acts, talks or bets that says what they have. The good ones are about this person, and you've seen them come true.",
    example:
      "He reaches for his chips before you've finished checking. The last two times he did that, he had it.",
  },
  {
    id: "node",
    term: "node",
    short:
      "One exact decision in a hand: this street, facing this action. People have leaks at nodes, not all over.",
    example: "He's loose before the flop and honest on the river. Two nodes, two reads.",
  },
  {
    id: "leak",
    term: "leak",
    short: "A mistake somebody makes again and again. Find theirs, fix yours.",
    example: "Calling river raises “to see it”. At $80 a look, that's a leak.",
  },
  {
    id: "overfold",
    term: "overfold",
    short:
      "Folding more than the price says you should. Fine against someone who doesn't bluff; an open door against someone who does.",
    example: "A reg folds one pair whenever the turn bet is big. Start making big turn bets.",
  },
  {
    id: "underbluff",
    term: "underbluff",
    short:
      "Bluffing less often than a balanced player would in the same spot. The commonest leak on live rivers, and the reason your good folds are good.",
    example:
      "He bets $150 into $150 on the river. You need 33% and he's bluffing maybe one time in ten.",
  },
  {
    id: "tilt",
    term: "tilt",
    short: "Playing worse because of how you feel, usually after losing one you thought you'd won.",
    example:
      "He lost with aces ten minutes ago and has raised six hands in a row. That's a new player in the same seat.",
  },
  {
    id: "table-image",
    term: "image",
    short:
      "What the others think you're up to. It only matters with players who are thinking about you, and most are thinking about their cards.",
    example: "You've shown two bluffs. The next big value bet gets a very happy call.",
  },
  {
    id: "showdown",
    term: "showdown",
    short:
      "Turning the cards over at the end. The most honest information at the table, and it's free.",
    example:
      "He shows A-T after calling a raise from up front. Write that down somewhere in your head.",
  },
  {
    id: "line",
    term: "line",
    short: "The order of actions somebody took through a hand, read as one story.",
    example:
      "Call, call, then a big raise on a river that changed nothing. What does that line usually mean from him?",
  },

  // --- People ------------------------------------------------------------------------------------
  {
    id: "hero",
    term: "hero",
    short: "You, in a hand we're talking about.",
    example: "“Hero has jacks in the cutoff” means those jacks are yours.",
  },
  {
    id: "villain",
    term: "villain",
    short: "Your opponent in a hand we're talking about. Usually a nice person.",
    example: "“Villain checks.” That's your friend across the table, checking.",
  },
  {
    id: "nit",
    term: "nit",
    short:
      "Plays few hands and puts in big money only with big ones. Steal their blinds, believe their raises, and don't expect three streets from one pair.",
    example: "Folds for an hour, then makes it $25 over your $10. Your A-J is no good.",
  },
  {
    id: "reg",
    term: "reg",
    short:
      "A regular who knows what they're doing: sensible ranges, position, some bluffs, some folds. The one player here whose fold button works, so pressure and stories mean something.",
    example:
      "He'll call the flop with second pair and fold it to a big turn bet, because that's what he read you should do.",
  },
  {
    id: "rec",
    term: "rec",
    short:
      "A recreational player, here for the evening: too many hands, too many calls before the flop, fairly honest after it. Bet your good hands and don't get fancy.",
    example:
      "Limps K-7 suited, calls your raise, calls one bet with a seven, and tells you when he has better by raising.",
  },
  {
    id: "fish",
    term: "fish",
    short:
      "Someone who loses more than most, by calling too much or playing too much. We say rec, station or whale, because the kind of mistake is what tells you what to do.",
    example: "“He's a fish” isn't a plan. “He calls river bets with bottom pair” is.",
  },
  {
    id: "station",
    term: "station",
    short:
      "A calling station: calls far too much and seldom raises. Bet more hands for value, bet them bigger, and put the bluffs away.",
    example:
      "Three streets with K-T on [Kd 8c 4s 6h 2d]. He shows you 8-7 and says he had to see it.",
  },
  {
    id: "whale",
    term: "whale",
    short:
      "Plays most hands for real money and doesn't much mind losing it. Get in pots with them, in position, and bet your good hands big.",
    example:
      "Straddles, calls $40 cold with J-4 suited, and has $1,100 behind. Play this pot with a real hand.",
  },
  {
    id: "maniac",
    term: "maniac",
    short:
      "Raises and bets far too often, with far too much. Your middling hands become calls, and your big ones want to let them keep going.",
    example:
      "He's fired three streets four times tonight and shown air twice. Top pair isn't folding.",
  },
  {
    id: "trapper",
    term: "trapper",
    short:
      "Somebody who plays their big hands quietly and lets you do the betting. Their checks and calls can be anything, so their quiet lines need more respect than most people's.",
    example:
      "She called the flop and turn, then showed a flopped set. Next time she only calls, slow down.",
  },
  // --- Our game ----------------------------------------------------------------------------------
  {
    id: "bounty",
    term: "bounty",
    short:
      "Our side game: win enough hands in a row and everyone in the hand pays you, and again for each win after that. Past the first one, a win only counts if you show it. Somebody one short of it has a reason to play that isn't their cards.",
    example:
      "Three in a row pays $5 a head. Your friend has two and calls your raise with [9c 4d].",
  },
  {
    id: "run-it-twice",
    term: "run it twice",
    short:
      "With everyone all in and cards to come, deal the rest of the board two times and split the pot, half for each. It doesn't change what you win on average, only how wild the night is.",
    example:
      "You're all in with a flush draw for a $400 pot. Hit on one of the two boards and you get $200.",
  },
];

/** The entry an id is about: its own, or the one it's another word for (`aka`), as `term` says it. */
export function glossaryEntry(
  id: ConceptId,
  glossary: readonly GlossaryEntry[] = GLOSSARY,
): { entry: GlossaryEntry; term: string } | null {
  for (const entry of glossary) {
    if (entry.id === id) return { entry, term: entry.term };
    const other = entry.aka?.find((a) => a.id === id);
    if (other) return { entry, term: other.term };
  }
  return null;
}
