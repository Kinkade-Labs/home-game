import type { HandModifier, HandPlan } from "./types";

export interface BombPotOptions {
  /** What everyone antes, in cents. */
  ante: number;
  /** Two boards: the pot splits between them. */
  doubleBoard: boolean;
}

/**
 * A bomb pot: everyone antes, there's no preflop betting (the first betting round before any board
 * card is dropped), and optionally the hand runs on two boards. Only for games with a board.
 */
export const BOMB_POT: HandModifier<BombPotOptions> = {
  id: "bomb-pot",
  name: "Bomb pot",
  appliesTo: (gameType) => gameType.steps.some((step) => step.kind === "deal-board"),
  apply(plan: HandPlan, options: BombPotOptions): HandPlan {
    const firstBoard = plan.steps.findIndex((step) => step.kind === "deal-board");
    const steps = plan.steps.filter((step, index) => !(step.kind === "bet" && index < firstBoard));
    return {
      ...plan,
      steps,
      boards: options.doubleBoard ? 2 : 1,
      blinds: null,
      ante: options.ante,
      modifiers: [...plan.modifiers, "bomb-pot"],
    };
  },
};
