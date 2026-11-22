import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import ExpiredHeistCard from "@/components/ExpiredHeistCard";
import type { Heist } from "@/types/firestore";

const makeHeist = (overrides: Partial<Heist> = {}): Heist => ({
  id: "abc123",
  title: "Hide 10 paper airplanes around the office",
  description: "",
  createdBy: "u1",
  createdByCodename: "NightOwl",
  assignedTo: "u2",
  assignedToCodename: "ShadowRunner",
  createdAt: new Date("2026-11-20T12:00:00"),
  deadline: new Date("2026-11-28T15:30:00"),
  finalStatus: "failure",
  ...overrides,
});

describe("ExpiredHeistCard", () => {
  it("renders the title, both codenames with an @ prefix and the formatted deadline", () => {
    render(<ExpiredHeistCard heist={makeHeist()} />);

    expect(
      screen.getByText("Hide 10 paper airplanes around the office"),
    ).toBeInTheDocument();
    expect(screen.getByText("@ShadowRunner")).toBeInTheDocument();
    expect(screen.getByText("@NightOwl")).toBeInTheDocument();
    expect(screen.getByText("Nov 28, 03:30 PM")).toBeInTheDocument();
  });

  it("links the title to the heist details page", () => {
    render(<ExpiredHeistCard heist={makeHeist()} />);

    expect(
      screen.getByRole("link", {
        name: "Hide 10 paper airplanes around the office",
      }),
    ).toHaveAttribute("href", "/heists/abc123");
  });

  it("names the article after the heist title", () => {
    render(<ExpiredHeistCard heist={makeHeist()} />);

    expect(
      screen.getByRole("article", {
        name: "Hide 10 paper airplanes around the office",
      }),
    ).toBeInTheDocument();
  });

  it("shows a FAILED badge for a failed heist", () => {
    render(<ExpiredHeistCard heist={makeHeist({ finalStatus: "failure" })} />);

    expect(screen.getByText("FAILED")).toBeInTheDocument();
    expect(screen.queryByText("SUCCESS")).toBeNull();
  });

  it("shows a SUCCESS badge for a successful heist", () => {
    render(<ExpiredHeistCard heist={makeHeist({ finalStatus: "success" })} />);

    expect(screen.getByText("SUCCESS")).toBeInTheDocument();
    expect(screen.queryByText("FAILED")).toBeNull();
  });

  it("falls back gracefully for a missing codename", () => {
    render(<ExpiredHeistCard heist={makeHeist({ assignedToCodename: "" })} />);

    expect(screen.queryByText(/@undefined/)).toBeNull();
    expect(screen.getByText("@Unknown")).toBeInTheDocument();
  });

  it("falls back gracefully for an invalid deadline", () => {
    render(
      <ExpiredHeistCard
        heist={makeHeist({ deadline: new Date("not a date") })}
      />,
    );

    expect(screen.queryByText(/Invalid Date/)).toBeNull();
    expect(screen.getByText("Unknown date")).toBeInTheDocument();
  });
});
