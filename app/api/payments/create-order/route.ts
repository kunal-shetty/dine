import { NextRequest, NextResponse } from "next/server"
import { createRazorpayOrder, getRazorpayKeyId } from "@/lib/razorpay"
import { db } from "@/lib/db"
import { orders } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

// POST /api/payments/create-order
export async function POST(req: NextRequest) {
  const { orderId } = await req.json()
  if (!orderId) return NextResponse.json({ error: "orderId required" }, { status: 400 })

  const [order] = await db.select().from(orders).where(eq(orders.id, orderId))
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 })

  const amountInPaise = Math.round(parseFloat(order.total as string) * 100)

  const rzpOrder = await createRazorpayOrder(amountInPaise, order.orderNumber, {
    restaurantId: order.restaurantId,
    orderId: order.id,
  })

  // Store Razorpay order ID
  await db
    .update(orders)
    .set({ razorpayOrderId: rzpOrder.id, updatedAt: new Date() })
    .where(eq(orders.id, orderId))

  return NextResponse.json({
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    keyId: getRazorpayKeyId(),
  })
}
