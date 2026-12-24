/** Works out a lesson's sums ("112 / (335 + 112)") without running any code. */

/**
 * + - * / ^ and brackets. Also takes ×, ÷, −, "$" and commas in amounts, and "35%" as 0.35.
 * Throws with the place it stopped making sense.
 */
export function evaluate(text: string): number {
  const tokens = text
    .replace(/[×]/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/\$/g, "")
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .match(/\d+(?:\.\d+)?|\.\d+|[-+*/^()%]|\S/g);
  if (!tokens) throw new Error("there's nothing to add up");
  let at = 0;
  const take = () => tokens[at++];
  const stuck = (): never => {
    throw new Error(`can't read "${tokens[at] ?? "the end"}" in "${text}"`);
  };
  const value = (): number => {
    const t = tokens[at];
    if (t === "-") {
      take();
      return -value();
    }
    let out: number;
    if (t === "(") {
      take();
      out = sum();
      if (take() !== ")") {
        at -= 1;
        stuck();
      }
    } else if (t !== undefined && /^[\d.]+$/.test(t)) out = Number(take());
    else return stuck();
    while (tokens[at] === "%") {
      take();
      out /= 100;
    }
    if (tokens[at] === "^") {
      take();
      out **= value();
    }
    return out;
  };
  const product = (): number => {
    let out = value();
    while (tokens[at] === "*" || tokens[at] === "/")
      out = take() === "*" ? out * value() : out / value();
    return out;
  };
  const sum = (): number => {
    let out = product();
    while (tokens[at] === "+" || tokens[at] === "-")
      out = take() === "+" ? out + product() : out - product();
    return out;
  };
  const out = sum();
  if (at < tokens.length) stuck();
  if (!Number.isFinite(out)) throw new Error(`"${text}" divides by zero`);
  return out;
}

/**
 * Whether `text` comes to `is`, as precisely as `is` is written: 25 covers 24.5 to 25.5, 25.1
 * covers 25.05 to 25.15. With "%" a share counts as its percent (0.25 is 25).
 */
export function sumsTo(text: string, is: number, unit = ""): { ok: boolean; value: number } {
  const raw = evaluate(text);
  const decimals = String(is).split(".")[1]?.length ?? 0;
  const room = 0.5 * 10 ** -decimals + 1e-9;
  const near = (v: number) => Math.abs(v - is) <= room;
  if (unit === "%" && !near(raw)) return { ok: near(raw * 100), value: raw * 100 };
  return { ok: near(raw), value: raw };
}
