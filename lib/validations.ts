import { z } from "zod"

export const userSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const accountSchema = z.object({
  name: z.string().min(1, "Account name is required"),
  type: z.enum(["cash", "bank", "card"]),
  currency: z.string().default("USD"),
})

export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
  type: z.enum(["expense", "income"]),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, "Invalid color format"),
})

export const transactionSchema = z.object({
  accountId: z.string().min(1, "Account is required"),
  amount: z.number().refine((val) => val !== 0, "Amount cannot be zero"),
  occurredAt: z.date(),
  description: z.string().min(1, "Description is required"),
  merchant: z.string().optional(),
  notes: z.string().optional(),
  categoryId: z.string().optional(),
})

export const budgetSchema = z.object({
  name: z.string().min(1, "Budget name is required"),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Month must be in YYYY-MM format"),
  currency: z.string().default("USD"),
})

export const budgetItemSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  limitAmount: z.number().positive("Limit amount must be positive"),
})

export const ruleSchema = z.object({
  pattern: z.string().min(1, "Pattern is required"),
  categoryId: z.string().min(1, "Category is required"),
  matchField: z.enum(["description", "merchant"]),
})

export type UserInput = z.infer<typeof userSchema>
export type AccountInput = z.infer<typeof accountSchema>
export type CategoryInput = z.infer<typeof categorySchema>
export type TransactionInput = z.infer<typeof transactionSchema>
export type BudgetInput = z.infer<typeof budgetSchema>
export type BudgetItemInput = z.infer<typeof budgetItemSchema>
export type RuleInput = z.infer<typeof ruleSchema>
