import type { BountyConfig, TableView } from "@home-game/dealer";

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
