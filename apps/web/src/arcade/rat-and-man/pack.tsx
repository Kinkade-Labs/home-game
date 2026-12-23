/** Who to bring: the kingdom, the five, and everyone's card. Before a run, and in a battle's room. */
import { ratAndMan as g } from "@home-game/arcade";
import type { Me, RatAndManLobby } from "@home-game/protocol";
import { useEffect, useRef, useState } from "react";
import { api, put } from "../../api";
import { errorText } from "../../home/ui";
import { Portrait } from "./portrait";
import type { Choice } from "./use-choice";

export function PackPicker({
  me,
  lobby,
  choice,
  onLobby,
}: {
  me: Me;
  lobby: RatAndManLobby | null;
  choice: Choice;
  onLobby: (lobby: RatAndManLobby) => void;
}) {
  const { kingdom, pack, names, off, setKingdom, setPack } = choice;
  const [open, setOpen] = useState<string | null>(null);
  const everyone = g.packable(kingdom);
  const toggle = (id: string) =>
    setPack(pack.includes(id) ? pack.filter((p) => p !== id) : [...pack, id].slice(0, g.PACK_SIZE));

  return (
    <>
      <div className="rm-kingdoms" role="radiogroup" aria-label="Your kingdom">
        {g.ALL_KINGDOMS.map((k) => (
          // biome-ignore lint/a11y/useSemanticElements: big pictures, not form radios.
          <button
            type="button"
            role="radio"
            key={k}
            aria-checked={k === kingdom}
            className={`rm-kingdom ${k}`}
            onClick={() => setKingdom(k)}
          >
            <span className="rm-faces">
              {{ men: ["connor", "hunter"], rats: ["sam", "jack"], wild: ["nolan", "bij"] }[k].map(
                (id) => (
                  <Portrait key={id} id={id} />
                ),
              )}
            </span>
            <strong>{g.KINGDOMS[k].name}</strong>
          </button>
        ))}
      </div>

      <section aria-labelledby="rm-pack">
        <div className="rm-head">
          <h2 id="rm-pack">Pack your five</h2>
          <span>
            {pack.length} of {g.PACK_SIZE}
          </span>
        </div>
        <ul className="rm-cast">
          {everyone.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className="rm-card"
                data-in={pack.includes(c.id)}
                data-off={off.has(c.id)}
                onClick={() => setOpen(c.id)}
              >
                <span className="rm-pic">
                  <Portrait id={c.id} claimed={names[c.id]} />
                  {c.person && <small>{c.person}</small>}
                </span>
                <span className="rm-what">
                  <strong>{names[c.id] ?? c.name}</strong>
                  <span className="rm-kind">
                    {names[c.id] ? c.name : c.title}
                    <span className="rm-cost">{c.cost}</span>
                  </span>
                  {off.has(c.id) && <span>Switched off</span>}
                  <Stats of={c} />
                  {c.job && (
                    <span className="rm-does">
                      <b>{c.job.name}.</b> {c.job.about}
                    </span>
                  )}
                  {c.power && (
                    <span className="rm-does">
                      <b>{c.power.name}.</b> {c.power.about}
                    </span>
                  )}
                  {c.quirk && (
                    <span className="rm-does">
                      <b>{c.quirk.name}.</b> {c.quirk.about}
                    </span>
                  )}
                </span>
              </button>
              {!off.has(c.id) && (
                <button
                  type="button"
                  className="rm-check"
                  aria-pressed={pack.includes(c.id)}
                  aria-label={pack.includes(c.id) ? `Leave ${c.name} behind` : `Pack ${c.name}`}
                  disabled={!pack.includes(c.id) && pack.length >= g.PACK_SIZE}
                  onClick={() => toggle(c.id)}
                >
                  {pack.includes(c.id) ? "✓" : "+"}
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {open && (
        <About
          key={open}
          id={open}
          me={me}
          lobby={lobby}
          names={names}
          packed={pack.includes(open)}
          full={pack.length >= g.PACK_SIZE}
          off={off.has(open)}
          onToggle={() => toggle(open)}
          onLobby={onLobby}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

/** Attack, defense, magic and speed, out of five. */
function Stats({ of }: { of: g.Character }) {
  return (
    <span className="rm-stats">
      {(["attack", "defense", "magic", "speed"] as const).map((k) => (
        <span key={k} role="img" aria-label={`${k} ${of.stats[k]} out of 5`}>
          <small>{k}</small>
          {[1, 2, 3, 4, 5].map((n) => (
            <i key={n} data-on={n <= of.stats[k]} />
          ))}
        </span>
      ))}
    </span>
  );
}

function About({
  id,
  me,
  lobby,
  names,
  packed,
  full,
  off,
  onToggle,
  onLobby,
  onClose,
}: {
  id: string;
  me: Me;
  lobby: RatAndManLobby | null;
  names: Record<string, string>;
  packed: boolean;
  full: boolean;
  off: boolean;
  onToggle: () => void;
  onLobby: (lobby: RatAndManLobby) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);
  const c = g.character(id);
  const claimedBy = lobby?.spots.find((s) => s.character === id)?.claimedBy;
  const mine = claimedBy?.username === me.username;
  const send = async (work: () => Promise<RatAndManLobby>) => {
    setBusy(true);
    setError(null);
    try {
      onLobby(await work());
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  const spot = `/api/arcade/rat-and-man/spots/${id}`;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes a dialog by itself.
    <dialog
      ref={dialog}
      className="rm-about"
      aria-labelledby="rm-about-name"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
    >
      <div>
        <div className="rm-about-top">
          <Portrait id={id} claimed={names[id]} />
          <div>
            <h2 id="rm-about-name">{names[id] ?? c.name}</h2>
            <p>{names[id] ? c.name : c.face === "pending" ? `${c.title}` : c.title}</p>
            <span className="rm-cost">{c.cost}</span>
          </div>
        </div>
        {c.person && (
          <p className="rm-person">
            Any resemblance to {c.person} is entirely on purpose.
            {c.face === "pending" && " Face still to come."}
          </p>
        )}
        <p className="rm-joke">{c.joke}</p>
        <Stats of={c} />
        {c.job && (
          <p>
            <b>{c.job.name}.</b> {c.job.about}
          </p>
        )}
        {c.power && (
          <p>
            <b>{c.power.name}.</b> {c.power.about}
          </p>
        )}
        {c.quirk && (
          <p>
            <b>{c.quirk.name}.</b> {c.quirk.about}
          </p>
        )}
        {error && (
          <p className="rm-error" role="alert">
            {error}
          </p>
        )}
        <div className="rm-acts">
          {c.face !== "none" && !off && (
            <button
              type="button"
              className="rm-big"
              disabled={!packed && full}
              onClick={() => {
                onToggle();
                dialog.current?.close();
              }}
            >
              {packed ? "Leave behind" : full ? "Your pack is full" : "Pack"}
            </button>
          )}
          {c.face === "open" && (!claimedBy || mine) && (
            <button
              type="button"
              className="rm-plain"
              disabled={busy || !lobby}
              onClick={() => send(() => put(`${spot}/claim`, { claim: !mine }))}
            >
              {mine ? "Let this spot go" : "That's me: claim this spot"}
            </button>
          )}
          {me.admin && c.face !== "none" && (
            <button
              type="button"
              className="rm-plain"
              disabled={busy || !lobby}
              onClick={() => send(() => api("PATCH", spot, { active: off }))}
            >
              {off ? "Switch on for everyone" : "Switch off for everyone"}
            </button>
          )}
          <button type="button" className="rm-plain" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}
