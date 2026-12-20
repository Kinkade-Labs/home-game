import { useState } from "react";
import { api } from "../api";
import { errorText, Msg } from "./ui";

export function AdminDelete({
  kind,
  id,
  name,
  onDeleted,
}: {
  kind: "games" | "players";
  id: string;
  name: string;
  onDeleted: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const game = kind === "games";
  const remove = async () => {
    const question = game
      ? `Permanently delete “${name}” (${id})? This removes its hands, chat, results, stats and settle-up for everyone.`
      : `Permanently delete ${name} (@${id}) and sign them out everywhere? Accounts with games are kept.`;
    if (!window.confirm(question)) return;
    setBusy(true);
    setError(null);
    try {
      await api("DELETE", `/api/admin/${kind}/${encodeURIComponent(id)}`);
      onDeleted();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" className="btn sm" disabled={busy} onClick={remove}>
        <span className="down">{game ? "Delete test game" : "Delete account"}</span>
      </button>
      <Msg error={error} />
    </>
  );
}
