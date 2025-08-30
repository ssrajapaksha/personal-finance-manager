import { test, expect } from "@playwright/test"

test.describe("Transactions", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/auth/signin")
    await page.getByText("Use Demo User").click()
    await page.goto("/transactions")
  })

  test("should display transactions list", async ({ page }) => {
    await expect(page.getByText("Transactions")).toBeVisible()
    await expect(page.getByText("Add Transaction")).toBeVisible()
    await expect(page.getByText("Import CSV")).toBeVisible()
  })

  test("should create new transaction", async ({ page }) => {
    await page.getByText("Add Transaction").click()

    await page.fill('input[placeholder="Enter description"]', "Test Transaction")
    await page.fill('input[placeholder="0.00"]', "50.00")

    // Select account and category
    await page.getByText("Select account").click()
    await page.getByText("Checking Account").first().click()

    await page.getByText("Select category").click()
    await page.getByText("Food & Dining").first().click()

    await page.getByRole("button", { name: "Create Transaction" }).click()

    await expect(page.getByText("Transaction created successfully")).toBeVisible()
  })

  test("should filter transactions", async ({ page }) => {
    // Test search
    await page.fill('input[placeholder="Search transactions..."]', "Grocery")
    await page.keyboard.press("Enter")

    // Test category filter
    await page.getByText("All Categories").click()
    await page.getByText("Food & Dining").click()

    // Test account filter
    await page.getByText("All Accounts").click()
    await page.getByText("Checking Account").click()
  })
})
