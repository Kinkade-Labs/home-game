/**
 * Home: the header (mark, tabs, me), the tab on show (Games, The group, My profile), the footer,
 * and what opens over the page: a past game (/past/:id, /past/:id/hand/:n) or Start a game (/new)
 * or a sit and go (/new/sit-and-go).
 * Training (/training…) is a tab whose page loads when it's opened; its lessons are full screen.
 * Mini Games (/mini-games…) is a tab here too; its battles cover the whole screen.
 * Built 1:1 from the agreed design, 1G.
 */
import type { GroupMember, Home, Me } from "@home-game/protocol";
import { lazy, Suspense, useCallback, useEffect, useMemo } from "react";
import { matchPath, useLocation, useNavigate } from "react-router-dom";
import { MiniGames } from "../arcade/arcade";
import { Av } from "../avatars";
import { Foot } from "../foot";
import { useMe } from "../me";
import { Trouble } from "../trouble";
import { useLoad } from "./data";
import { FeedbackView } from "./feedback";
import { peopleOf } from "./format";
import { GamesView } from "./games";
import { GroupView } from "./group";
import { InstallCard } from "./install";
import { MiniTable } from "./mini-table";
import { NewGameSheet } from "./new-game";
import { PastGameSheet } from "./past-game";
import { PracticeView } from "./practice";
import { ProfileView } from "./profile";
import { SitAndGoSheet } from "./sit-and-go";
import { Msg } from "./ui";
import "../styles/training-tab.css";

type Tab = "games" | "training" | "group" | "me" | "minis";

const TrainingHome = lazy(() => import("../training/home-routes"));

/** `voiceIn`: the game whose voice you're in. Its voice bar stands in for its mini-table. */
export function HomeApp({ voiceIn = null }: { voiceIn?: string | null }) {
  const { me } = useMe();
  if (!me) return null;
  return <HomeFor me={me} voiceIn={voiceIn} />;
}

function HomeFor({ me, voiceIn }: { me: Me; voiceIn: string | null }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const tab: Tab =
    pathname === "/group"
      ? "group"
      : pathname === "/me"
        ? "me"
        : pathname.startsWith("/mini-games")
          ? "minis"
          : pathname.startsWith("/training")
            ? "training"
            : "games";
  const hand = matchPath("/past/:id/hand/:n", pathname);
  const past = hand ?? matchPath("/past/:id", pathname);
  const starting = pathname === "/new";
  const sitAndGo = pathname === "/new/sit-and-go";
  const feedback = pathname === "/feedback";
  const practicing = pathname === "/practice";

  const home = useLoad<Home>("/api/home");
  const group = useLoad<GroupMember[]>(tab === "group" || tab === "me" ? "/api/group" : null);
  const people = useMemo(() => peopleOf(home.data?.players), [home.data]);
  const reloadHome = home.reload;
  const mine = home.data?.live.filter(
    (g) =>
      g.id !== voiceIn &&
      (g.host === me.username || g.seats.some((s) => s?.player === me.username)),
  );

  // Live games change under us: look again every 20 seconds while Games is on show.
  useEffect(() => {
    if (tab !== "games" && tab !== "minis") return;
    const timer = setInterval(reloadHome, 20_000);
    return () => clearInterval(timer);
  }, [tab, reloadHome]);

  useEffect(() => {
    document.title = feedback
      ? "Feedback · Home Game"
      : tab === "minis"
        ? "Mini Games · Home Game"
        : tab === "training"
          ? "Training · Home Game"
          : tab === "group"
            ? "The group · Home Game"
            : tab === "me"
              ? "My profile · Home Game"
              : "Home Game";
  }, [tab, feedback]);

  const go = (to: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(to);
    scrollTo(0, 0);
  };
  const close = useCallback(() => navigate("/"), [navigate]);
  const firstName = me.displayName || me.username;

  return (
    <div className="home">
      <header className="top">
        <div className="top-in">
          <a className="mark" href="/" onClick={go("/")}>
            Home Game
          </a>
          <div className="tabs" role="tablist" aria-label="Home">
            {(
              [
                ["games", "/", "Games"],
                ["training", "/training", "Training"],
                ["group", "/group", "The group"],
                ["me", "/me", "My profile"],
                ["minis", "/mini-games", "Mini Games"],
              ] as const
            ).map(([t, to, label]) => (
              <button
                type="button"
                key={t}
                className="tab"
                role="tab"
                aria-selected={tab === t}
                onClick={go(to)}
              >
                {label}
                {t === "minis" && !!home.data?.miniGamesWaiting && (
                  <span className="tab-dot" role="img" aria-label="Someone's waiting to play" />
                )}
              </button>
            ))}
          </div>
          <button type="button" className="me-chip" aria-label="My profile" onClick={go("/me")}>
            <span className="nm">{firstName}</span>
            <Av name={me.avatar} />
          </button>
        </div>
      </header>

      <main>
        {practicing && (
          <section className="view" aria-label="Practice">
            <PracticeView />
          </section>
        )}
        {tab === "training" && (
          <section className="view" aria-label="Training">
            <Trouble>
              <Suspense fallback={<p className="loading">Loading…</p>}>
                <TrainingHome />
              </Suspense>
            </Trouble>
          </section>
        )}
        {tab === "minis" && (
          <section className="view" aria-label="Mini Games">
            <MiniGames />
          </section>
        )}
        {feedback && <FeedbackView admin={me.admin} />}
        {tab === "games" && !practicing && !feedback && (
          <section className="view" aria-label="Games">
            {pathname === "/" && <InstallCard />}
            {home.data ? (
              <GamesView home={home.data} me={me} people={people} reload={reloadHome} />
            ) : home.error ? (
              <Msg error={home.error} />
            ) : (
              <p className="loading">Loading…</p>
            )}
          </section>
        )}
        {tab === "group" && (
          <section className="view" aria-label="The group">
            <GroupView
              onDeleted={() => {
                group.reload();
                reloadHome();
              }}
              group={group.data}
              error={group.error}
              me={me}
            />
          </section>
        )}
        {tab === "me" && (
          <section className="view" aria-label="My profile">
            <ProfileView me={me} mine={group.data?.find((m) => m.username === me.username)} />
          </section>
        )}
      </main>

      <Foot />
      {!!mine?.length && (
        <div className="mini-space">
          <div className="mini-tables">
            {mine.map((game) => (
              <MiniTable key={game.id} game={game} me={me.username} reload={reloadHome} />
            ))}
          </div>
        </div>
      )}

      {past?.params.id && (
        <PastGameSheet
          id={past.params.id}
          hand={hand?.params.n ? Number(hand.params.n) : null}
          me={me.username}
          admin={me.admin}
          summary={home.data?.past.find((g) => g.id === past.params.id)}
          people={people}
          onClose={close}
          onChange={reloadHome}
        />
      )}
      {starting && <NewGameSheet onClose={close} />}
      {sitAndGo && <SitAndGoSheet onClose={close} />}
    </div>
  );
}
