/** What every Training page needs round it: the curriculum, your progress, glossary taps, and its styles. */
import { Component, type ReactNode, Suspense } from "react";
import { useMe } from "../me";
import { LoadedContent } from "./content";
import { GlossaryProvider } from "./glossary";
import { ProgressProvider } from "./progress";
import "../styles/training.css";
import "../styles/training-stage.css";
import "../styles/training-home.css";

export function TrainingShell({ children, full = false }: { children: ReactNode; full?: boolean }) {
  const { me } = useMe();
  const wait = <p className={full ? "tr tr-wait" : "tr-wait"}>Dealing…</p>;
  return (
    <Trouble full={full}>
      <Suspense fallback={wait}>
        <LoadedContent>
          <ProgressProvider who={me?.username ?? ""}>
            <GlossaryProvider>{children}</GlossaryProvider>
          </ProgressProvider>
        </LoadedContent>
      </Suspense>
    </Trouble>
  );
}

/** A lost connection while a lesson's chunk loads, or a screen that broke: say so, and a way on. */
class Trouble extends Component<{ children: ReactNode; full: boolean }, { broke: boolean }> {
  override state = { broke: false };
  static getDerivedStateFromError() {
    return { broke: true };
  }
  override render() {
    if (!this.state.broke) return this.props.children;
    return (
      <div className={this.props.full ? "tr tr-wait" : "tr-wait"}>
        <p>That didn't load.</p>
        <button type="button" className="tr-btn" onClick={() => location.reload()}>
          Try again
        </button>
      </div>
    );
  }
}
