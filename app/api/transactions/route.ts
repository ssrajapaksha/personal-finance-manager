import { type NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { transactionSchema } from "@/lib/validations"
import { applyCategorization } from "@/lib/auto-categorize"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = transactionSchema.parse(body)

    // Verify account belongs to user
    const account = await prisma.account.findFirst({
      where: {
        id: validatedData.accountId,
        userId: session.user.id,
      },
    })

    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 })
    }

    let categoryId = validatedData.categoryId
    if (!categoryId) {
      const autoCategoryId = await applyCategorization(session.user.id, {
        description: validatedData.description,
        merchant: validatedData.merchant,
      })
      if (autoCategoryId) {
        categoryId = autoCategoryId
      }
    }

    const transaction = await prisma.transaction.create({
      data: {
        ...validatedData,
        categoryId,
        userId: session.user.id,
      },
      include: {
        account: true,
        category: true,
      },
    })

    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    console.error("Error creating transaction:", error)
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 })
  }
}
