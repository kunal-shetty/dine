import { cn } from "@/lib/utils"

type OrderStatus = "pending" | "confirmed" | "preparing" | "ready" | "served" | "completed" | "cancelled"
type PaymentStatus = "pending" | "paid" | "failed" | "refunded"

const orderStatusConfig: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 border-yellow-500/30" },
  confirmed: { label: "Confirmed", className: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30" },
  preparing: { label: "Preparing", className: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30" },
  ready: { label: "Ready", className: "bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30" },
  served: { label: "Served", className: "bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30" },
  completed: { label: "Completed", className: "bg-muted text-muted-foreground border-border" },
  cancelled: { label: "Cancelled", className: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30" },
}

const paymentStatusConfig: Record<PaymentStatus, { label: string; className: string }> = {
  pending: { label: "Unpaid", className: "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400 border-yellow-500/30" },
  paid: { label: "Paid", className: "bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30" },
  failed: { label: "Failed", className: "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30" },
  refunded: { label: "Refunded", className: "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30" },
}

export function OrderStatusBadge({ status }: { status: string }) {
  const config = orderStatusConfig[status as OrderStatus] ?? { label: status, className: "bg-muted text-muted-foreground border-border" }
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border", config.className)}>
      {config.label}
    </span>
  )
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const config = paymentStatusConfig[status as PaymentStatus] ?? { label: status, className: "bg-muted text-muted-foreground border-border" }
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border", config.className)}>
      {config.label}
    </span>
  )
}
