/** /training/tools: six tools, each one tap from the others, already filled in with something worth looking at. */
import type { Card } from "@home-game/dealer";
import type { RangeLike } from "@home-game/training/poker";
import { type ComponentType, lazy, Suspense } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import type { ToolProps } from "../blocks";
import { Icon } from "../icons";
import { TypeSprite } from "../type-badge";
import Ranges from "./ranges";
import "../../styles/training-stage.css";
import "../../styles/training-tools.css";

const EquityTool = lazy(() => import("./equity"));

/** A range handed over from the explorer. */
interface Handed {
  range: RangeLike;
  board: Card[];
  hand: Card[];
  who: string;
}

function Equity() {
  const { state, key } = useLocation() as { state: Handed | null; key: string };
  return (
    <EquityTool
      key={key}
      title="Equity"
      preset={
        state
          ? {
              board: state.board.join(" "),
              hand: (state.hand.length ? state.hand : freeAces(state.board)).join(" "),
            }
          : { hand: "Qs Qd", board: "Kh 9h 4c" }
      }
      handed={state ? { range: state.range, who: state.who } : undefined}
    />
  );
}
/** Two aces that aren't on the board, to start the argument. */
const freeAces = (board: Card[]) =>
  (["As", "Ad", "Ac", "Ah"] as Card[]).filter((c) => !board.includes(c)).slice(0, 2);

const plain = (load: () => Promise<{ default: ComponentType<ToolProps> }>): ComponentType => {
  const Tool = lazy(load);
  return () => <Tool title="" preset={{}} />;
};

const TOOLS: { path: string; name: string; asks: string; Tool: ComponentType }[] = [
  { path: "", name: "Ranges", asks: "What can they still have?", Tool: Ranges },
  { path: "equity", name: "Equity", asks: "How often do I win?", Tool: Equity },
  { path: "odds", name: "Odds", asks: "Is the price right?", Tool: plain(() => import("./odds")) },
  { path: "outs", name: "Outs", asks: "Which cards help me?", Tool: plain(() => import("./outs")) },
  {
    path: "stacks",
    name: "Stacks",
    asks: "How deep is this, really?",
    Tool: plain(() => import("./stacks")),
  },
  {
    path: "combos",
    name: "Combos",
    asks: "How many ways can they have it?",
    Tool: plain(() => import("./combos")),
  },
];

export default function ToolsPage() {
  const slug = useLocation().pathname.split("/")[3] ?? "";
  const { asks, Tool } = TOOLS.find((t) => t.path === slug) ?? (TOOLS[0] as (typeof TOOLS)[number]);
  return (
    <div className="tl-page">
      <TypeSprite />
      <nav aria-label="Tools">
        <Link className="tr-crumb" to="/training">
          <Icon name="back" />
          Training
        </Link>
        <ul>
          {TOOLS.map((t) => (
            <li key={t.path}>
              <NavLink to={`/training/tools${t.path && `/${t.path}`}`} end replace>
                <b>{t.name}</b>
                <span>{t.asks}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="tl-tool">
        <h1>{asks}</h1>
        <Suspense fallback={<p className="tr-wait">Counting…</p>}>
          <Tool />
        </Suspense>
      </div>
    </div>
  );
}
