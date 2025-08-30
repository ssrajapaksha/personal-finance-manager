"use client"

import { UserNav } from "@/components/user-nav"
import { ThemeToggle } from "@/components/theme-toggle"

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 lg:hidden">
          <h1 className="text-xl font-semibold">Personal Finance</h1>
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <ThemeToggle />
          <UserNav />
        </div>
      </div>
    </header>
  )
}
