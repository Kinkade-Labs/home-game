import type { ChatMessage, PublicPlayer } from "@home-game/protocol";
import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { ChatSheet } from "./sheets";

const chat: ChatMessage[] = [
  { seq: 1, at: 1, username: "sam", text: "nice fold" },
  {
    seq: 2,
    at: 2,
    username: "dev",
    text: "thanks",
    replyTo: 1,
    reactions: { "🔥": ["sam", "ann"] },
  },
  { seq: 9, at: 3, username: "sam", text: "what?", replyTo: 0 },
];
const player = (username: string, displayName: string) =>
  [username, { username, displayName, avatar: "fox" } as PublicPlayer] as const;

function sheet(sent = true) {
  const onSay = vi.fn().mockReturnValue(sent);
  const onReact = vi.fn();
  render(
    <ChatSheet
      open
      phone={false}
      chat={chat}
      log={[]}
      you="ann"
      players={Object.fromEntries([
        player("sam", "Sam"),
        player("dev", "Dev"),
        player("ann", "Ann"),
      ])}
      onSay={onSay}
      onReact={onReact}
      onClose={vi.fn()}
    />,
  );
  return { onSay, onReact };
}
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

it("tapping a message offers reactions, and one closes them again", () => {
  const { onReact } = sheet();
  expect(screen.queryByRole("button", { name: "Reply" })).toBeNull();
  fireEvent.click(screen.getByText("nice fold"));
  tap("React 😂");
  expect(onReact).toHaveBeenCalledWith(1, "😂", true);
  expect(screen.queryByRole("button", { name: "Reply" })).toBeNull();
});

it("a reaction says who, and tapping yours takes it off", () => {
  const { onReact } = sheet();
  const chip = screen.getByRole("button", { name: "🔥 2: Sam, You" });
  expect(chip).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(chip);
  expect(onReact).toHaveBeenCalledWith(2, "🔥", false);
});

it("a reply quotes what it answers, even when that's no longer loaded", () => {
  sheet();
  expect(screen.getByRole("button", { name: "In reply to Sam: nice fold" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "An earlier message" })).toBeDisabled();
});

it("replies, then goes back to ordinary messages; one that didn't send is kept", () => {
  const say = (text: string) => {
    const box = screen.getByRole("textbox", { name: "Message" });
    fireEvent.change(box, { target: { value: text } });
    fireEvent.submit(box);
  };
  const { onSay } = sheet();
  tap("React or reply to Dev");
  tap("Reply");
  expect(screen.getByText(/Replying to/)).toHaveTextContent("Replying to Dev: thanks");
  onSay.mockReturnValueOnce(false);
  say("any time");
  expect(screen.getByText(/Replying to/)).toBeInTheDocument();
  say("any time");
  expect(onSay).toHaveBeenLastCalledWith("any time", 2);
  expect(screen.queryByText(/Replying to/)).toBeNull();
  say("gg");
  expect(onSay).toHaveBeenLastCalledWith("gg", undefined);
});
