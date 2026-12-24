import { type HandView, type Random, randomBelow } from "@home-game/dealer";

/**
 * How long a bot takes, in milliseconds. It's picked before the bot has looked at its cards, from
 * what everybody can see: a big decision takes anyone longer, and now and then somebody just takes
 * a while. So the clock never tells you anything about the hand.
 */
export function thinkTime(view: HandView, random: Random): number {
  const o = view.options;
  if (o?.kind !== "bet") return 900;
  const roll = () => randomBelow(random, 1000) / 1000;
  const preflop = view.boards.every((b) => b.length === 0);
  // Share of the pot it costs, and of what they have.
  const price = o.toCall / Math.max(1, view.potTotal);
  const stack = o.toCall / Math.max(1, o.allInTo);
  let ms = (preflop ? 520 : 850) + roll() * (preflop ? 700 : 1_100);
  if (!preflop) ms += Math.min(1, price) * 1_300 * roll();
  ms += Math.min(1, stack * 2) * 2_600 * roll();
  if (roll() < 0.09) ms += 700 + 1_500 * roll();
  return Math.round(Math.min(ms, 6_500));
}
