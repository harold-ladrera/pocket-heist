import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, it, expect } from "vitest";

// component imports
import PasswordInput from "@/components/PasswordInput";

function Harness({ error }: { error?: string }) {
  const [value, setValue] = useState("");
  return (
    <PasswordInput
      id="password"
      name="password"
      label="Password"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      autoComplete="current-password"
      error={error}
    />
  );
}

describe("PasswordInput", () => {
  it("hides the password by default", () => {
    render(<Harness />);

    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "type",
      "password",
    );
    expect(
      screen.getByRole("button", { name: "Show password" }),
    ).toBeInTheDocument();
  });

  it("toggles visibility and keeps the entered value", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const input = screen.getByLabelText("Password");
    await user.type(input, "secret");
    await user.click(screen.getByRole("button", { name: "Show password" }));

    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveValue("secret");

    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });

  it("shows an error message and marks the input invalid", () => {
    render(<Harness error="Password is required" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Password is required");
    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });
});
