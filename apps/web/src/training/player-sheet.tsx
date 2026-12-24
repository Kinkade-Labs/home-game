/** Who's in that seat: their bucket and what it leans toward, and what you've noticed about them. */

import { PLAYERS, TENDENCIES } from "@home-game/training/players";
import { Av } from "../avatars";
import { useMe } from "../me";
import { money, type PlayedSpot } from "./kit/spot";
import { Sheet } from "./sheet";
import { Inline } from "./text";
import { TypeBadge } from "./type-badge";
import { SEAT_WORDS } from "./words";

export function PlayerSheet({
  played,
  id,
  onClose,
}: {
  played: PlayedSpot;
  id: string;
  onClose: () => void;
}) {
  const { me } = useMe();
  const p = played.players[id];
  if (!p) return null;
  const guide = PLAYERS[p.type];
  const stack = played.stacks[p.position] ?? 0;
  const folded = !played.live.includes(p.position);
  if (p.hero) {
    return (
      <Sheet title="You" onClose={onClose}>
        <div className="tr-who">
          <Av name={me?.avatar ?? "fox"} size="l" />
          <p>
            {SEAT_WORDS[p.position]}, <b className="fig">{money(stack)}</b> behind.
          </p>
        </div>
      </Sheet>
    );
  }
  return (
    <Sheet
      title={p.type === "unknown" ? guide.title : `${guide.title}, ${p.position}`}
      onClose={onClose}
    >
      <div className="tr-who">
        <TypeBadge type={p.type} size="l" />
        <p>
          <Inline text={guide.picture} />
          <small>
            {SEAT_WORDS[p.position]}, <b className="fig">{money(stack)}</b> behind
            {folded ? ", folded" : ""}
          </small>
        </p>
      </div>
      {(p.notes || p.tendencies.length > 0) && (
        <section className="tr-noticed">
          <h3>What you've noticed</h3>
          {p.notes && (
            <p>
              <Inline text={p.notes} />
            </p>
          )}
          {p.tendencies.map((t) => (
            <p key={t}>
              <b>{TENDENCIES[t].name}.</b> <Inline text={TENDENCIES[t].seen} />
            </p>
          ))}
        </section>
      )}
      <dl className="tr-means">
        {(["bet", "call", "check", "raise"] as const).map((k) => (
          <div key={k}>
            <dt>{MEANS[k]}</dt>
            <dd>
              <Inline text={guide.means[k]} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="tr-foot-note">
        A type is where a read starts. One hand you actually watched beats it.
      </p>
    </Sheet>
  );
}

const MEANS = { bet: "A bet", call: "A call", check: "A check", raise: "A raise" };
