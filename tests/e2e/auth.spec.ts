import { test, expect } from "@playwright/test"

test.describe("Authentication", () => {
  test("should sign in with demo user", async ({ page }) => {
    await page.goto("/auth/signin")

    await expect(page.getByText("Sign In")).toBeVisible()

    // Click demo user button
    await page.getByText("Use Demo User").click()

    // Should redirect to dashboard
    await expect(page).toHaveURL("/")
    await expect(page.getByText("Dashboard")).toBeVisible()
  })

  test("should sign in with credentials", async ({ page }) => {
    await page.goto("/auth/signin")

    await page.fill('input[type="email"]', "demo@example.com")
    await page.fill('input[type="password"]', "demo123")
    await page.getByRole("button", { name: "Sign In" }).click()

    await expect(page).toHaveURL("/")
    await expect(page.getByText("Dashboard")).toBeVisible()
  })

  test("should show error for invalid credentials", async ({ page }) => {
    await page.goto("/auth/signin")

    await page.fill('input[type="email"]', "invalid@example.com")
    await page.fill('input[type="password"]', "wrongpassword")
    await page.getByRole("button", { name: "Sign In" }).click()

    await expect(page.getByText("Invalid credentials")).toBeVisible()
  })
})
