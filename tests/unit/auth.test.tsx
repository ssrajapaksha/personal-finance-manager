import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { signIn } from "next-auth/react"
import SignInPage from "@/app/auth/signin/page"

vi.mock("next-auth/react")

describe("Authentication", () => {
  it("renders sign in form", () => {
    render(<SignInPage />)

    expect(screen.getByText("Sign In")).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument()
  })

  it("calls signIn when form is submitted", async () => {
    const mockSignIn = vi.mocked(signIn)
    render(<SignInPage />)

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "test@example.com" },
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    })

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }))

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith("credentials", {
        email: "test@example.com",
        password: "password123",
        redirect: false,
      })
    })
  })

  it("shows demo user button", () => {
    render(<SignInPage />)

    expect(screen.getByText("Use Demo User")).toBeInTheDocument()
  })
})
