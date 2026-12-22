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
    if (url === "/api/auth/passcode") {
      const { key } = JSON.parse(String(init?.body));
      return Promise.resolve(
        key === "valid"
          ? Response.json({ ok: true })
          : Response.json({ error: "Wrong passcode" }, { status: 403 }),
      );
    }
    if ((url === "/api/auth/sign-in" || url === "/api/auth/sign-up") && init?.method === "POST")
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
  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong passcode");
  expect(screen.getByLabelText("Group passcode")).toHaveValue("old-passcode");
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
  expect(screen.queryByText(/with Google/)).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Username")).not.toBeInTheDocument();
  const field = screen.getByLabelText("Group passcode");
  expect(field).toHaveAttribute("autocapitalize", "none");
  expect(field).toHaveAttribute("autocorrect", "off");
  await userEvent.type(field, "bad");
  await userEvent.click(screen.getByText("Continue"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Wrong passcode");
  expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
  expect(screen.queryByText(/with Google/)).not.toBeInTheDocument();
  await userEvent.clear(field);
  await userEvent.type(field, "valid");
  await userEvent.click(screen.getByText("Continue"));
  expect(await screen.findByText("Sign up with Google")).toBeInTheDocument();
  expect(screen.getByLabelText("Username")).toBeRequired();
  expect(screen.getByLabelText("Real name")).toBeRequired();
});

it("lets an existing player explicitly link instead", async () => {
  const fetch = openPage("/join?google=pending", false, { google: true, pendingName: "Robin Lee" });
  expect(await screen.findByText("Have you played here before?")).toBeInTheDocument();
  expect(screen.queryByLabelText("Group passcode")).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Real name")).not.toBeInTheDocument();
  await userEvent.click(screen.getByText("Yes, I have an account"));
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

it("checks a valid invite automatically and submits the passcode with the password and profile", async () => {
  const fetch = openPage("/join?key=valid");
  await userEvent.type(await screen.findByLabelText("Username"), "robin");
  await userEvent.type(screen.getByLabelText("Password"), "long password");
  await userEvent.type(screen.getByLabelText("Real name"), "Robin Lee");
  await userEvent.click(screen.getByText("Sign up"));
  expect(await screen.findByText("Player home")).toBeInTheDocument();
  const call = fetch.mock.calls.find(([path]) => path === "/api/auth/sign-up");
  expect(JSON.parse(String(call?.[1]?.body))).toMatchObject({
    key: "valid",
    username: "robin",
    password: "long password",
    name: "Robin Lee",
    displayName: "Robin",
  });
});

it.each([true, false])(
  "finishes a pending Google profile with prior verification %s",
  async (pendingVerified) => {
    const fetch = openPage("/join?google=pending", false, {
      google: true,
      pendingName: "Robin Lee",
      pendingVerified,
    });
    await userEvent.click(await screen.findByText("No, I’m new"));
    if (!pendingVerified) {
      await userEvent.type(screen.getByLabelText("Group passcode"), "valid");
      await userEvent.click(screen.getByText("Continue"));
    }
    expect(await screen.findByLabelText("Real name")).toHaveValue("Robin Lee");
    expect(screen.queryByLabelText("Group passcode")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Username")).not.toBeInTheDocument();
    await userEvent.click(screen.getByText("Sign up"));
    expect(await screen.findByText("Player home")).toBeInTheDocument();
    const call = fetch.mock.calls.find(([path]) => path === "/api/auth/sign-up");
    const body = JSON.parse(String(call?.[1]?.body));
    expect(body.google).toBe(true);
    expect(body.key).toBe(pendingVerified ? undefined : "valid");
  },
);

it("keeps sign-in available when signup is closed", async () => {
  openPage("/join", false, { signupClosed: true });
  expect(await screen.findByRole("alert")).toHaveTextContent("Sign-ups are closed. Ask the host.");
  expect(screen.queryByLabelText("Group passcode")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Sign in" })).toBeInTheDocument();
});

it.each(["Yes, that’s me", "No, I’m someone else"])(
  "asks a sign-up that looks like an existing player: %s",
  async (answer) => {
    const fetch = openPage("/join?google=pending", false, {
      google: true,
      pendingName: "Connor Damon",
      pendingVerified: true,
    });
    const pass = fetch.getMockImplementation();
    fetch.mockImplementation((url, init) => {
      const asked =
        url === "/api/auth/sign-up" && !JSON.parse(String(init?.body)).newPlayer
          ? Response.json({ error: "Is that you?", similar: "CeeDee" }, { status: 409 })
          : null;
      return asked ? Promise.resolve(asked) : (pass?.(url, init) as Promise<Response>);
    });
    await userEvent.click(await screen.findByText("No, I’m new"));
    await userEvent.click(await screen.findByText("Sign up"));
    expect(await screen.findByRole("alert")).toHaveTextContent("CeeDee already plays here");
    await userEvent.click(screen.getByText(answer));
    if (answer.startsWith("Yes")) {
      expect(await screen.findByText("Sign in to connect Google")).toBeInTheDocument();
    } else {
      expect(await screen.findByText("Player home")).toBeInTheDocument();
    }
  },
);
