/** The hub: what's worth another look first, then a session you can narrow down, math that never runs out, and what-ifs. */
import type { DrillItem } from "@home-game/training";
import type { DrillFilters, FilterOption, FilterOptions } from "@home-game/training/drills";
import { filtersFrom, fits, WEAK, weakness } from "@home-game/training/drills";
import { PLAYERS } from "@home-game/training/players";
import { DRILL_KINDS, type DrillKind, type DrillLevel } from "@home-game/training/poker";
import { type ReactNode, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMe } from "../../me";
import { type Everything, useContent } from "../content";
import { Icon } from "../icons";
import { useProgress } from "../progress";
import { Inline } from "../text";
import { Segments } from "../tools/parts";
import { TypeBadge, TypeSprite } from "../type-badge";
import { plural } from "../words";
import { type Catalog, countFits, filtersTo, lookAgain } from "./catalog";
import { Coming } from "./index";
import { A_DAY, leftToday, useItems } from "./items";
import { LEVELS, mathPath, readMath } from "./math-run";
import { newSeed, whatIfPath } from "./session";
import { DEPTH, filterWords, ideaName, POSITION, POT, STREET, WAY } from "./words";

const SIZES = [5, 10, 20] as const;
/** Ideas shown before "all of them". */
const FEW = 8;

export function Hub({ catalog, coming }: { catalog: Catalog | null; coming: Everything }) {
  const { me } = useMe();
  const items = useItems();
  // Read once, or an item falling due mid-look would move the page.
  const [now] = useState(() => Date.now());
  const { concepts } = useProgress();
  const due = useMemo(
    () => (catalog ? lookAgain(catalog, items ?? [], concepts, now, A_DAY) : []),
    [catalog, items, concepts, now],
  );
  const today = Math.min(due.length, leftToday(items ?? [], now));
  return (
    <div className="tr tr-play dh" data-suits={me?.settings?.fourColour ? "four" : "two"}>
      <TypeSprite />
      <header className="tr-top">
        <Link className="tr-ib" to="/training" aria-label="Back to Training">
          <Icon name="back" />
        </Link>
        <h1>Drills</h1>
      </header>
      <main>
        {today > 0 ? (
          <Again n={today} />
        ) : (
          due.length > 0 && (
            <p className="tr-foot-note">
              That's {A_DAY} gone over today. The rest will keep until tomorrow.
            </p>
          )
        )}
        <div className="dh-cols">
          {!catalog ? (
            <section>
              <Coming all={coming} />
            </section>
          ) : catalog.pool.length > 0 ? (
            <Builder catalog={catalog} first={today === 0} />
          ) : (
            <section className="dh-none">
              <h2>Hands</h2>
              <p>
                The hands are still being written. The math below doesn't need them, and it's half
                the battle at $1/$2.
              </p>
            </section>
          )}
          <aside>
            <MathCard />
            {catalog && catalog.whatIfs.length > 0 && <WhatIfs runs={catalog.whatIfs} />}
          </aside>
        </div>
      </main>
    </div>
  );
}

function Again({ n }: { n: number }) {
  return (
    <section className="tr-lit dh-due" aria-labelledby="dh-due">
      <h2 id="dh-due">{plural(n, "hand")} worth another look</h2>
      <p className="tr-lead">
        {n === 1
          ? "You've seen it. The point is whether it stuck."
          : "You've seen these. The point is whether they stuck."}
      </p>
      <div className="go">
        <Link className="tr-btn primary" to={`/training/drills/run?due=1&n=${n}`}>
          {n === 1 ? "Go over it" : "Go over them"}
        </Link>
      </div>
    </section>
  );
}

// ---- a session ----

