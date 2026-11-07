import { render, screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import Avatar from "@/components/Avatar"

describe("Avatar", () => {
  it("renders the first letter of a simple name", () => {
    render(<Avatar name="alice" />)
    expect(screen.getByText("A")).toBeInTheDocument()
  })

  it("renders the first 2 uppercase letters of a PascalCase name", () => {
    render(<Avatar name="JohnDoeSmith" />)
    expect(screen.getByText("JD")).toBeInTheDocument()
  })

  it("renders a single letter for a capitalised single word", () => {
    render(<Avatar name="John" />)
    expect(screen.getByText("J")).toBeInTheDocument()
  })

  it("exposes the name as an accessible label", () => {
    render(<Avatar name="JohnDoe" />)
    expect(screen.getByLabelText("JohnDoe")).toBeInTheDocument()
  })
})
