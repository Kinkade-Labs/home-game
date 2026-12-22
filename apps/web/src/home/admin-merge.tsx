import type { GroupMember } from "@home-game/protocol";
import { useId, useState } from "react";
import { post } from "../api";
import { plural } from "./format";
import { errorText, Msg } from "./ui";

/** An admin says another account is this same person: it's folded into this one. */
export function AdminMerge({
  keep,
  others,
  onMerged,
}: {
  keep: GroupMember;
  others: GroupMember[];
  onMerged: () => void;
}) {
  const [picked, setPicked] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = useId();
  const duplicate = others.find((o) => o.username === picked);

  const merge = async () => {
    if (!duplicate) return;
    const question =
      `Merge ${duplicate.name} (@${duplicate.username}) into ${keep.name} (@${keep.username})?\n\n` +
      `@${keep.username} gets its ${plural(duplicate.games, "game")}, results, payments, chat and ` +
      `private cards, and its Google sign-in if @${keep.username} has none. ` +
      `@${duplicate.username} is deleted. This can’t be undone.`;
    if (!window.confirm(question)) return;
    setBusy(true);
    setError(null);
    try {
      await post("/api/admin/merge", { keep: keep.username, duplicate: duplicate.username });
      setPicked("");
      onMerged();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-merge">
      <label htmlFor={id}>Same person, two accounts? Keep this one and merge in:</label>
      <select id={id} className="in" value={picked} onChange={(e) => setPicked(e.target.value)}>
        <option value="">Pick the duplicate</option>
        {[...others]
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((o) => (
            <option key={o.username} value={o.username}>
              {o.name} (@{o.username}) · {plural(o.games, "game")}
            </option>
          ))}
      </select>
      <button type="button" className="btn sm" disabled={!duplicate || busy} onClick={merge}>
        Merge
      </button>
      <Msg error={error} />
    </div>
  );
}
