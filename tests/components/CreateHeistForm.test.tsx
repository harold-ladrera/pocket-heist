import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const { collection, getDocs, addDoc, serverTimestamp, push, useUser } =
  vi.hoisted(() => ({
    collection: vi.fn(),
    getDocs: vi.fn(),
    addDoc: vi.fn(),
    serverTimestamp: vi.fn(),
    push: vi.fn(),
    useUser: vi.fn(),
  }));

vi.mock("firebase/firestore", () => ({
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
}));
vi.mock("@/lib/firebase", () => ({ db: { mock: "db" } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/hooks/useUser", () => ({ default: useUser, useUser }));

import CreateHeistForm from "@/components/CreateHeistForm";

const currentUser = {
  uid: "me",
  email: "me@example.com",
  displayName: "MeCodename",
};

const usersSnapshot = (docs: { id: string; codename: string }[]) => ({
  docs: docs.map((d) => ({ id: d.id, data: () => ({ id: d.id, codename: d.codename }) })),
});

async function fillAndSubmit() {
  const user = userEvent.setup();
  await screen.findByRole("option", { name: "AliceCode" });
  await user.type(screen.getByLabelText("Title"), "  Steal the crown  ");
  await user.type(screen.getByLabelText("Description"), "In and out.");
  await user.selectOptions(screen.getByLabelText("Assign to"), "alice");
  await user.click(screen.getByRole("button", { name: "Create Heist" }));
}

describe("CreateHeistForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUser.mockReturnValue({ user: currentUser, loading: false });
    collection.mockImplementation((_db, name) => {
      const ref = { path: name, withConverter: () => ref };
      return ref;
    });
    getDocs.mockResolvedValue(
      usersSnapshot([
        { id: "me", codename: "MeCodename" },
        { id: "alice", codename: "AliceCode" },
        { id: "bob", codename: "BobCode" },
      ]),
    );
    addDoc.mockResolvedValue({ id: "heist-1" });
    serverTimestamp.mockReturnValue("SERVER_TS");
  });

  it("renders title, description, assignee and a submit button", async () => {
    render(<CreateHeistForm />);

    expect(await screen.findByLabelText("Title")).toBeInTheDocument();
    expect(screen.getByLabelText("Description")).toBeInTheDocument();
    expect(screen.getByLabelText("Assign to")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Create Heist" }),
    ).toBeInTheDocument();
  });

  it("lists fetched codenames and excludes the current user", async () => {
    render(<CreateHeistForm />);

    expect(
      await screen.findByRole("option", { name: "AliceCode" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "BobCode" })).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: "MeCodename" }),
    ).not.toBeInTheDocument();
  });

  it("shows a message instead of the form when there are no other users", async () => {
    getDocs.mockResolvedValue(
      usersSnapshot([{ id: "me", codename: "MeCodename" }]),
    );
    render(<CreateHeistForm />);

    expect(await screen.findByText(/no other users/i)).toBeInTheDocument();
    expect(screen.queryByLabelText("Title")).not.toBeInTheDocument();
  });

  it("shows errors and does not write when fields are empty", async () => {
    const user = userEvent.setup();
    render(<CreateHeistForm />);
    await screen.findByRole("option", { name: "AliceCode" });

    await user.click(screen.getByRole("button", { name: "Create Heist" }));

    expect(addDoc).not.toHaveBeenCalled();
    expect(screen.getByText("Title is required")).toBeInTheDocument();
    expect(screen.getByText("Description is required")).toBeInTheDocument();
    expect(screen.getByText("Please choose an assignee")).toBeInTheDocument();
  });

  it("creates the heist with the expected data and redirects", async () => {
    render(<CreateHeistForm />);

    const before = Date.now();
    await fillAndSubmit();

    await waitFor(() => expect(push).toHaveBeenCalledWith("/heists"));
    expect(collection).toHaveBeenCalledWith({ mock: "db" }, "heists");
    const [ref, data] = addDoc.mock.calls[0];
    expect(ref.path).toBe("heists");
    expect(data).toMatchObject({
      title: "Steal the crown",
      description: "In and out.",
      createdBy: "me",
      createdByCodename: "MeCodename",
      assignedTo: "alice",
      assignedToCodename: "AliceCode",
      createdAt: "SERVER_TS",
      finalStatus: null,
    });
    const expectedDeadline = before + 48 * 60 * 60 * 1000;
    expect(data.deadline).toBeInstanceOf(Date);
    expect(Math.abs(data.deadline.getTime() - expectedDeadline)).toBeLessThan(
      5000,
    );
  });

  it("shows an error, keeps input, and re-enables the button when the write fails", async () => {
    addDoc.mockRejectedValue(new Error("boom"));
    render(<CreateHeistForm />);

    await fillAndSubmit();

    expect(
      await screen.findByText("Something went wrong. Please try again."),
    ).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Create Heist" })).toBeEnabled();
    expect(screen.getByLabelText("Description")).toHaveValue("In and out.");
  });

  it("disables the button while submitting and ignores a second click", async () => {
    let resolve!: (v: unknown) => void;
    addDoc.mockReturnValue(new Promise((r) => (resolve = r)));
    const user = userEvent.setup();
    render(<CreateHeistForm />);

    await fillAndSubmit();

    const button = screen.getByRole("button", { name: "Creating…" });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(addDoc).toHaveBeenCalledTimes(1);

    resolve({ id: "heist-1" });
    await waitFor(() => expect(push).toHaveBeenCalled());
  });
});
