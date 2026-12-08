import { Database } from "bun:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * D1 for `bun test`: an in-memory bun:sqlite database (D1 is SQLite) built from the product's
 * real migrations, behind the parts of D1's API that Drizzle and the Worker use. Miniflare's own
 * D1 doesn't load under Bun. Copied from library/patterns/templates/d1-stand-in.ts into the
 * Worker's tests (`apps/worker/test/`; Mailroom keeps it in `support.ts`).
 *
 *   const d1 = new TestD1();
 *   const env = { DB: d1.asD1(), … };
 */

const MIGRATIONS = join(import.meta.dir, "../../../packages/db/migrations");

type Value = string | number | bigint | boolean | null | Uint8Array;

function bindable(params: unknown[]): Value[] {
  return params.map((param) => {
    if (param === undefined) return null;
    if (typeof param === "boolean") return param ? 1 : 0;
    if (param instanceof ArrayBuffer) return new Uint8Array(param);
    return param as Value;
  });
}

class Statement {
  private params: Value[] = [];

  constructor(
    private readonly db: Database,
    readonly sql: string,
  ) {}

  bind(...params: unknown[]): Statement {
    const next = new Statement(this.db, this.sql);
    next.params = bindable(params);
    return next;
  }

  allSync() {
    return this.db.query(this.sql).all(...this.params) as Record<string, unknown>[];
  }

  async all<T>() {
    return { results: this.allSync() as T[], success: true, meta: {} };
  }

  async first<T>(column?: string): Promise<T | null> {
    const row = this.allSync()[0];
    if (!row) return null;
    return (column ? row[column] : row) as T;
  }

  runSync() {
    const result = this.db.query(this.sql).run(...this.params);
    return {
      results: [],
      success: true,
      meta: { changes: result.changes, last_row_id: Number(result.lastInsertRowid) },
    };
  }

  async run() {
    return this.runSync();
  }

  async raw<T>() {
    return this.db.query(this.sql).values(...this.params) as T[];
  }
}

export class TestD1 {
  readonly db = new Database(":memory:");

  constructor() {
    this.db.exec("PRAGMA foreign_keys = ON");
    for (const file of readdirSync(MIGRATIONS)
      .filter((name) => name.endsWith(".sql"))
      .sort()) {
      const sql = readFileSync(join(MIGRATIONS, file), "utf8");
      for (const statement of sql.split("--> statement-breakpoint")) {
        if (statement.trim()) this.db.exec(statement);
      }
    }
  }

  prepare(sql: string) {
    return new Statement(this.db, sql);
  }

  /** D1 runs a batch as one transaction; so does this. */
  async batch(statements: Statement[]) {
    return this.db.transaction(() =>
      statements.map((statement) =>
        /^\s*(select|with)\b/i.test(statement.sql) || /\breturning\b/i.test(statement.sql)
          ? { results: statement.allSync(), success: true, meta: {} }
          : statement.runSync(),
      ),
    )();
  }

  async exec(sql: string) {
    this.db.exec(sql);
    return { count: 1, duration: 0 };
  }

  asD1(): D1Database {
    return this as unknown as D1Database;
  }
}
