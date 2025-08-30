"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Search, X } from "lucide-react"
import { useSession } from "next-auth/react"

export function TransactionFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()

  const [search, setSearch] = useState(searchParams.get("search") || "")
  const [account, setAccount] = useState(searchParams.get("account") || "all")
  const [category, setCategory] = useState(searchParams.get("category") || "all")
  const [dateFrom, setDateFrom] = useState(searchParams.get("dateFrom") || "")
  const [dateTo, setDateTo] = useState(searchParams.get("dateTo") || "")

  const [accounts, setAccounts] = useState<Array<{ id: string; name: string }>>([])
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([])

  useEffect(() => {
    if (session?.user?.id) {
      // Fetch accounts and categories for filters
      Promise.all([
        fetch("/api/accounts").then((res) => res.json()),
        fetch("/api/categories").then((res) => res.json()),
      ]).then(([accountsData, categoriesData]) => {
        setAccounts(accountsData)
        setCategories(categoriesData)
      })
    }
  }, [session?.user?.id])

  const updateFilters = () => {
    const params = new URLSearchParams()
    if (search) params.set("search", search)
    if (account !== "all") params.set("account", account)
    if (category !== "all") params.set("category", category)
    if (dateFrom) params.set("dateFrom", dateFrom)
    if (dateTo) params.set("dateTo", dateTo)

    router.push(`/transactions?${params.toString()}`)
  }

  const clearFilters = () => {
    setSearch("")
    setAccount("all")
    setCategory("all")
    setDateFrom("")
    setDateTo("")
    router.push("/transactions")
  }

  const hasActiveFilters = search || account !== "all" || category !== "all" || dateFrom || dateTo

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              onKeyDown={(e) => e.key === "Enter" && updateFilters()}
            />
          </div>

          <Select value={account} onValueChange={setAccount}>
            <SelectTrigger>
              <SelectValue placeholder="All accounts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All accounts</SelectItem>
              {accounts.map((acc) => (
                <SelectItem key={acc.id} value={acc.id}>
                  {acc.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input type="date" placeholder="From date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />

          <Input type="date" placeholder="To date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>

        <div className="flex gap-2 mt-4">
          <Button onClick={updateFilters}>Apply Filters</Button>
          {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters}>
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
