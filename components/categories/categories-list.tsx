import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CategoryActions } from "@/components/categories/category-actions"
import { PieChart, TrendingUp, TrendingDown } from "lucide-react"

interface CategoriesListProps {
  userId: string
}

export async function CategoriesList({ userId }: CategoriesListProps) {
  const categories = await prisma.category.findMany({
    where: { userId },
    include: {
      transactions: {
        where: {
          occurredAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      },
      _count: {
        select: { transactions: true },
      },
    },
    orderBy: { name: "asc" },
  })

  if (categories.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <PieChart className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No categories yet</h3>
          <p className="text-muted-foreground text-center mb-4">
            Create categories to organize your transactions and track spending patterns.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => {
        const monthlySpent = category.transactions.reduce((sum, transaction) => {
          return category.type === "expense" ? sum + Math.abs(transaction.amount) : sum + transaction.amount
        }, 0)

        const getCategoryIcon = (type: string) => {
          return type === "income" ? (
            <TrendingUp className="h-5 w-5 text-chart-3" />
          ) : (
            <TrendingDown className="h-5 w-5 text-chart-5" />
          )
        }

        return (
          <Card key={category.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center space-x-2">
                {getCategoryIcon(category.type)}
                <CardTitle className="text-base font-medium">{category.name}</CardTitle>
              </div>
              <CategoryActions category={category} />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div
                    className="w-4 h-4 rounded-full border"
                    style={{ backgroundColor: category.color }}
                    title={`Category color: ${category.color}`}
                  />
                  <Badge variant={category.type === "income" ? "default" : "secondary"}>
                    {category.type.charAt(0).toUpperCase() + category.type.slice(1)}
                  </Badge>
                </div>
                <div className="text-2xl font-bold">
                  ${monthlySpent.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-muted-foreground">This month</p>
                <p className="text-xs text-muted-foreground">
                  {category._count.transactions} total transaction{category._count.transactions !== 1 ? "s" : ""}
                </p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
