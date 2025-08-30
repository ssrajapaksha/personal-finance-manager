import { prisma } from "@/lib/prisma"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TransactionActions } from "@/components/transactions/transaction-actions"
import { ArrowUpDown, TrendingUp, TrendingDown } from "lucide-react"
import { format } from "date-fns"

interface TransactionsListProps {
  userId: string
  searchParams: {
    account?: string
    category?: string
    search?: string
    dateFrom?: string
    dateTo?: string
  }
}

export async function TransactionsList({ userId, searchParams }: TransactionsListProps) {
  const where: any = { userId }

  if (searchParams.account) {
    where.accountId = searchParams.account
  }

  if (searchParams.category) {
    where.categoryId = searchParams.category
  }

  if (searchParams.search) {
    where.OR = [
      { description: { contains: searchParams.search, mode: "insensitive" } },
      { merchant: { contains: searchParams.search, mode: "insensitive" } },
      { notes: { contains: searchParams.search, mode: "insensitive" } },
    ]
  }

  if (searchParams.dateFrom || searchParams.dateTo) {
    where.occurredAt = {}
    if (searchParams.dateFrom) {
      where.occurredAt.gte = new Date(searchParams.dateFrom)
    }
    if (searchParams.dateTo) {
      where.occurredAt.lte = new Date(searchParams.dateTo + "T23:59:59")
    }
  }

  const transactions = await prisma.transaction.findMany({
    where,
    include: {
      account: true,
      category: true,
    },
    orderBy: { occurredAt: "desc" },
    take: 100, // Limit for performance
  })

  if (transactions.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <ArrowUpDown className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No transactions found</h3>
          <p className="text-muted-foreground text-center mb-4">
            {Object.keys(searchParams).length > 0
              ? "Try adjusting your filters or add some transactions to get started."
              : "Get started by adding your first transaction or importing from CSV."}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {transactions.map((transaction) => (
        <Card key={transaction.id}>
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                {transaction.amount > 0 ? (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-chart-3/10">
                    <TrendingUp className="h-5 w-5 text-chart-3" />
                  </div>
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-chart-5/10">
                    <TrendingDown className="h-5 w-5 text-chart-5" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium text-foreground truncate">{transaction.description}</p>
                  {transaction.merchant && (
                    <Badge variant="outline" className="text-xs">
                      {transaction.merchant}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>{transaction.account.name}</span>
                  <span>{format(new Date(transaction.occurredAt), "MMM d, yyyy")}</span>
                  {transaction.category && (
                    <Badge variant="secondary" className="text-xs">
                      {transaction.category.name}
                    </Badge>
                  )}
                </div>
                {transaction.notes && (
                  <p className="text-xs text-muted-foreground mt-1 truncate">{transaction.notes}</p>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className={`text-lg font-semibold ${transaction.amount > 0 ? "text-chart-3" : "text-chart-5"}`}>
                  {transaction.amount > 0 ? "+" : ""}$
                  {Math.abs(transaction.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </p>
              </div>
              <TransactionActions transaction={transaction} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
