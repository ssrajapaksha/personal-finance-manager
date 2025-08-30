import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AccountActions } from "@/components/accounts/account-actions"
import { CreditCard, Banknote, Wallet } from "lucide-react"

interface AccountsListProps {
  userId: string
}

export async function AccountsList({ userId }: AccountsListProps) {
  const accounts = await prisma.account.findMany({
    where: { userId },
    include: {
      transactions: true,
    },
    orderBy: { createdAt: "desc" },
  })

  if (accounts.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Wallet className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No accounts yet</h3>
          <p className="text-muted-foreground text-center mb-4">
            Get started by adding your first account to track your finances.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {accounts.map((account) => {
        const balance = account.transactions.reduce((sum, transaction) => sum + transaction.amount, 0)

        const getAccountIcon = (type: string) => {
          switch (type) {
            case "bank":
              return <Banknote className="h-5 w-5" />
            case "card":
              return <CreditCard className="h-5 w-5" />
            case "cash":
              return <Wallet className="h-5 w-5" />
            default:
              return <Wallet className="h-5 w-5" />
          }
        }

        const getAccountTypeColor = (type: string) => {
          switch (type) {
            case "bank":
              return "bg-chart-1/10 text-chart-1 border-chart-1/20"
            case "card":
              return "bg-chart-2/10 text-chart-2 border-chart-2/20"
            case "cash":
              return "bg-chart-3/10 text-chart-3 border-chart-3/20"
            default:
              return "bg-muted text-muted-foreground"
          }
        }

        return (
          <Card key={account.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center space-x-2">
                {getAccountIcon(account.type)}
                <CardTitle className="text-base font-medium">{account.name}</CardTitle>
              </div>
              <AccountActions account={account} />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-2xl font-bold">
                  {balance >= 0 ? (
                    <span className="text-chart-3">
                      ${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                  ) : (
                    <span className="text-chart-5">
                      -${Math.abs(balance).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className={getAccountTypeColor(account.type)}>
                    {account.type.charAt(0).toUpperCase() + account.type.slice(1)}
                  </Badge>
                  <span className="text-sm text-muted-foreground">{account.currency}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {account.transactions.length} transaction{account.transactions.length !== 1 ? "s" : ""}
                </p>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
