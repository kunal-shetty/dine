import crypto from "crypto"

// Razorpay REST API helper (no SDK dependency needed for server-side)
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID!
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET!

const authHeader = () =>
  "Basic " + Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString("base64")

export async function createRazorpayOrder(
  amountInPaise: number,
  receiptId: string,
  notes?: Record<string, string>
) {
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountInPaise,
      currency: "INR",
      receipt: receiptId,
      notes: notes || {},
    }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(`Razorpay order creation failed: ${JSON.stringify(err)}`)
  }
  return res.json() as Promise<{ id: string; amount: number; currency: string; receipt: string }>
}

export async function fetchRazorpayPayment(paymentId: string) {
  const res = await fetch(`https://api.razorpay.com/v1/payments/${paymentId}`, {
    headers: { Authorization: authHeader() },
  })
  if (!res.ok) throw new Error("Failed to fetch payment")
  return res.json()
}

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  const body = `${razorpayOrderId}|${razorpayPaymentId}`
  const expectedSignature = crypto
    .createHmac("sha256", RAZORPAY_KEY_SECRET)
    .update(body)
    .digest("hex")
  return expectedSignature === razorpaySignature
}

export function getRazorpayKeyId(): string {
  return RAZORPAY_KEY_ID
}
