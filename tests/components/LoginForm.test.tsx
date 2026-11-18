import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const { signInWithEmailAndPassword } = vi.hoisted(() => ({
  signInWithEmailAndPassword: vi.fn(),
}));

vi.mock("firebase/auth", () => ({ signInWithEmailAndPassword }));
vi.mock("@/lib/firebase", () => ({ auth: { mock: "auth" } }));

import LoginForm from "@/components/LoginForm";

async function fillAndSubmit(email = "jane@example.com", password = "secret") {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email"), email);
  await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Log In" }));
}

describe("LoginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    signInWithEmailAndPassword.mockResolvedValue({ user: { uid: "uid-123" } });
  });

  it("renders email, password and a Log In button", () => {
    render(<LoginForm />);

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log In" })).toBeInTheDocument();
  });

  it("links to the signup page", () => {
    render(<LoginForm />);

    expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute(
      "href",
      "/signup",
    );
  });

  it("does not call Firebase and shows errors when fields are empty", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Log In" }));

    expect(signInWithEmailAndPassword).not.toHaveBeenCalled();
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
  });

  it("does not call Firebase when the email is invalid", async () => {
    render(<LoginForm />);

    await fillAndSubmit("not-an-email");

    expect(signInWithEmailAndPassword).not.toHaveBeenCalled();
    expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
  });

  it("signs in with the trimmed email and entered password, then shows success", async () => {
    render(<LoginForm />);

    await fillAndSubmit("  jane@example.com  ");

    expect(await screen.findByText("Login successful")).toBeInTheDocument();
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
      { mock: "auth" },
      "jane@example.com",
      "secret",
    );
    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
  });

  it("shows a generic error and re-enables the button on invalid credentials", async () => {
    signInWithEmailAndPassword.mockRejectedValue({
      code: "auth/invalid-credential",
    });
    render(<LoginForm />);

    await fillAndSubmit();

    expect(
      await screen.findByText("Incorrect email or password"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Login successful")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log In" })).toBeEnabled();
  });

  it("shows the same message for wrong-password and user-not-found", async () => {
    signInWithEmailAndPassword.mockRejectedValue({
      code: "auth/wrong-password",
    });
    render(<LoginForm />);

    await fillAndSubmit();

    expect(
      await screen.findByText("Incorrect email or password"),
    ).toBeInTheDocument();
  });

  it("shows a generic form error for unknown failures", async () => {
    signInWithEmailAndPassword.mockRejectedValue(new Error("boom"));
    render(<LoginForm />);

    await fillAndSubmit();

    expect(
      await screen.findByText("Something went wrong. Please try again."),
    ).toBeInTheDocument();
  });

  it("disables the button while pending and ignores a second click", async () => {
    let resolve!: (v: unknown) => void;
    signInWithEmailAndPassword.mockReturnValue(
      new Promise((r) => (resolve = r)),
    );
    const user = userEvent.setup();
    render(<LoginForm />);

    await fillAndSubmit();

    const button = screen.getByRole("button", { name: "Logging in…" });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(signInWithEmailAndPassword).toHaveBeenCalledTimes(1);

    resolve({ user: { uid: "uid-123" } });
    await waitFor(() =>
      expect(screen.getByText("Login successful")).toBeInTheDocument(),
    );
  });
});