function Builder({ catalog, first }: { catalog: Catalog; first: boolean }) {
  const { glossary } = useContent();
  const { concepts } = useProgress();
  const navigate = useNavigate();
  const [size, setSize] = useState<number>(10);
  const [filters, setFilters] = useState<DrillFilters>({});
  const [all, setAll] = useState(false);
  const every = useMemo(() => filtersFrom(catalog.pool), [catalog]);
  // Beside each choice, how many it would leave with everything else you've picked.
  const has = useMemo(() => leftWith(catalog.pool, every, filters), [catalog, every, filters]);
  const fit = useMemo(() => countFits(catalog.pool, filters), [catalog, filters]);
  const weak = useMemo(
    () => new Set(concepts.filter((c) => weakness(c) > WEAK && c.seen > 0).map((c) => c.concept)),
    [concepts],
  );
  // What's shaky first; then whatever there's most of.
  const ideas = useMemo(
    () => [...every.concepts].sort((a, b) => Number(weak.has(b.value)) - Number(weak.has(a.value))),
    [every, weak],
  );
  const countOf = new Map(has.concepts.map((c) => [c.value, c.count]));
  const picked = filterWords(filters, glossary);
  const n = Math.min(size, fit);

  const toggle = <K extends "concepts" | "players" | "street" | "depth" | "position" | "pot">(
    key: K,
    value: NonNullable<DrillFilters[K]>[number],
  ) =>
    setFilters((f) => {
      const was = (f[key] ?? []) as (typeof value)[];
      const next = was.includes(value) ? was.filter((v) => v !== value) : [...was, value];
      return { ...f, [key]: next.length ? next : undefined };
    });
  const on = (key: keyof DrillFilters, value: unknown) =>
    ((filters[key] as unknown[] | undefined) ?? []).includes(value);

  const shown = all ? ideas : ideas.filter((c, i) => i < FEW || on("concepts", c.value));
  return (
    <section className="dh-build" aria-labelledby="dh-build">
      <div className="dh-head">
        <h2 id="dh-build">{first ? "Mixed session" : "Or a mixed session"}</h2>
        <p>What's rusty, what's new and what you keep missing, shuffled. Or narrow it down.</p>
      </div>
      <Segments
        label="How many hands"
        value={size}
        options={SIZES.map((id) => ({ id, label: `${id} hands` }))}
        onChange={setSize}
      />
      {has.players.length > 0 && (
        <Group title="Against">
          {has.players.map((o) => (
            <Chip
              key={o.value}
              option={o}
              on={on("players", o.value)}
              onClick={() => toggle("players", o.value)}
            >
              <TypeBadge type={o.value} size="s" />
              {o.value === "unknown" ? "Someone new" : PLAYERS[o.value].name}
            </Chip>
          ))}
        </Group>
      )}
      {ideas.length > 1 && (
        <Group title="On">
          {shown.map((o) => (
            <Chip
              key={o.value}
              option={{ ...o, count: countOf.get(o.value) ?? 0 }}
              on={on("concepts", o.value)}
              onClick={() => toggle("concepts", o.value)}
            >
              {ideaName(o.value, glossary)}
              {weak.has(o.value) && <em>rusty</em>}
            </Chip>
          ))}
          {ideas.length > shown.length || all ? (
            <button type="button" className="tr-quiet" onClick={() => setAll(!all)}>
              {all ? "Fewer" : `All ${ideas.length} ideas`}
            </button>
          ) : null}
        </Group>
      )}
      {has.street.length > 1 && (
        <Group title="Street">
          {has.street.map((o) => (
            <Chip
              key={o.value}
              option={o}
              on={on("street", o.value)}
              onClick={() => toggle("street", o.value)}
            >
              {STREET[o.value]}
            </Chip>
          ))}
        </Group>
      )}
      {has.position.length > 1 && (
        <Group title="You're">
          {has.position.map((o) => (
            <Chip
              key={o.value}
              option={o}
              on={on("position", o.value)}
              onClick={() => toggle("position", o.value)}
            >
              {POSITION[o.value]}
            </Chip>
          ))}
        </Group>
      )}
      {has.depth.length > 1 && (
        <Group title="Stacks">
          {has.depth.map((o) => (
            <Chip
              key={o.value}
              option={o}
              on={on("depth", o.value)}
              onClick={() => toggle("depth", o.value)}
            >
              {DEPTH[o.value]}
            </Chip>
          ))}
        </Group>
      )}
      {has.pot.length > 1 && (
        <Group title="Pot">
          {has.pot.map((o) => (
            <Chip
              key={o.value}
              option={o}
              on={on("pot", o.value)}
              onClick={() => toggle("pot", o.value)}
            >
              {POT[o.value]}
            </Chip>
          ))}
        </Group>
      )}
      {has.multiway.length > 1 && (
        <Group title="Players">
          {has.multiway.map((o) => (
            <Chip
              key={String(o.value)}
              option={o}
              on={filters.multiway === o.value}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  multiway: f.multiway === o.value ? undefined : o.value,
                }))
              }
            >
              {WAY[`${o.value}`]}
            </Chip>
          ))}
        </Group>
      )}
      <div className="dh-go">
        <p aria-live="polite">
          {picked ? (
            <>
              {picked}: {plural(fit, "hand")}
              <button type="button" className="tr-quiet" onClick={() => setFilters({})}>
                Clear
              </button>
            </>
          ) : (
            `Anything, out of ${plural(fit, "hand")}`
          )}
        </p>
        <button
          type="button"
          className={first ? "tr-btn primary" : "tr-btn"}
          disabled={!fit}
          onClick={() => {
            const q = filtersTo(filters);
            q.set("n", String(size));
            q.set("seed", String(newSeed()));
            navigate(`/training/drills/run?${q}`);
          }}
        >
          {fit ? `Deal ${plural(n, "hand")}` : "Nothing fits all of that"}
        </button>
      </div>
    </section>
  );
}

