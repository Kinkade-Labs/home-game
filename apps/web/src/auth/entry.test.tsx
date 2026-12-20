import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { App } from "../app";
import { MeProvider } from "../me";

vi.mock("../home/home-app", () => ({ HomeApp: () => <p>Player home</p> }));
vi.mock("../table/table-page", () => ({ TablePage: () => null }));

afterEach(() => vi.unstubAllGlobals());
function openPage(path: string, signedIn = false, options: Record<string, unknown> = {}) {
  const player = { username: "robin", needsProfile: false };
  const fetch = vi.fn((url: string, init?: RequestInit) => {
    if (url === "/api/me")
      return Promise.resolve(signedIn ? Response.json(player) : Response.json({}, { status: 401 }));
    if (url === "/api/auth/options") return Promise.resolve(Response.json(options));
    if (url === "/api/auth/sign-in" && init?.method === "POST")
      return Promise.resolve(Response.json({ me: player }));
    return Promise.resolve(Response.json({}));
  });
  vi.stubGlobal("fetch", fetch);
  render(
    <MemoryRouter initialEntries={[path]}>
      <MeProvider>
        <App />
      </MeProvider>
    </MemoryRouter>,
  );
  return fetch;
}

it.each(["/", "/sign-in", "/join?key=old", "/sign-up"])(
  "sends a signed-in player at %s home",
  async (path) => {
    openPage(path, true);
    expect(await screen.findByText("Player home")).toBeInTheDocument();
  },
);

it("opens an old invite on Create account with an editable passcode and a way back to sign in", async () => {
  openPage("/join?key=old-passcode");
  expect(await screen.findByLabelText("Group passcode")).toHaveValue("old-passcode");
  expect(screen.getByRole("link", { name: "Sign in" })).toBeInTheDocument();
  expect(screen.queryByText("Continue with Google")).not.toBeInTheDocument();
});

it("offers Google and a route to create an account from the main entry", async () => {
  openPage("/", false, { google: true });
  expect(await screen.findByText("Continue with Google")).toHaveAttribute(
    "href",
    "/auth/google/start",
  );
  await userEvent.click(screen.getByText("Create an account"));
  expect(await screen.findByLabelText("Group passcode")).toBeRequired();
  expect(screen.getByText("Continue with Google")).toBeInTheDocument();
});

it("prefills a pending profile and lets an existing player explicitly link instead", async () => {
  const fetch = openPage("/join?google=pending", false, { google: true, pendingName: "Robin Lee" });
  expect(await screen.findByLabelText("Real name")).toHaveValue("Robin Lee");
  expect(screen.getByLabelText("Group passcode")).toBeRequired();
  await userEvent.click(screen.getByText("Already have an account? Sign in to connect Google"));
  expect(screen.queryByLabelText("Group passcode")).not.toBeInTheDocument();
  await userEvent.type(screen.getByLabelText("Username"), "robin");
  await userEvent.type(screen.getByLabelText("Password"), "my password");
  await userEvent.click(screen.getByRole("button", { name: "Sign in to connect Google" }));
  expect(await screen.findByText("Player home")).toBeInTheDocument();
  const call = fetch.mock.calls.find(([path]) => path === "/api/auth/sign-in");
  expect(JSON.parse(String(call?.[1]?.body))).toEqual({
    username: "robin",
    password: "my password",
    connectGoogle: true,
  });
});
