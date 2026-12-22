import type { Avatar, Me } from "@home-game/protocol";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ApiError, post, put } from "../api";
import { AvatarPick } from "../home/avatar-pick";
import { errorText, Msg } from "../home/ui";
import { useMe } from "../me";
import { useAuthOptions } from "./google";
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
  const options = useAuthOptions();
  const params = new URLSearchParams(search);
  const [invite] = useState(params.get("key") ?? "");
  const [verified, setVerified] = useState<string>();
  // Back from Google with an account we don't know: have they played here before?
  const [played, setPlayed] = useState<boolean>();
  const next = nextPath(search);
  const navigate = useNavigate();
  useEffect(() => {
    const query = new URLSearchParams(search);
    if (query.has("key")) {
      query.delete("key");
      navigate({ search: query.toString() }, { replace: true });
    }
  }, [navigate, search]);
  if (!options) return null;
  const pending = params.get("google") === "pending" ? options.pendingName : undefined;
  const ready = verified !== undefined || (pending !== undefined && options.pendingVerified);
  const closed = <Msg error="Sign-ups are closed. Ask the host." />;
  const gate = options.signupClosed ? (
    closed
  ) : (
    <Passcode invite={invite} onVerified={setVerified} />
  );
  if (pending !== undefined) {
    return (
      <AuthShell title="Create account" wide>
        {played === undefined ? (
          <>
            <h1>Have you played here before?</h1>
            <p className="lead">
              This Google account{pending ? ` (${pending})` : ""} isn’t connected to a player yet.
            </p>
            <div className="google-choice">
              <button className="btn primary lg" type="button" onClick={() => setPlayed(true)}>
                Yes, I have an account
              </button>
              <button className="btn lg" type="button" onClick={() => setPlayed(false)}>
                No, I’m new
              </button>
            </div>
          </>
        ) : played ? (
          <>
            <h1>Connect your account</h1>
            <p className="lead">
              Sign in the way you did before, once. After this, Google signs you in.
            </p>
            <PasswordSignIn next={next} connectGoogle />
            <button className="btn ghost" type="button" onClick={() => setPlayed(false)}>
              I’m new here
            </button>
          </>
        ) : (
          <>
            <h1>Create account</h1>
            <p className="lead">Continue as {pending || "a Google user"}</p>
            {ready && !options.signupClosed ? (
              <ProfileForm
                googleName={pending}
                passcode={verified}
                next={next}
                onPlayed={() => setPlayed(true)}
              />
            ) : (
              gate
            )}
            <button className="btn ghost" type="button" onClick={() => setPlayed(true)}>
              I already have an account
            </button>
          </>
        )}
      </AuthShell>
    );
  }
  return (
    <AuthShell title="Create account" wide={ready}>
      <h1>Create account</h1>
      <p className="lead">
        Already have an account?{" "}
        <Link to={`/sign-in?next=${encodeURIComponent(next)}`}>Sign in</Link>
      </p>
      {params.has("google") && <Msg error="Google sign-in expired. Please try again." />}
      {verified === undefined ? (
        gate
      ) : (
        <>
          {options.firstAccount && (
            <p className="lead">Use an admin username to set up the group.</p>
          )}
          <ProfileForm
            passcode={verified}
            next={next}
            offerGoogle={options.google}
            onPlayed={() => navigate(`/sign-in?next=${encodeURIComponent(next)}`)}
          />
        </>
      )}
    </AuthShell>
  );
}

function Passcode({ invite, onVerified }: { invite: string; onVerified: (key: string) => void }) {
  const [key, setKey] = useState(invite);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const attempted = useRef(false);
  const verify = useCallback(
    async (value: string) => {
      setBusy(true);
      setError(null);
      try {
        await post("/api/auth/passcode", { key: value });
        onVerified(value);
      } catch (err) {
        setError(errorText(err));
        setBusy(false);
      }
    },
    [onVerified],
  );
  useEffect(() => {
    if (invite && !attempted.current) {
      attempted.current = true;
      void verify(invite);
    }
  }, [invite, verify]);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void verify(key);
      }}
    >
      <div className="field">
        <label htmlFor="passcode">Group passcode</label>
        <input
          className="in"
          id="passcode"
          type="password"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          disabled={busy}
          value={key}
          onChange={(event) => setKey(event.target.value)}
        />
      </div>
      <Msg error={error} />
      <div className="form-acts">
        <button type="submit" className="btn primary lg" disabled={busy}>
          Continue
        </button>
      </div>
    </form>
  );
}

function ProfileStep({ me, next }: { me: Me; next: string }) {
  return (
    <AuthShell title="Your profile" wide>
      <h1>Who are you?</h1>
      <p className="lead">So the group knows who's at the table, and how to pay you.</p>
      <ProfileForm me={me} next={next} />
    </AuthShell>
  );
}

function ProfileForm({
  me,
  next,
  googleName,
  passcode,
  offerGoogle,
  onPlayed,
}: {
  me?: Me;
  next: string;
  googleName?: string;
  passcode?: string;
  offerGoogle?: boolean;
  /** Signing up, they turn out to have an account already. */
  onPlayed?: () => void;
}) {
  const passwordSignup = !me && googleName === undefined;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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
  // The player this sign-up looks like, until they say which it is.
  const [similar, setSimilar] = useState<string>();

  async function startGoogle() {
    setBusy(true);
    setError(null);
    try {
      const { url } = await post<{ url: string }>("/api/auth/google/start", { key: passcode });
      window.location.assign(url);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  const submit = async (newPlayer: boolean) => {
    setBusy(true);
    setError(null);
    setSimilar(undefined);
    try {
      const shown = displayName.trim() || name.trim().split(/\s+/)[0] || me?.username;
      const profile = { name, displayName: shown, venmo, avatar };
      setMe(
        me
          ? await put<Me>("/api/me", profile)
          : (
              await post<{ me: Me }>("/api/auth/sign-up", {
                ...profile,
                key: passcode,
                ...(newPlayer ? { newPlayer } : {}),
                ...(passwordSignup ? { username, password } : { google: true }),
              })
            ).me,
      );
      navigate(next, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.similar) setSimilar(err.similar);
      else setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void submit(false);
      }}
    >
      {offerGoogle && (
        <div className="google-choice">
          <button className="btn lg" type="button" disabled={busy} onClick={startGoogle}>
            Sign up with Google
          </button>
          <span>or create a username and password</span>
        </div>
      )}
      {passwordSignup && (
        <>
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
      {similar ? (
        <div className="google-choice" role="alert">
          <span>{similar} already plays here. Is that you?</span>
          <button type="button" className="btn primary lg" onClick={onPlayed}>
            Yes, that’s me
          </button>
          <button type="button" className="btn lg" disabled={busy} onClick={() => submit(true)}>
            No, I’m someone else
          </button>
        </div>
      ) : (
        <div className="form-acts">
          <button type="submit" className="btn primary lg" disabled={busy}>
            {me ? "Done" : "Sign up"}
          </button>
        </div>
      )}
    </form>
  );
}
