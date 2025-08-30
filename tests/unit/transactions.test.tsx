import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import CreateTransactionDialog from "@/components/transactions/create-transaction-dialog"

describe("Transactions", () => {
  const mockProps = {
    accounts: [{ id: "1", name: "Checking", type: "CHECKING", balance: 1000 }],
    categories: [{ id: "1", name: "Food", color: "#ff0000" }],
    onTransactionCreated: vi.fn(),
  }

  it("renders create transaction form", () => {
    render(<CreateTransactionDialog {...mockProps} />)

    fireEvent.click(screen.getByText("Add Transaction"))

    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument()
    expect(screen.getByText("Account")).toBeInTheDocument()
    expect(screen.getByText("Category")).toBeInTheDocument()
  })

  it("validates required fields", async () => {
    render(<CreateTransactionDialog {...mockProps} />)

    fireEvent.click(screen.getByText("Add Transaction"))
    fireEvent.click(screen.getByRole("button", { name: /create transaction/i }))

    expect(screen.getByText("Description is required")).toBeInTheDocument()
    expect(screen.getByText("Amount is required")).toBeInTheDocument()
  })
})
