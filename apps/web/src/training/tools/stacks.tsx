/** Stack in bets: how deep you really are, the size that gets it in, and what a bet leaves behind. */
import { sizeForStacksIn, spr } from "@home-game/training/poker";
import { useState } from "react";
import type { ToolProps } from "../blocks";
import { money, sizeWords } from "../kit/spot";
import { Inline } from "../text";
import { Figures, Money, Say, Segments } from "./parts";

const STREETS = ["Flop", "Turn", "River"] as const;

/** An SPR in words: what one pair can stand, for a normal player. */
export function depthWords(ratio: number): { short: string; long: string } {
  if (ratio <= 1)
    return {
      short: "one bet from all in",
      long: "Any bet more or less plays for it all. If you're putting one in, be ready to see it through.",
    };
  if (ratio <= 3)
    return {
      short: "shallow",
      long: "A good top pair is usually happy to play for all of it. Decide now, not on the turn.",
    };
  if (ratio <= 6)
    return {
      short: "in between",
      long: "Top pair bets for value. When they raise, it's time to ask who raises here.",
    };
  if (ratio <= 13)
    return {
      short: "room to play",
      long: "One pair wants a medium pot. Two pair and better want the whole stack.",
    };
  return {
    short: "deep",
    long: "When all of this goes in, it's usually against a set, a straight or a flush. One pair should be nervous.",
  };
}

interface Row {
  street: string;
  bet: number;
  pot: number;
  left: number;
  allIn: boolean;
}

/** The same share bet and called on each street left, in whole dollars. */
export function runBets(pot: number, stack: number, streets: number, share: number): Row[] {
  const rows: Row[] = [];
  let [now, left] = [pot, stack];
  for (const street of STREETS.slice(3 - streets)) {
    if (left <= 0) break;
    const want = Math.max(1, Math.round(now * share));
    // A few dollars left behind is all in to anybody.
    const bet = left - want < Math.max(1, now * 0.04) ? left : want;
    left -= bet;
    now += 2 * bet;
    rows.push({ street, bet, pot: now, left, allIn: left === 0 });
  }
  return rows;
}

export default function Stacks({ preset }: ToolProps) {
  const [pot, setPot] = useState(() => Math.max(1, Number(preset.pot) || 40));
  const [stack, setStack] = useState(() => Math.max(1, Number(preset.stack) || 380));
  const [streets, setStreets] = useState(() =>
    Math.min(3, Math.max(1, Number(preset.streets) || 3)),
  );
  const [picked, setPicked] = useState<number | null>(null);
  const ratio = spr(stack, pot);
  const depth = depthWords(ratio);
  const all = sizeForStacksIn(pot, stack, streets).share;
  const share = picked ?? all;
  const rows = runBets(pot, stack, streets, share);
  const end = rows.at(-1);
  const whole = Number(ratio.toFixed(ratio < 10 ? 1 : 0));
  const span = 2.5;
  const at = Math.min(share, span);
  const plan =
    all > 2.5
      ? `Getting it all in by the river takes ${Number(all.toFixed(1))} times the pot ${streets > 1 ? "every street" : "at once"}. Without a raise it isn't going in.`
      : streets === 1
        ? `All in is **${sizeWords(all)}**.`
        : `Bet **${Math.round(all * 100)}% of the pot** on each street and the last chip goes in on the river.`;
  return (
    <div className="tl">
      <Say
        text={`You have **${whole} ${whole === 1 ? "pot" : "pots"}** behind: ${depth.short}. ${plan}`}
      />
      <div className="tl-pair">
        <Money label="Pot now" value={pot} onChange={setPot} />
        <Money label="Smaller stack behind" value={stack} step={20} onChange={setStack} />
      </div>
      <Segments
        label="Streets left to bet"
        value={streets}
        options={[
          { id: 3, label: "On the flop" },
          { id: 2, label: "On the turn" },
          { id: 1, label: "On the river" },
        ]}
        onChange={(s) => {
          setStreets(s);
          setPicked(null);
        }}
      />
      <Figures
        rows={[
          { label: "Stack to pot (SPR)", value: whole },
          {
            label: "Pot-sized bets that fit",
            value: potBets(ratio),
            note: "1 needs one pot, 2 needs four, 3 needs thirteen",
          },
        ]}
      />
      <p className="tl-means">{depth.long}</p>
      <section className="tl-short">
        <h3>What a bet leaves</h3>
        <div className="tr-size">
          <p className="out">
            <b className="fig">{Math.round(share * 100)}%</b>
            <span>of the pot, {streets === 1 ? "once" : "every street, called"}</span>
          </p>
          <div className="slide">
            <input
              type="range"
              min={0.2}
              max={span}
              step={0.01}
              value={at}
              aria-label="Bet size"
              aria-valuetext={sizeWords(share)}
              style={{ "--pct": `${((at - 0.2) / (span - 0.2)) * 100}%` } as React.CSSProperties}
              onChange={(e) => setPicked(Number(e.target.value))}
            />
          </div>
          <Segments
            quiet
            label="Sizes"
            value={
              picked === null
                ? "all"
                : ((
                    [1 / 3, 0.5, 0.75, 1].find((m) => Math.abs(m - share) < 0.006) ?? ""
                  ).toString() as string)
            }
            options={[
              { id: String(1 / 3), label: "⅓" },
              { id: "0.5", label: "½" },
              { id: "0.75", label: "¾" },
              { id: "1", label: "Pot" },
              { id: "all", label: "All in" },
            ]}
            onChange={(id) => setPicked(id === "all" ? null : Number(id))}
          />
        </div>
        <table className="tl-run">
          <thead>
            <tr>
              <th scope="col">Street</th>
              <th scope="col">Bet</th>
              <th scope="col">Pot after</th>
              <th scope="col">Behind</th>
              <th scope="col">SPR</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.street}>
                <th scope="row">{r.street}</th>
                <td className="fig">{money(r.bet)}</td>
                <td className="fig">{money(r.pot)}</td>
                <td className="fig">{r.allIn ? "All in" : money(r.left)}</td>
                <td className="fig">{r.allIn ? "–" : Number((r.left / r.pot).toFixed(1))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="tr-note">
          <Inline
            text={
              end?.allIn
                ? end.street === "River" || streets === 1
                  ? `All of it's in on the river${share <= 1.05 && streets > 1 ? ", and no bet along the way looked strange" : ""}.`
                  : `All of it's in by the ${end.street.toLowerCase()}, with cards still to come.`
                : `${money(end?.left ?? 0)} never goes in. That's what a small flop bet costs you with a monster.`
            }
          />
        </p>
      </section>
    </div>
  );
}

/** k pot-sized bets, each called, need (3^k - 1) / 2 pots. */
function potBets(ratio: number): string {
  let k = 0;
  while ((3 ** (k + 1) - 1) / 2 <= ratio + 1e-9) k++;
  return k ? String(k) : "Not one";
}
