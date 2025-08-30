import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import DashboardStats from "@/components/dashboard-stats"

// Mock the data fetching
vi.mock("@/lib/auth-utils", () => ({
  getCurrentUser: () => Promise.resolve({ id: "1", email: "test@example.com" }),
}))

vi.mock("@/lib/prisma", () => ({
  default: {
    account: {
      findMany: () =>
        Promise.resolve([
          { id: "1", name: "Checking", balance: 1000, type: "CHECKING" },
          { id: "2", name: "Savings", balance: 5000, type: "SAVINGS" },
        ]),
    },
    transaction: {
      aggregate: () => Promise.resolve({ _sum: { amount: -500 } }),
      findMany: () => Promise.resolve([]),
    },
  },
}))

describe("Dashboard", () => {
  it("renders dashboard stats", async () => {
    render(await DashboardStats())

    expect(screen.getByText("Total Balance")).toBeInTheDocument()
    expect(screen.getByText("Monthly Income")).toBeInTheDocument()
    expect(screen.getByText("Monthly Expenses")).toBeInTheDocument()
  })
})
