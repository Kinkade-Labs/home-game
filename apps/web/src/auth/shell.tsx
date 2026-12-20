/** The account pages' frame, plain in 1G's look: a centred panel with the mark, then the footer. */
import { type ReactNode, useEffect } from "react";
import { Foot } from "../foot";

export function AuthShell({
  title,
  wide,
  children,
}: {
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    document.title = `${title} · Home Game`;
  }, [title]);
  return (
    <div className="home auth">
      <main className="auth-in">
        <div className={wide ? "auth-panel wide" : "auth-panel"}>
          <a className="mark" href="/">
            Home Game
          </a>
          {children}
        </div>
      </main>
      <Foot />
    </div>
  );
}

/** `next` from the query, kept to this site's own paths. */
export function nextPath(search: string): string {
  const next = new URLSearchParams(search).get("next");
  return next?.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/";
}
