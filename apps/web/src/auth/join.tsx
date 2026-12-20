import type { Avatar, Me } from "@home-game/protocol";
import { type FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { post, put } from "../api";
import { AvatarPick } from "../home/avatar-pick";
import { errorText, Msg } from "../home/ui";
import { useMe } from "../me";
import { ContinueGoogle, useAuthOptions } from "./google";
import { AuthShell, nextPath } from "./shell";
import { PasswordSignIn } from "./sign-in";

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
  const options = useAuthOptions();
  const params = new URLSearchParams(search);
  const [key, setKey] = useState(params.get("key") ?? "");
  const [connect, setConnect] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const next = nextPath(search);
  if (!options) return null;
  if (options.pendingName !== undefined && params.get("google") === "pending") {
    return (
      <AuthShell title="Create account" wide>
        <h1>Create account</h1>
        <p className="lead">Continue as {options.pendingName || "a Google user"}</p>
        <div className="google-choice">
          <button
            className="btn"
            type="button"
            aria-pressed={connect}
            onClick={() => setConnect(true)}
          >
            Already have an account? Sign in to connect Google
          </button>
          <button
            className="btn"
            type="button"
            aria-pressed={!connect}
            onClick={() => setConnect(false)}
          >
            New here? Enter the group passcode
          </button>
        </div>
        {connect ? (
          <PasswordSignIn next={next} connectGoogle />
        ) : (
          <ProfileForm googleName={options.pendingName} next={next} />
        )}
      </AuthShell>
    );
  }
  return (
    <AuthShell title="Create account">
      <h1>Create account</h1>
      <p className="lead">
        Already have an account?{" "}
        <Link to={`/sign-in?next=${encodeURIComponent(next)}`}>Sign in</Link>
      </p>
      {params.has("google") && <Msg error="Google sign-in expired. Please try again." />}
      {options.firstAccount ? (
        <p className="lead">Use an admin username and the initial passcode to set up the group.</p>
      ) : (
        <p className="lead">You'll need the group passcode to join.</p>
      )}
      {options.google && <ContinueGoogle />}
      <form onSubmit={submit}>
        <Passcode value={key} onChange={setKey} />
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
      </form>
    </AuthShell>
  );
}

function Passcode({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="field">
      <label htmlFor="passcode">Group passcode</label>
      <input
        className="in"
        id="passcode"
        type="password"
        autoComplete="off"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function ProfileStep({ me, next }: { me: Me; next: string }) {
  return (
    <AuthShell title="Your profile" wide>
      <div className="step">Step 2 of 2</div>
      <h1>Who are you?</h1>
      <p className="lead">So the group knows who's at the table, and how to pay you.</p>
      <ProfileForm me={me} next={next} />
    </AuthShell>
  );
}

function ProfileForm({ me, next, googleName }: { me?: Me; next: string; googleName?: string }) {
  const [key, setKey] = useState("");
  const { setMe } = useMe();
  const navigate = useNavigate();
  const [name, setName] = useState(me?.name ?? googleName ?? "");
  // Starts as their first name as they type it, until they change it themselves.
  const [displayName, setDisplayName] = useState(
    me?.name ? me.displayName : (name.split(/\s+/)[0]?.slice(0, 16) ?? ""),
  );
  const [displayTouched, setDisplayTouched] = useState(false);
  const [venmo, setVenmo] = useState(me?.venmo ?? "");
  const [avatar, setAvatar] = useState<Avatar>(me?.avatar ?? "shark");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const shown = displayName.trim() || name.trim().split(/\s+/)[0] || me?.username;
      const profile = { name, displayName: shown, venmo, avatar };
      setMe(
        me
          ? await put<Me>("/api/me", profile)
          : (await post<{ me: Me }>("/api/auth/sign-up", { ...profile, google: true, key })).me,
      );
      navigate(next, { replace: true });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      {!me && (
        <>
          <p className="lead">Enter the group passcode to join</p>
          <Passcode value={key} onChange={setKey} />
        </>
      )}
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
          {me ? "Done" : "Create account"}
        </button>
      </div>
    </form>
  );
}
