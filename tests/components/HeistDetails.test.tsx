import { act, render, screen } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import HeistDetails from "@/components/HeistDetails";
import type { Heist } from "@/types/firestore";

const NOW = new Date("2026-12-01T12:00:00");

const makeHeist = (overrides: Partial<Heist> = {}): Heist => ({
  id: "abc123",
  title: "Steal the crown",
  description: "Get in, get out.",
  createdBy: "u1",
  createdByCodename: "NightOwl",
  assignedTo: "u2",
  assignedToCodename: "SilentFox",
  createdAt: new Date("2026-11-29T12:00:00"),
  deadline: new Date("2026-12-05T17:00:00"),
  finalStatus: null,
  ...overrides,
});

describe("HeistDetails", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the title, assignee, creator, details and deadline", () => {
    vi.useFakeTimers({ now: NOW });
    render(<HeistDetails heist={makeHeist()} />);

    expect(
      screen.getByRole("heading", { name: "Steal the crown" }),
    ).toBeInTheDocument();
    expect(screen.getByText("@SilentFox")).toBeInTheDocument();
    expect(screen.getByText("@NightOwl")).toBeInTheDocument();
    expect(screen.getByText("Get in, get out.")).toBeInTheDocument();
    expect(screen.getByText("Dec 5, 05:00 PM")).toBeInTheDocument();
  });

  it("shows the time left", () => {
    vi.useFakeTimers({ now: NOW });
    render(<HeistDetails heist={makeHeist()} />);

    expect(screen.getByText("4d 5h")).toBeInTheDocument();
  });

  it("shows Overdue once the deadline has passed", () => {
    vi.useFakeTimers({ now: NOW });
    render(
      <HeistDetails
        heist={makeHeist({ deadline: new Date("2026-11-30T12:00:00") })}
      />,
    );

    expect(screen.getByText("Overdue")).toBeInTheDocument();
  });

  it("updates the countdown as time passes", () => {
    vi.useFakeTimers({ now: NOW });
    render(
      <HeistDetails
        heist={makeHeist({ deadline: new Date("2026-12-01T13:00:00") })}
      />,
    );
    expect(screen.getByText("1h 0m")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(60 * 1000);
    });
    expect(screen.getByText("0h 59m")).toBeInTheDocument();
  });
});
