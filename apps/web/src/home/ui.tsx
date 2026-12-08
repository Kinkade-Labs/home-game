/** Small pieces Home draws in many places: 1G's icons, a signed figure, Copy buttons, cards. */
import type { Card } from "@home-game/dealer";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { dollars } from "../money";

const ICONS = {
  plus: <path d="M12 5v14M5 12h14" />,
  eye: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </>
  ),
  chevron: <path d="M9 6l6 6-6 6" />,
  back: <path d="M15 6l-6 6 6 6" />,
  check: <path d="M20 6L9 17l-5-5" />,
  close: <path d="M18 6L6 18M6 6l12 12" />,
  lock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  chat: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
};

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

/** A net as 1G writes it: <span class="sg">+</span>$610, the sign set apart. */
export function Signed({ cents }: { cents: number }) {
  if (cents === 0) return <>$0</>;
  return (
    <>
      <span className="sg">{cents > 0 ? "+" : "−"}</span>
      {dollars(Math.abs(cents))}
    </>
  );
}

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard refused (an insecure origin, or no permission): nothing more to do.
  }
}

/** A Copy button whose label says "Copied" for a moment, as 1G's do. */
export function CopyButton({
  text,
  label,
  className = "btn ghost sm copy",
  icon = "copy",
  done = "Copied",
}: {
  text: string | (() => string);
  label: string;
  className?: string;
  icon?: keyof typeof ICONS;
  done?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        copyText(typeof text === "function" ? text() : text);
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1500);
      }}
    >
      <Icon name={icon} />
      <span className="lbl">{copied ? done : label}</span>
    </button>
  );
}

const SUITS: Record<string, { glyph: string; name: string; red: boolean }> = {
  s: { glyph: "♠", name: "spades", red: false },
  h: { glyph: "♥", name: "hearts", red: true },
  d: { glyph: "♦", name: "diamonds", red: true },
  c: { glyph: "♣", name: "clubs", red: false },
};
const RANK_NAMES: Record<string, string> = {
  A: "Ace",
  K: "King",
  Q: "Queen",
  J: "Jack",
  T: "10",
};

/**
 * A playing card, face up. Only ever handed a card the viewer may see: one on a board, one shown,
 * one dealt face up, or their own.
 */
export function PlayingCard({ card, small }: { card: Card; small?: boolean }) {
  const rank = card[0] ?? "";
  const suit = SUITS[card[1] ?? ""] ?? { glyph: "?", name: "?", red: false };
  const label = `${RANK_NAMES[rank] ?? rank} of ${suit.name}`;
  return (
    <span
      className={["pc", small && "sm", suit.red && "r"].filter(Boolean).join(" ")}
      role="img"
      aria-label={label}
      data-card={card}
    >
      {rank === "T" ? "10" : rank}
      <i>{suit.glyph}</i>
      <span className="big">{suit.glyph}</span>
    </span>
  );
}

/** A card face down: nothing about it is in the page. */
export function CardBack({ small }: { small?: boolean }) {
  return <span className={small ? "pc sm back" : "pc back"} role="img" aria-label="Face down" />;
}

export function Msg({ error, ok }: { error?: string | null; ok?: ReactNode }) {
  if (error)
    return (
      <p className="form-msg" role="alert">
        {error}
      </p>
    );
  if (ok)
    return (
      <p className="form-msg ok" role="status">
        {ok}
      </p>
    );
  return null;
}

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}
