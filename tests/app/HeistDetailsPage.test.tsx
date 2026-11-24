import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

const { useHeist } = vi.hoisted(() => ({ useHeist: vi.fn() }));
vi.mock("@/hooks/useHeist", () => ({ useHeist }));
vi.mock("next/navigation", () => ({ useParams: () => ({ id: "abc123" }) }));

import HeistDetailsPage from "@/app/(dashboard)/heists/[id]/page";

const heist = {
  id: "abc123",
  title: "Steal the crown",
  description: "Get in, get out.",
  createdBy: "u1",
  createdByCodename: "NightOwl",
  assignedTo: "u2",
  assignedToCodename: "SilentFox",
  createdAt: new Date("2026-11-29T12:00:00"),
  deadline: new Date("2099-12-05T17:00:00"),
  finalStatus: null,
};

describe("HeistDetailsPage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("looks up the heist by the route id", () => {
    useHeist.mockReturnValue({ heist, loading: false });
    render(<HeistDetailsPage />);

    expect(useHeist).toHaveBeenCalledWith("abc123");
  });

  it("shows a loader while loading", () => {
    useHeist.mockReturnValue({ heist: null, loading: true });
    render(<HeistDetailsPage />);

    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("shows the heist once loaded", () => {
    useHeist.mockReturnValue({ heist, loading: false });
    render(<HeistDetailsPage />);

    expect(
      screen.getByRole("heading", { name: "Steal the crown" }),
    ).toBeInTheDocument();
  });

  it("shows a message when the heist doesn't exist", () => {
    useHeist.mockReturnValue({ heist: null, loading: false });
    render(<HeistDetailsPage />);

    expect(screen.getByText("Heist not found.")).toBeInTheDocument();
  });
});
