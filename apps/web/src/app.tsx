/**
 * The front end's routes. Home (its tabs, a past game over the page, Start a game) and the table
 * each have their own folder; sign-up, sign-in and the reset link are in auth/.
 *
 *   /                 Home: Games            /g/:id        a game's table (its permanent link)
 *   /group            Home: The group        /join?key=…   create an account
 *   /me               Home: My profile       /sign-in      sign in
 *   /past/:id[/hand/:n]  a past game over Home   /reset?token=…  an admin's reset link
 *   /new              Start a game, over Home
 *   /practice         Practice: demos and free play against bots (Home)
 *   /practice/:id     a practice table (TablePage with `practice`)
 *   /mini-games       Home: Mini Games, each at its own address:
 *   /mini-games/rat-and-man[/solo]      /mini-games/rat-and-man/b/:id  a game with friends
 *   /replay/:id/:n    hand n of a game played back on the table (in a frame over the table or
 *                     a past game: ReplayModal)
 */
import { useCallback, useState } from "react";
import { Navigate, Route, Routes, useLocation, useMatch } from "react-router-dom";
import { JoinPage } from "./auth/join";
import { ResetPage } from "./auth/reset";
import { SignInPage } from "./auth/sign-in";
import { AvatarSprite } from "./avatars";
import { HomeApp } from "./home/home-app";
import { useMe } from "./me";
import { ReplayPage } from "./table/replay-page";
import { TablePage } from "./table/table-page";

export function App() {
  // The table is outside the routes, so it can outlive its address: while you're in voice it stays,
  // out of sight, and you're still in the game. Any other time it goes when you leave it.
  const here = useMatch("/g/:id")?.params.id;
  const [voiceIn, setVoiceIn] = useState<string | null>(null);
  const table = here ?? voiceIn;
  const onVoiceOn = useCallback(
    (game: string, on: boolean) => setVoiceIn((now) => (on ? game : now === game ? null : now)),
    [],
  );
  return (
    <>
      <AvatarSprite />
      {table && (
        <SignedIn>
          <div style={{ display: here ? "contents" : "none" }}>
            <TablePage key={table} gameId={table} away={!here} onVoiceOn={onVoiceOn} />
          </div>
        </SignedIn>
      )}
      <Routes>
        <Route path="/sign-up" element={<JoinPage />} />
        <Route path="/join" element={<JoinPage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/reset" element={<ResetPage />} />
        <Route
          path="/practice/:id"
          element={
            <SignedIn>
              <TablePage practice />
            </SignedIn>
          }
        />
        <Route
          path="/replay/:id/:hand"
          element={
            <SignedIn>
              <ReplayPage />
            </SignedIn>
          }
        />
        <Route path="/g/:id" element={null} />
        {/* Links from when Mini Games was the arcade. */}
        <Route path="/arcade/*" element={<Moved />} />
        <Route
          path="*"
          element={
            <SignedIn>
              <HomeApp voiceIn={voiceIn} />
            </SignedIn>
          }
        />
      </Routes>
    </>
  );
}

function Moved() {
  const { pathname } = useLocation();
  return <Navigate to={pathname.replace(/^\/arcade/, "/mini-games")} replace />;
}

/** Signed out: off to sign in, coming back here after. Mid sign-up: back to the profile step. */
function SignedIn({ children }: { children: React.ReactNode }) {
  const { me } = useMe();
  const location = useLocation();
  if (me === undefined) return null;
  const here = location.pathname + location.search;
  if (me === null) return <Navigate to={`/sign-in?next=${encodeURIComponent(here)}`} replace />;
  if (me.needsProfile) return <Navigate to={`/join?next=${encodeURIComponent(here)}`} replace />;
  return <>{children}</>;
}
