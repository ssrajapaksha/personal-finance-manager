import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"
import { subMonths, startOfMonth, addDays } from "date-fns"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding database...")

  // Create demo user
  const passwordHash = await bcrypt.hash("demo1234", 12)
  const user = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@app.dev",
      passwordHash,
    },
  })

  console.log("✅ Created demo user")

  // Create accounts
  const bankAccount = await prisma.account.create({
    data: {
      userId: user.id,
      name: "Main Checking",
      type: "bank",
      currency: "USD",
    },
  })

  const cardAccount = await prisma.account.create({
    data: {
      userId: user.id,
      name: "Credit Card",
      type: "card",
      currency: "USD",
    },
  })

  console.log("✅ Created accounts")

  // Create categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        userId: user.id,
        name: "Groceries",
        type: "expense",
        color: "#ef4444",
      },
    }),
    prisma.category.create({
      data: {
        userId: user.id,
        name: "Dining",
        type: "expense",
        color: "#f97316",
      },
    }),
    prisma.category.create({
      data: {
        userId: user.id,
        name: "Transport",
        type: "expense",
        color: "#eab308",
      },
    }),
    prisma.category.create({
      data: {
        userId: user.id,
        name: "Entertainment",
        type: "expense",
        color: "#8b5cf6",
      },
    }),
    prisma.category.create({
      data: {
        userId: user.id,
        name: "Utilities",
        type: "expense",
        color: "#06b6d4",
      },
    }),
    prisma.category.create({
      data: {
        userId: user.id,
        name: "Salary",
        type: "income",
        color: "#10b981",
      },
    }),
  ])

  console.log("✅ Created categories")

  // Create rules
  await Promise.all([
    prisma.rule.create({
      data: {
        userId: user.id,
        pattern: "uber|lyft|taxi",
        categoryId: categories.find((c) => c.name === "Transport")!.id,
        matchField: "description",
      },
    }),
    prisma.rule.create({
      data: {
        userId: user.id,
        pattern: "walmart|target|grocery",
        categoryId: categories.find((c) => c.name === "Groceries")!.id,
        matchField: "description",
      },
    }),
    prisma.rule.create({
      data: {
        userId: user.id,
        pattern: "netflix|spotify|hulu",
        categoryId: categories.find((c) => c.name === "Entertainment")!.id,
        matchField: "description",
      },
    }),
  ])

  console.log("✅ Created rules")

  // Generate 6 months of transactions
  const salaryCategory = categories.find((c) => c.name === "Salary")!
  const expenseCategories = categories.filter((c) => c.type === "expense")

  for (let i = 0; i < 6; i++) {
    const monthStart = startOfMonth(subMonths(new Date(), i))

    // Add monthly salary
    await prisma.transaction.create({
      data: {
        userId: user.id,
        accountId: bankAccount.id,
        amount: 5000,
        occurredAt: addDays(monthStart, 1),
        description: "Monthly Salary",
        categoryId: salaryCategory.id,
      },
    })

    // Add random expenses throughout the month
    for (let day = 2; day < 30; day += Math.floor(Math.random() * 3) + 1) {
      const category = expenseCategories[Math.floor(Math.random() * expenseCategories.length)]
      const account = Math.random() > 0.7 ? cardAccount : bankAccount

      let description = ""
      let merchant = ""
      let amount = 0

      switch (category.name) {
        case "Groceries":
          description = ["Walmart Grocery", "Target Shopping", "Whole Foods"][Math.floor(Math.random() * 3)]
          merchant = description
          amount = -(Math.random() * 150 + 50)
          break
        case "Dining":
          description = ["Restaurant Dinner", "Coffee Shop", "Fast Food"][Math.floor(Math.random() * 3)]
          merchant = description
          amount = -(Math.random() * 80 + 15)
          break
        case "Transport":
          description = ["Uber Ride", "Gas Station", "Parking"][Math.floor(Math.random() * 3)]
          merchant = description
          amount = -(Math.random() * 60 + 10)
          break
        case "Entertainment":
          description = ["Netflix Subscription", "Movie Theater", "Concert Tickets"][Math.floor(Math.random() * 3)]
          merchant = description
          amount = -(Math.random() * 100 + 15)
          break
        case "Utilities":
          description = ["Electric Bill", "Internet Bill", "Phone Bill"][Math.floor(Math.random() * 3)]
          merchant = description
          amount = -(Math.random() * 200 + 50)
          break
      }

      await prisma.transaction.create({
        data: {
          userId: user.id,
          accountId: account.id,
          amount: Math.round(amount * 100) / 100,
          occurredAt: addDays(monthStart, day),
          description,
          merchant,
          categoryId: category.id,
        },
      })
    }
  }

  console.log("✅ Created transactions")

  // Create a budget for current month
  const currentMonth = new Date().toISOString().slice(0, 7) // YYYY-MM
  const budget = await prisma.budget.create({
    data: {
      userId: user.id,
      name: "Monthly Budget",
      month: currentMonth,
      currency: "USD",
    },
  })

  // Add budget items
  await Promise.all(
    expenseCategories.map((category) =>
      prisma.budgetItem.create({
        data: {
          budgetId: budget.id,
          categoryId: category.id,
          limitAmount: Math.random() * 500 + 200,
        },
      }),
    ),
  )

  console.log("✅ Created budget")
  console.log("🎉 Seeding completed!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
