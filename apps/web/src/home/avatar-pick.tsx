/** 1G's avatar picker: the nine, the chosen one lit. My profile and sign-up use it. */
import { AVATARS, type Avatar } from "@home-game/protocol";
import { useId } from "react";
import { AVATAR_LABELS, Av } from "../avatars";

export function AvatarPick({ value, onChange }: { value: Avatar; onChange: (a: Avatar) => void }) {
  const id = useId();
  return (
    <div className="field">
      <span className="lbl" id={id}>
        Avatar
      </span>
      <fieldset className="pick" aria-labelledby={id}>
        {AVATARS.map((a) => (
          <button type="button" key={a} aria-pressed={value === a} onClick={() => onChange(a)}>
            <Av name={a} size="l" />
            {AVATAR_LABELS[a]}
          </button>
        ))}
      </fieldset>
    </div>
  );
}
