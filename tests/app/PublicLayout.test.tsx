import { render, screen } from "@testing-library/react";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  AuthContext,
  type AuthState,
} from "@/components/AuthProvider/AuthProvider";

// component imports
import PublicLayout from "@/app/(public)/layout";

const replace = vi.fn();
const push = vi.fn();
const router = { replace, push } as never;

function renderLayout(state: AuthState) {
  return render(
    <AppRouterContext.Provider value={router}>
      <AuthContext.Provider value={state}>
        <PublicLayout>
          <p>Public page</p>
        </PublicLayout>
      </AuthContext.Provider>
    </AppRouterContext.Provider>,
  );
}

describe("(public) layout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows the loader and hides children while auth is loading", () => {
    renderLayout({ user: null, loading: true });

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByText("Public page")).not.toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it("redirects to /heists and hides children when a user is logged in", () => {
    renderLayout({
      user: { uid: "u1", email: "a@b.com", displayName: "Jane" },
      loading: false,
    });

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByText("Public page")).not.toBeInTheDocument();
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith("/heists");
    expect(push).not.toHaveBeenCalled();
  });

  it("renders children when no user is logged in", () => {
    renderLayout({ user: null, loading: false });

    expect(screen.getByText("Public page")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});
