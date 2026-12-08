import type { BuildInfo } from "@home-game/protocol";
import { useEffect, useState } from "react";
import { get } from "./api";

/**
 * The trust line: the commit this site runs, linked to the code at that commit, and the GitHub
 * Actions run that deployed it, so anyone (or their AI agent) can check the code they play on.
 */
export function Foot() {
  const [info, setInfo] = useState<BuildInfo | null>(null);
  useEffect(() => {
    get<BuildInfo>("/api/build").then(setInfo, () => {});
  }, []);
  if (!info) return <footer className="foot">&nbsp;</footer>;
  if (!info.commit) return <footer className="foot">Running on this laptop · not deployed</footer>;
  const when = info.deployedAt
    ? new Date(info.deployedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "";
  return (
    <footer className="foot">
      Running{" "}
      <a href={info.repoUrl ? `${info.repoUrl}/commit/${info.commit}` : undefined}>
        <code>{info.commit.slice(0, 7)}</code>
      </a>{" "}
      · deployed by <a href={info.runUrl ?? undefined}>GitHub Actions{when ? `, ${when}` : ""}</a> ·{" "}
      <a href={info.repoUrl ? `${info.repoUrl}/tree/${info.commit}` : undefined}>the code</a>
    </footer>
  );
}
