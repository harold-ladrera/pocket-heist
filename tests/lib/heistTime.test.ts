import { describe, it, expect } from "vitest";
import { formatDeadline, getTimeLeft } from "@/lib/heistTime";

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;

describe("getTimeLeft", () => {
  const now = new Date("2026-12-01T12:00:00");

  it("shows hours and minutes when under a day is left", () => {
    const deadline = new Date(now.getTime() + 4 * HOUR + 42 * MINUTE);
    expect(getTimeLeft(deadline, now)).toBe("4h 42m");
  });

  it("shows days and hours when a day or more is left", () => {
    expect(getTimeLeft(new Date(now.getTime() + 24 * HOUR), now)).toBe("1d 0h");
    expect(getTimeLeft(new Date(now.getTime() + 48 * HOUR), now)).toBe("2d 0h");
    expect(getTimeLeft(new Date(now.getTime() + 30 * HOUR), now)).toBe("1d 6h");
  });

  it("shows Overdue when the deadline has passed", () => {
    expect(getTimeLeft(new Date(now.getTime() - MINUTE), now)).toBe("Overdue");
  });

  it("shows Overdue when the deadline is exactly now", () => {
    expect(getTimeLeft(now, now)).toBe("Overdue");
  });

  it("shows Overdue for a missing or invalid deadline", () => {
    expect(getTimeLeft(undefined, now)).toBe("Overdue");
    expect(getTimeLeft(new Date("nope"), now)).toBe("Overdue");
  });
});

describe("formatDeadline", () => {
  it("formats as short month, day and 12-hour time", () => {
    expect(formatDeadline(new Date("2026-12-05T17:00:00"))).toBe(
      "Dec 5, 05:00 PM",
    );
  });

  it("returns an empty string for a missing or invalid date", () => {
    expect(formatDeadline(undefined)).toBe("");
    expect(formatDeadline(new Date("nope"))).toBe("");
  });
});
