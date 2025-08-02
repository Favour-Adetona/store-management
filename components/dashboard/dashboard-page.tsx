"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, DollarSign, TrendingUp, ShoppingCart } from "lucide-react"
import { SalesChart } from "@/components/dashboard/sales-chart"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { LowStockTable } from "@/components/dashboard/low-stock-table"
import { ExpiryAlertsTable } from "@/components/dashboard/expiry-alerts-table"
import { TopSellingProducts } from "@/components/dashboard/top-selling-products"
import { getFromLocalStorage, isAdmin } from "@/lib/local-storage"

export function DashboardPage() {
  const [products, setProducts] = useState<any[]>([])
  const [sales, setSales] = useState<any[]>([])
  const [lowStockItems, setLowStockItems] = useState<any[]>([])
  const [expiringItems, setExpiringItems] = useState<any[]>([])
  const [todaySales, setTodaySales] = useState<any[]>([])
  const [todayRevenue, setTodayRevenue] = useState(0)
  const [todayTransactions, setTodayTransactions] = useState(0)
  const admin = isAdmin()

  useEffect(() => {
    // Load data from localStorage
    const productsData = getFromLocalStorage("products") || []
    const salesData = getFromLocalStorage("sales") || []

    setProducts(productsData)
    setSales(salesData)

    // Filter low stock items
    const lowStock = productsData.filter((product: any) => product.stock <= product.lowStockThreshold)
    setLowStockItems(lowStock)

    // Filter items expiring in the next 30 days
    const thirtyDaysFromNow = new Date()
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)

    const expiring = productsData.filter((product: any) => {
      const expiryDate = new Date(product.expiryDate)
      return expiryDate <= thirtyDaysFromNow
    })
    setExpiringItems(expiring)

    // Calculate today's sales and revenue
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const todaySalesData = salesData.filter((sale: any) => {
      const saleDate = new Date(sale.date)
      saleDate.setHours(0, 0, 0, 0)
      return saleDate.getTime() === today.getTime()
    })

    setTodaySales(todaySalesData)
    setTodayTransactions(todaySalesData.length)
    setTodayRevenue(todaySalesData.reduce((sum: number, sale: any) => sum + sale.total, 0))
  }, [])

  if (!admin) {
    return (
      <div className="space-y-4">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>

        {/* Today's Sales and Revenue - Only visible to staff */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₦{todayRevenue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">From {todayTransactions} transactions today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Products Sold Today</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {todaySales.reduce((total, sale) => {
                  return total + sale.items.reduce((itemTotal, item) => itemTotal + item.quantity, 0)
                }, 0)}
              </div>
              <p className="text-xs text-muted-foreground">Items sold today</p>
            </CardContent>
          </Card>
        </div>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Limited Access</AlertTitle>
          <AlertDescription>
            Staff members have limited dashboard access. Please use the navigation to access inventory and sales
            features.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>

      {/* Today's Sales and Revenue */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{todayRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">From {todayTransactions} transactions today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales Growth</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {sales.length > 0 ? `${((todaySales.length / sales.length) * 100).toFixed(1)}%` : "0%"}
            </div>
            <p className="text-xs text-muted-foreground">Of total sales made today</p>
          </CardContent>
        </Card>
      </div>

      <StatsCards products={products} sales={sales} />

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Sales Overview</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <SalesChart sales={sales} />
              </CardContent>
            </Card>

            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Top Selling Products</CardTitle>
              </CardHeader>
              <CardContent>
                <TopSellingProducts sales={sales} products={products} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Low Stock Alerts</CardTitle>
                <CardDescription>Products that need to be restocked soon</CardDescription>
              </CardHeader>
              <CardContent>
                <LowStockTable products={lowStockItems} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Expiry Alerts</CardTitle>
                <CardDescription>Products expiring within 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <ExpiryAlertsTable products={expiringItems} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sales Analytics</CardTitle>
              <CardDescription>Detailed sales performance over time</CardDescription>
            </CardHeader>
            <CardContent>
              <SalesChart sales={sales} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
