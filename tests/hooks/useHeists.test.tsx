import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

const { collection, query, where, orderBy, onSnapshot, useUser, unsubscribe } =
  vi.hoisted(() => ({
    collection: vi.fn(),
    query: vi.fn(),
    where: vi.fn(),
    orderBy: vi.fn(),
    onSnapshot: vi.fn(),
    useUser: vi.fn(),
    unsubscribe: vi.fn(),
  }));

vi.mock("firebase/firestore", () => ({
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
}));
vi.mock("@/lib/firebase", () => ({ db: { mock: "db" } }));
vi.mock("@/hooks/useUser", () => ({ default: useUser, useUser }));

import { useHeists } from "@/hooks/useHeists";

const heist = (id: string) => ({ id, title: `Heist ${id}` });
const snapshotOf = (heists: { id: string; title: string }[]) => ({
  docs: heists.map((h) => ({ data: () => h })),
});

describe("useHeists", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUser.mockReturnValue({ user: { uid: "me" }, loading: false });
    collection.mockReturnValue({ withConverter: () => "heistsRef" });
    where.mockImplementation((field, op, value) => ({ field, op, value }));
    orderBy.mockImplementation((field, dir) => ({ orderBy: field, dir }));
    query.mockImplementation((ref, ...constraints) => ({ ref, constraints }));
    onSnapshot.mockReturnValue(unsubscribe);
  });

  it("active: queries heists assigned to the user with a future deadline", () => {
    renderHook(() => useHeists("active"));

    expect(where).toHaveBeenCalledWith("assignedTo", "==", "me");
    expect(where).toHaveBeenCalledWith("deadline", ">", expect.any(Date));
    expect(where).not.toHaveBeenCalledWith(
      "createdBy",
      "==",
      expect.anything(),
    );
    expect(onSnapshot).toHaveBeenCalledTimes(1);
  });

  it("assigned: queries heists created by the user with a future deadline", () => {
    renderHook(() => useHeists("assigned"));

    expect(where).toHaveBeenCalledWith("createdBy", "==", "me");
    expect(where).toHaveBeenCalledWith("deadline", ">", expect.any(Date));
    expect(where).not.toHaveBeenCalledWith(
      "assignedTo",
      "==",
      expect.anything(),
    );
  });

  it("expired: queries resolved, past-deadline heists regardless of user", () => {
    renderHook(() => useHeists("expired"));

    expect(where).toHaveBeenCalledWith("deadline", "<=", expect.any(Date));
    expect(where).toHaveBeenCalledWith("finalStatus", "in", [
      "success",
      "failure",
    ]);
    expect(where).not.toHaveBeenCalledWith(
      "assignedTo",
      "==",
      expect.anything(),
    );
    expect(where).not.toHaveBeenCalledWith(
      "createdBy",
      "==",
      expect.anything(),
    );
  });

  it.each(["active", "assigned"] as const)(
    "%s: returns an empty array and does not query without a user",
    (type) => {
      useUser.mockReturnValue({ user: null, loading: false });
      const { result } = renderHook(() => useHeists(type));

      expect(result.current).toEqual({ heists: [], loading: false });
      expect(onSnapshot).not.toHaveBeenCalled();
    },
  );

  it("returns no heists and loading before the first snapshot", () => {
    const { result } = renderHook(() => useHeists("active"));
    expect(result.current).toEqual({ heists: [], loading: true });
  });

  it("stops loading once the first snapshot arrives, even when empty", () => {
    const { result } = renderHook(() => useHeists("active"));
    const onNext = onSnapshot.mock.calls[0][1];

    act(() => onNext(snapshotOf([])));
    expect(result.current).toEqual({ heists: [], loading: false });
  });

  it("updates the returned array when the listener emits", () => {
    const { result } = renderHook(() => useHeists("active"));
    const onNext = onSnapshot.mock.calls[0][1];

    act(() => onNext(snapshotOf([heist("1"), heist("2")])));
    expect(result.current.heists.map((h) => h.title)).toEqual([
      "Heist 1",
      "Heist 2",
    ]);

    act(() => onNext(snapshotOf([heist("3")])));
    expect(result.current.heists.map((h) => h.title)).toEqual(["Heist 3"]);
  });

  it("unsubscribes on unmount", () => {
    const { unmount } = renderHook(() => useHeists("active"));
    unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("unsubscribes and resubscribes when the argument changes", () => {
    const { rerender } = renderHook(({ type }) => useHeists(type), {
      initialProps: { type: "active" as "active" | "assigned" | "expired" },
    });
    rerender({ type: "expired" });

    expect(unsubscribe).toHaveBeenCalledTimes(1);
    expect(onSnapshot).toHaveBeenCalledTimes(2);
  });

  it("logs the error and keeps results empty when the listener fails", () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result } = renderHook(() => useHeists("active"));
    const onError = onSnapshot.mock.calls[0][2];

    act(() => onError(new Error("missing index")));

    expect(result.current).toEqual({ heists: [], loading: false });
    expect(logged).toHaveBeenCalled();
  });
});
