/** Glossary words: a tap opens what one means; /training/glossary lists them all. */
import type { GlossaryEntry } from "@home-game/training";
import { glossaryEntry } from "@home-game/training/glossary";
import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { lessonOn, lessonPath, useContent } from "./content";
import { Icon } from "./icons";
import { Sheet } from "./sheet";
import { Inline, Prose, plainText } from "./text";

const TermContext = createContext<{ open: (id: string) => void }>({ open: () => {} });

/** A word by its id, or by another word's for the same thing: `term` is how that one says it. */
export function useTerm(id: string): { term: string | undefined; open: () => void } {
  const { glossary } = useContent();
  const { open } = useContext(TermContext);
  return {
    term: glossaryEntry(id, glossary)?.term,
    open: useCallback(() => open(id), [open, id]),
  };
}

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const { glossary, modules } = useContent();
  const [id, setId] = useState<string | null>(null);
  const found = id === null ? null : glossaryEntry(id, glossary);
  const value = useMemo(() => ({ open: setId }), []);
  return (
    <TermContext.Provider value={value}>
      {children}
      {found && (
        <Sheet title={capital(found.term)} onClose={() => setId(null)}>
          <Meaning entry={found.entry} as={found.term} modules={modules} onGo={() => setId(null)} />
        </Sheet>
      )}
    </TermContext.Provider>
  );
}

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function Meaning({
  entry,
  as = entry.term,
  modules,
  onGo,
}: {
  entry: GlossaryEntry;
  /** The word that was tapped, when it isn't the entry's own. */
  as?: string;
  modules: Parameters<typeof lessonOn>[0];
  onGo?: () => void;
}) {
  const taught = lessonOn(modules, entry.id);
  const others = [entry.term, ...(entry.aka ?? []).map((a) => a.term)].filter((t) => t !== as);
  return (
    <div className="tr-meaning">
      {others.length > 0 && <p className="tr-aka">Also {others.join(", ")}</p>}
      <Prose text={entry.short} />
      {entry.example && (
        <div className="tr-example">
          <span>At the table</span>
          <Prose text={entry.example} />
        </div>
      )}
      {taught && (
        <Link
          to={lessonPath(taught.module.id, taught.lesson.id)}
          onClick={onGo}
          className="tr-link"
        >
          Taught in {taught.lesson.title}
          <Icon name="next" />
        </Link>
      )}
    </div>
  );
}

export function GlossaryPage() {
  const { glossary, modules } = useContent();
  const [q, setQ] = useState("");
  const find = q.trim().toLowerCase();
  const groups = useMemo(() => {
    const out = new Map<string, GlossaryEntry[]>();
    const seen = [...glossary].sort((a, b) => a.term.localeCompare(b.term));
    for (const e of seen) {
      if (
        find &&
        ![e.term, ...(e.aka ?? []).map((a) => a.term)].some((t) =>
          t.toLowerCase().includes(find),
        ) &&
        !plainText(e.short).toLowerCase().includes(find)
      )
        continue;
      const first = e.term.charAt(0).toUpperCase();
      const letter = /[A-Z]/.test(first) ? first : "#";
      out.set(letter, [...(out.get(letter) ?? []), e]);
    }
    return [...out];
  }, [glossary, find]);
  return (
    <div className="tr-gloss">
      <Link className="tr-crumb" to="/training">
        <Icon name="back" />
        Training
      </Link>
      <h1>Glossary</h1>
      <p className="tr-lead">Every word the lessons use, in plain terms.</p>
      <input
        className="tr-search"
        type="search"
        placeholder="Find a word"
        aria-label="Find a word"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {groups.map(([letter, entries]) => (
        <section key={letter} aria-label={letter}>
          <h2>{letter}</h2>
          {entries.map((e) => (
            <details key={e.id} id={e.id}>
              <summary>
                <b>{e.term}</b>
                <span>
                  <Inline text={e.short} plain />
                </span>
              </summary>
              <Meaning entry={e} modules={modules} />
            </details>
          ))}
        </section>
      ))}
      {!groups.length && <p className="tr-none">Nothing by that name.</p>}
    </div>
  );
}
