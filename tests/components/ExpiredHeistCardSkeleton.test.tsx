import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import ExpiredHeistCardSkeleton from "@/components/ExpiredHeistCardSkeleton";

describe("ExpiredHeistCardSkeleton", () => {
  it("is hidden from assistive technology", () => {
    const { container } = render(<ExpiredHeistCardSkeleton />);

    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });
});
