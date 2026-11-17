import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { onAuthStateChanged, unsubscribe } = vi.hoisted(() => ({
  onAuthStateChanged: vi.fn(),
  unsubscribe: vi.fn(),
}));

vi.mock("firebase/auth", () => ({ onAuthStateChanged }));
vi.mock("@/lib/firebase", () => ({ auth: { mock: true } }));

import AuthProvider from "@/components/AuthProvider";
import { useUser } from "@/hooks/useUser";

type Listener = (user: unknown) => void;
let emit: Listener;

function Consumer({ label }: { label: string }) {
  const { user, loading } = useUser();
  return (
    <div data-testid={label}>
      {loading
        ? "loading"
        : user
          ? `${user.uid}|${user.email}|${user.displayName}`
          : "logged-out"}
    </div>
  );
}

beforeEach(() => {
  onAuthStateChanged.mockReset();
  unsubscribe.mockReset();
  onAuthStateChanged.mockImplementation((_auth: unknown, cb: Listener) => {
    emit = cb;
    return unsubscribe;
  });
});

describe("AuthProvider / useUser", () => {
  it("reports loading before the listener fires", () => {
    render(
      <AuthProvider>
        <Consumer label="a" />
      </AuthProvider>,
    );
    expect(screen.getByTestId("a")).toHaveTextContent("loading");
  });

  it("reports logged out when the listener emits null", () => {
    render(
      <AuthProvider>
        <Consumer label="a" />
      </AuthProvider>,
    );
    act(() => emit(null));
    expect(screen.getByTestId("a")).toHaveTextContent("logged-out");
  });

  it("exposes only uid, email and displayName for a signed-in user", () => {
    render(
      <AuthProvider>
        <Consumer label="a" />
      </AuthProvider>,
    );
    act(() =>
      emit({
        uid: "u1",
        email: "jane@example.com",
        displayName: "Jane",
        refreshToken: "secret",
      }),
    );
    expect(screen.getByTestId("a")).toHaveTextContent(
      "u1|jane@example.com|Jane",
    );
  });

  it("re-renders consumers when auth state changes", () => {
    render(
      <AuthProvider>
        <Consumer label="a" />
      </AuthProvider>,
    );
    act(() =>
      emit({ uid: "u1", email: "jane@example.com", displayName: null }),
    );
    expect(screen.getByTestId("a")).toHaveTextContent("u1|jane@example.com|");
    act(() => emit(null));
    expect(screen.getByTestId("a")).toHaveTextContent("logged-out");
  });

  it("subscribes once for many consumers and unsubscribes on unmount", () => {
    const { unmount } = render(
      <AuthProvider>
        <Consumer label="a" />
        <Consumer label="b" />
      </AuthProvider>,
    );
    expect(onAuthStateChanged).toHaveBeenCalledTimes(1);
    expect(unsubscribe).not.toHaveBeenCalled();
    unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
