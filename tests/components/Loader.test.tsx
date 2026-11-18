import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";

// component imports
import Loader from "@/components/Loader";

describe("Loader", () => {
  it("renders an accessible loading status", () => {
    render(<Loader />);

    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });
});
