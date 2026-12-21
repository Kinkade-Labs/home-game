/**
 * Payments, as sentences with what I can do about them: "You owe Marcus $40" (Pay on Venmo,
 * I've paid), "Nate owes you $65" (Nudge, Got it), "Nate says they've paid you $65" (Got it, It
 * didn't arrive). Home's Your money and a past game's settle-up both use them.
 */
import type { Payment } from "@home-game/protocol";
import { useState } from "react";
import { post } from "../api";
import { Av } from "../avatars";
import { dollars, shortDate } from "../money";
import { avatarOf, firstName, gameTitle, type People } from "./format";
import { errorText, Msg } from "./ui";

const DAY = 86_400_000;

/** Venmo with the person, the amount and the game filled in. */
export function venmoUrl(handle: string, cents: number, note: string): string {
  const who = handle.replace(/^@/, "");
  const amount = (cents / 100).toFixed(2);
  return `https://venmo.com/${encodeURIComponent(who)}?txn=pay&amount=${amount}&note=${encodeURIComponent(note)}`;
}

/** The game a payment squares, by name, or by what it played when it had none. */
function paymentGame(p: Payment): string {
  return p.gameSettings ? gameTitle(p.gameName, p.gameSettings) : p.gameName;
}

type Act = "pay" | "paid" | "nudge" | "received" | "disputed";

/** What I can do about a payment, or none when it isn't mine or is squared. */
export function actionsFor(p: Payment, me: string): Act[] {
  if (p.receivedAt !== null) return [];
  if (p.from === me) return p.paidAt === null ? ["pay", "paid"] : [];
  if (p.to === me) return p.paidAt === null ? ["nudge", "received"] : ["received", "disputed"];
  return [];
}

/** The sentence, split around the amount so it can be set in the figure face. */
export function sentence(
  p: Payment,
  me: string,
  people: People,
): { before: string; amount: string; after: string } {
  const amount = dollars(p.amount);
  if (p.from === me) return { before: `You owe ${firstName(people, p.to)} `, amount, after: "" };
  if (p.to === me && p.paidAt !== null)
    return { before: `${firstName(people, p.from)} says they've paid you `, amount, after: "" };
  if (p.to === me) return { before: `${firstName(people, p.from)} owes you `, amount, after: "" };
  return {
    before: `${firstName(people, p.from)} owes ${firstName(people, p.to)} `,
    amount,
    after: "",
  };
}

function subLine(p: Payment, me: string, people: People, now: number): string {
  const parts = [paymentGame(p), shortDate(p.gameDate)];
  if (p.from === me) {
    const handle = people[p.to]?.venmo;
    if (p.disputedAt) parts.push(`${firstName(people, p.to)} says it didn't arrive`);
    else if (p.nudgedAt) parts.push(`${firstName(people, p.to)} nudged you`);
    else if (handle) parts.push(handle);
  } else if (p.paidAt === null) {
    const days = Math.floor((now - p.gameDate) / DAY);
    if (days >= 1) parts.push(`${plural(days, "day")} unpaid`);
    if (p.nudgedAt) parts.push(`nudged ${shortDate(p.nudgedAt)}`);
  } else {
    parts.push(`marked paid ${shortDate(p.paidAt)}`);
  }
  return parts.join(" · ");
}

const plural = (n: number, w: string) => `${n} ${n === 1 ? w : `${w}s`}`;

/** The buttons for one payment. */
export function PaymentActions({
  payment: p,
  me,
  people,
  onChange,
  small,
}: {
  payment: Payment;
  me: string;
  people: People;
  onChange: () => void;
  small?: boolean;
}) {
  const [busy, setBusy] = useState<Act | null>(null);
  const [error, setError] = useState<string | null>(null);
  const acts = actionsFor(p, me);
  if (!acts.length) return null;
  const sz = small ? " sm" : "";
  const run = async (what: Exclude<Act, "pay">) => {
    setBusy(what);
    setError(null);
    try {
      await post(`/api/payments/${encodeURIComponent(p.id)}/${what}`);
      onChange();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  };
  const handle = people[p.to]?.venmo ?? "";
  const nudgedToday = p.nudgedAt !== null && Date.now() - p.nudgedAt < DAY;
  return (
    <>
      {acts.includes("pay") &&
        (handle ? (
          <a
            className={`btn outline${sz}`}
            href={venmoUrl(handle, p.amount, paymentGame(p))}
            target="_blank"
            rel="noreferrer"
          >
            Pay on Venmo
          </a>
        ) : (
          <button
            type="button"
            className={`btn outline${sz}`}
            disabled
            title="They haven't put a Venmo handle in"
          >
            Pay on Venmo
          </button>
        ))}
      {acts.includes("paid") && (
        <button
          type="button"
          className={`btn${sz}`}
          disabled={busy !== null}
          onClick={() => run("paid")}
        >
          I've paid
        </button>
      )}
      {acts.includes("nudge") && (
        <button
          type="button"
          className={`btn${sz}`}
          disabled={busy !== null || nudgedToday}
          onClick={() => run("nudge")}
        >
          {nudgedToday ? "Nudged" : "Nudge"}
        </button>
      )}
      {acts.includes("received") && (
        <button
          type="button"
          className={`btn${sz}`}
          disabled={busy !== null}
          onClick={() => run("received")}
        >
          Got it
        </button>
      )}
      {acts.includes("disputed") && (
        <button
          type="button"
          className={`btn${sz}`}
          disabled={busy !== null}
          onClick={() => run("disputed")}
        >
          It didn't arrive
        </button>
      )}
      {error && <Msg error={error} />}
    </>
  );
}

/** One open payment in Your money, as 1G's .debt. */
export function Debt({
  payment: p,
  me,
  people,
  onChange,
  now = Date.now(),
}: {
  payment: Payment;
  me: string;
  people: People;
  onChange: () => void;
  now?: number;
}) {
  const other = p.from === me ? p.to : p.from;
  const s = sentence(p, me, people);
  return (
    <div className="debt">
      <div className="who">
        <Av name={avatarOf(people, other)} size="m" />
        <div>
          <div className="say">
            {s.before}
            <span className="fig">{s.amount}</span>
            {s.after}
          </div>
          <div className="sub">{subLine(p, me, people, now)}</div>
        </div>
      </div>
      <div className="acts">
        <PaymentActions payment={p} me={me} people={people} onChange={onChange} />
      </div>
    </div>
  );
}
