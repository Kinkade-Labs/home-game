/**
 * One chat message: who and what, the message it answers (tap to go to it), and what people have put
 * on it. Tap the message, or its small face on the right, for the reactions and Reply; until then
 * nothing extra is on screen.
 */
import {
  CHAT_REACTIONS,
  type ChatMessage,
  type ChatReaction,
  type PublicPlayer,
} from "@home-game/protocol";
import { useLayoutEffect, useRef } from "react";
import { Av } from "../avatars";
import { firstName } from "./log-view";

export function ChatLine({
  message,
  answers,
  you,
  players,
  open,
  onOpen,
  onReact,
  onReply,
  onGoTo,
}: {
  message: ChatMessage;
  /** The message this one answers; undefined when it's from before what's loaded. */
  answers: ChatMessage | undefined;
  you: string | null;
  players: Record<string, PublicPlayer>;
  /** Its reactions and Reply are showing. */
  open: boolean;
  onOpen: (open: boolean) => void;
  onReact: (emoji: ChatReaction, on: boolean) => void;
  onReply: () => void;
  onGoTo: (seq: number) => void;
}) {
  const { seq, username, text, replyTo, reactions = {} } = message;
  const name = (p: string) => (p === you ? "You" : firstName(players, p));
  const mine = (emoji: ChatReaction) => !!you && !!reactions[emoji]?.includes(you);
  const li = useRef<HTMLLIElement>(null);
  // The last message's row would open under the edge.
  useLayoutEffect(() => {
    if (open) li.current?.scrollIntoView?.({ block: "nearest" });
  }, [open]);
  const on = CHAT_REACTIONS.filter((e) => reactions[e]?.length);
  return (
    // The whole message is a tap target for a thumb; the face button does the same for a keyboard.
    // biome-ignore lint/a11y/useKeyWithClickEvents: see above.
    <li
      ref={li}
      className={username === you ? "mine" : undefined}
      data-seq={seq}
      onClick={(e) => {
        if ((e.target as Element).closest("button") || getSelection()?.toString()) return;
        onOpen(!open);
      }}
    >
      <Av name={players[username]?.avatar ?? "shark"} />
      <div>
        <b>{name(username)}</b>
        {replyTo !== undefined ? (
          <button
            type="button"
            className="quote"
            disabled={!answers}
            aria-label={
              answers ? `In reply to ${name(answers.username)}: ${answers.text}` : undefined
            }
            onClick={() => onGoTo(replyTo)}
          >
            {answers ? `${name(answers.username)}: ${answers.text}` : "An earlier message"}
          </button>
        ) : null}
        {text}
        {on.length ? (
          <span className="on-msg">
            {on.map((e) => (
              <button
                type="button"
                key={e}
                aria-pressed={mine(e)}
                aria-label={`${e} ${reactions[e]?.length}: ${reactions[e]?.map(name).join(", ")}`}
                title={reactions[e]?.map(name).join(", ")}
                onClick={() => onReact(e, !mine(e))}
              >
                {e} <span className="fig">{reactions[e]?.length}</span>
              </button>
            ))}
          </span>
        ) : null}
        {open ? (
          <span className="msg-acts">
            {CHAT_REACTIONS.map((e) => (
              <button
                type="button"
                key={e}
                aria-label={mine(e) ? `Take back ${e}` : `React ${e}`}
                aria-pressed={mine(e)}
                onClick={() => {
                  onReact(e, !mine(e));
                  onOpen(false);
                }}
              >
                {e}
              </button>
            ))}
            <button type="button" className="reply" onClick={onReply}>
              Reply
            </button>
          </span>
        ) : null}
      </div>
      <button
        type="button"
        className="msg-more"
        aria-label={`React or reply to ${name(username)}`}
        aria-expanded={open}
        onClick={() => onOpen(!open)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
        </svg>
      </button>
    </li>
  );
}
