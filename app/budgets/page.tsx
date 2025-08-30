import { requireAuth } from "@/lib/auth-utils"
import { DashboardLayout } from "@/components/dashboard-layout"
import { BudgetsList } from "@/components/budgets/budgets-list"
import { CreateBudgetDialog } from "@/components/budgets/create-budget-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default async function BudgetsPage() {
  const user = await requireAuth()

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-balance">Budgets</h1>
            <p className="text-muted-foreground">Set spending limits and track your progress.</p>
          </div>
          <CreateBudgetDialog>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Budget
            </Button>
          </CreateBudgetDialog>
        </div>

        <BudgetsList userId={user.id} />
      </div>
    </DashboardLayout>
  )
}
