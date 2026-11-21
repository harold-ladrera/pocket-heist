import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import HeistCard from "@/components/HeistCard";
import type { Heist } from "@/types/firestore";

const NOW = new Date("2026-12-01T12:00:00");

const makeHeist = (overrides: Partial<Heist> = {}): Heist => ({
  id: "abc123",
  title: "Steal the crown",
  description: "",
  createdBy: "u1",
  createdByCodename: "NightOwl",
  assignedTo: "u2",
  assignedToCodename: "SilentFox",
  createdAt: new Date("2026-11-29T12:00:00"),
  deadline: new Date("2026-12-05T17:00:00"),
  finalStatus: null,
  ...overrides,
});

describe("HeistCard", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the title, both codenames with an @ prefix and the formatted deadline", () => {
    vi.useFakeTimers({ now: NOW });
    render(<HeistCard heist={makeHeist()} />);

    expect(screen.getByText("Steal the crown")).toBeInTheDocument();
    expect(screen.getByText("@SilentFox")).toBeInTheDocument();
    expect(screen.getByText("@NightOwl")).toBeInTheDocument();
    expect(screen.getByText(/Dec 5, 05:00 PM/)).toBeInTheDocument();
  });

  it("links the title to the heist details page", () => {
    vi.useFakeTimers({ now: NOW });
    render(<HeistCard heist={makeHeist()} />);

    expect(
      screen.getByRole("link", { name: "Steal the crown" }),
    ).toHaveAttribute("href", "/heists/abc123");
  });

  it("shows a countdown for a future deadline", () => {
    vi.useFakeTimers({ now: NOW });
    const deadline = new Date(NOW.getTime() + (4 * 60 + 42) * 60 * 1000);
    render(<HeistCard heist={makeHeist({ deadline })} />);

    expect(screen.getByText("4h 42m")).toBeInTheDocument();
  });

  it("shows Overdue for a past deadline", () => {
    vi.useFakeTimers({ now: NOW });
    const deadline = new Date(NOW.getTime() - 60 * 1000);
    render(<HeistCard heist={makeHeist({ deadline })} />);

    expect(screen.getByText("Overdue")).toBeInTheDocument();
  });
});
