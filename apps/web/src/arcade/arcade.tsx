/** Mini Games: the group's little games. Nothing in it touches money or poker stats. */
import { lazy, Suspense } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { Portrait } from "./rat-and-man/portrait";
import "../styles/arcade.css";

/** Their own downloads: poker shouldn't wait for them. */
const GamePage = lazy(() =>
  import("./rat-and-man/game-page").then((m) => ({ default: m.GamePage })),
);
const SoloPage = lazy(() => import("./rat-and-man/solo").then((m) => ({ default: m.SoloPage })));
const RoomPage = lazy(() => import("./rat-and-man/room").then((m) => ({ default: m.RoomPage })));

export function MiniGames() {
  return (
    <Suspense fallback={<p className="loading">Loading…</p>}>
      <Routes>
        <Route path="/mini-games" element={<Shelf />} />
        <Route path="/mini-games/rat-and-man" element={<GamePage />} />
        <Route path="/mini-games/rat-and-man/solo" element={<SoloPage />} />
        <Route path="/mini-games/rat-and-man/b/:id" element={<RoomPage />} />
        <Route path="*" element={<Navigate to="/mini-games" replace />} />
      </Routes>
    </Suspense>
  );
}

function Shelf() {
  return (
    <Link className="arcade-game" to="/mini-games/rat-and-man">
      <span className="arcade-scene" aria-hidden="true">
        {["connor", "hunter", "sam"].map((id) => (
          <Portrait key={id} id={id} />
        ))}
      </span>
      <span className="arcade-words">
        <strong>A Song of Rat and Man</strong>
      </span>
    </Link>
  );
}
