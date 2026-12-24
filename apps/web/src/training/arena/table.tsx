/**
 * The arena's panels at the table, in their own chunk: who somebody is, what they could have had,
 * the four questions about this decision, and the session. One panel at a time: beside the table
 * on a desktop, up from the bottom on a phone.
 */
import type { ArenaBot } from "@home-game/protocol";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useMe } from "../../me";
import { Icon } from "../icons";
import { TrainingShell } from "../shell";
import { TypeSprite } from "../type-badge";
import { HandPanel } from "./hand-panel";
import type { ArenaPanelProps, ArenaView } from "./hook";
import { PersonPanel } from "./person-panel";
import { SessionPanel } from "./session-panel";
import { type HandStory, storiesOf } from "./story";
import { keepRead, type Read, readsFor } from "./think";
import { ThinkPanel } from "./think-panel";

/** What every panel is handed. */
export interface AtTable extends Omit<ArenaPanelProps, "view" | "bots"> {
  you: string;
  hands: HandStory[];
  bots: Map<string, ArenaBot>;
  /** The name at the seat, "you" for you. */
  nameOf: (player: string) => string;
  faceOf: (player: string) => string;
  reads: Read[];
  onRead: (read: Read) => void;
}

export default function ArenaTable(props: ArenaPanelProps) {
  return (
    <>
      <TypeSprite />
      {props.view && props.data.you && (
        <Panel key={keyOf(props.view)} {...props} view={props.view} you={props.data.you} />
      )}
    </>
  );
}

const keyOf = (v: ArenaView) => `${v.t}:${"player" in v && v.t === "player" ? v.player : ""}`;

function Panel({
  view,
  you,
  bots: list,
  ...props
}: ArenaPanelProps & { view: ArenaView; you: string }) {
  const { me } = useMe();
  const { data, table, onClose, phone } = props;
  const hands = useMemo(() => storiesOf(data.log.map((e) => e.event)), [data.log]);
  const bots = useMemo(() => new Map(list.map((b) => [b.player, b])), [list]);
  const [reads, setReads] = useState(() => readsFor(table));
  const onRead = useCallback((r: Read) => setReads(keepRead(table, r)), [table]);
  const { players } = data;
  const at: AtTable = {
    ...props,
    you,
    hands,
    bots,
    reads,
    onRead,
    nameOf: (p) => (p === you ? "you" : (players[p]?.displayName ?? p)),
    faceOf: (p) => {
      const type = bots.get(p)?.type;
      return type ? `type-${type}` : (players[p]?.avatar ?? "fox");
    },
  };

  const title =
    view.t === "player"
      ? at.nameOf(view.player)
      : view.t === "hand"
        ? "What could they have had?"
        : view.t === "think"
          ? "Think it through"
          : "Your session";
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    // A phone's panel covers the table, so it takes the focus with it.
    if (phone) root.current?.focus({ preventScroll: true });
  }, [phone]);

  return createPortal(
    <aside
      ref={root}
      className="tr ar-panel"
      data-t={view.t}
      data-suits={me?.settings?.fourColour ? "four" : "two"}
      role="dialog"
      aria-label={title}
      aria-modal={phone || undefined}
      tabIndex={-1}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" className="tr-ib" aria-label="Close" onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>
      <TrainingShell>
        {view.t === "player" ? (
          <PersonPanel at={at} player={view.player} />
        ) : view.t === "hand" ? (
          <HandPanel at={at} view={view} />
        ) : view.t === "think" ? (
          <ThinkPanel at={at} />
        ) : (
          <SessionPanel at={at} />
        )}
      </TrainingShell>
    </aside>,
    document.body,
  );
}
