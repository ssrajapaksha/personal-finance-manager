import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { BudgetActions } from "@/components/budgets/budget-actions"
import { Target } from "lucide-react"
import { format, startOfMonth, endOfMonth } from "date-fns"

interface BudgetsListProps {
  userId: string
}

export async function BudgetsList({ userId }: BudgetsListProps) {
  const budgets = await prisma.budget.findMany({
    where: { userId },
    include: {
      budgetItems: {
        include: {
          category: true,
        },
      },
    },
    orderBy: { month: "desc" },
  })

  if (budgets.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Target className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No budgets yet</h3>
          <p className="text-muted-foreground text-center mb-4">
            Create your first budget to start tracking your spending limits and financial goals.
          </p>
        </CardContent>
      </Card>
    )
  }

  // Get spending data for each budget
  const budgetsWithSpending = await Promise.all(
    budgets.map(async (budget) => {
      const [year, month] = budget.month.split("-").map(Number)
      const monthStart = startOfMonth(new Date(year, month - 1))
      const monthEnd = endOfMonth(new Date(year, month - 1))

      const budgetItemsWithSpending = await Promise.all(
        budget.budgetItems.map(async (item) => {
          const spent = await prisma.transaction.aggregate({
            where: {
              userId,
              categoryId: item.categoryId,
              occurredAt: {
                gte: monthStart,
                lte: monthEnd,
              },
              amount: { lt: 0 }, // Only expenses
            },
            _sum: {
              amount: true,
            },
          })

          return {
            ...item,
            spent: Math.abs(spent._sum.amount || 0),
          }
        }),
      )

      const totalBudget = budgetItemsWithSpending.reduce((sum, item) => sum + item.limitAmount, 0)
      const totalSpent = budgetItemsWithSpending.reduce((sum, item) => sum + item.spent, 0)

      return {
        ...budget,
        budgetItems: budgetItemsWithSpending,
        totalBudget,
        totalSpent,
      }
    }),
  )

  return (
    <div className="space-y-6">
      {budgetsWithSpending.map((budget) => {
        const progressPercentage = budget.totalBudget > 0 ? (budget.totalSpent / budget.totalBudget) * 100 : 0
        const isOverBudget = progressPercentage > 100

        return (
          <Card key={budget.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle className="text-xl">{budget.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{format(new Date(budget.month + "-01"), "MMMM yyyy")}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={isOverBudget ? "destructive" : progressPercentage > 80 ? "secondary" : "default"}>
                  {progressPercentage.toFixed(0)}% used
                </Badge>
                <BudgetActions budget={budget} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Overall Progress</span>
                  <span>
                    ${budget.totalSpent.toLocaleString()} / ${budget.totalBudget.toLocaleString()}
                  </span>
                </div>
                <Progress
                  value={Math.min(progressPercentage, 100)}
                  className={`h-2 ${isOverBudget ? "bg-destructive/20" : ""}`}
                />
                {isOverBudget && (
                  <p className="text-xs text-destructive">
                    Over budget by ${(budget.totalSpent - budget.totalBudget).toLocaleString()}
                  </p>
                )}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {budget.budgetItems.map((item) => {
                  const itemProgress = item.limitAmount > 0 ? (item.spent / item.limitAmount) * 100 : 0
                  const itemOverBudget = itemProgress > 100

                  return (
                    <div key={item.id} className="space-y-2 p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.category.color }} />
                          <span className="text-sm font-medium">{item.category.name}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          ${item.spent.toLocaleString()} / ${item.limitAmount.toLocaleString()}
                        </span>
                      </div>
                      <Progress
                        value={Math.min(itemProgress, 100)}
                        className={`h-1 ${itemOverBudget ? "bg-destructive/20" : ""}`}
                      />
                      {itemOverBudget && (
                        <p className="text-xs text-destructive">
                          Over by ${(item.spent - item.limitAmount).toLocaleString()}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
