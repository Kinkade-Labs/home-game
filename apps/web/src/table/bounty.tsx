import type { BountyConfig, TableView, Transfer } from "@home-game/dealer";
import { tableAmount } from "../money";

type Name = (id: string) => string;

/** Use the goal still in force for this hand, including during a pending settings change. */
export function bountyAlert(view: TableView, name: Name) {
  const games = view.handSideGames ?? view.settings.sideGames;
  const config = games.find((g) => g.id === "bounty")?.config as BountyConfig | undefined;
  if (!config || config.streak < 2) return null;
  const count = config.streak - 1;
  const names = Object.entries(view.sideCounts.bounty ?? {})
    .filter(([, n]) => n === count)
    .map(([id]) => name(id));
  return names.length ? { count, names: names.join(", ") } : null;
}

export function BountyAlert({
  alert,
  compact = false,
}: {
  alert: NonNullable<ReturnType<typeof bountyAlert>>;
  compact?: boolean;
}) {
  const { names, count } = alert;
  const label = `${count}-button alert · ${names} · One win from the bounty`;
  return (
    <span
      className="side-chip bounty-alert"
      role="status"
      data-id="bounty"
      title={label}
      aria-label={label}
    >
      🎯{" "}
      {compact ? (
        <>
          <b>{names}</b> {count}/{count + 1}
        </>
      ) : (
        <>
          <strong>{count}-button alert</strong> · {names} · One win from the bounty
        </>
      )}
    </span>
  );
}

export function BountyPayout({ payments, name }: { payments: Transfer[]; name: Name }) {
  const totals = new Map<string, number[]>();
  for (const { to, amount } of payments) {
    if (!to) continue;
    const amounts = totals.get(to) ?? [];
    amounts.push(amount);
    totals.set(to, amounts);
  }
  return (
    <div className="bounty-payout" role="status">
      {[...totals].map(([winner, amounts]) => {
        const total = amounts.reduce((a, b) => a + b, 0);
        const same = amounts.every((n) => n === amounts[0]);
        return (
          <div key={winner}>
            <strong>🎯 {name(winner)} won the bounty!</strong>
            <span>
              +{tableAmount(total)}
              {amounts.length > 1 &&
                (same
                  ? ` · ${amounts.length} × ${tableAmount(amounts[0] ?? 0)}`
                  : ` · ${amounts.length} payments`)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
