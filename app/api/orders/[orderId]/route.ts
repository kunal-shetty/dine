import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { orders, orderItems } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

// Public endpoint: customer can track their order by ID
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await params
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId))
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId))
  return NextResponse.json({ ...order, items })
}
