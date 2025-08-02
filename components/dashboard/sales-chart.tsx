"use client"

import { useEffect, useState } from "react"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"

interface SalesChartProps {
  sales: any[]
}

export function SalesChart({ sales }: SalesChartProps) {
  const [chartData, setChartData] = useState<any[]>([])

  useEffect(() => {
    if (!sales.length) {
      // Generate sample data if no sales exist
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
      const sampleData = months.map((month) => ({
        name: month,
        total: Math.floor(Math.random() * 5000) + 1000,
      }))
      setChartData(sampleData)
      return
    }

    // Process sales data for chart
    const salesByMonth: Record<string, number> = {}
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

    // Initialize all months with 0
    months.forEach((month) => {
      salesByMonth[month] = 0
    })

    // Sum up sales by month
    sales.forEach((sale) => {
      const date = new Date(sale.date)
      const month = months[date.getMonth()]
      salesByMonth[month] += sale.total
    })

    // Convert to chart data format
    const data = Object.keys(salesByMonth).map((month) => ({
      name: month,
      total: salesByMonth[month],
    }))

    setChartData(data)
  }, [sales])

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={chartData}>
        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `₦${value}`}
        />
        <Tooltip
          formatter={(value: number) => [`₦${value.toFixed(2)}`, "Total"]}
          labelFormatter={(label) => `Month: ${label}`}
        />
        <Bar dataKey="total" fill="#adfa1d" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
