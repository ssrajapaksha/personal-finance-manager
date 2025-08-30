import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get all user's rules
    const rules = await prisma.rule.findMany({
      where: { userId: session.user.id },
      include: { category: true },
    })

    if (rules.length === 0) {
      return NextResponse.json({ updated: 0, message: "No rules found" })
    }

    // Get all uncategorized transactions for the user
    const uncategorizedTransactions = await prisma.transaction.findMany({
      where: {
        userId: session.user.id,
        categoryId: null,
      },
    })

    let updatedCount = 0

    // Apply rules to each uncategorized transaction
    for (const transaction of uncategorizedTransactions) {
      for (const rule of rules) {
        try {
          const pattern = new RegExp(rule.pattern, "i") // Case-insensitive regex
          const textToMatch = rule.matchField === "merchant" ? transaction.merchant || "" : transaction.description

          if (pattern.test(textToMatch)) {
            // Update transaction with the matched category
            await prisma.transaction.update({
              where: { id: transaction.id },
              data: { categoryId: rule.categoryId },
            })
            updatedCount++
            break // Stop checking other rules for this transaction
          }
        } catch (error) {
          // Skip invalid regex patterns
          console.warn(`Invalid regex pattern in rule ${rule.id}: ${rule.pattern}`)
          continue
        }
      }
    }

    return NextResponse.json({
      updated: updatedCount,
      total: uncategorizedTransactions.length,
      message: `Successfully categorized ${updatedCount} transactions`,
    })
  } catch (error) {
    console.error("Error applying rules:", error)
    return NextResponse.json({ error: "Failed to apply rules" }, { status: 500 })
  }
}
