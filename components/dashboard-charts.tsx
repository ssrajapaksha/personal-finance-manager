import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MonthlyTrendChart } from "@/components/charts/monthly-trend-chart"
import { CategoryPieChart } from "@/components/charts/category-pie-chart"
import { TopMerchantsChart } from "@/components/charts/top-merchants-chart"
import { subMonths, startOfMonth, endOfMonth, format } from "date-fns"

interface DashboardChartsProps {
  userId: string
}

export async function DashboardCharts({ userId }: DashboardChartsProps) {
  // Get last 6 months of data for trend chart
  const monthlyData = []
  for (let i = 5; i >= 0; i--) {
    const date = subMonths(new Date(), i)
    const monthStart = startOfMonth(date)
    const monthEnd = endOfMonth(date)

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        occurredAt: {
          gte: monthStart,
          lte: monthEnd,
        },
      },
    })

    const income = transactions.filter((t) => t.amount > 0).reduce((sum, t) => sum + t.amount, 0)
    const expenses = Math.abs(transactions.filter((t) => t.amount < 0).reduce((sum, t) => sum + t.amount, 0))

    monthlyData.push({
      month: format(date, "MMM yyyy"),
      income,
      expenses,
    })
  }

  // Get current month's category breakdown
  const now = new Date()
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)

  const categoryData = await prisma.transaction.findMany({
    where: {
      userId,
      occurredAt: {
        gte: monthStart,
        lte: monthEnd,
      },
      amount: { lt: 0 }, // Only expenses
      categoryId: { not: null },
    },
    include: {
      category: true,
    },
  })

  const categorySpending = categoryData.reduce(
    (acc, transaction) => {
      if (!transaction.category) return acc
      const categoryName = transaction.category.name
      const amount = Math.abs(transaction.amount)
      acc[categoryName] = (acc[categoryName] || 0) + amount
      return acc
    },
    {} as Record<string, number>,
  )

  const categoryChartData = Object.entries(categorySpending).map(([name, value]) => ({
    name,
    value,
  }))

  // Get top merchants this month
  const merchantData = await prisma.transaction.findMany({
    where: {
      userId,
      occurredAt: {
        gte: monthStart,
        lte: monthEnd,
      },
      amount: { lt: 0 }, // Only expenses
      merchant: { not: null },
    },
  })

  const merchantSpending = merchantData.reduce(
    (acc, transaction) => {
      if (!transaction.merchant) return acc
      const merchant = transaction.merchant
      const amount = Math.abs(transaction.amount)
      acc[merchant] = (acc[merchant] || 0) + amount
      return acc
    },
    {} as Record<string, number>,
  )

  const topMerchants = Object.entries(merchantSpending)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }))

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Monthly Trend</CardTitle>
          <CardDescription>Income vs Expenses over the last 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <MonthlyTrendChart data={monthlyData} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Spending by Category</CardTitle>
          <CardDescription>This month's expense breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryPieChart data={categoryChartData} />
        </CardContent>
      </Card>

      <Card className="md:col-span-2 lg:col-span-1">
        <CardHeader>
          <CardTitle>Top Merchants</CardTitle>
          <CardDescription>Your biggest expenses this month</CardDescription>
        </CardHeader>
        <CardContent>
          <TopMerchantsChart data={topMerchants} />
        </CardContent>
      </Card>
    </div>
  )
}
