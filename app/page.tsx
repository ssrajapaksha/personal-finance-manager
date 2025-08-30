import { requireAuth } from "@/lib/auth-utils"
import { DashboardLayout } from "@/components/dashboard-layout"
import { DashboardStats } from "@/components/dashboard-stats"
import { DashboardCharts } from "@/components/dashboard-charts"

export default async function DashboardPage() {
  const user = await requireAuth()

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-balance">Welcome back, {user.name}</h1>
          <p className="text-muted-foreground">Here's an overview of your financial activity.</p>
        </div>

        <DashboardStats userId={user.id} />
        <DashboardCharts userId={user.id} />
      </div>
    </DashboardLayout>
  )
}
