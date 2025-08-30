"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ruleSchema, type RuleInput } from "@/lib/validations"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { useSession } from "next-auth/react"

interface EditRuleDialogProps {
  rule: {
    id: string
    pattern: string
    matchField: string
    categoryId: string
  }
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EditRuleDialog({ rule, open, onOpenChange }: EditRuleDialogProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [categories, setCategories] = useState<Array<{ id: string; name: string; color: string }>>([])
  const router = useRouter()
  const { toast } = useToast()
  const { data: session } = useSession()

  const form = useForm<RuleInput>({
    resolver: zodResolver(ruleSchema),
    defaultValues: {
      pattern: rule.pattern,
      categoryId: rule.categoryId,
      matchField: rule.matchField as "description" | "merchant",
    },
  })

  useEffect(() => {
    if (session?.user?.id && open) {
      fetch("/api/categories")
        .then((res) => res.json())
        .then((data) => {
          setCategories(data)
        })
    }
  }, [session?.user?.id, open])

  useEffect(() => {
    if (open) {
      form.reset({
        pattern: rule.pattern,
        categoryId: rule.categoryId,
        matchField: rule.matchField as "description" | "merchant",
      })
    }
  }, [open, rule, form])

  const onSubmit = async (data: RuleInput) => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/rules/${rule.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error("Failed to update rule")
      }

      toast({
        title: "Rule updated",
        description: "Your categorization rule has been successfully updated.",
      })

      onOpenChange(false)
      router.refresh()
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update rule. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Categorization Rule</DialogTitle>
          <DialogDescription>
            Update your rule to change how transactions are automatically categorized.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="pattern"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pattern</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., uber|lyft|taxi" {...field} />
                  </FormControl>
                  <FormDescription>
                    Use simple text or regex patterns. Examples: "walmart", "uber|lyft", "coffee.*shop"
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="matchField"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Match Field</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select field to match" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="description">Description</SelectItem>
                      <SelectItem value="merchant">Merchant</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Choose whether to match against transaction description or merchant name
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }} />
                            {category.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Transactions matching this pattern will be assigned to this category
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Updating..." : "Update Rule"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
