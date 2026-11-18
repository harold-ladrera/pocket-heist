import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const { signOut, useUser } = vi.hoisted(() => ({
  signOut: vi.fn(),
  useUser: vi.fn(),
}));

vi.mock("firebase/auth", () => ({ signOut }));
vi.mock("@/lib/firebase", () => ({ auth: { mock: "auth" } }));
vi.mock("@/hooks/useUser", () => ({ useUser }));

// component imports
import Navbar from "@/components/Navbar";

const loggedIn = {
  user: { uid: "uid-123", email: "jane@example.com", displayName: "Jane" },
  loading: false,
};
const loggedOut = { user: null, loading: false };

describe("Navbar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUser.mockReturnValue(loggedOut);
    signOut.mockResolvedValue(undefined);
  });

  it("renders the main heading", () => {
    render(<Navbar />);

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toBeInTheDocument();
  });

  it("renders the Create Heist link", () => {
    render(<Navbar />);

    const createLink = screen.getByRole("link", { name: /create new heist/i });
    expect(createLink).toBeInTheDocument();
    expect(createLink).toHaveAttribute("href", "/heists/create");
  });

  describe("Logout button", () => {
    it("is shown when a user is logged in", () => {
      useUser.mockReturnValue(loggedIn);
      render(<Navbar />);

      expect(
        screen.getByRole("button", { name: "Logout" }),
      ).toBeInTheDocument();
    });

    it("is hidden when no user is logged in", () => {
      render(<Navbar />);

      expect(
        screen.queryByRole("button", { name: "Logout" }),
      ).not.toBeInTheDocument();
    });

    it("is hidden while auth state is loading", () => {
      useUser.mockReturnValue({ user: null, loading: true });
      render(<Navbar />);

      expect(
        screen.queryByRole("button", { name: "Logout" }),
      ).not.toBeInTheDocument();
    });

    it("calls signOut once with the auth instance when clicked", async () => {
      useUser.mockReturnValue(loggedIn);
      render(<Navbar />);

      await userEvent.click(screen.getByRole("button", { name: "Logout" }));

      expect(signOut).toHaveBeenCalledTimes(1);
      expect(signOut).toHaveBeenCalledWith({ mock: "auth" });
    });

    it("does not crash and stays visible when signOut fails", async () => {
      useUser.mockReturnValue(loggedIn);
      signOut.mockRejectedValue(new Error("network"));
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      render(<Navbar />);

      await userEvent.click(screen.getByRole("button", { name: "Logout" }));

      await waitFor(() => expect(consoleError).toHaveBeenCalled());
      expect(
        screen.getByRole("button", { name: "Logout" }),
      ).toBeInTheDocument();
      consoleError.mockRestore();
    });
  });
});
