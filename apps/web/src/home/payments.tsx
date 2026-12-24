/**
 * Payments, as sentences with what I can do about them: "You owe Marcus $40" (Pay on Venmo,
 * I've paid), "Nate owes you $65" (Nudge, Got it), "Nate says they've paid you $65" (Got it, It
 * didn't arrive). Home's Your money and a past game's settle-up both use them. Several with one
 * person are one amount in Your money, their net, with the games it's made of underneath.
 */
import { netOwed, type Payment } from "@home-game/protocol";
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
  // Squared with others in one payment: it's answered as one, in Your money.
  if (p.combinedId !== null) return [];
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

function subLine(p: Payment, me: string, people: People, now: number, part = false): string {
  const parts = [paymentGame(p), shortDate(p.gameDate)];
  // Part of a combined payment that's been sent: the whole of it is waiting, not this.
  if (p.combinedId !== null) return parts.join(" · ");
  if (p.from === me) {
    const handle = people[p.to]?.venmo;
    if (p.disputedAt) parts.push(`${firstName(people, p.to)} says it didn't arrive`);
    else if (p.nudgedAt) parts.push(`${firstName(people, p.to)} nudged you`);
    else if (handle && !part) parts.push(handle);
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

function PayLink({
  handle,
  cents,
  note,
  size = "",
}: {
  handle: string;
  cents: number;
  note: string;
  size?: string;
}) {
  return handle ? (
    <a
      className={`btn outline${size}`}
      href={venmoUrl(handle, cents, note)}
      target="_blank"
      rel="noreferrer"
    >
      Pay on Venmo
    </a>
  ) : (
    <button
      type="button"
      className={`btn outline${size}`}
      disabled
      title="They haven't put a Venmo handle in"
    >
      Pay on Venmo
    </button>
  );
}

/** The buttons for one payment. */
export function PaymentActions({
  payment: p,
  me,
  people,
  onChange,
  small,
  marksOnly,
}: {
  payment: Payment;
  me: string;
  people: People;
  onChange: () => void;
  small?: boolean;
  /** Only the buttons that mark it, without Venmo or a nudge. */
  marksOnly?: boolean;
}) {
  const [busy, setBusy] = useState<Act | null>(null);
  const [error, setError] = useState<string | null>(null);
  const acts = actionsFor(p, me).filter((a) => !marksOnly || (a !== "pay" && a !== "nudge"));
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
      {acts.includes("pay") && (
        <PayLink handle={handle} cents={p.amount} note={paymentGame(p)} size={sz} />
      )}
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

/**
 * My open payments, in what's shown as one: everything still open with a person, each payment
 * they've said they sent, and each combined payment they've said they sent.
 */
export function groupPayments(open: Payment[], me: string): { key: string; payments: Payment[] }[] {
  const groups = new Map<string, Payment[]>();
  for (const p of open) {
    const other = p.from === me ? p.to : p.from;
    const key = p.combinedId ?? (p.paidAt === null ? `with:${other}` : p.id);
    const group = groups.get(key);
    if (group) group.push(p);
    else groups.set(key, [p]);
  }
  return [...groups].map(([key, payments]) => ({ key, payments }));
}

/** Your money's open payments, one amount per person. */
export function Debts({
  open,
  ...rest
}: {
  open: Payment[];
  me: string;
  people: People;
  onChange: () => void;
  now?: number;
}) {
  return groupPayments(open, rest.me).map(({ key, payments }) => {
    const [only] = payments;
    return only && payments.length === 1 && only.combinedId === null ? (
      <Debt key={key} payment={only} {...rest} />
    ) : (
      <CombinedDebt key={key} payments={payments} {...rest} />
    );
  });
}

/** Several payments with one person as their net, and the games it's made of. */
function CombinedDebt({
  payments,
  me,
  people,
  onChange,
  now = Date.now(),
}: {
  payments: Payment[];
  me: string;
  people: People;
  onChange: () => void;
  now?: number;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [first] = payments;
  if (!first) return null;
  const other = first.from === me ? first.to : first.from;
  const who = firstName(people, other);
  const net = netOwed(payments, me);
  const claimed = first.combinedId !== null;
  const owedMe = payments.filter((p) => p.to === me);
  const nudged = owedMe.every((p) => p.nudgedAt !== null && now - p.nudgedAt < DAY);
  const run = async (what: "paid" | "received" | "disputed" | "nudge" | "even") => {
    setBusy(true);
    setError(null);
    try {
      await post(`/api/payments/combined/${what}`, { ids: payments.map((p) => p.id) });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
      // After a refusal too: it's usually because what's on screen is out of date.
      onChange();
    }
  };
  const mark = (what: Parameters<typeof run>[0], label: string, off = false) => (
    <button type="button" className="btn" disabled={busy || off} onClick={() => run(what)}>
      {label}
    </button>
  );
  return (
    <div className="debt">
      <div className="who">
        <Av name={avatarOf(people, other)} size="m" />
        <div>
          <div className="say">
            {net === 0 ? (
              `You and ${who} are even`
            ) : (
              <>
                {net < 0
                  ? `You owe ${who} `
                  : claimed
                    ? `${who} says they've paid you `
                    : `${who} owes you `}
                <span className="fig">{dollars(Math.abs(net))}</span>
              </>
            )}
          </div>
          <div className="sub">
            {plural(payments.length, "game")}
            {net === 0 ? " that cancel out" : " together"}
            {net < 0 && people[other]?.venmo ? ` · ${people[other].venmo}` : ""}
          </div>
        </div>
      </div>
      <div className="acts">
        {net < 0 ? (
          <>
            <PayLink
              handle={people[other]?.venmo ?? ""}
              cents={-net}
              note={payments.map(paymentGame).join(", ")}
            />
            {mark("paid", "I've paid")}
          </>
        ) : net === 0 ? (
          mark("even", "Call it even")
        ) : claimed ? (
          <>
            {mark("received", "Got it")}
            {mark("disputed", "It didn't arrive")}
          </>
        ) : (
          <>
            {mark("nudge", nudged ? "Nudged" : "Nudge", nudged)}
            {mark("received", "Got it")}
          </>
        )}
      </div>
      {error && <Msg error={error} />}
      <ul className="parts">
        {payments.map((p) => (
          <li key={p.id}>
            <div>
              <div>
                {p.from === me ? `You owe ${who} ` : `${who} owes you `}
                <b className="num">{dollars(p.amount)}</b>
              </div>
              <div className="sub">{subLine(p, me, people, now, true)}</div>
            </div>
            <PaymentActions
              payment={p}
              me={me}
              people={people}
              onChange={onChange}
              small
              marksOnly
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
