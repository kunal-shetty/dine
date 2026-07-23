import { NextRequest, NextResponse } from "next/server"
import { verifyRazorpaySignature } from "@/lib/razorpay"
import { db } from "@/lib/db"
import { orders } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

// POST /api/payments/verify
export async function POST(req: NextRequest) {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = await req.json()

  const isValid = verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)
  if (!isValid) {
    return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 })
  }

  const [updated] = await db
    .update(orders)
    .set({
      paymentStatus: "paid",
      paymentMethod: "razorpay",
      razorpayPaymentId,
      razorpaySignature,
      status: "confirmed",
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId))
    .returning()

  return NextResponse.json({ success: true, order: updated })
}
