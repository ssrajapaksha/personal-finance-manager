"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"

interface MonthlyTrendChartProps {
  data: Array<{
    month: string
    income: number
    expenses: number
  }>
}

export function MonthlyTrendChart({ data }: MonthlyTrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="month" className="text-xs fill-muted-foreground" tick={{ fontSize: 12 }} />
        <YAxis
          className="text-xs fill-muted-foreground"
          tick={{ fontSize: 12 }}
          tickFormatter={(value) => `$${value.toLocaleString()}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "var(--radius)",
          }}
          formatter={(value: number) => [`$${value.toLocaleString()}`, ""]}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="income"
          stroke="hsl(var(--chart-3))"
          strokeWidth={2}
          name="Income"
          dot={{ fill: "hsl(var(--chart-3))" }}
        />
        <Line
          type="monotone"
          dataKey="expenses"
          stroke="hsl(var(--chart-5))"
          strokeWidth={2}
          name="Expenses"
          dot={{ fill: "hsl(var(--chart-5))" }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
