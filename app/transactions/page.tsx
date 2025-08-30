import { requireAuth } from "@/lib/auth-utils"
import { DashboardLayout } from "@/components/dashboard-layout"
import { TransactionsList } from "@/components/transactions/transactions-list"
import { TransactionFilters } from "@/components/transactions/transaction-filters"
import { CreateTransactionDialog } from "@/components/transactions/create-transaction-dialog"
import { ImportCsvDialog } from "@/components/transactions/import-csv-dialog"
import { Button } from "@/components/ui/button"
import { Plus, Upload } from "lucide-react"

interface TransactionsPageProps {
  searchParams: {
    account?: string
    category?: string
    search?: string
    dateFrom?: string
    dateTo?: string
  }
}

export default async function TransactionsPage({ searchParams }: TransactionsPageProps) {
  const user = await requireAuth()

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-balance">Transactions</h1>
            <p className="text-muted-foreground">Track and manage all your financial transactions.</p>
          </div>
          <div className="flex gap-2">
            <ImportCsvDialog>
              <Button variant="outline">
                <Upload className="mr-2 h-4 w-4" />
                Import CSV
              </Button>
            </ImportCsvDialog>
            <CreateTransactionDialog>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Transaction
              </Button>
            </CreateTransactionDialog>
          </div>
        </div>

        <TransactionFilters />
        <TransactionsList userId={user.id} searchParams={searchParams} />
      </div>
    </DashboardLayout>
  )
}
