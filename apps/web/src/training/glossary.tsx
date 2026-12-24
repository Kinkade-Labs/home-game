/** Glossary words: a tap opens what one means; /training/glossary lists them all. */
import type { GlossaryEntry } from "@home-game/training";
import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { allLessons, lessonPath, useContent } from "./content";
import { Icon } from "./icons";
import { Sheet } from "./sheet";
import { Inline, Prose, plainText } from "./text";

const TermContext = createContext<{ open: (id: string) => void }>({ open: () => {} });

export function useTerm(id: string): { entry: GlossaryEntry | undefined; open: () => void } {
  const { glossary } = useContent();
  const { open } = useContext(TermContext);
  return {
    entry: glossary.find((e) => e.id === id),
    open: useCallback(() => open(id), [open, id]),
  };
}

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const { glossary, modules } = useContent();
  const [id, setId] = useState<string | null>(null);
  const entry = glossary.find((e) => e.id === id);
  const value = useMemo(() => ({ open: setId }), []);
  return (
    <TermContext.Provider value={value}>
      {children}
      {entry && (
        <Sheet title={capital(entry.term)} onClose={() => setId(null)}>
          <Meaning entry={entry} modules={modules} onGo={() => setId(null)} />
        </Sheet>
      )}
    </TermContext.Provider>
  );
}

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function Meaning({
  entry,
  modules,
  onGo,
}: {
  entry: GlossaryEntry;
  modules: Parameters<typeof allLessons>[0];
  onGo?: () => void;
}) {
  const taught = allLessons(modules).find((l) => l.lesson.id === entry.lesson);
  return (
    <div className="tr-meaning">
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
        !e.term.toLowerCase().includes(find) &&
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
