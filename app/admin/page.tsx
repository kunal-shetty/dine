"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import {
  TrendingUp, ShoppingBag, Users, Receipt, RefreshCw,
  ArrowRight, CheckCircle, Clock, Loader2, LayoutDashboard,
  AlertCircle, UtensilsCrossed,
} from "lucide-react"
import Link from "next/link"
import { OrderStatusBadge } from "@/components/ui/status-badge"
import { formatDistanceToNow } from "date-fns"

interface RecentOrder {
  id: string
  orderNumber: string
  status: string
  paymentStatus: string
  total: string
  tableId?: string
  createdAt: string
}

interface RestaurantStats {
  todayRevenue: number
  todayOrders: number
  pendingOrders: number
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<RecentOrder[]>([])
  const [loading, setLoading] = useState(true)
  const restaurantIdRef = useRef("")

  const fetchData = useCallback(async () => {
    const rid = restaurantIdRef.current
    if (!rid) return
    try {
      const res = await fetch(`/api/restaurants/${rid}/orders?limit=20`)
      if (!res.ok) return
      setOrders(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const rid = localStorage.getItem("restaurantId") || ""
    restaurantIdRef.current = rid
    if (rid) {
      fetchData()
      const i = setInterval(fetchData, 30000)
      return () => clearInterval(i)
    } else {
      setLoading(false)
    }
  }, [fetchData])

  // Compute live stats from fetched orders
  const today = new Date().toDateString()
  const todayOrders = orders.filter(
    (o) => new Date(o.createdAt).toDateString() === today
  )
  const stats: RestaurantStats = {
    todayRevenue: todayOrders
      .filter((o) => o.paymentStatus === "paid")
      .reduce((s, o) => s + parseFloat(o.total), 0),
    todayOrders: todayOrders.length,
    pendingOrders: orders.filter((o) =>
      ["pending", "confirmed", "preparing"].includes(o.status)
    ).length,
  }

  const statCards = [
    {
      label: "Revenue Today",
      value: `₹${stats.todayRevenue.toFixed(0)}`,
      icon: TrendingUp,
      color: "text-brand",
      bg: "bg-brand/10",
    },
    {
      label: "Orders Today",
      value: stats.todayOrders.toString(),
      icon: ShoppingBag,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Pending",
      value: stats.pendingOrders.toString(),
      icon: Clock,
      color: "text-yellow-500",
      bg: "bg-yellow-500/10",
    },
  ]

  const quickActions = [
    { label: "Menu Editor", href: "/admin/menu",      icon: UtensilsCrossed, color: "bg-brand" },
    { label: "Manage Tables", href: "/admin/tables",  icon: Receipt,         color: "bg-blue-500" },
    { label: "Analytics",   href: "/admin/analytics", icon: TrendingUp,      color: "bg-purple-500" },
    { label: "Staff",       href: "/admin/staff",     icon: Users,           color: "bg-green-500" },
  ]

  const noRestaurant = !loading && !restaurantIdRef.current

  return (
    <div className="min-h-screen bg-background safe-top">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LayoutDashboard className="w-5 h-5 text-brand" />
          <div>
            <h1 className="font-bold text-foreground text-base leading-none">Dashboard</h1>
            <p className="text-[11px] text-muted-foreground">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
          </div>
        </div>
        <button onClick={fetchData} className="p-2 tap-scale text-muted-foreground" aria-label="Refresh">
          <RefreshCw className="w-4 h-4" />
        </button>
      </header>

      <div className="pb-nav px-4 pt-4 space-y-5">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-brand" />
          </div>
        ) : noRestaurant ? (
          <>
            {/* Setup notice */}
            <div className="bg-brand/10 border border-brand/20 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-brand shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  Complete your setup
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Sign in and create your restaurant to start taking orders.
                </p>
                <Link
                  href="/auth/sign-in"
                  className="inline-flex items-center gap-1 text-xs text-brand font-medium mt-2"
                >
                  Get started <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Quick actions still visible */}
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-3">
                Quick Actions
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {quickActions.map((a) => (
                  <Link
                    key={a.label}
                    href={a.href}
                    className="flex items-center gap-3 bg-card border border-border rounded-2xl p-3.5 tap-scale"
                  >
                    <div
                      className={`w-8 h-8 rounded-xl ${a.color} flex items-center justify-center shrink-0`}
                    >
                      <a.icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-xs font-semibold text-foreground leading-tight">
                      {a.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-2.5">
              {statCards.map((s) => (
                <div
                  key={s.label}
                  className="bg-card border border-border rounded-2xl p-3"
                >
                  <div
                    className={`w-8 h-8 rounded-xl ${s.bg} flex items-center justify-center mb-2`}
                  >
                    <s.icon className={`w-4 h-4 ${s.color}`} />
                  </div>
                  <p className="text-lg font-bold text-foreground leading-none">
                    {s.value}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Quick actions */}
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-3">
                Quick Actions
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {quickActions.map((a) => (
                  <Link
                    key={a.label}
                    href={a.href}
                    className="flex items-center gap-3 bg-card border border-border rounded-2xl p-3.5 tap-scale"
                  >
                    <div
                      className={`w-8 h-8 rounded-xl ${a.color} flex items-center justify-center shrink-0`}
                    >
                      <a.icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-xs font-semibold text-foreground leading-tight">
                      {a.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent orders */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-foreground">
                  Recent Orders
                </h2>
                <Link href="/admin/orders" className="text-xs text-brand">
                  View all
                </Link>
              </div>

              {orders.length === 0 ? (
                <div className="bg-card border border-border rounded-2xl p-6 text-center">
                  <CheckCircle className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No orders yet today</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {orders.slice(0, 8).map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center gap-3 bg-card border border-border rounded-2xl p-3.5"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.tableId && `Table ${order.tableId} · `}
                          {formatDistanceToNow(new Date(order.createdAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-sm font-bold text-foreground">
                          ₹{parseFloat(order.total).toFixed(0)}
                        </span>
                        <OrderStatusBadge status={order.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
