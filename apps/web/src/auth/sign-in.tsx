/** Sign in: username and password, then back where you were going. */
import type { Me } from "@home-game/protocol";
import { type FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { post } from "../api";
import { errorText, Msg } from "../home/ui";
import { useMe } from "../me";
import { ContinueGoogle, useAuthOptions } from "./google";
import { AuthShell, nextPath } from "./shell";

export function SignInPage() {
  const { me } = useMe();
  const navigate = useNavigate();
  const { search } = useLocation();
  const next = nextPath(search);
  const options = useAuthOptions();
  // Already signed in: straight on.
  useEffect(() => {
    if (me) navigate(next, { replace: true });
  }, [me, next, navigate]);

  if (me !== null) return null;
  return (
    <AuthShell title="Sign in">
      <h1>Sign in</h1>
      <p className="lead">The group's poker room. Chips here, money on Venmo.</p>
      {new URLSearchParams(search).has("google") && (
        <Msg error="Google sign-in failed. Please try again with a verified account." />
      )}
      {options?.google && <ContinueGoogle />}
      <PasswordSignIn next={next} />
      <p className="note">
        New here? <Link to={`/join?next=${encodeURIComponent(next)}`}>Create an account</Link>
      </p>
    </AuthShell>
  );
}

export function PasswordSignIn({ next, connectGoogle }: { next: string; connectGoogle?: boolean }) {
  const { setMe } = useMe();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await post<{ me: Me }>("/api/auth/sign-in", {
        username,
        password,
        connectGoogle,
      });
      setMe(res.me);
      navigate(next, { replace: true });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <div className="field">
        <label htmlFor="si-user">Username</label>
        <input
          className="in"
          id="si-user"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="si-pass">Password</label>
        <input
          className="in"
          id="si-pass"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <Msg error={error} />
      <div className="form-acts">
        <button type="submit" className="btn primary lg" disabled={busy}>
          {connectGoogle ? "Sign in to connect Google" : "Sign in"}
        </button>
      </div>
      <p className="note">
        Forgot your username or password? Ask an admin: they can tell you your username and make you
        a reset link.
      </p>
    </form>
  );
}
