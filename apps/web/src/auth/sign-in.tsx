/** Sign in: username and password, then back where you were going. */
import type { Me } from "@home-game/protocol";
import { type FormEvent, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { post } from "../api";
import { errorText, Msg } from "../home/ui";
import { useMe } from "../me";
import { AuthShell, nextPath } from "./shell";

export function SignInPage() {
  const { me, setMe } = useMe();
  const navigate = useNavigate();
  const { search } = useLocation();
  const next = nextPath(search);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in: straight on.
  useEffect(() => {
    if (me) navigate(next, { replace: true });
  }, [me, next, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await post<{ me: Me }>("/api/auth/sign-in", { username, password });
      setMe(res.me);
      navigate(next, { replace: true });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Sign in">
      <h1>Sign in</h1>
      <p className="lead">The group's poker room. Chips here, money on Venmo.</p>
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
            Sign in
          </button>
        </div>
        <p className="note">
          New here? Open the group's invite link. Forgot your password? An admin can make you a
          reset link.
        </p>
      </form>
    </AuthShell>
  );
}
