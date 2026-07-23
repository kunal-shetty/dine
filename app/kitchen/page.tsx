"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import {
  ChefHat, RefreshCw, Clock, CheckCircle, Loader2,
  BellRing, Package, Flame,
} from "lucide-react"
import { OrderStatusBadge } from "@/components/ui/status-badge"
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"

interface OrderItem {
  id: string
  name: string
  quantity: number
  notes?: string
  status: string
}

interface KitchenOrder {
  id: string
  orderNumber: string
  status: string
  tableId?: string
  orderType: string
  createdAt: string
  items: OrderItem[]
  restaurantId: string
}

const STATUS_FLOW: Record<string, { label: string; next: string; color: string }> = {
  pending:   { label: "Accept Order",   next: "confirmed", color: "bg-blue-500 hover:bg-blue-600" },
  confirmed: { label: "Start Cooking",  next: "preparing", color: "bg-brand hover:bg-brand/90" },
  preparing: { label: "Mark Ready",     next: "ready",     color: "bg-green-500 hover:bg-green-600" },
  ready:     { label: "Mark Served",    next: "served",    color: "bg-purple-500 hover:bg-purple-600" },
}

const STATUS_BORDER: Record<string, string> = {
  pending:   "border-l-yellow-400",
  confirmed: "border-l-blue-500",
  preparing: "border-l-brand",
  ready:     "border-l-green-500",
  served:    "border-l-purple-500",
}

export default function KitchenPage() {
  const [orders, setOrders] = useState<KitchenOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [filter, setFilter] = useState<"active" | "ready" | "all">("active")
  const restaurantIdRef = useRef<string>("")

  const fetchOrders = useCallback(async () => {
    const rid = restaurantIdRef.current
    if (!rid) return
    try {
      const res = await fetch(`/api/restaurants/${rid}/orders?limit=100`)
      if (!res.ok) return
      const data: KitchenOrder[] = await res.json()
      setOrders(data.filter((o) => !["completed", "cancelled"].includes(o.status)))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // restaurantId comes from localStorage after staff login
    const rid = localStorage.getItem("restaurantId") || ""
    restaurantIdRef.current = rid
    if (rid) {
      fetchOrders()
      const interval = setInterval(fetchOrders, 12000)
      return () => clearInterval(interval)
    } else {
      setLoading(false)
    }
  }, [fetchOrders])

  async function advanceStatus(order: KitchenOrder) {
    const action = STATUS_FLOW[order.status]
    if (!action) return
    setUpdating(order.id)
    try {
      const res = await fetch(
        `/api/restaurants/${order.restaurantId}/orders/${order.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: action.next }),
        }
      )
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id ? { ...o, status: action.next } : o
          )
        )
      }
    } finally {
      setUpdating(null)
    }
  }

  const filtered = orders.filter((o) => {
    if (filter === "active") return ["pending", "confirmed", "preparing"].includes(o.status)
    if (filter === "ready")  return o.status === "ready"
    return true
  })

  const pendingCount  = orders.filter((o) => o.status === "pending").length
  const cookingCount  = orders.filter((o) => o.status === "preparing").length
  const readyCount    = orders.filter((o) => o.status === "ready").length
  const noRestaurant  = !loading && !restaurantIdRef.current

  return (
    <div className="min-h-screen bg-background safe-top">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card border-b border-border px-4 py-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ChefHat className="w-5 h-5 text-brand" />
            <h1 className="font-bold text-foreground text-base">Kitchen Display</h1>
          </div>
          <button
            onClick={fetchOrders}
            className="p-2 tap-scale text-muted-foreground"
            aria-label="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "New",     count: pendingCount, color: "text-yellow-500",  bg: "bg-yellow-500/10" },
            { label: "Cooking", count: cookingCount, color: "text-brand",       bg: "bg-brand/10" },
            { label: "Ready",   count: readyCount,   color: "text-green-500",   bg: "bg-green-500/10" },
          ].map((s) => (
            <div key={s.label} className={cn("rounded-xl px-2 py-2 text-center", s.bg)}>
              <p className={cn("text-xl font-bold", s.color)}>{s.count}</p>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1.5 bg-muted rounded-xl p-1">
          {(["active", "ready", "all"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "flex-1 py-1.5 rounded-lg text-xs font-semibold tap-scale transition-colors",
                filter === f
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground"
              )}
            >
              {f === "active" ? "Active" : f === "ready" ? "Ready" : "All"}
            </button>
          ))}
        </div>
      </header>

      <main className="pb-nav px-3 pt-3 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-brand" />
          </div>
        ) : noRestaurant ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 px-6 text-center">
            <ChefHat className="w-14 h-14 text-brand/30" />
            <div>
              <p className="font-semibold text-foreground">Kitchen Display System</p>
              <p className="text-sm text-muted-foreground mt-1">
                Sign in as kitchen staff and your restaurant will load automatically.
              </p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <Package className="w-12 h-12 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">No orders here</p>
          </div>
        ) : (
          filtered.map((order) => {
            const action = STATUS_FLOW[order.status]
            const isUpdating = updating === order.id
            const isUrgent =
              order.status === "pending" &&
              Date.now() - new Date(order.createdAt).getTime() > 10 * 60 * 1000

            return (
              <div
                key={order.id}
                className={cn(
                  "bg-card rounded-2xl border-l-4 border border-border overflow-hidden",
                  STATUS_BORDER[order.status] ?? "border-l-muted"
                )}
              >
                {/* Order header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-foreground text-sm">{order.orderNumber}</span>
                      {isUrgent && <Flame className="w-3.5 h-3.5 text-red-500" />}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {order.tableId ? `Table ${order.tableId}` : order.orderType}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(new Date(order.createdAt), { addSuffix: false })}
                    </span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </div>

                {/* Items */}
                <div className="px-4 py-3 space-y-2">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-brand/10 text-brand text-xs font-bold flex items-center justify-center shrink-0">
                        {item.quantity}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground leading-snug">{item.name}</p>
                        {item.notes && (
                          <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-0.5 italic">
                            {item.notes}
                          </p>
                        )}
                      </div>
                      <CheckCircle
                        className={cn(
                          "w-4 h-4 shrink-0 mt-0.5",
                          item.status === "ready"
                            ? "text-green-500"
                            : "text-muted-foreground/20"
                        )}
                      />
                    </div>
                  ))}
                </div>

                {/* Action button */}
                {action && (
                  <div className="px-4 pb-4">
                    <button
                      onClick={() => advanceStatus(order)}
                      disabled={isUpdating}
                      className={cn(
                        "w-full py-3 rounded-xl text-sm font-semibold tap-scale flex items-center justify-center gap-2 text-white transition-colors",
                        action.color,
                        isUpdating && "opacity-60"
                      )}
                    >
                      {isUpdating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <BellRing className="w-4 h-4" />
                          {action.label}
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </main>
    </div>
  )
}
