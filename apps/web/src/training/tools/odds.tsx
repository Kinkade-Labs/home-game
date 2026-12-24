/** Pot odds: what a call has to win, how often a bluff has to work, and the way to know it in five seconds. */
import { foldsNeeded, potOdds } from "@home-game/training/poker";
import { useState } from "react";
import type { ToolProps } from "../blocks";
import { money } from "../kit/spot";
import { Inline } from "../text";
import { Bar, Figures, Fold, Money, Say } from "./parts";

/** The sizes worth knowing by heart. */
export const SIZES = [
  { share: 0.25, name: "a quarter pot", short: "¼ pot" },
  { share: 1 / 3, name: "a third of the pot", short: "⅓ pot" },
  { share: 0.5, name: "half pot", short: "½ pot" },
  { share: 2 / 3, name: "two-thirds pot", short: "⅔ pot" },
  { share: 0.75, name: "three-quarters pot", short: "¾ pot" },
  { share: 1, name: "the pot", short: "Pot" },
  { share: 1.5, name: "one and a half times the pot", short: "1½ pot" },
  { share: 2, name: "twice the pot", short: "2× pot" },
] as const;

const needOf = (share: number) => share / (1 + 2 * share);
const foldsOf = (share: number) => share / (1 + share);
const pct = (n: number) => `${Math.round(n * 100)}%`;
const exact = (n: number) => `${Number((n * 100).toFixed(1))}%`;

/** The size you'd call it at the table, or the two it's between. */
export function nearSize(share: number): { text: string; at: number[] } {
  const near = SIZES.findIndex((s) => Math.abs(share / s.share - 1) <= 0.07);
  const say = (i: number) => SIZES[i]?.name ?? "";
  if (near >= 0) {
    const size = SIZES[near] as (typeof SIZES)[number];
    const about = Math.abs(share / size.share - 1) > 0.012 ? "about " : "";
    return {
      text: `That's ${about}${size.name}, and ${size.name} is **${pct(needOf(size.share))}**.`,
      at: [near],
    };
  }
  const above = SIZES.findIndex((s) => s.share > share);
  if (above === 0)
    return { text: `That's under a quarter pot, so it's under **${pct(needOf(0.25))}**.`, at: [0] };
  if (above < 0)
    return {
      text: `That's more than twice the pot, so it's over **${pct(needOf(2))}**. It never gets to 50%.`,
      at: [SIZES.length - 1],
    };
  const [low, high] = [SIZES[above - 1], SIZES[above]] as [
    (typeof SIZES)[number],
    (typeof SIZES)[number],
  ];
  return {
    text: `That's between ${say(above - 1)} and ${say(above)}, so between **${pct(needOf(low.share))}** and **${pct(needOf(high.share))}**.`,
    at: [above - 1, above],
  };
}

export default function Odds({ preset }: ToolProps) {
  const [pot, setPot] = useState(() => Math.max(1, Number(preset.pot) || 60));
  const [bet, setBet] = useState(() => Math.max(1, Number(preset.bet) || 40));
  const need = potOdds(bet, pot + bet);
  const folds = foldsNeeded(bet, pot);
  const share = bet / pot;
  const near = nearSize(share);
  const ratio = (pot + bet) / bet;
  const bets = Number(ratio.toFixed(1));
  return (
    <div className="tl">
      <Say
        text={`Call ${money(bet)} to win ${money(pot + bet)}: you need to win **${pct(need)}** of the time.`}
      />
      <div className="tl-pair">
        <Money label="Pot before the bet" value={pot} onChange={setPot} />
        <Money label="Their bet" value={bet} onChange={setBet} />
      </div>
      <Bar
        parts={[
          { label: "Pot", amount: pot, value: money(pot) },
          { label: "Their bet", amount: bet, value: money(bet) },
          { label: "Your call", amount: bet, value: money(bet), lit: true },
        ]}
      />
      <p className="tr-note">
        Your call is {exact(need)} of what's in the middle once it's in. That's the price.
      </p>
      <Figures
        rows={[
          { label: "Exactly", value: exact(need) },
          { label: "As a ratio", value: `${bets} to 1` },
          { label: "As a bluff it has to work", value: exact(folds) },
        ]}
      />
      <section className="tl-short">
        <h3>In five seconds</h3>
        <p>
          <Inline text={near.text} />
        </p>
        <p>
          <Inline
            text={`Or count it in bets. There ${bets === 1 ? "is" : "are"} ${bets} of theirs out there; add yours and it's one part in ${Number((ratio + 1).toFixed(1))}.`}
          />
        </p>
        <Fold title="The sizes worth knowing">
          <table>
            <thead>
              <tr>
                <th scope="col">Bet</th>
                <th scope="col">Call needs</th>
                <th scope="col">Bluff needs</th>
              </tr>
            </thead>
            <tbody>
              {SIZES.map((s, i) => (
                <tr key={s.short} data-on={near.at.includes(i) || undefined}>
                  <th scope="row">
                    <button
                      type="button"
                      aria-label={`Bet ${s.name}`}
                      onClick={() => setBet(Math.max(1, Math.round(pot * s.share)))}
                    >
                      {s.short}
                    </button>
                  </th>
                  <td className="fig">{pct(needOf(s.share))}</td>
                  <td className="fig">{pct(foldsOf(s.share))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="tr-note">
            Tap a size to try it. A bluff is easier to price: the bet, over the bet and the pot.
          </p>
        </Fold>
      </section>
    </div>
  );
}
