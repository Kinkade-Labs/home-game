/** A character standing still, for cards and buttons. */
import { ART, headOf, initials, path } from "./art";

export function Portrait({ id, claimed }: { id: string; claimed?: string | null }) {
  const art = ART[id];
  if (art) {
    // The proudest frame: the end of their power, else a step of the walk.
    const c = art.power ?? art.walk;
    const n = id === "hunter" ? 1 : art.power ? c.frames - 1 : 0;
    return (
      <span
        className="rm-portrait"
        aria-hidden="true"
        style={{
          backgroundImage: `url(${path(c.file)})`,
          backgroundSize: `${c.frames * 100}% 100%`,
          backgroundPosition: `${(n / (c.frames - 1)) * 100}% 0`,
        }}
      />
    );
  }
  const head = headOf(id);
  return (
    <span
      className="rm-portrait"
      aria-hidden="true"
      style={{ backgroundImage: `url(${path(id)})`, backgroundSize: "100% 100%" }}
    >
      {head && (
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <text
            x={head.x * 100}
            y={head.y * 100}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={head.r * 100 * (claimed ? 1.3 : 2)}
          >
            {claimed ? initials(claimed) : "?"}
          </text>
        </svg>
      )}
    </span>
  );
}
