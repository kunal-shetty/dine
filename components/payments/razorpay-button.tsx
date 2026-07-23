"use client"

import { useState } from "react"
import { CreditCard, Loader2 } from "lucide-react"

interface RazorpayButtonProps {
  orderId: string
  amount: number
  onSuccess: () => void
  className?: string
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open(): void }
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.querySelector('script[src*="razorpay"]')) return resolve(true)
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.head.appendChild(script)
  })
}

export function RazorpayButton({ orderId, amount, onSuccess, className }: RazorpayButtonProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handlePay() {
    setLoading(true)
    setError("")
    try {
      const loaded = await loadRazorpayScript()
      if (!loaded) throw new Error("Failed to load payment gateway")

      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      })
      if (!res.ok) throw new Error("Failed to initiate payment")
      const { razorpayOrderId, amount: rzpAmount, currency, keyId } = await res.json()

      const rzp = new window.Razorpay({
        key: keyId,
        amount: rzpAmount,
        currency,
        name: "TableTap",
        description: "Restaurant Order Payment",
        order_id: razorpayOrderId,
        theme: { color: "#f97316" },
        handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          })
          if (verifyRes.ok) {
            onSuccess()
          } else {
            setError("Payment verification failed. Contact support.")
          }
        },
        prefill: {},
        modal: { ondismiss: () => setLoading(false) },
      })
      rzp.open()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Payment failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={handlePay}
        disabled={loading}
        className={`w-full bg-brand text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 tap-scale shadow-lg shadow-brand/25 disabled:opacity-60 ${className ?? ""}`}
      >
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <CreditCard className="w-5 h-5" />
        )}
        {loading ? "Processing…" : `Pay ₹${amount.toFixed(2)}`}
      </button>
      {error && <p className="mt-2 text-sm text-destructive text-center">{error}</p>}
    </div>
  )
}
