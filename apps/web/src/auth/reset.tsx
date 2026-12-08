/** An admin's one-time reset link (/reset?token=…): a new password twice, then signed in. */
import type { Me } from "@home-game/protocol";
import { type FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { get, post } from "../api";
import { errorText, Msg } from "../home/ui";
import { useMe } from "../me";
import { AuthShell } from "./shell";

export function ResetPage() {
  const { setMe } = useMe();
  const navigate = useNavigate();
  const token = new URLSearchParams(useLocation().search).get("token") ?? "";
  const [username, setUsername] = useState<string | null | undefined>(undefined);
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    get<{ username: string | null }>(`/api/auth/reset?token=${encodeURIComponent(token)}`).then(
      (r) => setUsername(r.username),
      () => setUsername(null),
    );
  }, [token]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== again) return setError("The two passwords don't match.");
    setBusy(true);
    setError(null);
    try {
      const res = await post<{ me: Me }>("/api/auth/reset", { token, password });
      setMe(res.me);
      navigate("/", { replace: true });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  if (username === undefined)
    return (
      <AuthShell title="New password">
        <p className="loading">Checking your link…</p>
      </AuthShell>
    );

  if (username === null)
    return (
      <AuthShell title="New password">
        <h1>That link has expired</h1>
        <p className="lead">
          Reset links work once, for a little while. Ask an admin for a new one.
        </p>
        <p className="note">
          Remembered it? <Link to="/sign-in">Sign in</Link>
        </p>
      </AuthShell>
    );

  return (
    <AuthShell title="New password">
      <h1>A new password</h1>
      <p className="lead">
        For <b>{username}</b>. You'll be signed in once it's set.
      </p>
      <form onSubmit={submit}>
        <input type="hidden" autoComplete="username" value={username} readOnly />
        <div className="field">
          <label htmlFor="r-pass">New password</label>
          <input
            className="in"
            id="r-pass"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <span className="help">At least 8 characters.</span>
        </div>
        <div className="field">
          <label htmlFor="r-again">The same again</label>
          <input
            className="in"
            id="r-again"
            type="password"
            autoComplete="new-password"
            value={again}
            onChange={(e) => setAgain(e.target.value)}
            required
          />
        </div>
        <Msg error={error} />
        <div className="form-acts">
          <button type="submit" className="btn primary lg" disabled={busy}>
            Set it and sign in
          </button>
        </div>
      </form>
    </AuthShell>
  );
}
