import { test, expect } from "@playwright/test"

test.describe("Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    // Sign in as demo user
    await page.goto("/auth/signin")
    await page.getByText("Use Demo User").click()
    await expect(page).toHaveURL("/")
  })

  test("should display dashboard stats", async ({ page }) => {
    await expect(page.getByText("Total Balance")).toBeVisible()
    await expect(page.getByText("Monthly Income")).toBeVisible()
    await expect(page.getByText("Monthly Expenses")).toBeVisible()
  })

  test("should display charts", async ({ page }) => {
    await expect(page.getByText("Monthly Trend")).toBeVisible()
    await expect(page.getByText("Spending by Category")).toBeVisible()
    await expect(page.getByText("Top Merchants")).toBeVisible()
  })

  test("should navigate to different sections", async ({ page }) => {
    // Test navigation
    await page.getByText("Accounts").click()
    await expect(page).toHaveURL("/accounts")

    await page.getByText("Transactions").click()
    await expect(page).toHaveURL("/transactions")

    await page.getByText("Categories").click()
    await expect(page).toHaveURL("/categories")

    await page.getByText("Budgets").click()
    await expect(page).toHaveURL("/budgets")

    await page.getByText("Rules").click()
    await expect(page).toHaveURL("/rules")
  })
})
