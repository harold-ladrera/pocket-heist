import { render, screen } from "@testing-library/react";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  AuthContext,
  type AuthState,
} from "@/components/AuthProvider/AuthProvider";

// component imports
import DashboardLayout from "@/app/(dashboard)/layout";

const replace = vi.fn();
const push = vi.fn();
const router = { replace, push } as never;

function renderLayout(state: AuthState) {
  return render(
    <AppRouterContext.Provider value={router}>
      <AuthContext.Provider value={state}>
        <DashboardLayout>
          <p>Dashboard page</p>
        </DashboardLayout>
      </AuthContext.Provider>
    </AppRouterContext.Provider>,
  );
}

describe("(dashboard) layout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows the loader and hides the navbar and children while auth is loading", () => {
    renderLayout({ user: null, loading: true });

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard page")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it("redirects to /login and hides children when no user is logged in", () => {
    renderLayout({ user: null, loading: false });

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard page")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith("/login");
    expect(push).not.toHaveBeenCalled();
  });

  it("renders the navbar and children when a user is logged in", () => {
    renderLayout({
      user: { uid: "u1", email: "a@b.com", displayName: "Jane" },
      loading: false,
    });

    expect(screen.getByText("Dashboard page")).toBeInTheDocument();
    expect(screen.getByRole("navigation")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});
