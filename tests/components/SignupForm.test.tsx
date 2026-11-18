import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const { createUserWithEmailAndPassword, updateProfile, doc, setDoc, push } =
  vi.hoisted(() => ({
    createUserWithEmailAndPassword: vi.fn(),
    updateProfile: vi.fn(),
    doc: vi.fn(),
    setDoc: vi.fn(),
    push: vi.fn(),
  }));

vi.mock("firebase/auth", () => ({
  createUserWithEmailAndPassword,
  updateProfile,
}));
vi.mock("firebase/firestore", () => ({ doc, setDoc }));
vi.mock("@/lib/firebase", () => ({
  auth: { mock: "auth" },
  db: { mock: "db" },
}));
vi.mock("@/lib/codename", () => ({
  generateCodename: () => "SwiftVelvetFalcon",
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

import SignupForm from "@/components/SignupForm";

const fakeUser = { uid: "uid-123", email: "jane@example.com" };

async function fillAndSubmit(
  password = "secret1",
  confirm = password,
  email = "jane@example.com",
) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.type(screen.getByLabelText("Confirm password"), confirm);
  await user.click(screen.getByRole("button", { name: "Sign Up" }));
}

describe("SignupForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createUserWithEmailAndPassword.mockResolvedValue({ user: fakeUser });
    updateProfile.mockResolvedValue(undefined);
    setDoc.mockResolvedValue(undefined);
    doc.mockReturnValue({ path: "users/uid-123" });
  });

  it("renders email, password, confirm password and a Sign Up button", () => {
    render(<SignupForm />);

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign Up" })).toBeInTheDocument();
  });

  it("links to the login page", () => {
    render(<SignupForm />);

    expect(screen.getByRole("link", { name: /log in/i })).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("does not call Firebase and shows errors when fields are empty", async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.click(screen.getByRole("button", { name: "Sign Up" }));

    expect(createUserWithEmailAndPassword).not.toHaveBeenCalled();
    expect(screen.getByText("Email is required")).toBeInTheDocument();
  });

  it("does not call Firebase when passwords do not match", async () => {
    render(<SignupForm />);

    await fillAndSubmit("secret1", "different");

    expect(createUserWithEmailAndPassword).not.toHaveBeenCalled();
    expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
  });

  it("creates the user, sets the codename, writes the users doc and redirects", async () => {
    render(<SignupForm />);

    await fillAndSubmit();

    await waitFor(() => expect(push).toHaveBeenCalledWith("/heists"));
    expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
      { mock: "auth" },
      "jane@example.com",
      "secret1",
    );
    expect(updateProfile).toHaveBeenCalledWith(fakeUser, {
      displayName: "SwiftVelvetFalcon",
    });
    expect(doc).toHaveBeenCalledWith({ mock: "db" }, "users", "uid-123");
    expect(setDoc).toHaveBeenCalledWith(
      { path: "users/uid-123" },
      { id: "uid-123", codename: "SwiftVelvetFalcon" },
    );
    expect(setDoc.mock.calls[0][1]).not.toHaveProperty("email");
  });

  it("shows an email error and re-enables the button when the email is taken", async () => {
    createUserWithEmailAndPassword.mockRejectedValue({
      code: "auth/email-already-in-use",
    });
    render(<SignupForm />);

    await fillAndSubmit();

    expect(
      await screen.findByText("An account with this email already exists"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign Up" })).toBeEnabled();
    expect(push).not.toHaveBeenCalled();
  });

  it("shows a generic form error for unknown failures", async () => {
    createUserWithEmailAndPassword.mockRejectedValue(new Error("boom"));
    render(<SignupForm />);

    await fillAndSubmit();

    expect(
      await screen.findByText("Something went wrong. Please try again."),
    ).toBeInTheDocument();
  });

  it("disables the button while pending and ignores a second click", async () => {
    let resolve!: (v: unknown) => void;
    createUserWithEmailAndPassword.mockReturnValue(
      new Promise((r) => (resolve = r)),
    );
    const user = userEvent.setup();
    render(<SignupForm />);

    await fillAndSubmit();

    const button = screen.getByRole("button", { name: "Signing up…" });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(createUserWithEmailAndPassword).toHaveBeenCalledTimes(1);

    resolve({ user: fakeUser });
    await waitFor(() => expect(push).toHaveBeenCalled());
  });

  it("logs the error but still redirects if the users doc write fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    setDoc.mockRejectedValue(new Error("permission-denied"));
    render(<SignupForm />);

    await fillAndSubmit();

    await waitFor(() => expect(push).toHaveBeenCalledWith("/heists"));
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
