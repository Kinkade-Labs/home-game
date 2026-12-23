/** The way out of the game's pages: Home, the arcade, and the leaderboards. */
import { Link } from "react-router-dom";

export function Nav() {
  return (
    <nav className="rm-nav" aria-label="Rat and Man">
      <Link to="/">Home</Link>
      <Link to="/arcade">Arcade</Link>
      <Link to="/arcade/rat-and-man">Play</Link>
      <Link to="/arcade/rat-and-man/leaderboard">Leaderboard</Link>
    </nav>
  );
}
