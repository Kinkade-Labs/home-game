import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { MeProvider } from "../me";
import { SignInPage } from "./sign-in";

const hunter = {
  username: "hunter",
  name: "Hunter Hopkins",
  displayName: "Hunter",
  venmo: "@hunter-h",
  avatar: "shark",
  admin: true,
  needsProfile: false,
  settings: {},
};

function reply(status: number, body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }));
}

function setup(signIn: (body: { username: string; password: string }) => Promise<Response>) {
  const fetch = vi.fn((path: string, init?: RequestInit) => {
    if (path === "/api/me") return reply(401, { error: "Sign in first." });
    if (path === "/api/build") return reply(200, { commit: null });
    if (path === "/api/auth/sign-in") return signIn(JSON.parse(String(init?.body)));
    return reply(404, {});
  });
  vi.stubGlobal("fetch", fetch);
  render(
    <MemoryRouter initialEntries={["/sign-in?next=%2Fg%2Fsunday"]}>
      <MeProvider>
        <Routes>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/g/sunday" element={<p>At the table</p>} />
        </Routes>
      </MeProvider>
    </MemoryRouter>,
  );
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

describe("the sign-in form", () => {
  it("has a labelled username, password and a Sign in button", async () => {
    setup(() => reply(200, { me: hunter }));
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByLabelText("Username")).toHaveAttribute("autocomplete", "username");
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("signs in and goes on to where you were going", async () => {
    const fetch = setup(() => reply(200, { me: hunter }));
    await userEvent.type(await screen.findByLabelText("Username"), "hunter");
    await userEvent.type(screen.getByLabelText("Password"), "password123");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("At the table")).toBeInTheDocument();
    const call = fetch.mock.calls.find(([path]) => path === "/api/auth/sign-in");
    expect(JSON.parse(String(call?.[1]?.body))).toEqual({
      username: "hunter",
      password: "password123",
    });
  });

  it("says so when the password is wrong, and stays put", async () => {
    setup(() => reply(401, { error: "That username and password don't match." }));
    await userEvent.type(await screen.findByLabelText("Username"), "hunter");
    await userEvent.type(screen.getByLabelText("Password"), "nope-nope");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "That username and password don't match.",
    );
    await waitFor(() => expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled());
    expect(screen.queryByText("At the table")).not.toBeInTheDocument();
  });
});
