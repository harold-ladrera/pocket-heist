import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

const { useHeists } = vi.hoisted(() => ({ useHeists: vi.fn() }));
vi.mock("@/hooks/useHeists", () => ({ useHeists }));

import HeistsPage from "@/app/(dashboard)/heists/page";

const heist = (id: string, title: string) => ({
  id,
  title,
  description: "",
  createdBy: "u1",
  createdByCodename: "NightOwl",
  assignedTo: "u2",
  assignedToCodename: "SilentFox",
  createdAt: new Date("2026-11-29T12:00:00"),
  deadline: new Date("2099-12-05T17:00:00"),
  finalStatus: null,
});

type Result = { heists: ReturnType<typeof heist>[]; loading: boolean };
const loaded = (heists: Result["heists"]): Result => ({
  heists,
  loading: false,
});
const loading = (): Result => ({ heists: [], loading: true });

const mockResults = (results: Record<string, Result>) =>
  useHeists.mockImplementation((type: string) => results[type]);

const renderPage = () => {
  const { container } = render(<HeistsPage />);
  return (cls: string) =>
    within(container.querySelector(`.${cls}`) as HTMLElement);
};

describe("HeistsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requests each of the three result sets", () => {
    useHeists.mockReturnValue(loaded([]));
    render(<HeistsPage />);

    expect(useHeists).toHaveBeenCalledWith("active");
    expect(useHeists).toHaveBeenCalledWith("assigned");
    expect(useHeists).toHaveBeenCalledWith("expired");
  });

  it("renders active and assigned heists as cards linking to their details page", () => {
    mockResults({
      active: loaded([heist("1", "Steal the crown")]),
      assigned: loaded([
        heist("2", "Swap the painting"),
        heist("3", "Borrow the car"),
      ]),
      expired: loaded([]),
    });
    const section = renderPage();

    expect(
      section("active-heists").getByRole("link", { name: "Steal the crown" }),
    ).toHaveAttribute("href", "/heists/1");
    expect(
      section("assigned-heists").getByRole("link", {
        name: "Swap the painting",
      }),
    ).toHaveAttribute("href", "/heists/2");
    expect(
      section("assigned-heists").getByRole("link", { name: "Borrow the car" }),
    ).toHaveAttribute("href", "/heists/3");
    expect(section("assigned-heists").getAllByRole("article")).toHaveLength(2);
  });

  it("shows skeleton cards in a section while it is loading", () => {
    mockResults({
      active: loading(),
      assigned: loaded([heist("2", "Swap the painting")]),
      expired: loaded([]),
    });
    const section = renderPage();

    expect(section("active-heists").getAllByLabelText("Loading")).toHaveLength(
      3,
    );
    expect(section("active-heists").queryAllByRole("article")).toHaveLength(0);
    expect(section("assigned-heists").queryByLabelText("Loading")).toBeNull();
    expect(section("assigned-heists").getAllByRole("article")).toHaveLength(1);
  });

  it("shows an empty-state message for a section with no heists", () => {
    mockResults({
      active: loaded([]),
      assigned: loaded([]),
      expired: loaded([]),
    });
    const section = renderPage();

    expect(
      section("active-heists").getByText(/no active heists/i),
    ).toBeInTheDocument();
    expect(
      section("assigned-heists").getByText(/haven't assigned any heists/i),
    ).toBeInTheDocument();
  });

  it("renders expired heists as cards linking to their details page", () => {
    mockResults({
      active: loaded([heist("1", "Steal the crown")]),
      assigned: loaded([]),
      expired: loaded([heist("4", "Old job"), heist("5", "Older job")]),
    });
    const section = renderPage();

    expect(section("expired-heists").getAllByRole("article")).toHaveLength(2);
    expect(
      section("expired-heists").getByRole("link", { name: "Old job" }),
    ).toHaveAttribute("href", "/heists/4");
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  it("shows skeleton cards while expired heists are loading", () => {
    mockResults({
      active: loaded([]),
      assigned: loaded([]),
      expired: loading(),
    });
    const section = renderPage();

    const status = section("expired-heists").getByRole("status");
    expect(status).toHaveAttribute("aria-busy", "true");
    expect(status).toHaveTextContent("Loading expired heists");
    expect(status.querySelectorAll('[aria-hidden="true"]')).toHaveLength(3);
    expect(section("expired-heists").queryAllByRole("article")).toHaveLength(0);
  });

  it("shows an empty-state message when there are no expired heists", () => {
    mockResults({
      active: loaded([]),
      assigned: loaded([]),
      expired: loaded([]),
    });
    const section = renderPage();

    expect(
      section("expired-heists").getByText(/no expired heists/i),
    ).toBeInTheDocument();
  });
});
