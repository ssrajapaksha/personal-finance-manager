import { requireAuth } from "@/lib/auth-utils"
import { DashboardLayout } from "@/components/dashboard-layout"
import { CategoriesList } from "@/components/categories/categories-list"
import { CreateCategoryDialog } from "@/components/categories/create-category-dialog"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default async function CategoriesPage() {
  const user = await requireAuth()

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-balance">Categories</h1>
            <p className="text-muted-foreground">Organize your transactions with custom categories.</p>
          </div>
          <CreateCategoryDialog>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Category
            </Button>
          </CreateCategoryDialog>
        </div>

        <CategoriesList userId={user.id} />
      </div>
    </DashboardLayout>
  )
}
