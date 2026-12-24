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
 *   /training[/:module]  Home: Training (the path, a module, /training/glossary)
 *   /training/:module/:lesson[/drills]  a lesson and its drills, full screen; also
 *   /training/:module/checkpoint
 *   /mini-games       Home: Mini Games, each at its own address:
 *   /mini-games/rat-and-man[/solo]      /mini-games/rat-and-man/b/:id  a game with friends
 *   /replay/:id/:n    hand n of a game played back on the table (in a frame over the table or
 *                     a past game: ReplayModal)
 */
import { lazy, Suspense, useCallback, useState } from "react";
import { matchPath, Navigate, Route, Routes, useLocation, useMatch } from "react-router-dom";
import { JoinPage } from "./auth/join";
import { ResetPage } from "./auth/reset";
import { SignInPage } from "./auth/sign-in";
import { AvatarSprite } from "./avatars";
import { HomeApp } from "./home/home-app";
import { LiveStrip } from "./home/live-strip";
import { useMe } from "./me";
import { ReplayPage } from "./table/replay-page";
import { TablePage } from "./table/table-page";
import { EXTRAS } from "./training/extras";
import { Trouble } from "./trouble";

/** The Training pages that take the whole screen; the rest are a Home tab. */
const FULL_TRAINING = [
  "/training/:module/:lesson",
  "/training/:module/:lesson/drills",
  "/training/:module/checkpoint",
  ...EXTRAS.filter((x) => x.full).map((x) => `/training/${x.path}/*`),
];

/** Pages with no header of Home's, where a live game would go unseen. A tool isn't a lesson. */
const fullScreen = (path: string) =>
  ["/practice/:id", ...FULL_TRAINING].some((p) => matchPath(p, path)) &&
  !EXTRAS.some((x) => !x.full && matchPath(`/training/${x.path}/*`, path));

/** Lessons are their own chunk: Home and the table don't carry them. */
const TrainingRun = lazy(() => import("./training/run-routes"));

export function App() {
  // The table is outside the routes, so it can outlive its address: while you're in voice it stays,
  // out of sight, and you're still in the game. Any other time it goes when you leave it.
  const here = useMatch("/g/:id")?.params.id;
  const [voiceIn, setVoiceIn] = useState<string | null>(null);
  const table = here ?? voiceIn;
  const full = fullScreen(useLocation().pathname);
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
      {full && <LiveStrip voiceIn={voiceIn} />}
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
        {FULL_TRAINING.map((path) => (
          <Route
            key={path}
            path={path}
            element={
              <SignedIn>
                <Trouble className="home waiting" back>
                  <Suspense fallback={<p className="home waiting">Dealing…</p>}>
                    <TrainingRun />
                  </Suspense>
                </Trouble>
              </SignedIn>
            }
          />
        ))}
        {/* These have pages of their own under them, which a lesson's address would catch. */}
        {EXTRAS.filter((x) => !x.full).map((x) => (
          <Route
            key={x.path}
            path={`/training/${x.path}/*`}
            element={
              <SignedIn>
                <HomeApp voiceIn={voiceIn} />
              </SignedIn>
            }
          />
        ))}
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
