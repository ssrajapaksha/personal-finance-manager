import { requireAuth } from "@/lib/auth-utils"
import { DashboardLayout } from "@/components/dashboard-layout"
import { RulesList } from "@/components/rules/rules-list"
import { CreateRuleDialog } from "@/components/rules/create-rule-dialog"
import { RunRulesButton } from "@/components/rules/run-rules-button"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default async function RulesPage() {
  const user = await requireAuth()

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-balance">Categorization Rules</h1>
            <p className="text-muted-foreground">
              Create rules to automatically categorize transactions based on patterns.
            </p>
          </div>
          <div className="flex gap-2">
            <RunRulesButton />
            <CreateRuleDialog>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Rule
              </Button>
            </CreateRuleDialog>
          </div>
        </div>

        <RulesList userId={user.id} />
      </div>
    </DashboardLayout>
  )
}
