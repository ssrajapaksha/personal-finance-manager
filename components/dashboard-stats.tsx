import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp, TrendingDown } from "lucide-react"
import { startOfMonth, endOfMonth } from "date-fns"

interface DashboardStatsProps {
  userId: string
}

export async function DashboardStats({ userId }: DashboardStatsProps) {
  const now = new Date()
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)

  // Get total balance across all accounts
  const accounts = await prisma.account.findMany({
    where: { userId },
    include: {
      transactions: true,
    },
  })

  const totalBalance = accounts.reduce((total, account) => {
    const accountBalance = account.transactions.reduce((sum, transaction) => sum + transaction.amount, 0)
    return total + accountBalance
  }, 0)

  // Get this month's transactions
  const monthlyTransactions = await prisma.transaction.findMany({
    where: {
      userId,
      occurredAt: {
        gte: monthStart,
        lte: monthEnd,
      },
    },
  })

  const monthlyIncome = monthlyTransactions.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0)

  const monthlyExpenses = Math.abs(
    monthlyTransactions.filter((t) => t.amount < 0).reduce((sum, t) => sum + t.amount, 0),
  )

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ${totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-muted-foreground">Across all accounts</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">This Month's Income</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-chart-3">
            ${monthlyIncome.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-muted-foreground">Total income this month</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">This Month's Expenses</CardTitle>
          <TrendingDown className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-chart-5">
            ${monthlyExpenses.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-muted-foreground">Total expenses this month</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default DashboardStats
