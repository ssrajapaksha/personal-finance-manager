import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { RuleActions } from "@/components/rules/rule-actions"
import { Zap } from "lucide-react"

interface RulesListProps {
  userId: string
}

export async function RulesList({ userId }: RulesListProps) {
  const rules = await prisma.rule.findMany({
    where: { userId },
    include: {
      category: true,
    },
    orderBy: { createdAt: "desc" },
  })

  if (rules.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Zap className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No rules yet</h3>
          <p className="text-muted-foreground text-center mb-4">
            Create your first rule to automatically categorize transactions based on description or merchant patterns.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {rules.map((rule) => (
        <Card key={rule.id}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-accent" />
              <CardTitle className="text-base font-medium">Auto-categorization Rule</CardTitle>
            </div>
            <RuleActions rule={rule} />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Pattern:</span>
                  <Badge variant="outline" className="font-mono text-xs">
                    {rule.pattern}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Field:</span>
                  <Badge variant="secondary" className="text-xs">
                    {rule.matchField.charAt(0).toUpperCase() + rule.matchField.slice(1)}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Assigns to:</span>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: rule.category.color }} />
                  <Badge className="text-xs">{rule.category.name}</Badge>
                </div>
              </div>

              <div className="text-xs text-muted-foreground">
                <p>
                  <strong>Example:</strong> When {rule.matchField} contains "{rule.pattern}", assign to{" "}
                  {rule.category.name}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
