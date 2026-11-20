import { render, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

const { useHeists } = vi.hoisted(() => ({ useHeists: vi.fn() }));
vi.mock("@/hooks/useHeists", () => ({ useHeists }));

import HeistsPage from "@/app/(dashboard)/heists/page";

const heist = (id: string, title: string) => ({ id, title });

describe("HeistsPage", () => {
  it("renders the titles of each result set under its own heading", () => {
    const results = {
      active: [heist("1", "Steal the crown")],
      assigned: [heist("2", "Swap the painting"), heist("3", "Borrow the car")],
      expired: [heist("4", "Old job")],
    };
    useHeists.mockImplementation((type: keyof typeof results) => results[type]);

    const { container } = render(<HeistsPage />);

    const section = (cls: string) =>
      within(container.querySelector(`.${cls}`) as HTMLElement);

    expect(
      section("active-heists").getByText("Steal the crown"),
    ).toBeInTheDocument();
    expect(
      section("assigned-heists").getByText("Swap the painting"),
    ).toBeInTheDocument();
    expect(
      section("assigned-heists").getByText("Borrow the car"),
    ).toBeInTheDocument();
    expect(section("expired-heists").getByText("Old job")).toBeInTheDocument();
    expect(
      section("active-heists").queryByText("Old job"),
    ).not.toBeInTheDocument();
  });

  it("requests each of the three result sets", () => {
    useHeists.mockReturnValue([]);
    render(<HeistsPage />);

    expect(useHeists).toHaveBeenCalledWith("active");
    expect(useHeists).toHaveBeenCalledWith("assigned");
    expect(useHeists).toHaveBeenCalledWith("expired");
  });
});
