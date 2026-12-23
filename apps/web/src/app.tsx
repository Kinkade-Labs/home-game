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
 *   /arcade           Home: the little games; each has its own pages:
 *   /arcade/rat-and-man[/leaderboard]   /arcade/rat-and-man/b/:id  a battle with friends
 *   /replay/:id/:n    hand n of a game played back on the table (in a frame over the table or
 *                     a past game: ReplayModal)
 */
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { JoinPage } from "./auth/join";
import { ResetPage } from "./auth/reset";
import { SignInPage } from "./auth/sign-in";
import { AvatarSprite } from "./avatars";
import { HomeApp } from "./home/home-app";
import { useMe } from "./me";
import { ReplayPage } from "./table/replay-page";
import { TablePage } from "./table/table-page";

/** Its own download: poker shouldn't wait for it. */
const RatAndManPage = lazy(() =>
  import("./arcade/rat-and-man/page").then((m) => ({ default: m.RatAndManPage })),
);

const RoomPage = lazy(() =>
  import("./arcade/rat-and-man/room").then((m) => ({ default: m.RoomPage })),
);
const LeaderboardPage = lazy(() =>
  import("./arcade/rat-and-man/leaderboard").then((m) => ({ default: m.LeaderboardPage })),
);
const ARCADE = [
  ["/arcade/rat-and-man", RatAndManPage],
  ["/arcade/rat-and-man/leaderboard", LeaderboardPage],
  ["/arcade/rat-and-man/b/:id", RoomPage],
] as const;

export function App() {
  return (
    <>
      <AvatarSprite />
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
        <Route
          path="/g/:id"
          element={
            <SignedIn>
              <TablePage />
            </SignedIn>
          }
        />
        {ARCADE.map(([path, Page]) => (
          <Route
            key={path}
            path={path}
            element={
              <SignedIn>
                <Suspense fallback={null}>
                  <Page />
                </Suspense>
              </SignedIn>
            }
          />
        ))}
        <Route
          path="*"
          element={
            <SignedIn>
              <HomeApp />
            </SignedIn>
          }
        />
      </Routes>
    </>
  );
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
