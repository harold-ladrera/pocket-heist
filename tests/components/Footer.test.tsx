import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";

import Footer from "@/components/Footer";

describe("Footer", () => {
  it("renders a contentinfo landmark", () => {
    render(<Footer />);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("renders the brand name", () => {
    render(<Footer />);

    expect(screen.getByRole("contentinfo")).toHaveTextContent(/cket Heist/);
  });

  it("renders the tagline", () => {
    render(<Footer />);

    expect(
      screen.getByText("Tiny missions. Big office mischief."),
    ).toBeInTheDocument();
  });

  it("renders the copyright notice with the current year", () => {
    render(<Footer />);

    const year = new Date().getFullYear();
    expect(
      screen.getByText(`© ${year} Pocket Heist. All rights reserved.`),
    ).toBeInTheDocument();
  });
});
