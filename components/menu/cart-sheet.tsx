"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { BottomSheet } from "@/components/ui/bottom-sheet"
import { useCart } from "@/hooks/use-cart"
import { Minus, Plus, Trash2, Loader2, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface CartSheetProps {
  open: boolean
  onClose: () => void
  restaurantId: string
}

export function CartSheet({ open, onClose, restaurantId }: CartSheetProps) {
  const router = useRouter()
  const { items, updateQuantity, removeItem, subtotal, clearCart, tableId } = useCart()
  const [notes, setNotes] = useState("")
  const [orderType, setOrderType] = useState<"dine-in" | "takeaway">("dine-in")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const sub = subtotal()
  const tax = Math.round(sub * 0.05 * 100) / 100
  const total = sub + tax

  async function placeOrder() {
    if (items.length === 0) return
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`/api/restaurants/${restaurantId}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          tableId,
          orderType,
          notes,
          items: items.map((i) => ({
            menuItemId: i.menuItemId,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            notes: i.notes,
          })),
        }),
      })
      if (!res.ok) throw new Error("Failed to place order")
      const order = await res.json()
      clearCart()
      onClose()
      router.push(`/order/${order.id}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Your Cart" full>
      <div className="flex flex-col min-h-[60vh]">
        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-16 text-muted-foreground text-sm">
            Your cart is empty
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="flex-1 divide-y divide-border px-4">
              {items.map((item) => (
                <div key={item.menuItemId} className="flex items-center gap-3 py-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className={item.isVeg ? "veg-dot" : "nonveg-dot"} />
                      <span className="text-sm font-medium text-foreground truncate">{item.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">₹{item.price.toFixed(0)} each</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 bg-muted rounded-xl px-2 py-1">
                      <button onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)} className="tap-scale text-foreground">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-semibold text-foreground w-4 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)} className="tap-scale text-foreground">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-foreground w-16 text-right">
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </span>
                    <button onClick={() => removeItem(item.menuItemId)} className="tap-scale text-destructive p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Notes */}
            <div className="px-4 py-3 border-t border-border">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special instructions? (optional)"
                rows={2}
                className="w-full bg-muted border border-border rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/50 resize-none"
              />
            </div>

            {/* Order type */}
            <div className="px-4 pb-3 flex gap-2">
              {(["dine-in", "takeaway"] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setOrderType(type)}
                  className={cn(
                    "flex-1 py-2.5 rounded-xl text-sm font-medium tap-scale border transition-colors",
                    orderType === type
                      ? "bg-brand text-white border-brand"
                      : "bg-muted text-muted-foreground border-border"
                  )}
                >
                  {type === "dine-in" ? "Dine In" : "Takeaway"}
                </button>
              ))}
            </div>

            {/* Bill summary */}
            <div className="px-4 py-3 bg-muted/50 border-t border-border space-y-1.5">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span>₹{sub.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>GST (5%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-foreground pt-1 border-t border-border">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="px-4 py-2 text-sm text-destructive">{error}</p>
            )}

            {/* Place order */}
            <div className="px-4 pt-3 pb-6">
              <button
                onClick={placeOrder}
                disabled={loading}
                className="w-full bg-brand text-white font-semibold py-4 rounded-2xl flex items-center justify-between px-5 shadow-lg shadow-brand/25 tap-scale disabled:opacity-60"
              >
                <span className="text-sm">Place Order</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold">₹{total.toFixed(2)}</span>
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
                </div>
              </button>
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  )
}
