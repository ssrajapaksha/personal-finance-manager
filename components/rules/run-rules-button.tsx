"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Play } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export function RunRulesButton() {
  const [isRunning, setIsRunning] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleRunRules = async () => {
    setIsRunning(true)
    try {
      const response = await fetch("/api/rules/apply", {
        method: "POST",
      })

      if (!response.ok) {
        throw new Error("Failed to run rules")
      }

      const result = await response.json()

      toast({
        title: "Rules applied successfully",
        description: `Updated ${result.updated} transactions with automatic categorization.`,
      })

      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to apply rules. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <Button variant="outline" onClick={handleRunRules} disabled={isRunning}>
      <Play className="mr-2 h-4 w-4" />
      {isRunning ? "Running Rules..." : "Run Rules Now"}
    </Button>
  )
}
