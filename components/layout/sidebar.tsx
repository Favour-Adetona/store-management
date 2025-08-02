"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { isAdmin, getFromLocalStorage } from "@/lib/local-storage"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"
import { Badge } from "@/components/ui/badge"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Bell,
  Menu,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
} from "lucide-react"

export function Sidebar() {
  const pathname = usePathname()
  const admin = isAdmin()
  const [notificationsOpen, setNotificationsOpen] = useState(true)
  const [notifications, setNotifications] = useState<any[]>([])
  const [notificationCount, setNotificationCount] = useState(0)

  useEffect(() => {
    // Load data for notifications
    const products = getFromLocalStorage("products") || []
    const wholesalers = getFromLocalStorage("wholesalers") || []
    const allNotifications = []

    // Out of stock products
    const outOfStock = products.filter((product: any) => product.stock === 0)
    outOfStock.forEach((product: any) => {
      allNotifications.push({
        type: "outOfStock",
        title: `${product.name} is out of stock`,
        severity: "high",
        link: "/inventory",
      })
    })

    // Low stock products
    const lowStock = products.filter((product: any) => product.stock > 0 && product.stock <= product.lowStockThreshold)
    lowStock.forEach((product: any) => {
      allNotifications.push({
        type: "lowStock",
        title: `${product.name} is running low (${product.stock} left)`,
        severity: "medium",
        link: "/inventory",
      })
    })

    // Expiring products
    const thirtyDaysFromNow = new Date()
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)

    const expiring = products.filter((product: any) => {
      const expiryDate = new Date(product.expiryDate)
      return expiryDate <= thirtyDaysFromNow
    })

    expiring.forEach((product: any) => {
      const expiryDate = new Date(product.expiryDate)
      const daysUntilExpiry = Math.ceil((expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))

      allNotifications.push({
        type: "expiring",
        title: `${product.name} expires in ${daysUntilExpiry} days`,
        severity: daysUntilExpiry <= 7 ? "high" : "medium",
        link: "/inventory",
      })
    })

    // Upcoming deliveries
    if (admin) {
      wholesalers.forEach((wholesaler: any) => {
        const deliveryDate = new Date(wholesaler.expectedDelivery)
        const today = new Date()
        const isOverdue = deliveryDate < today

        if (isOverdue) {
          allNotifications.push({
            type: "delivery",
            title: `Overdue delivery from ${wholesaler.name}`,
            severity: "high",
            link: "/wholesalers",
          })
        } else {
          const daysUntilDelivery = Math.ceil((deliveryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
          if (daysUntilDelivery <= 7) {
            allNotifications.push({
              type: "delivery",
              title: `Delivery from ${wholesaler.name} in ${daysUntilDelivery} days`,
              severity: "low",
              link: "/wholesalers",
            })
          }
        }
      })
    }

    setNotifications(allNotifications)
    setNotificationCount(allNotifications.length)
  }, [admin])

  const routes = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
      show: true,
    },
    {
      href: "/inventory",
      label: "Inventory",
      icon: Package,
      active: pathname === "/inventory",
      show: true,
    },
    {
      href: "/sales",
      label: "Sales",
      icon: ShoppingCart,
      active: pathname === "/sales",
      show: true,
    },
    {
      href: "/wholesalers",
      label: "Wholesalers",
      icon: Users,
      active: pathname === "/wholesalers",
      show: admin,
    },
  ]

  return (
    <div className="flex flex-col h-full py-4">
      <div className="px-3 py-2">
        <h2 className="mb-2 px-4 text-lg font-semibold">Store Management</h2>
        <div className="space-y-1">
          {routes
            .filter((route) => route.show)
            .map((route) => (
              <Link
                key={route.href}
                href={route.href}
                className={cn(
                  "flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                  route.active ? "bg-accent text-accent-foreground" : "transparent",
                )}
              >
                <route.icon className="mr-2 h-4 w-4" />
                {route.label}
              </Link>
            ))}
        </div>
      </div>
      <div className="px-3 py-2">
        <Collapsible open={notificationsOpen} onOpenChange={setNotificationsOpen} className="w-full">
          <div className="flex items-center justify-between px-3 py-2">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <h4 className="text-sm font-semibold">Notifications</h4>
              {notificationCount > 0 && (
                <Badge variant="destructive" className="ml-auto">
                  {notificationCount}
                </Badge>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="w-8 h-8 p-0"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
            >
              {notificationsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              <span className="sr-only">Toggle notifications</span>
            </Button>
          </div>
          <CollapsibleContent className="px-3">
            <div className="max-h-[300px] overflow-y-auto rounded-md border p-2">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">No notifications</div>
              ) : (
                <div className="space-y-2">
                  {notifications.map((notification, index) => (
                    <Link
                      key={index}
                      href={notification.link}
                      className={cn(
                        "block rounded-md p-2 text-xs hover:bg-accent",
                        notification.severity === "high"
                          ? "bg-red-100 text-red-800"
                          : notification.severity === "medium"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-800",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-3 w-3" />
                        <span>{notification.title}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  )
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[240px] sm:w-[280px] p-0">
        <Sidebar />
      </SheetContent>
    </Sheet>
  )
}
