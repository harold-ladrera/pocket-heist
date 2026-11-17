import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("firebase/auth", () => ({ onAuthStateChanged: vi.fn() }));
vi.mock("@/lib/firebase", () => ({ auth: {} }));

import { useUser } from "@/hooks/useUser";

describe("useUser", () => {
  it("throws a descriptive error outside an AuthProvider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useUser())).toThrow(
      "useUser must be used within an AuthProvider",
    );
  });
});
