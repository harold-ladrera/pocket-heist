import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Badge from "@/components/Badge";

describe("Badge", () => {
  it("renders the count", () => {
    render(<Badge count={5} />);
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("renders nothing when count is 0", () => {
    const { container } = render(<Badge count={0} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("caps large numbers at 99+", () => {
    render(<Badge count={150} />);
    expect(screen.getByText("99+")).toBeInTheDocument();
  });

  it("shows 99 without a plus", () => {
    render(<Badge count={99} />);
    expect(screen.getByText("99")).toBeInTheDocument();
  });

  it.each(["primary", "secondary", "success", "error"] as const)(
    "renders the %s variant",
    (variant) => {
      render(<Badge count={3} variant={variant} />);
      expect(screen.getByText("3")).toBeInTheDocument();
    },
  );
});
