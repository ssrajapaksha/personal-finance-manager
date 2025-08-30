import { requireAuth } from "@/lib/auth-utils"
import { DashboardLayout } from "@/components/dashboard-layout"
import { AccountsList } from "@/components/accounts/accounts-list"
import { CreateAccountDialog } from "@/components/accounts/create-account-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default async function AccountsPage() {
  const user = await requireAuth()

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-balance">Accounts</h1>
            <p className="text-muted-foreground">Manage your bank accounts, credit cards, and cash accounts.</p>
          </div>
          <CreateAccountDialog>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Account
            </Button>
          </CreateAccountDialog>
        </div>

        <AccountsList userId={user.id} />
      </div>
    </DashboardLayout>
  )
}