/** Every choice there is, counted among the hands the other headings leave. */
function leftWith(pool: DrillItem[], every: FilterOptions, filters: DrillFilters): FilterOptions {
  const out: Record<string, FilterOption<unknown>[]> = {};
  for (const key of Object.keys(every) as (keyof FilterOptions)[]) {
    const rest = { ...filters, [key]: undefined };
    const counts = filtersFrom(pool.filter((item) => fits(item, rest)))[key];
    out[key] = every[key].map(({ value }) => ({
      value,
      count: counts.find((c) => c.value === value)?.count ?? 0,
    }));
  }
  return out as unknown as FilterOptions;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: buttons in a labelled group, not a form's fieldset.
    <div className="dh-group" role="group" aria-label={title}>
      <h3>{title}</h3>
      <div>{children}</div>
    </div>
  );
}

function Chip<T>({
  option,
  on,
  onClick,
  children,
}: {
  option: FilterOption<T>;
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="dh-chip"
      aria-pressed={on}
      disabled={!on && option.count === 0}
      onClick={onClick}
    >
      {children}
      <small className="fig">{option.count}</small>
    </button>
  );
}

// ---- math ----

function MathCard() {
  const navigate = useNavigate();
  const [set, setSet] = useState(readMath);
  const { kinds } = set;
  const toggle = (k: DrillKind) =>
    setSet((s) => ({
      ...s,
      kinds: s.kinds.includes(k) ? s.kinds.filter((x) => x !== k) : [...s.kinds, k],
    }));
  return (
    <section className="dh-math" aria-labelledby="dh-math">
      <div className="dh-head">
        <h2 id="dh-math">Quick math</h2>
        <p>One tap, next. It never runs out.</p>
      </div>
      <ul className="dh-kinds">
        {DRILL_KINDS.map((d) => (
          <li key={d.kind}>
            <button
              type="button"
              className="dh-chip"
              aria-pressed={kinds.includes(d.kind)}
              title={d.about}
              onClick={() => toggle(d.kind)}
            >
              {d.title}
            </button>
          </li>
        ))}
      </ul>
      <Segments
        label="How hard"
        value={set.level}
        options={LEVELS}
        onChange={(level) => setSet({ ...set, level: level as DrillLevel })}
      />
      <label className="dh-timer">
        <input
          type="checkbox"
          checked={set.timer}
          onChange={(e) => setSet({ ...set, timer: e.target.checked })}
        />
        <span>
          Show a clock
          <small>It only nudges. Running out costs nothing.</small>
        </span>
      </label>
      <button type="button" className="tr-btn" onClick={() => navigate(mathPath(set))}>
        {kinds.length === 0
          ? "Start with a bit of everything"
          : kinds.length === 1
            ? `Start: ${DRILL_KINDS.find((d) => d.kind === kinds[0])?.title.toLowerCase()}`
            : `Start with these ${kinds.length}`}
      </button>
    </section>
  );
}

// ---- what-ifs ----

type Run = Catalog["whatIfs"][number];
/** What changes in it, or that nothing does: the same hand, a street at a time. */
const changesIn = (r: Run) => r.item.whatIf?.twists.filter((t) => !t.next).length ?? 0;

function WhatIfs({ runs: written }: { runs: Catalog["whatIfs"] }) {
  // Hands that only play on come after the ones where something changes.
  const runs = useMemo(
    () => [...written].sort((a, b) => Number(!changesIn(a)) - Number(!changesIn(b))),
    [written],
  );
  const [all, setAll] = useState(false);
  const navigate = useNavigate();
  return (
    <section className="dh-ifs" aria-labelledby="dh-ifs">
      <div className="dh-head">
        <h2 id="dh-ifs">What if</h2>
        <p>One hand, then one thing changes. Then another.</p>
      </div>
      <ul className="tr-extras">
        {(all ? runs : runs.slice(0, 5)).map((r) => (
          <li key={r.item.id}>
            <Link to={whatIfPath(r.item.id)}>
              <b>
                <Inline text={r.title} plain />
              </b>
              <span>
                {r.from}, {changesIn(r) ? plural(changesIn(r), "change") : "one hand played on"}
              </span>
              <Icon name="next" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="dh-more">
        {runs.length > 1 && (
          <button
            type="button"
            className="tr-btn"
            onClick={() => {
              const run = runs[Math.floor(Math.random() * runs.length)];
              if (run) navigate(whatIfPath(run.item.id));
            }}
          >
            Pick one for me
          </button>
        )}
        {runs.length > 5 && (
          <button type="button" className="tr-quiet" onClick={() => setAll(!all)}>
            {all ? "Fewer" : `All ${runs.length}`}
          </button>
        )}
      </div>
    </section>
  );
}
