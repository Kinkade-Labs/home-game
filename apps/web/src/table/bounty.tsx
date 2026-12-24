import type { BountyConfig, TableView } from "@home-game/dealer";

type Name = (id: string) => string;

/**
 * Whoever's next win pays them: one short of the streak, or past it and still going (`on`), when
 * every win pays again. The goal is the one still in force for this hand, a pending change or not.
 */
export function bountyAlert(view: TableView, name: Name) {
  // A lineup hand that doesn't count can't pay it.
  if (view.hand?.uncounted) return null;
  const games = view.handSideGames ?? view.settings.sideGames;
  const config = games.find((g) => g.id === "bounty")?.config as BountyConfig | undefined;
  if (!config || config.streak < 2) return null;
  const close = Object.entries(view.sideCounts.bounty ?? {})
    .filter(([, n]) => n >= config.streak - 1)
    .sort((a, b) => b[1] - a[1]);
  const count = close[0]?.[1];
  if (count === undefined) return null;
  return {
    count,
    names: close.map(([id]) => name(id)).join(", "),
    on: count >= config.streak,
    streak: config.streak,
  };
}

export function BountyAlert({
  alert,
  compact = false,
}: {
  alert: NonNullable<ReturnType<typeof bountyAlert>>;
  compact?: boolean;
}) {
  const { names, count, on, streak } = alert;
  const title = on ? "On the bounty" : `${count}-button alert`;
  const next = on ? `${count} in a row, every win pays` : "One win from the bounty";
  const label = `${title} · ${names} · ${next}`;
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
          <b>{names}</b> {on ? `×${count}` : `${count}/${streak}`}
        </>
      ) : (
        <>
          <strong>{title}</strong> · {names} · {next}
        </>
      )}
    </span>
  );
}
