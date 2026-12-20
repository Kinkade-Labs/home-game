/**
 * My profile: avatar, real name, Venmo handle, username (fixed), change password, sign out; for
 * admins the group passcode; and my all-time numbers, the same as my card in The group.
 */
import type { Avatar, GroupMember, Me } from "@home-game/protocol";
import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { get, post, put } from "../api";
import { useAuthOptions } from "../auth/google";
import { Av } from "../avatars";
import { useMe } from "../me";
import { tone } from "../money";
import { AvatarPick } from "./avatar-pick";
import { numbersOf } from "./group";
import { CopyButton, errorText, Msg, Signed } from "./ui";

export function ProfileView({ me, mine }: { me: Me; mine: GroupMember | undefined }) {
  const options = useAuthOptions();
  const google = new URLSearchParams(location.search).get("google");
  const { setMe } = useMe();
  const navigate = useNavigate();
  const [avatar, setAvatar] = useState<Avatar>(me.avatar);
  const [displayName, setDisplayName] = useState(me.displayName);
  const [name, setName] = useState(me.name);
  const [venmo, setVenmo] = useState(me.venmo);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});
  const [changing, setChanging] = useState(false);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg({});
    try {
      setMe(await put<Me>("/api/me", { displayName, name, venmo, avatar }));
      setMsg({ ok: "Saved." });
    } catch (error) {
      setMsg({ error: errorText(error) });
    } finally {
      setSaving(false);
    }
  };

  const signOut = async () => {
    try {
      await post("/api/auth/sign-out");
    } finally {
      setMe(null);
      navigate("/sign-in", { replace: true });
    }
  };

  const handle = venmo.trim().replace(/^@/, "");
  return (
    <div className="profile">
      <div>
        <form onSubmit={save}>
          <div className="prof-head">
            <Av name={avatar} size="xl" />
            <div>
              <h2>{displayName.trim() || me.displayName}</h2>
              <p>
                {name.trim() || me.name} · {me.username}
                {me.admin && " · admin"}
              </p>
            </div>
          </div>

          <AvatarPick value={avatar} onChange={setAvatar} />
          <div className="field">
            <label htmlFor="f-display">Display name</label>
            <input
              className="in"
              id="f-display"
              value={displayName}
              maxLength={16}
              autoComplete="nickname"
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <span className="help">What everyone sees at the table, in chat and on Home.</span>
          </div>
          <div className="field">
            <label htmlFor="f-name">Real name</label>
            <input
              className="in"
              id="f-name"
              value={name}
              autoComplete="name"
              onChange={(e) => setName(e.target.value)}
            />
            <span className="help">
              On settle-ups and your card, so people know who they're paying.
            </span>
          </div>
          <div className="field">
            <label htmlFor="f-venmo">Venmo handle</label>
            <input
              className="in"
              id="f-venmo"
              value={venmo}
              placeholder="@your-handle"
              onChange={(e) => setVenmo(e.target.value)}
            />
            <span className="help">
              Shown on settle-ups so people can pay you.{" "}
              {handle && (
                <a
                  href={`https://venmo.com/${encodeURIComponent(handle)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Check it on Venmo
                </a>
              )}
            </span>
          </div>
          <div className="field">
            <label htmlFor="f-user">Username</label>
            <input className="in" id="f-user" value={me.username} readOnly />
            <span className="help">What you sign in with. It can't be changed.</span>
          </div>
          <div className="form-acts">
            <button type="submit" className="btn primary" disabled={saving}>
              Save
            </button>
            {me.hasPassword !== false && (
              <button
                type="button"
                className="btn"
                aria-expanded={changing}
                onClick={() => setChanging(!changing)}
              >
                Change password
              </button>
            )}
            <button type="button" className="btn ghost" onClick={signOut}>
              Sign out
            </button>
          </div>
          <Msg error={msg.error} ok={msg.ok} />
        </form>
        {options?.google && (
          <div className="google-choice">
            {me.googleConnected ? (
              <span>Google connected</span>
            ) : (
              <a className="btn" href="/auth/google/start?connect=1">
                Connect Google
              </a>
            )}
            {google && (
              <Msg
                error={
                  google === "conflict"
                    ? "This Google account or player already has a different connection."
                    : "Couldn’t connect Google. Please try again."
                }
              />
            )}
          </div>
        )}
        {changing && <PasswordForm onDone={() => setChanging(false)} />}
      </div>

      <aside>
        {me.admin && <GroupPasscode />}
        <section className="side-block" aria-labelledby="h-mine">
          <h3 id="h-mine">Your numbers</h3>
          <p className="lead">
            All time · the same numbers everyone sees on your card in The group
          </p>
          <MyNumbers mine={mine} />
        </section>
      </aside>
    </div>
  );
}

function MyNumbers({ mine }: { mine: GroupMember | undefined }) {
  if (!mine) return <p className="loading">Loading…</p>;
  const n = numbersOf(mine, "all");
  return (
    <dl className="mine">
      <div>
        <dt>Net</dt>
        <dd className={`num ${tone(n.net)}`}>
          <Signed cents={n.net} />
        </dd>
      </div>
      <div>
        <dt>Games</dt>
        <dd className="num">{n.games.toLocaleString("en-US")}</dd>
      </div>
      <div>
        <dt>Hands</dt>
        <dd className="num">{n.hands.toLocaleString("en-US")}</dd>
      </div>
      <div>
        <dt>VPIP</dt>
        <dd className="num">{n.vpip}</dd>
      </div>
      <div>
        <dt>Preflop raise</dt>
        <dd className="num">{n.pfr}</dd>
      </div>
      <div>
        <dt>Aggression</dt>
        <dd className="num">{n.aggression}</dd>
      </div>
      <div>
        <dt>Tank time</dt>
        <dd className="num">{n.tank.total}</dd>
      </div>
      <div>
        <dt>Per decision</dt>
        <dd className="num">{n.tank.average}</dd>
      </div>
    </dl>
  );
}

function PasswordForm({ onDone }: { onDone: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg({});
    try {
      await post("/api/me/password", { current, next });
      setCurrent("");
      setNext("");
      setMsg({ ok: "Password changed." });
      setTimeout(onDone, 1500);
    } catch (error) {
      setMsg({ error: errorText(error) });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className="pw-form" onSubmit={submit} aria-labelledby="h-pw">
      <h3 id="h-pw">Change password</h3>
      <div className="field">
        <label htmlFor="pw-current">Current password</label>
        <input
          className="in"
          id="pw-current"
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="pw-next">New password</label>
        <input
          className="in"
          id="pw-next"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={next}
          onChange={(e) => setNext(e.target.value)}
          required
        />
        <span className="help">At least 8 characters.</span>
      </div>
      <div className="pw-acts">
        <button type="submit" className="btn primary sm" disabled={busy}>
          Change it
        </button>
        <button type="button" className="btn ghost sm" onClick={onDone}>
          Cancel
        </button>
      </div>
      <Msg error={msg.error} ok={msg.ok} />
    </form>
  );
}

/** Admins only: copy or rotate the group passcode. */
function GroupPasscode() {
  const [key, setKey] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    get<{ key: string }>("/api/admin/invite").then(
      (r) => setKey(r.key),
      (e) => setError(errorText(e)),
    );
  }, []);
  const change = async () => {
    setError(null);
    try {
      setKey((await post<{ key: string }>("/api/admin/invite", {})).key);
      setConfirming(false);
    } catch (e) {
      setError(errorText(e));
    }
  };
  return (
    <section className="side-block" aria-labelledby="h-admin">
      <h3 id="h-admin">Group passcode</h3>
      <p className="lead">Only admins see this.</p>
      <div className="key">
        <code>{key ?? "…"}</code>
        <CopyButton text={() => key ?? ""} label="Copy passcode" className="btn sm copy" />
      </div>
      <div className="key-change">
        {confirming ? (
          <div className="confirm">
            <button type="button" className="btn sm primary" onClick={change}>
              Change it
            </button>
            <button type="button" className="btn sm" onClick={() => setConfirming(false)}>
              Keep it
            </button>
          </div>
        ) : (
          <button type="button" className="btn sm" onClick={() => setConfirming(true)}>
            Change passcode
          </button>
        )}
        <span>The old passcode will stop working. Existing accounts stay signed in.</span>
      </div>
      <Msg error={error} />
    </section>
  );
}
