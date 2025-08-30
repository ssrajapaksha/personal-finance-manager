import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

interface ImportTransaction {
  date: string
  description: string
  amount: number
  merchant?: string | null
  accountName: string
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { transactions }: { transactions: ImportTransaction[] } = await request.json()

    if (!transactions || !Array.isArray(transactions)) {
      return NextResponse.json({ error: "Invalid transactions data" }, { status: 400 })
    }

    // Get user's accounts
    const accounts = await prisma.account.findMany({
      where: { userId: session.user.id },
    })

    // Get user's rules for auto-categorization
    const rules = await prisma.rule.findMany({
      where: { userId: session.user.id },
      include: { category: true },
    })

    const accountMap = new Map(accounts.map((acc) => [acc.name.toLowerCase(), acc.id]))
    let imported = 0
    let errors = 0

    for (const txn of transactions) {
      try {
        // Find matching account
        const accountId = accountMap.get(txn.accountName.toLowerCase())
        if (!accountId) {
          // Create account if it doesn't exist
          const newAccount = await prisma.account.create({
            data: {
              userId: session.user.id,
              name: txn.accountName,
              type: "bank", // Default type
              currency: "USD",
            },
          })
          accountMap.set(txn.accountName.toLowerCase(), newAccount.id)
        }

        // Auto-categorize using rules
        let categoryId: string | null = null
        for (const rule of rules) {
          const pattern = new RegExp(rule.pattern, "i")
          const textToMatch = rule.matchField === "merchant" ? txn.merchant || "" : txn.description

          if (pattern.test(textToMatch)) {
            categoryId = rule.categoryId
            break
          }
        }

        // Create transaction
        await prisma.transaction.create({
          data: {
            userId: session.user.id,
            accountId: accountMap.get(txn.accountName.toLowerCase())!,
            amount: txn.amount,
            occurredAt: new Date(txn.date),
            description: txn.description,
            merchant: txn.merchant || null,
            categoryId,
          },
        })

        imported++
      } catch (error) {
        console.error("Error importing transaction:", error)
        errors++
      }
    }

    return NextResponse.json({
      imported,
      errors,
      total: transactions.length,
    })
  } catch (error) {
    console.error("Error importing transactions:", error)
    return NextResponse.json({ error: "Failed to import transactions" }, { status: 500 })
  }
}
