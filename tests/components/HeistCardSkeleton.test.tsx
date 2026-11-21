import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import HeistCardSkeleton from "@/components/HeistCardSkeleton";

describe("HeistCardSkeleton", () => {
  it("renders and is marked busy for assistive technology", () => {
    render(<HeistCardSkeleton />);

    const skeleton = screen.getByLabelText("Loading");
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveAttribute("aria-busy", "true");
  });
});
