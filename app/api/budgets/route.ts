import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { budgetSchema, budgetItemSchema } from "@/lib/validations"

const createBudgetSchema = budgetSchema.extend({
  budgetItems: budgetItemSchema.array().min(1),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = createBudgetSchema.parse(body)

    // Check if budget for this month already exists
    const existingBudget = await prisma.budget.findFirst({
      where: {
        userId: session.user.id,
        month: validatedData.month,
      },
    })

    if (existingBudget) {
      return NextResponse.json({ error: "Budget for this month already exists" }, { status: 400 })
    }

    // Create budget with items
    const budget = await prisma.budget.create({
      data: {
        name: validatedData.name,
        month: validatedData.month,
        currency: validatedData.currency,
        userId: session.user.id,
        budgetItems: {
          create: validatedData.budgetItems.map((item) => ({
            categoryId: item.categoryId,
            limitAmount: item.limitAmount,
          })),
        },
      },
      include: {
        budgetItems: {
          include: {
            category: true,
          },
        },
      },
    })

    return NextResponse.json(budget, { status: 201 })
  } catch (error) {
    console.error("Error creating budget:", error)
    return NextResponse.json({ error: "Failed to create budget" }, { status: 500 })
  }
}
