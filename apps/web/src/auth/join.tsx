/**
 * Sign up with the invite link (/join?key=…): step 1 a username and password (the very first
 * account needs no key), step 2 the profile (real name, Venmo handle, avatar), then on to where
 * the link pointed. Signed in but without a profile yet: step 2 straight away.
 */
import type { Avatar, Me } from "@home-game/protocol";
import { type FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { get, post, put } from "../api";
import { AvatarPick } from "../home/avatar-pick";
import { errorText, Msg } from "../home/ui";
import { useMe } from "../me";
import { AuthShell, nextPath } from "./shell";

type Invite = { ok: boolean; firstAccount: boolean };

export function JoinPage() {
  const { me } = useMe();
  const navigate = useNavigate();
  const { search } = useLocation();
  const next = nextPath(search);

  useEffect(() => {
    if (me && !me.needsProfile) navigate(next, { replace: true });
  }, [me, next, navigate]);

  if (me === undefined || (me && !me.needsProfile)) return null;
  if (me) return <ProfileStep me={me} next={next} />;
  return <AccountStep search={search} />;
}

function AccountStep({ search }: { search: string }) {
  const { setMe } = useMe();
  const key = new URLSearchParams(search).get("key") ?? "";
  const [invite, setInvite] = useState<Invite | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    get<Invite>(`/api/auth/invite?key=${encodeURIComponent(key)}`).then(setInvite, (e) =>
      setLoadError(errorText(e)),
    );
  }, [key]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await post<{ me: Me }>("/api/auth/sign-up", { key, username, password });
      setMe(res.me);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  if (!invite)
    return (
      <AuthShell title="Join">
        {loadError ? <Msg error={loadError} /> : <p className="loading">Checking your invite…</p>}
      </AuthShell>
    );

  if (!invite.ok)
    return (
      <AuthShell title="Join">
        <h1>That invite link doesn't work any more</h1>
        <p className="lead">The key in it has changed. Ask whoever sent it for the new link.</p>
        <p className="note">
          Already in? <Link to="/sign-in">Sign in</Link>
        </p>
      </AuthShell>
    );

  return (
    <AuthShell title="Join">
      <div className="step">Step 1 of 2</div>
      <h1>{invite.firstAccount ? "Make the first account" : "You're invited"}</h1>
      <p className="lead">
        {invite.firstAccount
          ? "Nobody's here yet. The first account is an admin's: use a username in the ADMINS setting."
          : "Home Game is the group's poker room: chips and a ledger here, money settled on Venmo. Pick a username and password."}
      </p>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="j-user">Username</label>
          <input
            className="in"
            id="j-user"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <span className="help">What you sign in with. It can't be changed.</span>
        </div>
        <div className="field">
          <label htmlFor="j-pass">Password</label>
          <input
            className="in"
            id="j-pass"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <span className="help">At least 8 characters.</span>
        </div>
        <Msg error={error} />
        <div className="form-acts">
          <button type="submit" className="btn primary lg" disabled={busy}>
            Next
          </button>
        </div>
        <p className="note">
          Already in? <Link to="/sign-in">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}

function ProfileStep({ me, next }: { me: Me; next: string }) {
  const { setMe } = useMe();
  const navigate = useNavigate();
  const [name, setName] = useState(me.name);
  // Starts as their first name as they type it, until they change it themselves.
  const [displayName, setDisplayName] = useState(me.name ? me.displayName : "");
  const [displayTouched, setDisplayTouched] = useState(false);
  const [venmo, setVenmo] = useState(me.venmo);
  const [avatar, setAvatar] = useState<Avatar>(me.avatar);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const shown = displayName.trim() || name.trim().split(/\s+/)[0] || me.username;
      setMe(await put<Me>("/api/me", { name, displayName: shown, venmo, avatar }));
      navigate(next, { replace: true });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Your profile" wide>
      <div className="step">Step 2 of 2</div>
      <h1>Who are you?</h1>
      <p className="lead">So the group knows who's at the table, and how to pay you.</p>
      <form onSubmit={submit}>
        <AvatarPick value={avatar} onChange={setAvatar} />
        <div className="field">
          <label htmlFor="p-name">Real name</label>
          <input
            className="in"
            id="p-name"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!displayTouched) setDisplayName(e.target.value.trim().split(/\s+/)[0] ?? "");
            }}
            required
          />
          <span className="help">On settle-ups, so people know who they're paying.</span>
        </div>
        <div className="field">
          <label htmlFor="p-display">Display name</label>
          <input
            className="in"
            id="p-display"
            autoComplete="nickname"
            maxLength={16}
            value={displayName}
            onChange={(e) => {
              setDisplayTouched(true);
              setDisplayName(e.target.value);
            }}
            required
          />
          <span className="help">
            What everyone sees at the table and on Home. Change it any time.
          </span>
        </div>
        <div className="field">
          <label htmlFor="p-venmo">Venmo handle</label>
          <input
            className="in"
            id="p-venmo"
            placeholder="@your-handle"
            autoCapitalize="none"
            spellCheck={false}
            value={venmo}
            onChange={(e) => setVenmo(e.target.value)}
          />
          <span className="help">Shown on settle-ups so people can pay you.</span>
        </div>
        <Msg error={error} />
        <div className="form-acts">
          <button type="submit" className="btn primary lg" disabled={busy}>
            Done
          </button>
        </div>
      </form>
    </AuthShell>
  );
}
