"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { CheckCircle, Clock, ChefHat, Truck, Star, ArrowLeft, Loader2 } from "lucide-react"
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge"
import { RazorpayButton } from "@/components/payments/razorpay-button"
import { cn } from "@/lib/utils"

interface OrderItem {
  id: string
  name: string
  quantity: number
  price: string
  status: string
}

interface Order {
  id: string
  orderNumber: string
  status: string
  paymentStatus: string
  subtotal: string
  tax: string
  total: string
  orderType: string
  tableId?: string
  notes?: string
  createdAt: string
  items: OrderItem[]
}

const statusSteps = [
  { key: "pending", label: "Order Placed", icon: CheckCircle },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle },
  { key: "preparing", label: "Preparing", icon: ChefHat },
  { key: "ready", label: "Ready", icon: Truck },
  { key: "served", label: "Served", icon: Star },
]

export default function OrderTrackingPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  async function fetchOrder() {
    try {
      // We need restaurantId — fetch order details from a public endpoint
      const res = await fetch(`/api/orders/${orderId}`)
      if (!res.ok) return
      setOrder(await res.json())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrder()
    // Poll every 10s for status updates
    const interval = setInterval(fetchOrder, 10000)
    return () => clearInterval(interval)
  }, [orderId])

  const currentStepIdx = order
    ? statusSteps.findIndex((s) => s.key === order.status)
    : -1

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-brand animate-spin" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">
        Order not found
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background pb-8 safe-top">
      {/* Header */}
      <header className="px-4 pt-4 pb-3 flex items-center gap-3 border-b border-border">
        <button onClick={() => router.back()} className="p-2 tap-scale text-muted-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-bold text-foreground text-base">Order {order.orderNumber}</h1>
          <p className="text-xs text-muted-foreground">
            {new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
          </p>
        </div>
        <div className="ml-auto flex gap-2">
          <OrderStatusBadge status={order.status} />
        </div>
      </header>

      <div className="px-4 space-y-4 mt-4 max-w-sm mx-auto">
        {/* Progress tracker */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-foreground mb-4">Order Status</h2>
          <div className="space-y-3">
            {statusSteps.map((step, idx) => {
              const done = idx <= currentStepIdx
              const active = idx === currentStepIdx
              const Icon = step.icon
              return (
                <div key={step.key} className="flex items-center gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors",
                    done ? "bg-brand text-white" : "bg-muted text-muted-foreground"
                  )}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className={cn("text-sm font-medium", done ? "text-foreground" : "text-muted-foreground")}>
                      {step.label}
                    </p>
                    {active && order.status !== "completed" && (
                      <p className="text-xs text-brand">In progress…</p>
                    )}
                  </div>
                  {done && <CheckCircle className="w-4 h-4 text-brand shrink-0" />}
                </div>
              )
            })}
          </div>
        </div>

        {/* Items */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-foreground mb-3">Items Ordered</h2>
          <div className="space-y-2">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center">
                <span className="text-sm text-foreground">
                  {item.quantity}x {item.name}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  ₹{(Number(item.price) * item.quantity).toFixed(0)}
                </span>
              </div>
            ))}
          </div>
          {order.notes && (
            <p className="mt-3 text-xs text-muted-foreground bg-muted rounded-xl px-3 py-2">{order.notes}</p>
          )}
        </div>

        {/* Bill */}
        <div className="bg-card border border-border rounded-2xl p-4 space-y-2">
          <h2 className="text-sm font-semibold text-foreground mb-1">Bill Summary</h2>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Subtotal</span><span>₹{Number(order.subtotal).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>GST (5%)</span><span>₹{Number(order.tax).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-foreground pt-1 border-t border-border">
            <span>Total</span><span>₹{Number(order.total).toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-sm text-muted-foreground">Payment</span>
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>

        {/* Pay now */}
        {order.paymentStatus === "pending" && order.status !== "cancelled" && (
          <RazorpayButton
            orderId={order.id}
            amount={Number(order.total)}
            onSuccess={() => fetchOrder()}
          />
        )}
      </div>
    </main>
  )
}
