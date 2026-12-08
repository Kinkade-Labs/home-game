/** The settle-up: the fewest payments that square everyone's nets. */
import { describe, expect, test } from "bun:test";
import { fewestPayments, nets, type Payment } from "../src/settle";

/** What each player ends up with after the payments: received minus paid. */
function balances(payments: Payment[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of payments) {
    out[p.from] = (out[p.from] ?? 0) - p.amount;
    out[p.to] = (out[p.to] ?? 0) + p.amount;
  }
  return out;
}

const nonZero = (record: Record<string, number>) =>
  Object.fromEntries(Object.entries(record).filter(([, v]) => v !== 0));

const byPayer = (payments: Payment[]) =>
  [...payments].sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to));

describe("fewest payments", () => {
  test("the brief's game settles in 4 payments, each player paying or getting exactly their net", () => {
    const nets = {
      Marcus: 31_000,
      Hunter: 6_500,
      Sam: 3_000,
      Tyler: -3_000,
      Nate: -11_000,
      Dev: -26_500,
    };
    const payments = fewestPayments(nets);
    expect(payments).toHaveLength(4);
    expect(balances(payments)).toEqual(nets);
    expect(payments.every((p) => p.amount > 0)).toBe(true);
    // Sam and Tyler square up between themselves; the other four in three payments.
    expect(byPayer(payments)).toEqual([
      { from: "Dev", to: "Marcus", amount: 26_500 },
      { from: "Nate", to: "Hunter", amount: 6_500 },
      { from: "Nate", to: "Marcus", amount: 4_500 },
      { from: "Tyler", to: "Sam", amount: 3_000 },
    ]);
  });

  test("two groups that each net to zero settle in n - 2 payments (where biggest-to-biggest takes n - 1)", () => {
    const nets = { a: 1_000, b: 700, c: -700, d: -600, e: -400 };
    const payments = fewestPayments(nets);
    expect(payments).toHaveLength(3);
    expect(balances(payments)).toEqual(nets);
    expect(payments).toContainEqual({ from: "c", to: "b", amount: 700 });
  });

  test("everyone square: no payments", () => {
    expect(fewestPayments({})).toEqual([]);
    expect(fewestPayments({ a: 0, b: 0, c: 0 })).toEqual([]);
  });

  test("players who are square are left out", () => {
    const payments = fewestPayments({ a: 500, b: 0, c: -500 });
    expect(payments).toEqual([{ from: "c", to: "a", amount: 500 }]);
  });

  test("nets that don't add up to zero are refused", () => {
    expect(() => fewestPayments({ a: 500, b: -400 })).toThrow("off by 100");
  });

  test("every player's net is what they cashed out less what they bought in", () => {
    expect(
      nets({
        a: { boughtIn: 10_000, cashedOut: 13_100 },
        b: { boughtIn: 20_000, cashedOut: 16_900 },
        c: { boughtIn: 5_000, cashedOut: 5_000 },
      }),
    ).toEqual({ a: 3_100, b: -3_100, c: 0 });
  });

  test("a big game settles exactly, in no more payments than players with money to move less one", () => {
    const nets: Record<string, number> = {};
    let total = 0;
    for (let i = 0; i < 11; i++) {
      const amount = ((i * 7919) % 4001) - 2000;
      nets[`p${i}`] = amount;
      total += amount;
    }
    nets.p11 = -total;
    const payments = fewestPayments(nets);
    expect(nonZero(balances(payments))).toEqual(nonZero(nets));
    expect(payments.length).toBeLessThanOrEqual(Object.keys(nonZero(nets)).length - 1);
  });
});
