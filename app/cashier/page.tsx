"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import {
  Receipt, Search, RefreshCw, Loader2, CreditCard,
  Banknote, Smartphone, Package, X, CheckCircle2,
} from "lucide-react"
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge"
import { BottomSheet } from "@/components/ui/bottom-sheet"
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"

interface OrderItem { id: string; name: string; quantity: number; price: string }
interface Order {
  id: string
  orderNumber: string
  status: string
  paymentStatus: string
  subtotal: string
  tax: string
  discount: string
  total: string
  customerName?: string
  tableId?: string
  orderType: string
  createdAt: string
  items: OrderItem[]
}

type PayMethod = "cash" | "card" | "upi"

const PAY_METHODS: { id: PayMethod; label: string; icon: React.ElementType }[] = [
  { id: "cash",  label: "Cash",  icon: Banknote  },
  { id: "card",  label: "Card",  icon: CreditCard },
  { id: "upi",   label: "UPI",   icon: Smartphone },
]

export default function CashierPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [settling, setSettling] = useState(false)
  const [payMethod, setPayMethod] = useState<PayMethod>("cash")
  const [filter, setFilter] = useState<"unpaid" | "all">("unpaid")
  const [justSettled, setJustSettled] = useState(false)
  const restaurantIdRef = useRef("")

  const fetchOrders = useCallback(async () => {
    const rid = restaurantIdRef.current
    if (!rid) return
    try {
      const res = await fetch(`/api/restaurants/${rid}/orders?limit=100`)
      if (!res.ok) return
      const data: Order[] = await res.json()
      setOrders(data.filter((o) => o.status !== "cancelled"))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const rid = localStorage.getItem("restaurantId") || ""
    restaurantIdRef.current = rid
    if (rid) {
      fetchOrders()
      const i = setInterval(fetchOrders, 15000)
      return () => clearInterval(i)
    } else {
      setLoading(false)
    }
  }, [fetchOrders])

  async function settleOrder() {
    if (!selectedOrder) return
    setSettling(true)
    try {
      const res = await fetch(
        `/api/restaurants/${restaurantIdRef.current}/orders/${selectedOrder.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentStatus: "paid",
            paymentMethod: payMethod,
            status: "completed",
          }),
        }
      )
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === selectedOrder.id
              ? { ...o, paymentStatus: "paid", status: "completed" }
              : o
          )
        )
        setJustSettled(true)
        setSelectedOrder(null)
        setTimeout(() => setJustSettled(false), 3000)
      }
    } finally {
      setSettling(false)
    }
  }

  const filtered = orders
    .filter((o) =>
      filter === "unpaid" ? o.paymentStatus !== "paid" : true
    )
    .filter((o) => {
      if (!search) return true
      const q = search.toLowerCase()
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        (o.customerName?.toLowerCase().includes(q) ?? false) ||
        (o.tableId?.includes(q) ?? false)
      )
    })

  const todayRevenue = orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((s, o) => s + parseFloat(o.total), 0)

  const unpaidCount = orders.filter(
    (o) => o.paymentStatus !== "paid" && o.status !== "cancelled"
  ).length

  const noRestaurant = !loading && !restaurantIdRef.current

  return (
    <div className="min-h-screen bg-background safe-top">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card border-b border-border px-4 py-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-brand" />
            <h1 className="font-bold text-foreground text-base">Cashier</h1>
          </div>
          <button
            onClick={fetchOrders}
            className="p-2 tap-scale text-muted-foreground"
            aria-label="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Revenue strip */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-green-500/10 rounded-xl px-3 py-2">
            <p className="text-lg font-bold text-green-600">
              ₹{todayRevenue.toFixed(0)}
            </p>
            <p className="text-[11px] text-muted-foreground">Revenue</p>
          </div>
          <div className="bg-yellow-500/10 rounded-xl px-3 py-2">
            <p className="text-lg font-bold text-yellow-600">{unpaidCount}</p>
            <p className="text-[11px] text-muted-foreground">Pending Bills</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, table, customer..."
            className="w-full bg-muted rounded-xl pl-9 pr-8 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1.5 bg-muted rounded-xl p-1">
          {(["unpaid", "all"] as const).map((f) => (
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
              {f === "unpaid" ? "Pending Bills" : "All Orders"}
            </button>
          ))}
        </div>
      </header>

      {/* Success toast */}
      {justSettled && (
        <div className="fixed top-20 left-4 right-4 z-50 bg-green-500 text-white rounded-2xl px-4 py-3 flex items-center gap-2 shadow-xl animate-in slide-in-from-top-4 fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="text-sm font-semibold">Payment settled!</span>
        </div>
      )}

      <main className="pb-nav px-3 pt-3 space-y-2">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-brand" />
          </div>
        ) : noRestaurant ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 px-6 text-center">
            <Receipt className="w-14 h-14 text-brand/30" />
            <div>
              <p className="font-semibold text-foreground">Cashier Station</p>
              <p className="text-sm text-muted-foreground mt-1">
                Sign in as cashier to view your restaurant&apos;s orders.
              </p>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
            <Package className="w-12 h-12 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">No orders found</p>
          </div>
        ) : (
          filtered.map((order) => (
            <button
              key={order.id}
              onClick={() => { setSelectedOrder(order); setPayMethod("cash") }}
              className="w-full bg-card border border-border rounded-2xl px-4 py-3.5 text-left tap-scale"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-foreground">
                    {order.orderNumber}
                  </span>
                  {order.tableId && (
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      T-{order.tableId}
                    </span>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  {order.items.length} item{order.items.length !== 1 ? "s" : ""} ·{" "}
                  {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
                </p>
                <span className="text-base font-bold text-foreground">
                  ₹{parseFloat(order.total).toFixed(0)}
                </span>
              </div>
            </button>
          ))
        )}
      </main>

      {/* Billing bottom sheet */}
      <BottomSheet
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Bill — ${selectedOrder.orderNumber}` : ""}
      >
        {selectedOrder && (
          <div className="px-4 pb-8 space-y-4">
            {/* Items */}
            <div className="space-y-1.5">
              {selectedOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {item.quantity}× {item.name}
                  </span>
                  <span className="text-foreground font-medium">
                    ₹{(parseFloat(item.price) * item.quantity).toFixed(0)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="border-t border-border pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>₹{parseFloat(selectedOrder.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>GST (5%)</span>
                <span>₹{parseFloat(selectedOrder.tax).toFixed(2)}</span>
              </div>
              {parseFloat(selectedOrder.discount || "0") > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{parseFloat(selectedOrder.discount).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base text-foreground border-t border-border pt-2">
                <span>Total</span>
                <span>₹{parseFloat(selectedOrder.total).toFixed(2)}</span>
              </div>
            </div>

            {selectedOrder.paymentStatus !== "paid" ? (
              <>
                {/* Payment method */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    Payment Method
                  </p>
                  <div className="flex gap-2">
                    {PAY_METHODS.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setPayMethod(m.id)}
                        className={cn(
                          "flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border tap-scale transition-colors",
                          payMethod === m.id
                            ? "border-brand bg-brand/10 text-brand"
                            : "border-border text-muted-foreground"
                        )}
                      >
                        <m.icon className="w-5 h-5" />
                        <span className="text-xs font-medium">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={settleOrder}
                  disabled={settling}
                  className="w-full bg-green-500 text-white font-semibold py-3.5 rounded-2xl tap-scale flex items-center justify-center gap-2 text-sm disabled:opacity-60"
                >
                  {settling ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Collect ₹{parseFloat(selectedOrder.total).toFixed(2)} via{" "}
                      {payMethod.toUpperCase()}
                    </>
                  )}
                </button>
              </>
            ) : (
              <div className="flex items-center justify-center gap-2 py-3 bg-green-500/10 rounded-2xl">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span className="text-green-600 font-semibold text-sm">
                  Payment Collected
                </span>
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  )
}
